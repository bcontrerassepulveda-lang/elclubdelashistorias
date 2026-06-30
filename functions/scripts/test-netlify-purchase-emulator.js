"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const purchaseUrl = `http://${netlifyHost}/.netlify/functions/purchaseReward`;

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
    db.doc("rewards/netlify-reward-cheap").set({
      id: "netlify-reward-cheap",
      name: "Reward Netlify Barata",
      type: "frame",
      category: "frame",
      price: 50,
      cost: 50,
      active: true,
      isActive: true
    }),
    db.doc("rewards/netlify-reward-expensive").set({
      id: "netlify-reward-expensive",
      name: "Reward Netlify Cara",
      type: "frame",
      category: "frame",
      price: 9999,
      cost: 9999,
      active: true,
      isActive: true
    }),
    db.doc("rewards/netlify-reward-inactive").set({
      id: "netlify-reward-inactive",
      name: "Reward Netlify Inactiva",
      type: "frame",
      category: "frame",
      price: 20,
      cost: 20,
      active: false,
      isActive: false
    })
  ]);
}

async function callPurchase(token, payload = {}) {
  const response = await fetch(purchaseUrl, {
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

  const missingToken = await callPurchase("", { rewardId: "netlify-reward-cheap" });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const purchase1 = await callPurchase(token, {
    rewardId: "netlify-reward-cheap",
    price: 1,
    amount: 1,
    balanceAfter: 99999
  });
  assert.equal(purchase1.response.status, 200, "compra valida debe responder 200");
  assert.equal(purchase1.json.ok, true, "compra valida debe ser ok");
  assert.equal(purchase1.json.price, 50, "precio enviado por cliente debe ignorarse");
  assert.equal(purchase1.json.amount, -50, "monto debe salir del precio Firestore");
  assert.equal(purchase1.json.balanceBefore, 200, "saldo inicial esperado");
  assert.equal(purchase1.json.balanceAfter, 150, "saldo final esperado");

  const statsAfterPurchase = await getStats();
  assert.equal(Number(statsAfterPurchase.pergaminsAvailable), 150, "saldo debe descontar 50");
  assert.equal(Number(statsAfterPurchase.pergaminsSpent), 50, "gasto debe aumentar 50");
  assert.ok(statsAfterPurchase.ownedRewards.includes("netlify-reward-cheap"), "ownedRewards debe incluir reward comprado");

  const duplicate = await callPurchase(token, { rewardId: "netlify-reward-cheap" });
  assert.equal(duplicate.response.status, 409, "compra duplicada debe rechazar");
  const statsAfterDuplicate = await getStats();
  assert.equal(Number(statsAfterDuplicate.pergaminsAvailable), 150, "duplicado no debe descontar saldo");

  const expensive = await callPurchase(token, { rewardId: "netlify-reward-expensive" });
  assert.equal(expensive.response.status, 412, "compra sin saldo debe rechazar");

  const missing = await callPurchase(token, { rewardId: "netlify-reward-missing" });
  assert.equal(missing.response.status, 404, "reward inexistente debe rechazar");

  const inactive = await callPurchase(token, { rewardId: "netlify-reward-inactive" });
  assert.equal(inactive.response.status, 412, "reward inactivo debe rechazar");

  const txSnap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  assert.equal(txSnap.size, 1, "debe crear una sola transaccion");
  const tx = txSnap.docs[0].data();
  [
    "studentEmail", "type", "action", "amount", "balanceBefore", "balanceAfter",
    "rewardId", "createdAt", "source", "idempotencyKey"
  ].forEach(field => assert.ok(field in tx, `transaccion debe incluir ${field}`));
  assert.equal(tx.source, "netlify-functions", "source debe identificar Netlify");
  assert.equal(tx.amount, -50, "transaccion debe registrar gasto");
  assert.equal(tx.rewardId, "netlify-reward-cheap", "transaccion debe registrar rewardId");

  console.log(JSON.stringify({
    ok: true,
    initialBalance: 200,
    finalBalance: statsAfterDuplicate.pergaminsAvailable,
    missingTokenStatus: missingToken.response.status,
    purchase: purchase1.json,
    duplicateStatus: duplicate.response.status,
    expensiveStatus: expensive.response.status,
    missingRewardStatus: missing.response.status,
    inactiveRewardStatus: inactive.response.status,
    priceTamperingIgnored: purchase1.json.price === 50 && purchase1.json.amount === -50,
    ownedRewards: statsAfterDuplicate.ownedRewards,
    transactions: txSnap.size,
    transaction: {
      id: txSnap.docs[0].id,
      studentEmail: tx.studentEmail,
      type: tx.type,
      action: tx.action,
      amount: tx.amount,
      rewardId: tx.rewardId,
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
