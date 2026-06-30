"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const completeUrl = `http://${netlifyHost}/.netlify/functions/completeChallenge`;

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
    }),
    db.doc("challenges/netlify-challenge-valid").set({
      id: "netlify-challenge-valid",
      title: "Desafio Netlify Valido",
      status: "active",
      active: true,
      courseId: "QA-1A",
      rewardPergamins: 60,
      rewardTitle: "Titulo Challenge Netlify"
    }),
    db.doc("challenges/netlify-challenge-noreward").set({
      id: "netlify-challenge-noreward",
      title: "Desafio Netlify Sin Recompensa",
      status: "active",
      active: true,
      assignedCourses: ["QA-1A"],
      rewardPergamins: 0
    }),
    db.doc("challenges/netlify-challenge-inactive").set({
      id: "netlify-challenge-inactive",
      title: "Desafio Netlify Inactivo",
      status: "inactive",
      active: false,
      courseId: "QA-1A",
      rewardPergamins: 40
    }),
    db.doc("challenges/netlify-challenge-other-course").set({
      id: "netlify-challenge-other-course",
      title: "Desafio Netlify Otro Curso",
      status: "active",
      active: true,
      assignedCourses: ["QB-2B"],
      rewardPergamins: 40
    })
  ]);
}

async function callComplete(token, payload = {}) {
  const response = await fetch(completeUrl, {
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

  const missingToken = await callComplete("", { challengeId: "netlify-challenge-valid" });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const empty = await callComplete(token, { challengeId: "" });
  assert.equal(empty.response.status, 400, "challengeId vacio debe rechazar");

  const missing = await callComplete(token, { challengeId: "netlify-challenge-missing" });
  assert.equal(missing.response.status, 404, "desafio inexistente debe rechazar");

  const inactive = await callComplete(token, { challengeId: "netlify-challenge-inactive" });
  assert.equal(inactive.response.status, 412, "desafio inactivo debe rechazar");

  const otherCourse = await callComplete(token, { challengeId: "netlify-challenge-other-course" });
  assert.equal(otherCourse.response.status, 403, "desafio de otro curso debe rechazar");

  const valid = await callComplete(token, { challengeId: "netlify-challenge-valid", rewardPergamins: 9999 });
  assert.equal(valid.response.status, 200, "desafio valido debe responder 200");
  assert.equal(valid.json.ok, true, "desafio valido debe ser ok");
  assert.equal(valid.json.duplicate, false, "primera ejecucion no debe duplicar");
  assert.equal(valid.json.amount, 60, "monto enviado por cliente debe ignorarse");
  assert.equal(valid.json.balanceBefore, 100, "saldo inicial esperado");
  assert.equal(valid.json.balanceAfter, 160, "saldo despues esperado");

  const duplicate = await callComplete(token, { challengeId: "netlify-challenge-valid" });
  assert.equal(duplicate.response.status, 200, "duplicado debe responder 200");
  assert.equal(duplicate.json.duplicate, true, "segunda llamada debe ser duplicada");

  const noReward = await callComplete(token, { challengeId: "netlify-challenge-noreward" });
  assert.equal(noReward.response.status, 200, "desafio sin recompensa debe completar");
  assert.equal(noReward.json.amount, 0, "desafio sin recompensa no suma pergaminos");

  const afterStats = await getStats();
  const afterTransactions = await transactionCount();
  assert.equal(afterStats.completedChallengeIds.filter(id => id === "netlify-challenge-valid").length, 1, "desafio valido no debe duplicarse");
  assert.equal(afterStats.completedChallengeIds.filter(id => id === "netlify-challenge-noreward").length, 1, "desafio sin recompensa debe registrarse");
  assert.equal(afterStats.completedChallengesCount, 2, "contador aumenta solo por desafios nuevos");
  assert.equal(Number(afterStats.pergaminsAvailable), 160, "saldo aumenta solo una vez por recompensa");
  assert.equal(Number(afterStats.pergaminsTotalEarned), 160, "total ganado aumenta solo una vez");
  assert.equal(afterTransactions, beforeTransactions + 1, "solo desafio con recompensa crea transaccion");

  const txSnap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  const tx = txSnap.docs[0]?.data() || {};
  assert.equal(tx.challengeId, "netlify-challenge-valid", "transaccion debe registrar challengeId");
  assert.equal(tx.amount, 60, "transaccion debe registrar monto backend");

  console.log(JSON.stringify({
    ok: true,
    missingTokenStatus: missingToken.response.status,
    emptyStatus: empty.response.status,
    missingStatus: missing.response.status,
    inactiveStatus: inactive.response.status,
    otherCourseStatus: otherCourse.response.status,
    valid: valid.json,
    duplicate: duplicate.json,
    noReward: noReward.json,
    balanceBefore: beforeStats.pergaminsAvailable,
    balanceAfter: afterStats.pergaminsAvailable,
    completedChallengeIds: afterStats.completedChallengeIds,
    completedChallengesCount: afterStats.completedChallengesCount,
    transactionsBefore: beforeTransactions,
    transactionsAfter: afterTransactions,
    transaction: {
      id: txSnap.docs[0]?.id || "",
      challengeId: tx.challengeId,
      amount: tx.amount,
      source: tx.source,
      balanceBefore: tx.balanceBefore,
      balanceAfter: tx.balanceAfter
    }
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
