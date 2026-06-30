"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const unlockTitleUrl = `http://${netlifyHost}/.netlify/functions/unlockTitle`;

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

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

async function resetFixture() {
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
      pergaminsAvailable: 180,
      pergaminsTotalEarned: 260,
      pergaminsSpent: 80,
      ownedRewards: ["libro_historico_sepia"],
      unlockedTitles: ["Novato de las Historias"],
      currentTitle: "Novato de las Historias",
      equippedTitle: "Novato de las Historias",
      completedChallengesCount: 3,
      completedChallengeIds: ["qa-a", "qa-b", "qa-c"],
      level: 5,
      xp: 420,
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {}
    }),
    db.doc("titleRules/netlify-title-valid").set({
      id: "netlify-title-valid",
      name: "Titulo Netlify Valido",
      requiredCompletedChallenges: 3,
      criteria: {
        type: "completedChallenges",
        requiredCompletedChallenges: 3,
        requiredChallengeIds: ["qa-a", "qa-b"]
      },
      active: true,
      status: "active",
      reward: { type: "title", titleName: "Titulo Netlify Valido" }
    }),
    db.doc("titleRules/netlify-title-impossible").set({
      id: "netlify-title-impossible",
      name: "Titulo Netlify Imposible",
      requiredCompletedChallenges: 99,
      criteria: {
        type: "completedChallenges",
        requiredCompletedChallenges: 99
      },
      active: true,
      status: "active",
      reward: { type: "title", titleName: "Titulo Netlify Imposible" }
    }),
    db.doc("titleRules/netlify-title-inactive").set({
      id: "netlify-title-inactive",
      name: "Titulo Netlify Inactivo",
      requiredCompletedChallenges: 1,
      criteria: {
        type: "completedChallenges",
        requiredCompletedChallenges: 1
      },
      active: false,
      status: "inactive",
      reward: { type: "title", titleName: "Titulo Netlify Inactivo" }
    })
  ]);
}

async function callUnlock(token, payload = {}) {
  const response = await fetch(unlockTitleUrl, {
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
  const beforeTitleCount = beforeStats.unlockedTitles.length;

  const missingToken = await callUnlock("", { titleRuleId: "netlify-title-valid" });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const emptyRule = await callUnlock(token, {});
  assert.equal(emptyRule.response.status, 400, "titleRule faltante debe rechazar");

  const missingRule = await callUnlock(token, { titleRuleId: "netlify-title-missing" });
  assert.equal(missingRule.response.status, 404, "regla inexistente debe rechazar");

  const inactiveRule = await callUnlock(token, { titleRuleId: "netlify-title-inactive" });
  assert.equal(inactiveRule.response.status, 412, "regla inactiva debe rechazar");

  const valid = await callUnlock(token, { titleRuleId: "netlify-title-valid", completedChallengesCount: 999 });
  assert.equal(valid.response.status, 200, "titulo valido debe desbloquear");
  assert.equal(valid.json.ok, true, "titulo valido debe ser ok");
  assert.equal(valid.json.duplicate, false, "primer desbloqueo no debe ser duplicado");
  assert.equal(valid.json.titleName, "Titulo Netlify Valido", "debe usar titulo de la regla");

  const duplicate = await callUnlock(token, { titleRuleId: "netlify-title-valid" });
  assert.equal(duplicate.response.status, 200, "titulo duplicado puede responder 200");
  assert.equal(duplicate.json.duplicate, true, "titulo duplicado debe marcar duplicate");

  const impossible = await callUnlock(token, { titleRuleId: "netlify-title-impossible" });
  assert.equal(impossible.response.status, 412, "titulo imposible debe rechazar");

  const afterStats = await getStats();
  const afterTransactions = await transactionCount();

  assert.equal(afterStats.unlockedTitles.filter(title => title === "Titulo Netlify Valido").length, 1, "titulo valido no debe duplicarse");
  assert.equal(afterStats.unlockedTitles.length, beforeTitleCount + 1, "unlockedTitles aumenta solo en el caso valido");
  assert.equal(Number(afterStats.pergaminsAvailable), Number(beforeStats.pergaminsAvailable), "saldo disponible no debe cambiar");
  assert.equal(Number(afterStats.pergaminsSpent), Number(beforeStats.pergaminsSpent), "pergaminsSpent no debe cambiar");
  assert.equal(afterTransactions, beforeTransactions, "no debe crear transacciones economicas");

  console.log(JSON.stringify({
    ok: true,
    missingTokenStatus: missingToken.response.status,
    emptyRuleStatus: emptyRule.response.status,
    missingRuleStatus: missingRule.response.status,
    inactiveRuleStatus: inactiveRule.response.status,
    valid: valid.json,
    duplicate: duplicate.json,
    impossibleStatus: impossible.response.status,
    unlockedTitlesBefore: beforeStats.unlockedTitles,
    unlockedTitlesAfter: afterStats.unlockedTitles,
    balanceBefore: beforeStats.pergaminsAvailable,
    balanceAfter: afterStats.pergaminsAvailable,
    pergaminsSpentBefore: beforeStats.pergaminsSpent,
    pergaminsSpentAfter: afterStats.pergaminsSpent,
    transactionsBefore: beforeTransactions,
    transactionsAfter: afterTransactions
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
