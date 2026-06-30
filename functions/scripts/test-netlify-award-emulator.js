"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();
const awardUrl = `http://${netlifyHost}/.netlify/functions/awardPergamins`;

async function getAuthToken() {
  const response = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: studentEmail,
      password: studentPassword,
      returnSecureToken: true
    })
  });
  const json = await response.json();
  if (!response.ok || !json.idToken) {
    throw new Error(`No se pudo iniciar sesion en Auth Emulator: ${JSON.stringify(json)}`);
  }
  return json.idToken;
}

function storyText(prefix = "palabra", count = 90) {
  return Array.from({ length: count }, (_, index) => `${prefix}${index}`).join(" ");
}

async function deleteStudentTransactions() {
  const snap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  if (snap.empty) return 0;
  const batch = db.batch();
  snap.docs.forEach(doc => batch.delete(doc.ref));
  await batch.commit();
  return snap.size;
}

async function resetFixture() {
  await deleteStudentTransactions();
  await Promise.all([
    db.doc(`users/${studentEmail}`).set({
      email: studentEmail,
      name: "QA Student",
      role: "student",
      active: true,
      courseId: "QA-1A",
      course: "QA-1A"
    }, { merge: true }),
    db.doc(`studentStats/${studentEmail}`).set({
      pergaminsAvailable: 200,
      pergaminsTotalEarned: 200,
      pergaminsSpent: 0,
      ownedRewards: ["libro_historico_sepia"],
      unlockedTitles: [],
      completedChallengesCount: 0,
      completedChallengeIds: [],
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {}
    }),
    db.doc("stories/netlify-award-valid").set({
      id: "netlify-award-valid",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId: "QA-1A",
      course: "QA-1A",
      status: "published",
      body: storyText("aventura", 90)
    }),
    db.doc("stories/netlify-award-reported").set({
      id: "netlify-award-reported",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId: "QA-1A",
      course: "QA-1A",
      status: "published",
      reported: true,
      body: storyText("bosque", 90)
    })
  ]);
}

async function callAward(token, payload = {}) {
  const response = await fetch(awardUrl, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ data: payload })
  });
  const json = await response.json();
  return { response, json };
}

async function getStats() {
  const snap = await db.doc(`studentStats/${studentEmail}`).get();
  return snap.data() || {};
}

async function main() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST antes de correr pruebas.");
  }

  await resetFixture();
  const token = await getAuthToken();

  const missingToken = await callAward("", { source: "publishStory", sourceId: "netlify-award-valid" });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const award1 = await callAward(token, {
    source: "publishStory",
    sourceId: "netlify-award-valid",
    amount: 9999
  });
  assert.equal(award1.response.status, 200, "award valido debe responder 200");
  assert.equal(award1.json.ok, true, "award valido debe ser ok");
  assert.equal(award1.json.duplicate, false, "primer award no debe duplicar");
  assert.equal(award1.json.amount, 40, "cantidad enviada por cliente debe ignorarse");
  assert.equal(award1.json.balanceBefore, 200, "saldo inicial esperado");
  assert.equal(award1.json.balanceAfter, 240, "saldo despues esperado");
  assert.ok(award1.json.transactionId, "debe devolver transactionId");

  const award2 = await callAward(token, {
    source: "publishStory",
    sourceId: "netlify-award-valid",
    amount: 9999
  });
  assert.equal(award2.response.status, 200, "award idempotente debe responder 200");
  assert.equal(award2.json.duplicate, true, "segundo award debe ser duplicado");
  assert.equal(award2.json.balanceAfter, 240, "duplicado no debe cambiar saldo");
  assert.equal(award2.json.transactionId, award1.json.transactionId, "duplicado debe apuntar a misma transaccion");

  const reported = await callAward(token, {
    source: "publishStory",
    sourceId: "netlify-award-reported"
  });
  assert.equal(reported.response.status, 412, "cuento reportado debe rechazar");
  assert.equal(reported.json.ok, false, "cuento reportado no debe ser ok");

  const stats = await getStats();
  assert.equal(Number(stats.pergaminsAvailable), 240, "saldo final debe ser 240");
  assert.equal(Number(stats.pergaminsTotalEarned), 240, "total ganado debe subir solo una vez");
  assert.equal(stats.pergaminTransactions?.length, 1, "stats debe guardar una transaccion compacta");

  const txSnap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  assert.equal(txSnap.size, 1, "debe crear una sola pergaminTransactions");
  const tx = txSnap.docs[0].data();
  [
    "studentId", "courseId", "amount", "type", "reason", "source", "sourceId",
    "createdBy", "createdByRole", "createdAt", "balanceBefore", "balanceAfter", "idempotencyKey"
  ].forEach(field => assert.ok(field in tx, `transaccion debe incluir ${field}`));

  console.log(JSON.stringify({
    ok: true,
    missingTokenStatus: missingToken.response.status,
    award1: award1.json,
    award2: award2.json,
    reportedStatus: reported.response.status,
    finalBalance: stats.pergaminsAvailable,
    transactions: txSnap.size,
    transaction: {
      id: txSnap.docs[0].id,
      amount: tx.amount,
      source: tx.source,
      sourceId: tx.sourceId,
      balanceBefore: tx.balanceBefore,
      balanceAfter: tx.balanceAfter
    }
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
