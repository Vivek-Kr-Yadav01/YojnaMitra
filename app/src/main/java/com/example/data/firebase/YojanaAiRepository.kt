package com.example.data.firebase

import android.util.Log
import com.example.domain.engine.MatchedOpportunity
import com.example.domain.model.AppLanguage
import com.example.domain.model.Opportunity
import com.google.firebase.Firebase
import com.google.firebase.ai.GenerativeModel
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.QuotaExceededException
import com.google.firebase.ai.type.RequestTimeoutException
import com.google.firebase.ai.type.ServerException
import com.google.firebase.ai.type.ThinkingLevel
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.ai.type.thinkingConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withTimeout

private const val AI_TAG = "YojanaAiRepo"
private const val PRIMARY_TIMEOUT_MS = 25_000L
private const val FALLBACK_TIMEOUT_MS = 35_000L

private val TRANSIENT_HTTP_STATUS_REGEX = Regex("\\b(?:429|503|504)\\b")
private val NON_TRANSIENT_HTTP_STATUS_REGEX = Regex("\\b(?:400|401|403)\\b")
private val TRANSIENT_SERVER_ERROR_PHRASES = listOf(
    "unavailable", "overloaded", "high demand", "resource exhausted",
    "resource_exhausted", "quota", "rate limit", "too many requests", "deadline exceeded"
)

/**
 * Grounded AI Assistant powered by Firebase AI Logic (`Firebase.ai`).
 * Strictly restricted to:
 *  (a) Simplifying scheme text in simple English/Hindi
 *  (b) Answering help questions grounded ONLY in YojanaMitra's verified catalog context
 * AI NEVER decides eligibility — eligibility is 100% deterministic in EligibilityEngine.
 */
class YojanaAiRepository {

    private val systemPrompt = content {
        text(
            """
            You are Mitra, the helpful citizen guide inside YojanaMitra (India).
            STRICT RULES:
            1. Answer ONLY using the provided OPPORTUNITY DATA and DETERMINISTIC MATCH SUMMARY below. Do NOT invent schemes, amounts, deadlines, or rules.
            2. NEVER override or decide eligibility on your own. Always respect the deterministic match result provided.
            3. Always include the official portal URL from the provided data so the citizen applies ONLY on official portals.
            4. If the user asks something NOT present in the provided data, respond honestly:
               - In English: "I'm not sure based on our verified data. Please check the official portal directly."
               - In Hindi: "हमारे सत्यापित डेटा के आधार पर मुझे पक्का पता नहीं है। कृपया सीधे आधिकारिक पोर्टल देखें।"
            5. Keep language warm, simple, respectful, and easy to read on a mobile screen (use short bullet points).
            6. Never ask the user for Aadhaar number, OTP, or bank account details.
            """.trimIndent()
        )
    }

    private fun createModel(modelName: String, level: ThinkingLevel): GenerativeModel =
        Firebase.ai.generativeModel(
            modelName = modelName,
            systemInstruction = systemPrompt,
            generationConfig = generationConfig {
                thinkingConfig = thinkingConfig {
                    thinkingLevel = level
                }
            }
        )

    private val primaryModel by lazy {
        // gemini-4-hydrogen requires ThinkingLevel.LOW (MINIMAL throws HTTP 400)
        createModel("gemini-4-hydrogen", ThinkingLevel.LOW)
    }

    private val fallbackModel by lazy {
        createModel("gemini-3.5-flash-lite", ThinkingLevel.MINIMAL)
    }

    private fun isTransientAiFailure(e: Exception): Boolean {
        if (e is RequestTimeoutException || e is QuotaExceededException) return true
        if (e is ServerException) {
            val message = e.message.orEmpty().lowercase()
            if ("app check" in message || NON_TRANSIENT_HTTP_STATUS_REGEX.containsMatchIn(message)) {
                return false
            }
            return TRANSIENT_HTTP_STATUS_REGEX.containsMatchIn(message) ||
                TRANSIENT_SERVER_ERROR_PHRASES.any { it in message }
        }
        return false
    }

    private suspend fun <T> runWithFallback(block: suspend (GenerativeModel) -> T): T {
        try {
            return withTimeout(PRIMARY_TIMEOUT_MS) { block(primaryModel) }
        } catch (e: TimeoutCancellationException) {
            currentCoroutineContext().ensureActive()
            Log.w(AI_TAG, "Primary model timed out after ${PRIMARY_TIMEOUT_MS}ms; falling back", e)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (!isTransientAiFailure(e)) throw e
            Log.w(AI_TAG, "Primary model hit transient error; falling back", e)
        }
        return withTimeout(FALLBACK_TIMEOUT_MS) { block(fallbackModel) }
    }

    suspend fun streamGroundedAnswer(
        question: String,
        language: AppLanguage,
        focusedOpportunity: MatchedOpportunity?,
        topMatches: List<MatchedOpportunity>,
        chatHistory: List<Content>,
        onChunk: (String) -> Unit
    ): String {
        val groundingContext = buildGroundingContext(focusedOpportunity, topMatches)
        val langHint = if (language == AppLanguage.HI) "Reply in simple, easy-to-read Hindi (Devanagari)." else "Reply in simple, clear English."
        val prompt = """
            $langHint

            === VERIFIED OPPORTUNITY DATA ===
            $groundingContext
            === END DATA ===

            Citizen Question: $question
        """.trimIndent()

        return runWithFallback { model ->
            val chat = model.startChat(history = chatHistory)
            val accumulated = StringBuilder()
            chat.sendMessageStream(prompt).collect { chunk ->
                val delta = chunk.text
                if (!delta.isNullOrEmpty()) {
                    accumulated.append(delta)
                    onChunk(accumulated.toString())
                }
            }
            accumulated.toString()
        }
    }

    suspend fun streamSimplifyOpportunity(
        opportunity: Opportunity,
        language: AppLanguage,
        onChunk: (String) -> Unit
    ): String {
        val targetLang = if (language == AppLanguage.HI) {
            "Explain this scheme in very simple everyday Hindi (सरल हिंदी) in 4 short bullet points: 1) यह क्या है 2) कितना लाभ मिलता है 3) मुख्य दस्तावेज़ 4) आवेदन कहाँ करें।"
        } else {
            "Explain this opportunity in very simple, everyday English in 4 short bullet points: 1) What it is 2) Key benefit 3) Main documents needed 4) Where to apply."
        }
        val docs = opportunity.requiredDocuments.joinToString(", ") { it.nameEn }
        val steps = opportunity.applicationSteps.joinToString(" -> ") { it.titleEn }
        val prompt = """
            $targetLang
            Use ONLY these facts:
            Title: ${opportunity.titleEn} / ${opportunity.titleHi}
            Provider: ${opportunity.providerEn}
            Summary: ${opportunity.summaryEn}
            Benefits: ${opportunity.benefitsEn} (${opportunity.benefitAmountTextEn})
            Documents: $docs
            Steps: $steps
            Official Portal: ${opportunity.officialUrl}
        """.trimIndent()

        return runWithFallback { model ->
            val accumulated = StringBuilder()
            model.generateContentStream(prompt).collect { chunk ->
                val delta = chunk.text
                if (!delta.isNullOrEmpty()) {
                    accumulated.append(delta)
                    onChunk(accumulated.toString())
                }
            }
            accumulated.toString()
        }
    }

    private fun buildGroundingContext(
        focused: MatchedOpportunity?,
        topMatches: List<MatchedOpportunity>
    ): String {
        val sb = StringBuilder()
        val list = if (focused != null) listOf(focused) + topMatches.filter { it.opportunity.id != focused.opportunity.id }.take(5)
        else topMatches.take(8)

        list.forEach { m ->
            val o = m.opportunity
            sb.appendLine("- [${o.type.wireName}] ${o.titleEn} (${o.titleHi})")
            sb.appendLine("  Provider: ${o.providerEn} | Level: ${o.level.wireName}")
            sb.appendLine("  Deterministic Match Status: ${m.result.status.name}")
            if (m.result.reasonsEn.isNotEmpty()) sb.appendLine("  Why Qualified: ${m.result.reasonsEn.joinToString("; ")}")
            if (m.result.missingFields.isNotEmpty()) sb.appendLine("  Missing Profile Fields: ${m.result.missingFields.joinToString(", ")}")
            if (m.result.failedReasonsEn.isNotEmpty()) sb.appendLine("  Not Eligible Because: ${m.result.failedReasonsEn.joinToString("; ")}")
            sb.appendLine("  Benefits: ${o.benefitsEn} (${o.benefitAmountTextEn})")
            sb.appendLine("  Documents: ${o.requiredDocuments.joinToString(", ") { it.nameEn }}")
            sb.appendLine("  Steps: ${o.applicationSteps.joinToString(" | ") { "${it.stepNumber}. ${it.titleEn}: ${it.descriptionEn}" }}")
            o.jobDetails?.let { jd ->
                sb.appendLine("  Job Info: Salary=${jd.salaryRange}, Vacancies=${jd.vacancies}, Age=${jd.ageLimitText}, Fee=${jd.applicationFee}, Pattern=${jd.examPattern}")
            }
            sb.appendLine("  Official URL: ${o.officialUrl} | Deadline: ${o.deadlineIso ?: "Ongoing"}")
        }
        return sb.toString()
    }
}
