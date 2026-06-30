"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const recordUrl = `http://${netlifyHost}/.netlify/functions/recordGameCompletion`;

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

async function getAuthToken() {
  const payload = {
    email: studentEmail,
    password: studentPassword,
    returnSecureToken: true
  };
  let response = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  let json = await response.json();

  if (!response.ok && json.error?.message === "EMAIL_NOT_FOUND") {
    response = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, displayName: "QA Student" })
    });
    json = await response.json();
  }

  if (!response.ok || !json.idToken) {
    throw new Error(`No se pudo iniciar sesion en Auth Emulator: ${JSON.stringify(json)}`);
  }
  return json.idToken;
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
      pergaminsAvailable: 100,
      pergaminsTotalEarned: 100,
      pergaminsSpent: 0,
      ownedRewards: ["libro_historico_sepia"],
      unlockedTitles: [],
      completedChallengesCount: 0,
      completedChallengeIds: [],
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {}
    })
  ]);
}

async function callRecord(token, payload = {}) {
  const response = await fetch(recordUrl, {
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

async function transactionCount() {
  const snap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  return snap.size;
}

async function main() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST antes de correr pruebas.");
  }

  await resetFixture();
  const token = await getAuthToken();
  const beforeStats = await getStats();
  const beforeTransactions = await transactionCount();

  const missingToken = await callRecord("", { gameId: "telegraph-connectors" });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const empty = await callRecord(token, { gameId: "" });
  assert.equal(empty.response.status, 400, "gameId vacio debe rechazar");

  const unsafe = await callRecord(token, { gameId: "../hack<script>" });
  assert.equal(unsafe.response.status, 400, "gameId inseguro debe rechazar");

  const valid = await callRecord(token, {
    gameId: "telegraph-connectors",
    amount: 9999,
    reward: 9999,
    score: 999999,
    pergamins: 9999
  });
  assert.equal(valid.response.status, 200, "juego valido debe responder 200");
  assert.equal(valid.json.ok, true, "juego valido debe ser ok");
  assert.equal(valid.json.duplicate, false, "primera ejecucion no debe duplicar");
  assert.equal(valid.json.amount, 20, "monto debe salir del backend/catalogo");
  assert.equal(valid.json.balanceBefore, 100, "saldo inicial esperado");
  assert.equal(valid.json.balanceAfter, 120, "saldo final esperado");

  const duplicate = await callRecord(token, { gameId: "telegraph-connectors" });
  assert.equal(duplicate.response.status, 200, "duplicado diario debe responder 200");
  assert.equal(duplicate.json.duplicate, true, "segunda llamada debe ser duplicada");

  const afterStats = await getStats();
  const afterTransactions = await transactionCount();
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(Number(afterStats.pergaminsAvailable), 120, "saldo aumenta solo una vez");
  assert.equal(Number(afterStats.pergaminsTotalEarned), 120, "total ganado aumenta solo una vez");
  assert.equal(afterTransactions, beforeTransactions + 1, "solo debe crear una transaccion");
  assert.equal(afterStats.pergaminDailyLedger?.[today]?.["telegraph-connectors"], 1, "ledger diario debe registrar juego una vez");

  const txSnap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  const tx = txSnap.docs[0]?.data() || {};
  assert.equal(tx.gameId, "telegraph-connectors", "transaccion debe registrar gameId");
  assert.equal(tx.amount, 20, "transaccion debe registrar monto backend");
  assert.equal(tx.source, "netlify-functions", "source debe registrar Netlify");

  console.log(JSON.stringify({
    ok: true,
    missingTokenStatus: missingToken.response.status,
    emptyStatus: empty.response.status,
    unsafeStatus: unsafe.response.status,
    valid: valid.json,
    duplicate: duplicate.json,
    balanceBefore: beforeStats.pergaminsAvailable,
    balanceAfter: afterStats.pergaminsAvailable,
    totalEarnedBefore: beforeStats.pergaminsTotalEarned,
    totalEarnedAfter: afterStats.pergaminsTotalEarned,
    transactionsBefore: beforeTransactions,
    transactionsAfter: afterTransactions,
    dailyLedger: afterStats.pergaminDailyLedger?.[today] || {},
    transaction: {
      id: txSnap.docs[0]?.id || "",
      gameId: tx.gameId,
      amount: tx.amount,
      source: tx.source,
      balanceBefore: tx.balanceBefore,
      balanceAfter: tx.balanceAfter
    },
    tamperedAmountIgnored: valid.json.amount === 20
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
