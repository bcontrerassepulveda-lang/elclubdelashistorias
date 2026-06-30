"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

if (!getApps().length) initializeApp({ projectId: process.env.GCLOUD_PROJECT || "cuentos-b4afc" });

const db = getFirestore();
const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const region = process.env.FUNCTIONS_REGION || "us-central1";
const functionsHost = process.env.FUNCTIONS_EMULATOR_HOST || "127.0.0.1:5001";
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const baseUrl = `http://${functionsHost}/${projectId}/${region}`;
const studentEmail = "qa.student@example.cl";
const teacherEmail = "qa.teacher@example.cl";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const testPassword = "Test123456!";
const tokenCache = new Map();

async function getAuthToken(email = studentEmail) {
  if (tokenCache.has(email)) return tokenCache.get(email);

  const signUpUrl = `http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key`;
  const signInUrl = `http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;

  const payload = {
    email,
    password: testPassword,
    returnSecureToken: true
  };

  let response = await fetch(signUpUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  let json = await response.json();

  if (!response.ok && json.error?.message === "EMAIL_EXISTS") {
    response = await fetch(signInUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    json = await response.json();
  }

  if (!response.ok || !json.idToken) {
    throw new Error(`No se pudo obtener token Auth Emulator para ${email}: ${JSON.stringify(json)}`);
  }

  tokenCache.set(email, json.idToken);
  return json.idToken;
}

async function authHeader(email = studentEmail) {
  const token = await getAuthToken(email);

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };
}

async function callFunction(name, data, email = studentEmail) {
  const response = await fetch(`${baseUrl}/${name}`, {
    method: "POST",
    headers: await authHeader(email),
    body: JSON.stringify({ data })
  });
  const json = await response.json();
  if (!response.ok || json.error) {
    const message = json.error?.message || response.statusText;
    const code = json.error?.status || response.status;
    const error = new Error(`${name} failed: ${code} ${message}`);
    error.payload = json;
    throw error;
  }
  return json.result;
}

async function resetFixture() {
  const transactionSnap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  if (!transactionSnap.empty) {
    const batch = db.batch();
    transactionSnap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }

  await Promise.all([
    db.doc(`users/${studentEmail}`).set({
      email: studentEmail,
      name: "QA Student",
      role: "student",
      active: true,
      courseId: "QA-1A",
      course: "QA-1A"
    }),
    db.doc(`users/${teacherEmail}`).set({
      email: teacherEmail,
      name: "QA Teacher",
      role: "teacher",
      active: true,
      assignedCourses: ["QA-1A"]
    }),
    db.doc(`studentStats/${studentEmail}`).set({
      pergaminsAvailable: 200,
      pergaminsTotalEarned: 200,
      pergaminsSpent: 0,
      ownedRewards: ["libro_historico_sepia"],
      unlockedTitles: [],
      completedChallengesCount: 1,
      completedChallengeIds: [],
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {}
    }),
    db.doc("stories/story-valid").set({
      id: "story-valid",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId: "QA-1A",
      status: "published",
      body: Array.from({ length: 80 }, (_, index) => `palabra${index}`).join(" ")
    }),
    db.doc("stories/story-reported").set({
      id: "story-reported",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId: "QA-1A",
      status: "published",
      reported: true,
      body: Array.from({ length: 80 }, (_, index) => `cuento${index}`).join(" ")
    }),
    db.doc("rewards/reward-qa").set({
      id: "reward-qa",
      name: "Reward QA",
      type: "frame",
      category: "frame",
      price: 50,
      active: true,
      asset: "",
      rarity: "common"
    }),
    db.doc("rewards/reward-expensive").set({
      id: "reward-expensive",
      name: "Reward Expensive",
      type: "frame",
      category: "frame",
      price: 9999,
      active: true,
      asset: "",
      rarity: "legendary"
    }),
    db.doc("titleRules/default-1").set({
      id: "default-1",
      name: "Novato de las Historias",
      requiredCompletedChallenges: 1,
      active: true,
      status: "active",
      criteria: { type: "completedChallenges", requiredCompletedChallenges: 1 },
      reward: { type: "title", titleName: "Novato de las Historias" }
    }),
    db.doc("titleRules/default-99").set({
      id: "default-99",
      name: "Titulo Imposible QA",
      requiredCompletedChallenges: 99,
      active: true,
      status: "active",
      criteria: { type: "completedChallenges", requiredCompletedChallenges: 99 },
      reward: { type: "title", titleName: "Titulo Imposible QA" }
    }),
    db.doc("challenges/challenge-qa").set({
      id: "challenge-qa",
      title: "Challenge QA",
      status: "active",
      rewardPergamins: 60,
      rewardTitle: "Titulo Challenge QA"
    })
  ]);
}

async function getStats() {
  const snap = await db.doc(`studentStats/${studentEmail}`).get();
  return snap.data();
}

async function expectReject(label, fn) {
  let rejected = false;
  try {
    await fn();
  } catch {
    rejected = true;
  }
  assert.equal(rejected, true, `${label} debe rechazar`);
}

function firestoreDocumentUrl(collection, id) {
  return `http://${firestoreHost}/v1/projects/${projectId}/databases/(default)/documents/${collection}/${encodeURIComponent(id)}`;
}

function firestoreCollectionUrl(collection, documentId = "") {
  const suffix = documentId ? `?documentId=${encodeURIComponent(documentId)}` : "";
  return `http://${firestoreHost}/v1/projects/${projectId}/databases/(default)/documents/${collection}${suffix}`;
}

function firestoreValue(value) {
  if (typeof value === "number") return { integerValue: String(value) };
  if (typeof value === "boolean") return { booleanValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(firestoreValue) } };
  if (value && typeof value === "object") {
    return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, firestoreValue(item)])) } };
  }
  return { stringValue: String(value ?? "") };
}

async function firestorePatch(collection, id, fields, token = "") {
  const masks = Object.keys(fields).map(field => `updateMask.fieldPaths=${encodeURIComponent(field)}`).join("&");
  const response = await fetch(`${firestoreDocumentUrl(collection, id)}?${masks}`, {
    method: "PATCH",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, firestoreValue(value)]))
    })
  });
  return response;
}

async function firestoreCreate(collection, documentId, fields, token = "") {
  const response = await fetch(firestoreCollectionUrl(collection, documentId), {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, firestoreValue(value)]))
    })
  });
  return response;
}

async function firestoreGet(collection, id, token = "") {
  return fetch(firestoreDocumentUrl(collection, id), {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

async function expectRuleReject(label, responsePromise) {
  const response = await responsePromise;
  assert.equal(response.ok, false, `${label} debe ser rechazado por Rules`);
}

async function runSecurityNegativeTests() {
  const studentToken = await getAuthToken(studentEmail);
  const teacherToken = await getAuthToken(teacherEmail);

  await expectRuleReject("estudiante modifica pergaminos", firestorePatch("studentStats", studentEmail, {
    pergaminsAvailable: 99999
  }, studentToken));
  await expectRuleReject("estudiante agrega reward", firestorePatch("studentStats", studentEmail, {
    ownedRewards: ["libro_historico_sepia", "reward-hack"]
  }, studentToken));
  await expectRuleReject("estudiante agrega titulo", firestorePatch("studentStats", studentEmail, {
    unlockedTitles: ["Admin de Historias"]
  }, studentToken));
  await expectRuleReject("estudiante crea transaccion", firestoreCreate("pergaminTransactions", "client-hack-student", {
    studentId: studentEmail,
    courseId: "QA-1A",
    amount: 99999,
    type: "earn",
    reason: "hack"
  }, studentToken));
  await expectRuleReject("docente modifica economia", firestorePatch("studentStats", studentEmail, {
    pergaminsAvailable: 777
  }, teacherToken));
  await expectRuleReject("sin login lee stats", firestoreGet("studentStats", studentEmail));
  await expectRuleReject("sin login escribe stats", firestorePatch("studentStats", studentEmail, {
    pergaminsAvailable: 1
  }));
}

async function main() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST antes de correr pruebas.");
  }

  await resetFixture();

  const award1 = await callFunction("awardPergamins", { source: "publishStory", sourceId: "story-valid", amount: 9999 });
  const award2 = await callFunction("awardPergamins", { source: "publishStory", sourceId: "story-valid", amount: 9999 });
  assert.equal(award2.duplicate, true, "publishStory debe ser idempotente");
  await expectReject("cuento reportado", () => callFunction("awardPergamins", { source: "publishStory", sourceId: "story-reported" }));

  const buy = await callFunction("purchaseReward", { rewardId: "reward-qa", price: 1 });
  assert.equal(buy.duplicate, false, "compra valida no debe duplicar");
  await expectReject("compra repetida", () => callFunction("purchaseReward", { rewardId: "reward-qa" }));
  await expectReject("compra sin saldo", () => callFunction("purchaseReward", { rewardId: "reward-expensive" }));
  await expectReject("reward inexistente", () => callFunction("purchaseReward", { rewardId: "missing-reward" }));

  const equip = await callFunction("equipReward", { rewardId: "reward-qa" });
  assert.equal(equip.equipped, "reward-qa", "debe equipar reward propio");
  await expectReject("equipar no comprado", () => callFunction("equipReward", { rewardId: "reward-expensive" }));

  const title = await callFunction("unlockTitle", { titleName: "Novato de las Historias" });
  assert.equal(title.ok, true, "titulo valido debe desbloquear");
  await expectReject("titulo sin criterio", () => callFunction("unlockTitle", { titleName: "Titulo Imposible QA" }));

  const game1 = await callFunction("recordGameCompletion", { gameId: "telegraph_connectors" });
  const game2 = await callFunction("recordGameCompletion", { gameId: "telegraph_connectors" });
  assert.equal(game2.duplicate, true, "juego debe premiar una vez por dia");

  const challenge1 = await callFunction("completeChallenge", { challengeId: "challenge-qa" });
  const challenge2 = await callFunction("completeChallenge", { challengeId: "challenge-qa" });
  assert.equal(challenge2.duplicate, true, "desafio debe ser idempotente");

  const txSnap = await db.collection("pergaminTransactions").limit(20).get();
  const tx = txSnap.docs[0]?.data();
  const requiredFields = [
    "studentId", "courseId", "amount", "type", "reason", "source", "sourceId",
    "createdBy", "createdByRole", "createdAt", "balanceBefore", "balanceAfter", "idempotencyKey"
  ];
  requiredFields.forEach(field => assert.ok(field in tx, `transaccion debe incluir ${field}`));
  await runSecurityNegativeTests();

  console.log(JSON.stringify({
    ok: true,
    award1,
    finalStats: await getStats(),
    transactions: txSnap.size,
    securityNegativeTests: "ok"
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
