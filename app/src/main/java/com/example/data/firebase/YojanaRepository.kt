package com.example.data.firebase

import android.content.Context
import com.example.R
import com.example.domain.engine.RuleJsonCodec
import com.example.domain.model.ApplicationStatus
import com.example.domain.model.Opportunity
import com.example.domain.model.TrackedApplication
import com.example.domain.model.UserProfile
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate

class YojanaRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("User must be signed in with Google before accessing Firestore.")

    fun isCurrentUserAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.email.equals("vivekec1510@gmail.com", ignoreCase = true) && user.isEmailVerified
    }

    fun observeProfile(userId: String): Flow<UserProfile?> = flow {
        require(userId.isNotBlank()) { "User ID must not be blank" }
        val path = "users/$userId"
        emitAll(
            db.collection("users").document(userId)
                .snapshots()
                .map { snapshot ->
                    if (!snapshot.exists()) null
                    else snapshot.toObject(
                        FirestoreUserProfile::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    )?.toDomain()
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val toLog = firestoreError ?: (error as? Exception)
                    if (toLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(toLog, OperationType.GET, path)
                    }
                    throw error
                }
        )
    }

    fun observeSavedIds(userId: String): Flow<Set<String>> = flow {
        require(userId.isNotBlank()) { "User ID must not be blank" }
        val path = "users/$userId/saved"
        emitAll(
            db.collection("users").document(userId).collection("saved")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        FirestoreSavedItem::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).map { it.opportunityId.ifBlank { it.id } }.toSet()
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val toLog = firestoreError ?: (error as? Exception)
                    if (toLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(toLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    fun observeApplications(userId: String): Flow<Map<String, TrackedApplication>> = flow {
        require(userId.isNotBlank()) { "User ID must not be blank" }
        val path = "users/$userId/applications"
        emitAll(
            db.collection("users").document(userId).collection("applications")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        FirestoreApplication::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).associate { app ->
                        val domain = app.toDomain()
                        domain.opportunityId to domain
                    }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val toLog = firestoreError ?: (error as? Exception)
                    if (toLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(toLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    fun observePublishedCustomOpportunities(userId: String): Flow<List<Opportunity>> = flow {
        require(userId.isNotBlank()) { "User ID must not be blank" }
        val path = "custom_opportunities"
        emitAll(
            // Query filter matches firestore.rules allow list predicate (status == PUBLISHED)
            db.collection("custom_opportunities")
                .whereEqualTo("status", "PUBLISHED")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        FirestoreCustomOpportunity::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).mapNotNull { it.toDomain() }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val toLog = firestoreError ?: (error as? Exception)
                    if (toLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(toLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun saveProfile(profile: UserProfile): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}"
        return try {
            val uid = requireUserId()
            docPath = "users/$uid"
            val docRef = db.collection("users").document(uid)
            val existing = docRef.get().await()
            if (existing.exists()) {
                docRef.update(profile.toFirestoreUpdateMap()).await()
            } else {
                docRef.set(profile.toFirestoreCreateMap(uid)).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun toggleSaved(opportunityId: String, title: String, currentlySaved: Boolean): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/saved/$opportunityId"
        return try {
            val uid = requireUserId()
            require(opportunityId.isNotBlank()) { "Opportunity ID cannot be blank" }
            val docRef = db.collection("users").document(uid).collection("saved").document(opportunityId)
            docPath = docRef.path
            if (currentlySaved) {
                docRef.delete().await()
            } else {
                val payload = mapOf(
                    "opportunityId" to opportunityId,
                    "savedTitle" to title.trim().take(160).ifBlank { opportunityId },
                    "createdAt" to FieldValue.serverTimestamp()
                )
                docRef.set(payload).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun upsertApplication(
        opportunityId: String,
        status: ApplicationStatus,
        notes: String,
        checkedDocumentIds: Set<String>,
        appliedOnIso: String = if (status == ApplicationStatus.APPLIED) LocalDate.now().toString() else ""
    ): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/applications/$opportunityId"
        return try {
            val uid = requireUserId()
            require(opportunityId.isNotBlank()) { "Opportunity ID cannot be blank" }
            val docRef = db.collection("users").document(uid).collection("applications").document(opportunityId)
            docPath = docRef.path
            val existing = docRef.get().await()
            val boundedDocs = checkedDocumentIds.take(30)
            val boundedNotes = notes.trim().take(1000)
            val boundedDate = appliedOnIso.trim().take(20)
            if (existing.exists()) {
                docRef.update(
                    mapOf(
                        "status" to status.wireName,
                        "notes" to boundedNotes,
                        "checkedDocumentIds" to boundedDocs,
                        "appliedOnIso" to boundedDate,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            } else {
                docRef.set(
                    mapOf(
                        "opportunityId" to opportunityId,
                        "status" to status.wireName,
                        "notes" to boundedNotes,
                        "checkedDocumentIds" to boundedDocs,
                        "appliedOnIso" to boundedDate,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deleteApplication(opportunityId: String): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/applications/$opportunityId"
        return try {
            val uid = requireUserId()
            val docRef = db.collection("users").document(uid).collection("applications").document(opportunityId)
            docPath = docRef.path
            docRef.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    suspend fun publishCustomOpportunity(opportunity: Opportunity): Result<Unit> {
        var docPath = "custom_opportunities/${opportunity.id}"
        return try {
            val uid = requireUserId()
            val safeId = opportunity.id.replace(Regex("[^a-zA-Z0-9_\\-]"), "_").take(100)
            require(safeId.isNotBlank()) { "Valid opportunity ID required" }
            val docRef = db.collection("custom_opportunities").document(safeId)
            docPath = docRef.path
            val rulesJson = RuleJsonCodec.toJson(opportunity.rules)
            val payload = mutableMapOf<String, Any?>(
                "type" to opportunity.type.wireName,
                "level" to opportunity.level.wireName,
                "titleEn" to opportunity.titleEn.trim().take(160),
                "titleHi" to opportunity.titleHi.trim().take(180).ifBlank { opportunity.titleEn.trim().take(160) },
                "providerEn" to opportunity.providerEn.trim().take(140),
                "providerHi" to opportunity.providerHi.trim().take(160).ifBlank { null },
                "sectorTag" to opportunity.sectorTag.trim().take(40).ifBlank { "General" },
                "summaryEn" to opportunity.summaryEn.trim().take(1000),
                "summaryHi" to opportunity.summaryHi.trim().take(1000).ifBlank { null },
                "benefitsEn" to opportunity.benefitsEn.trim().take(600),
                "benefitsHi" to opportunity.benefitsHi.trim().take(600).ifBlank { null },
                "benefitAmountTextEn" to opportunity.benefitAmountTextEn.trim().take(80),
                "benefitAmountTextHi" to opportunity.benefitAmountTextHi.trim().take(80).ifBlank { null },
                "benefitAmountNumeric" to opportunity.benefitAmountNumeric.coerceIn(0L, 100_000_000L),
                "officialUrl" to opportunity.officialUrl.trim().take(300),
                "rulesJson" to rulesJson.take(4000),
                "status" to "PUBLISHED",
                "deadlineIso" to opportunity.deadlineIso?.trim()?.take(20)?.ifBlank { null },
                "createdBy" to uid,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            @Suppress("UNCHECKED_CAST")
            docRef.set(payload.filterValues { it != null } as Map<String, Any>).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    /**
     * DPDP Act 2023: Export all user-owned data as readable JSON.
     */
    suspend fun exportMyDataJson(): Result<String> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}"
        return try {
            val uid = requireUserId()
            docPath = "users/$uid"
            val userDoc = db.collection("users").document(uid).get().await()
            val savedDocs = db.collection("users").document(uid).collection("saved").get().await()
            val appDocs = db.collection("users").document(uid).collection("applications").get().await()

            val root = JSONObject().apply {
                put("exportedAt", LocalDate.now().toString())
                put("notice", "YojanaMitra DPDP Act 2023 User Data Export. No Aadhaar or bank data is ever stored.")
                put("profile", JSONObject(userDoc.data ?: emptyMap<String, Any>()))
                put("savedItems", JSONArray(savedDocs.documents.map { JSONObject(it.data ?: emptyMap<String, Any>()) }))
                put("trackedApplications", JSONArray(appDocs.documents.map { JSONObject(it.data ?: emptyMap<String, Any>()) }))
            }
            Result.success(root.toString(2))
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.GET, docPath)
            Result.failure(e)
        }
    }

    /**
     * DPDP Act 2023: Permanently erase all user profile, saved items, and application tracking data.
     */
    suspend fun deleteAllUserData(): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}"
        return try {
            val uid = requireUserId()
            docPath = "users/$uid"
            val userRef = db.collection("users").document(uid)
            val savedSnap = userRef.collection("saved").get().await()
            savedSnap.documents.forEach { it.reference.delete().await() }

            val appsSnap = userRef.collection("applications").get().await()
            appsSnap.documents.forEach { it.reference.delete().await() }

            userRef.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }
}
