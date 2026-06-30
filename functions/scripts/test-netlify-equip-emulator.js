"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const equipRewardUrl = `http://${netlifyHost}/.netlify/functions/equipReward`;
const equipTitleUrl = `http://${netlifyHost}/.netlify/functions/equipTitle`;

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
      ownedRewards: [
        "libro_historico_sepia",
        "netlify-frame-owned",
        "netlify-mascot-owned"
      ],
      unlockedTitles: [
        "Novato de las Historias",
        "Papel y Pluma"
      ],
      currentTitle: "",
      equippedTitle: "",
      completedChallengesCount: 2,
      completedChallengeIds: [],
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {},
      mascotNames: {}
    }),
    db.doc("rewards/netlify-frame-owned").set({
      id: "netlify-frame-owned",
      name: "Marco Netlify Propio",
      type: "frame",
      category: "frame",
      price: 50,
      active: true,
      isActive: true
    }),
    db.doc("rewards/netlify-mascot-owned").set({
      id: "netlify-mascot-owned",
      name: "Mascota Netlify Propia",
      type: "mascot",
      category: "mascot",
      price: 70,
      active: true,
      isActive: true
    }),
    db.doc("rewards/netlify-bg-not-owned").set({
      id: "netlify-bg-not-owned",
      name: "Fondo Netlify No Comprado",
      type: "background",
      category: "background",
      price: 80,
      active: true,
      isActive: true
    }),
    db.doc("rewards/netlify-frame-inactive").set({
      id: "netlify-frame-inactive",
      name: "Marco Netlify Inactivo",
      type: "frame",
      category: "frame",
      price: 40,
      active: false,
      isActive: false
    })
  ]);
}

async function callFunction(url, token, payload = {}) {
  const response = await fetch(url, {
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

  const missingRewardToken = await callFunction(equipRewardUrl, "", { rewardId: "netlify-frame-owned" });
  assert.equal(missingRewardToken.response.status, 401, "equipReward sin token debe rechazar");

  const equipFrame = await callFunction(equipRewardUrl, token, { rewardId: "netlify-frame-owned" });
  assert.equal(equipFrame.response.status, 200, "equipReward propio debe responder 200");
  assert.equal(equipFrame.json.ok, true, "equipReward propio debe ser ok");
  assert.equal(equipFrame.json.equipped, "netlify-frame-owned", "debe equipar reward propio");

  const equipMascot = await callFunction(equipRewardUrl, token, {
    rewardId: "netlify-mascot-owned",
    mascotName: "Luna QA"
  });
  assert.equal(equipMascot.response.status, 200, "mascota propia debe equiparse");

  const notOwned = await callFunction(equipRewardUrl, token, { rewardId: "netlify-bg-not-owned" });
  assert.equal(notOwned.response.status, 403, "reward no comprado debe rechazar");

  const missingReward = await callFunction(equipRewardUrl, token, { rewardId: "netlify-reward-missing" });
  assert.equal(missingReward.response.status, 404, "reward inexistente debe rechazar");

  const inactiveReward = await callFunction(equipRewardUrl, token, { rewardId: "netlify-frame-inactive" });
  assert.equal(inactiveReward.response.status, 412, "reward inactivo debe rechazar");

  const unsafeMascotName = await callFunction(equipRewardUrl, token, {
    rewardId: "netlify-mascot-owned",
    mascotName: "<script>"
  });
  assert.equal(unsafeMascotName.response.status, 400, "nombre de mascota inseguro debe rechazar");

  const missingTitleToken = await callFunction(equipTitleUrl, "", { titleName: "Papel y Pluma" });
  assert.equal(missingTitleToken.response.status, 401, "equipTitle sin token debe rechazar");

  const emptyTitle = await callFunction(equipTitleUrl, token, { titleName: "" });
  assert.equal(emptyTitle.response.status, 400, "titulo vacio debe rechazar");

  const equipTitle = await callFunction(equipTitleUrl, token, { titleName: "Papel y Pluma" });
  assert.equal(equipTitle.response.status, 200, "titulo desbloqueado debe equiparse");
  assert.equal(equipTitle.json.ok, true, "equipTitle debe ser ok");

  const lockedTitle = await callFunction(equipTitleUrl, token, { titleName: "Titulo No Desbloqueado" });
  assert.equal(lockedTitle.response.status, 403, "titulo no desbloqueado debe rechazar");

  const afterStats = await getStats();
  const afterTransactions = await transactionCount();
  assert.equal(Number(afterStats.pergaminsAvailable), Number(beforeStats.pergaminsAvailable), "equipar no modifica saldo disponible");
  assert.equal(Number(afterStats.pergaminsSpent), Number(beforeStats.pergaminsSpent), "equipar no modifica gasto");
  assert.equal(Number(afterStats.pergaminsTotalEarned), Number(beforeStats.pergaminsTotalEarned), "equipar no modifica total ganado");
  assert.deepEqual(afterStats.unlockedTitles, beforeStats.unlockedTitles, "equipTitle no debe modificar unlockedTitles");
  assert.equal(afterTransactions, beforeTransactions, "equipar no crea pergaminTransactions");
  assert.equal(afterStats.equippedFrame, "netlify-frame-owned", "debe persistir equippedFrame");
  assert.equal(afterStats.equippedMascot, "netlify-mascot-owned", "debe persistir equippedMascot");
  assert.equal(afterStats.mascotNames?.["netlify-mascot-owned"], "Luna QA", "debe persistir mascotName seguro");
  assert.equal(afterStats.currentTitle, "Papel y Pluma", "debe persistir currentTitle");
  assert.equal(afterStats.equippedTitle, "Papel y Pluma", "debe persistir equippedTitle alias");

  console.log(JSON.stringify({
    ok: true,
    equipReward: {
      missingTokenStatus: missingRewardToken.response.status,
      ownStatus: equipFrame.response.status,
      notOwnedStatus: notOwned.response.status,
      missingStatus: missingReward.response.status,
      inactiveStatus: inactiveReward.response.status,
      unsafeMascotNameStatus: unsafeMascotName.response.status
    },
    equipTitle: {
      missingTokenStatus: missingTitleToken.response.status,
      emptyStatus: emptyTitle.response.status,
      unlockedStatus: equipTitle.response.status,
      lockedStatus: lockedTitle.response.status
    },
    balanceBefore: beforeStats.pergaminsAvailable,
    balanceAfter: afterStats.pergaminsAvailable,
    pergaminsSpentBefore: beforeStats.pergaminsSpent,
    pergaminsSpentAfter: afterStats.pergaminsSpent,
    transactionsBefore: beforeTransactions,
    transactionsAfter: afterTransactions,
    equipped: {
      frame: afterStats.equippedFrame,
      mascot: afterStats.equippedMascot,
      mascotName: afterStats.mascotNames?.["netlify-mascot-owned"],
      title: afterStats.currentTitle,
      equippedTitle: afterStats.equippedTitle
    },
    unlockedTitlesUnchanged: JSON.stringify(afterStats.unlockedTitles) === JSON.stringify(beforeStats.unlockedTitles)
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
