const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_citizen_1";
const BOB_UID = "bob_citizen_2";
const ADMIN_UID = "admin_editor_1";
const ADMIN_EMAIL = "vivekec1510@gmail.com";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  if (testEnv) await testEnv.clearFirestore();
});

function validProfilePayload(uid, ts) {
  return {
    userId: uid,
    fullName: "Asha Devi",
    dobIso: "2004-06-15",
    gender: "Female",
    state: "Uttar Pradesh",
    district: "Lucknow",
    areaType: "Rural",
    preferredLanguage: "hi",
    category: "SC",
    annualIncome: 150000,
    highestQualification: "12th",
    currentlyStudying: true,
    occupation: "Student",
    consentAccepted: true,
    onboardingCompleted: true,
    createdAt: ts,
    updatedAt: ts,
  };
}

function validCustomOppPayload(creatorUid, status, ts) {
  return {
    type: "GOVT_SCHEME",
    level: "STATE",
    titleEn: "State Solar Pump Grant",
    titleHi: "राज्य सोलर पंप अनुदान",
    providerEn: "State Energy Dept",
    providerHi: "राज्य ऊर्जा विभाग",
    sectorTag: "Agriculture",
    summaryEn: "Subsidy for solar irrigation pumps.",
    summaryHi: "सोलर सिंचाई पंप पर सब्सिडी।",
    benefitsEn: "Up to 60% capital subsidy.",
    benefitsHi: "60% तक पूंजीगत सब्सिडी।",
    benefitAmountTextEn: "60% Subsidy",
    benefitAmountTextHi: "60% सब्सिडी",
    benefitAmountNumeric: 120000,
    officialUrl: "https://pmkusum.mnre.gov.in",
    rulesJson: '{"all":[{"field":"occupation","op":"in","value":["Farmer"]}]}',
    status,
    createdBy: creatorUid,
    createdAt: ts,
    updatedAt: ts,
  };
}

test("Unauthenticated users are denied across all collections", async () => {
  const unauth = testEnv.unauthenticatedContext().firestore();
  const past = new Date(Date.now() - 2000);

  await assertFails(unauth.collection("users").doc(ALICE_UID).get());
  await assertFails(
    unauth.collection("users").doc(ALICE_UID).set(validProfilePayload(ALICE_UID, past))
  );
  await assertFails(
    unauth.collection("custom_opportunities").where("status", "==", "PUBLISHED").get()
  );
});

test("User profile: owner create, partial update, delete succeed; shadow/tampered/cross-user writes fail", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const created = new Date(Date.now() - 10000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set(validProfilePayload(ALICE_UID, created))
  );

  // Valid partial update preserving createdAt & userId
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      annualIncome: 180000,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Red Team: Shadow update injecting ghost role/isAdmin fails
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      isAdmin: true,
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Red Team: Mutating immutable createdAt fails
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      createdAt: new Date(Date.now() - 500),
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Red Team: Future timestamp fails
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      fullName: "Future Tamper",
      updatedAt: new Date(Date.now() + 60000),
    })
  );

  // Red Team: PII Blanket test — Bob cannot read or modify Alice's profile
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(
    bobDb.collection("users").doc(ALICE_UID).update({
      fullName: "Hijacked",
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // DPDP delete account works for owner
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).delete());
});

test("Saved items & tracked applications: owner CRUD & list succeed; cross-user denied", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const created = new Date(Date.now() - 5000);

  // Empty subcollection list must succeed
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("saved").get());
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("applications").get());

  // Save scheme
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("saved").doc("pm_kisan").set({
      opportunityId: "pm_kisan",
      savedTitle: "PM-KISAN Samman Nidhi",
      createdAt: created,
    })
  );

  // Track application + document checklist
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("applications").doc("pm_kisan").set({
      opportunityId: "pm_kisan",
      status: "PLANNING",
      notes: "Need Khatauni copy",
      checkedDocumentIds: ["doc_identity"],
      appliedOnIso: "",
      createdAt: created,
      updatedAt: created,
    })
  );

  // Partial update on tracked application
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("applications").doc("pm_kisan").update({
      status: "APPLIED",
      checkedDocumentIds: ["doc_identity", "doc_land"],
      appliedOnIso: "2026-12-09",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Invalid status enum rejected
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("applications").doc("pm_kisan").update({
      status: "INVALID_STATE",
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Bob cannot list or read Alice's saved/applications
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("saved").get());
  await assertFails(
    bobDb.collection("users").doc(ALICE_UID).collection("applications").doc("pm_kisan").get()
  );
});

test("Custom opportunities: verified admin publishes, signed-in users query PUBLISHED only, spoofed email fails", async () => {
  const adminDb = testEnv
    .authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
  const spoofedAdminDb = testEnv
    .authenticatedContext("spoof_uid", { email: ADMIN_EMAIL, email_verified: false })
    .firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const created = new Date(Date.now() - 5000);

  // Spoofed unverified admin email MUST fail
  await assertFails(
    spoofedAdminDb
      .collection("custom_opportunities")
      .doc("solar_grant")
      .set(validCustomOppPayload("spoof_uid", "PUBLISHED", created))
  );

  // Regular user cannot create custom opportunity
  await assertFails(
    aliceDb
      .collection("custom_opportunities")
      .doc("solar_grant")
      .set(validCustomOppPayload(ALICE_UID, "PUBLISHED", created))
  );

  // Verified admin creates PUBLISHED and DRAFT items
  await assertSucceeds(
    adminDb
      .collection("custom_opportunities")
      .doc("solar_grant")
      .set(validCustomOppPayload(ADMIN_UID, "PUBLISHED", created))
  );
  await assertSucceeds(
    adminDb
      .collection("custom_opportunities")
      .doc("draft_scheme")
      .set(validCustomOppPayload(ADMIN_UID, "DRAFT", created))
  );

  // Regular user can list PUBLISHED (mirrors Kotlin repository query)
  await assertSucceeds(
    aliceDb.collection("custom_opportunities").where("status", "==", "PUBLISHED").get()
  );

  // Regular user CANNOT run unfiltered list or read DRAFT
  await assertFails(aliceDb.collection("custom_opportunities").get());
  await assertFails(aliceDb.collection("custom_opportunities").doc("draft_scheme").get());
});
