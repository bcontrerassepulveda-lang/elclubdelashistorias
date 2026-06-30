"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const baseUrl = `http://${netlifyHost}/.netlify/functions`;
const studentEmail = "11111111-1@cuentos.cl";
const studentPassword = "123456";
const courseId = "QA-1A";

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

function storyText(prefix = "p", count = 90) {
  return Array.from({ length: count }, (_, index) => `${prefix}${index}`).join(" ");
}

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
      courseId,
      course: courseId
    }, { merge: true }),
    db.doc(`studentStats/${studentEmail}`).set({
      pergaminsAvailable: 100,
      pergaminsTotalEarned: 100,
      pergaminsSpent: 0,
      ownedRewards: ["libro_historico_sepia"],
      unlockedTitles: ["Novato de las Historias"],
      currentTitle: "Novato de las Historias",
      equippedTitle: "Novato de las Historias",
      completedChallengesCount: 3,
      completedChallengeIds: ["pre-a", "pre-b", "pre-c"],
      level: 5,
      xp: 420,
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {},
      mascotNames: {}
    }),
    db.doc("stories/integrated-story-valid").set({
      id: "integrated-story-valid",
      title: "Historia integrada valida",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId,
      course: courseId,
      status: "published",
      body: storyText("palabra", 90)
    }),
    db.doc("stories/integrated-story-reported").set({
      id: "integrated-story-reported",
      title: "Historia integrada reportada",
      authorEmail: studentEmail,
      authorId: studentEmail,
      courseId,
      course: courseId,
      status: "published",
      reported: true,
      body: storyText("reporte", 90)
    }),
    db.doc("rewards/integrated-frame").set({
      id: "integrated-frame",
      name: "Marco Integrado",
      type: "frame",
      category: "frame",
      price: 50,
      cost: 50,
      active: true,
      isActive: true
    }),
    db.doc("rewards/integrated-background-not-owned").set({
      id: "integrated-background-not-owned",
      name: "Fondo Integrado No Comprado",
      type: "background",
      category: "background",
      price: 80,
      cost: 80,
      active: true,
      isActive: true
    }),
    db.doc("titleRules/integrated-title-valid").set({
      id: "integrated-title-valid",
      name: "Titulo Integrado",
      requiredCompletedChallenges: 3,
      criteria: {
        type: "completedChallenges",
        requiredCompletedChallenges: 3,
        requiredChallengeIds: ["pre-a", "pre-b"]
      },
      active: true,
      status: "active",
      reward: { type: "title", titleName: "Titulo Integrado" }
    }),
    db.doc("titleRules/integrated-title-impossible").set({
      id: "integrated-title-impossible",
      name: "Titulo Integrado Imposible",
      requiredCompletedChallenges: 99,
      criteria: {
        type: "completedChallenges",
        requiredCompletedChallenges: 99
      },
      active: true,
      status: "active",
      reward: { type: "title", titleName: "Titulo Integrado Imposible" }
    }),
    db.doc("challenges/integrated-challenge-reward").set({
      id: "integrated-challenge-reward",
      title: "Desafio Integrado Con Recompensa",
      status: "active",
      active: true,
      courseId,
      rewardPergamins: 60,
      rewardTitle: "Titulo Challenge Integrado"
    }),
    db.doc("challenges/integrated-challenge-noreward").set({
      id: "integrated-challenge-noreward",
      title: "Desafio Integrado Sin Recompensa",
      status: "active",
      active: true,
      assignedCourses: [courseId],
      rewardPergamins: 0
    })
  ]);
}

async function callFunction(name, token, payload = {}) {
  const response = await fetch(`${baseUrl}/${name}`, {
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

async function getTransactions() {
  const snap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function main() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST antes de correr pruebas.");
  }

  await resetFixture();
  const token = await getAuthToken();
  const initialStats = await getStats();

  const missingToken = await callFunction("awardPergamins", "", {
    source: "publishStory",
    sourceId: "integrated-story-valid"
  });
  assert.equal(missingToken.response.status, 401, "token ausente debe rechazar");

  const award = await callFunction("awardPergamins", token, {
    source: "publishStory",
    sourceId: "integrated-story-valid",
    amount: 9999
  });
  assert.equal(award.response.status, 200, "award valido debe responder 200");
  assert.equal(award.json.amount, 40, "award debe calcular monto backend");
  assert.equal(award.json.balanceBefore, 100, "award saldo inicial");
  assert.equal(award.json.balanceAfter, 140, "award saldo final");

  const awardDuplicate = await callFunction("awardPergamins", token, {
    source: "publishStory",
    sourceId: "integrated-story-valid"
  });
  assert.equal(awardDuplicate.json.duplicate, true, "award duplicado debe ser idempotente");

  const awardReported = await callFunction("awardPergamins", token, {
    source: "publishStory",
    sourceId: "integrated-story-reported"
  });
  assert.equal(awardReported.response.status, 412, "cuento reportado debe rechazar");

  const purchase = await callFunction("purchaseReward", token, {
    rewardId: "integrated-frame",
    price: 1
  });
  assert.equal(purchase.response.status, 200, "compra valida debe responder 200");
  assert.equal(purchase.json.price, 50, "compra debe ignorar precio cliente");
  assert.equal(purchase.json.balanceBefore, 140, "compra saldo inicial");
  assert.equal(purchase.json.balanceAfter, 90, "compra saldo final");

  const purchaseDuplicate = await callFunction("purchaseReward", token, { rewardId: "integrated-frame" });
  assert.equal(purchaseDuplicate.response.status, 409, "compra duplicada debe rechazar");

  const equipReward = await callFunction("equipReward", token, { rewardId: "integrated-frame" });
  assert.equal(equipReward.response.status, 200, "equipReward propio debe responder 200");
  assert.equal(equipReward.json.balanceBefore, 90, "equipReward no cambia saldo");
  assert.equal(equipReward.json.balanceAfter, 90, "equipReward no cambia saldo final");

  const equipNotOwned = await callFunction("equipReward", token, { rewardId: "integrated-background-not-owned" });
  assert.equal(equipNotOwned.response.status, 403, "equipReward no comprado debe rechazar");

  const unlockTitle = await callFunction("unlockTitle", token, { titleRuleId: "integrated-title-valid" });
  assert.equal(unlockTitle.response.status, 200, "unlockTitle valido debe responder 200");
  assert.equal(unlockTitle.json.duplicate, false, "primer unlock no debe duplicar");

  const unlockDuplicate = await callFunction("unlockTitle", token, { titleRuleId: "integrated-title-valid" });
  assert.equal(unlockDuplicate.response.status, 200, "unlock duplicado puede responder 200");
  assert.equal(unlockDuplicate.json.duplicate, true, "unlock duplicado debe marcar duplicate");

  const unlockImpossible = await callFunction("unlockTitle", token, { titleRuleId: "integrated-title-impossible" });
  assert.equal(unlockImpossible.response.status, 412, "titulo imposible debe rechazar");

  const equipTitle = await callFunction("equipTitle", token, { titleName: "Titulo Integrado" });
  assert.equal(equipTitle.response.status, 200, "equipTitle desbloqueado debe responder 200");

  const equipLockedTitle = await callFunction("equipTitle", token, { titleName: "Titulo Bloqueado" });
  assert.equal(equipLockedTitle.response.status, 403, "equipTitle bloqueado debe rechazar");

  const completeReward = await callFunction("completeChallenge", token, {
    challengeId: "integrated-challenge-reward",
    rewardPergamins: 9999
  });
  assert.equal(completeReward.response.status, 200, "completeChallenge con recompensa debe responder 200");
  assert.equal(completeReward.json.amount, 60, "completeChallenge debe ignorar monto cliente");
  assert.equal(completeReward.json.balanceBefore, 90, "completeChallenge saldo inicial");
  assert.equal(completeReward.json.balanceAfter, 150, "completeChallenge saldo final");

  const completeDuplicate = await callFunction("completeChallenge", token, { challengeId: "integrated-challenge-reward" });
  assert.equal(completeDuplicate.response.status, 200, "completeChallenge duplicado responde 200");
  assert.equal(completeDuplicate.json.duplicate, true, "completeChallenge duplicado debe marcar duplicate");

  const completeNoReward = await callFunction("completeChallenge", token, { challengeId: "integrated-challenge-noreward" });
  assert.equal(completeNoReward.response.status, 200, "completeChallenge sin recompensa debe responder 200");
  assert.equal(completeNoReward.json.amount, 0, "desafio sin recompensa no suma");
  assert.equal(completeNoReward.json.transactionId, "", "desafio sin recompensa no crea transaccion");

  const game = await callFunction("recordGameCompletion", token, {
    gameId: "telegraph-connectors",
    amount: 9999
  });
  assert.equal(game.response.status, 200, "recordGameCompletion valido debe responder 200");
  assert.equal(game.json.amount, 20, "recordGameCompletion debe calcular monto backend");
  assert.equal(game.json.balanceBefore, 150, "juego saldo inicial");
  assert.equal(game.json.balanceAfter, 170, "juego saldo final");

  const gameDuplicate = await callFunction("recordGameCompletion", token, { gameId: "telegraph-connectors" });
  assert.equal(gameDuplicate.response.status, 200, "juego duplicado debe responder 200");
  assert.equal(gameDuplicate.json.duplicate, true, "juego duplicado diario debe marcar duplicate");

  const finalStats = await getStats();
  const transactions = await getTransactions();
  const today = new Date().toISOString().slice(0, 10);
  const completedIds = finalStats.completedChallengeIds || [];
  const uniqueCompletedIds = [...new Set(completedIds)];

  assert.equal(Number(finalStats.pergaminsAvailable), 170, "saldo final esperado");
  assert.equal(Number(finalStats.pergaminsTotalEarned), 220, "total ganado esperado");
  assert.equal(Number(finalStats.pergaminsSpent), 50, "total gastado esperado");
  assert.ok((finalStats.ownedRewards || []).includes("integrated-frame"), "reward comprado debe estar en ownedRewards");
  assert.equal(finalStats.equippedFrame, "integrated-frame", "reward equipado esperado");
  assert.ok((finalStats.unlockedTitles || []).includes("Titulo Integrado"), "titulo desbloqueado esperado");
  assert.ok((finalStats.unlockedTitles || []).includes("Titulo Challenge Integrado"), "titulo de desafio esperado");
  assert.equal(finalStats.currentTitle, "Titulo Integrado", "titulo equipado esperado");
  assert.equal(finalStats.equippedTitle, "Titulo Integrado", "alias equippedTitle esperado");
  assert.deepEqual(completedIds, uniqueCompletedIds, "completedChallengeIds no debe duplicar");
  assert.ok(completedIds.includes("integrated-challenge-reward"), "desafio con recompensa debe estar completo");
  assert.ok(completedIds.includes("integrated-challenge-noreward"), "desafio sin recompensa debe estar completo");
  assert.equal(Number(finalStats.completedChallengesCount), 5, "contador de desafios esperado");
  assert.equal(finalStats.pergaminDailyLedger?.[today]?.["telegraph-connectors"], 1, "ledger diario de juego esperado");
  assert.equal(transactions.length, 4, "cantidad total de transacciones esperada");

  const transactionSources = transactions.map(tx => tx.action || tx.sourceAction || tx.source).sort();
  assert.deepEqual(transactionSources, [
    "completeChallenge",
    "purchaseReward",
    "recordGameCompletion",
    "publishStory"
  ].sort(), "transacciones esperadas por fuente");

  console.log(JSON.stringify({
    ok: true,
    functionsTested: [
      "awardPergamins",
      "purchaseReward",
      "equipReward",
      "unlockTitle",
      "equipTitle",
      "completeChallenge",
      "recordGameCompletion"
    ],
    security: {
      missingTokenStatus: missingToken.response.status,
      awardTamperedAmountIgnored: award.json.amount === 40,
      purchaseTamperedPriceIgnored: purchase.json.price === 50,
      challengeTamperedAmountIgnored: completeReward.json.amount === 60,
      gameTamperedAmountIgnored: game.json.amount === 20
    },
    idempotency: {
      awardDuplicate: awardDuplicate.json.duplicate,
      unlockDuplicate: unlockDuplicate.json.duplicate,
      completeChallengeDuplicate: completeDuplicate.json.duplicate,
      gameDuplicate: gameDuplicate.json.duplicate
    },
    balances: {
      initial: initialStats.pergaminsAvailable,
      final: finalStats.pergaminsAvailable,
      totalEarned: finalStats.pergaminsTotalEarned,
      totalSpent: finalStats.pergaminsSpent
    },
    rewards: {
      ownedRewards: finalStats.ownedRewards,
      equippedFrame: finalStats.equippedFrame
    },
    titles: {
      unlockedTitles: finalStats.unlockedTitles,
      currentTitle: finalStats.currentTitle,
      equippedTitle: finalStats.equippedTitle
    },
    challenges: {
      completedChallengeIds: finalStats.completedChallengeIds,
      completedChallengesCount: finalStats.completedChallengesCount
    },
    games: {
      dailyLedger: finalStats.pergaminDailyLedger?.[today] || {}
    },
    transactions: {
      count: transactions.length,
      sources: transactionSources
    }
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
