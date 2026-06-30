"use strict";

const assert = require("node:assert/strict");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "cuentos-b4afc";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const netlifyHost = process.env.NETLIFY_DEV_HOST || "localhost:8888";
const baseUrl = `http://${netlifyHost}/.netlify/functions`;
const studentEmail = "11111111-1@cuentos.cl";
const otherEmail = "otro.estudiante@cuentos.cl";
const studentPassword = "123456";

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
    db.doc(`users/${otherEmail}`).set({
      email: otherEmail,
      name: "Otro Estudiante",
      role: "student",
      active: true,
      courseId: "QA-1A",
      course: "QA-1A"
    }, { merge: true }),
    db.doc(`studentStats/${studentEmail}`).set({
      pergaminsAvailable: 180,
      pergaminsTotalEarned: 260,
      pergaminsSpent: 80,
      ownedRewards: ["libro_historico_sepia", "decor-badge-owned"],
      unlockedTitles: ["Novato de las Historias", "Titulo Decorado"],
      currentTitle: "Novato de las Historias",
      equippedTitle: "Novato de las Historias",
      equippedTitleEffect: "",
      completedChallengesCount: 2,
      completedChallengeIds: ["a", "b"],
      pergaminTransactions: [],
      pergaminActionLedger: {},
      pergaminDailyLedger: {}
    }),
    db.doc("rewards/decor-badge-owned").set({
      id: "decor-badge-owned",
      name: "Insignia Decorada",
      type: "title_effect",
      category: "title_effect",
      price: 20,
      cost: 20,
      emoji: "🏅",
      active: true,
      isActive: true
    }),
    db.doc("stories/decor-story-email").set({
      id: "decor-story-email",
      title: "Cuento por email",
      author: "QA Student",
      authorEmail: studentEmail,
      authorId: "legacy-rut",
      status: "published",
      authorDecoration: {
        equippedTitle: "Antiguo",
        equippedBadgeId: "",
        equippedBadgeName: "",
        equippedBadgeIcon: ""
      }
    }),
    db.doc("stories/decor-story-author-id").set({
      id: "decor-story-author-id",
      title: "Cuento por authorId",
      author: "QA Student",
      authorId: studentEmail,
      status: "published"
    }),
    db.doc("stories/decor-story-other").set({
      id: "decor-story-other",
      title: "Cuento ajeno",
      author: "Otro Estudiante",
      authorEmail: otherEmail,
      authorId: otherEmail,
      status: "published",
      authorDecoration: {
        equippedTitle: "No tocar",
        equippedBadgeId: "otro",
        equippedBadgeName: "Otra",
        equippedBadgeIcon: "❌"
      }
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

async function getStory(id) {
  const snap = await db.doc(`stories/${id}`).get();
  return snap.data() || {};
}

async function transactionCount() {
  const snap = await db.collection("pergaminTransactions")
    .where("studentId", "==", studentEmail)
    .get();
  return snap.size;
}

function assertStoryDecoration(story, expected) {
  assert.equal(story.authorDecoration?.equippedTitle, expected.equippedTitle, `${story.id} titulo esperado`);
  assert.equal(story.authorDecoration?.equippedBadgeId, expected.equippedBadgeId, `${story.id} badge id esperado`);
  assert.equal(story.authorDecoration?.equippedBadgeName, expected.equippedBadgeName, `${story.id} badge name esperado`);
  assert.equal(story.authorDecoration?.equippedBadgeIcon, expected.equippedBadgeIcon, `${story.id} badge icon esperado`);
}

async function main() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST antes de correr pruebas.");
  }

  await resetFixture();
  const token = await getAuthToken();
  const beforeStats = await getStats();
  const beforeTransactions = await transactionCount();

  const equipTitle = await callFunction("equipTitle", token, { titleName: "Titulo Decorado" });
  assert.equal(equipTitle.response.status, 200, "equipTitle debe responder 200");
  assert.ok(equipTitle.json.updatedStories >= 2, "equipTitle debe actualizar al menos los cuentos propios fixture");

  const emailStoryAfterTitle = await getStory("decor-story-email");
  const authorIdStoryAfterTitle = await getStory("decor-story-author-id");
  const otherStoryAfterTitle = await getStory("decor-story-other");
  assertStoryDecoration(emailStoryAfterTitle, {
    equippedTitle: "Titulo Decorado",
    equippedBadgeId: "",
    equippedBadgeName: "",
    equippedBadgeIcon: ""
  });
  assertStoryDecoration(authorIdStoryAfterTitle, {
    equippedTitle: "Titulo Decorado",
    equippedBadgeId: "",
    equippedBadgeName: "",
    equippedBadgeIcon: ""
  });
  assert.equal(otherStoryAfterTitle.authorDecoration?.equippedTitle, "No tocar", "cuento ajeno no debe cambiar con titulo");

  const equipBadge = await callFunction("equipReward", token, { rewardId: "decor-badge-owned" });
  assert.equal(equipBadge.response.status, 200, "equipReward insignia debe responder 200");
  assert.ok(equipBadge.json.updatedStories >= 2, "equipReward insignia debe actualizar al menos los cuentos propios fixture");

  const emailStoryAfterBadge = await getStory("decor-story-email");
  const authorIdStoryAfterBadge = await getStory("decor-story-author-id");
  const otherStoryAfterBadge = await getStory("decor-story-other");
  const expectedDecoration = {
    equippedTitle: "Titulo Decorado",
    equippedBadgeId: "decor-badge-owned",
    equippedBadgeName: "Insignia Decorada",
    equippedBadgeIcon: "🏅"
  };
  assertStoryDecoration(emailStoryAfterBadge, expectedDecoration);
  assertStoryDecoration(authorIdStoryAfterBadge, expectedDecoration);
  assert.equal(emailStoryAfterBadge.authorTitle, "Titulo Decorado", "authorTitle legacy debe actualizarse");
  assert.equal(emailStoryAfterBadge.authorEquippedTitleEffect, "decor-badge-owned", "badge legacy debe actualizarse");
  assert.equal(otherStoryAfterBadge.authorDecoration?.equippedTitle, "No tocar", "cuento ajeno no debe cambiar con insignia");
  assert.equal(otherStoryAfterBadge.authorDecoration?.equippedBadgeId, "otro", "badge ajeno no debe cambiar");

  const afterStats = await getStats();
  const afterTransactions = await transactionCount();
  assert.equal(Number(afterStats.pergaminsAvailable), Number(beforeStats.pergaminsAvailable), "equipar no modifica saldo");
  assert.equal(Number(afterStats.pergaminsSpent), Number(beforeStats.pergaminsSpent), "equipar no modifica gasto");
  assert.equal(Number(afterStats.pergaminsTotalEarned), Number(beforeStats.pergaminsTotalEarned), "equipar no modifica total ganado");
  assert.equal(afterTransactions, beforeTransactions, "decoracion no crea pergaminTransactions");

  console.log(JSON.stringify({
    ok: true,
    authorFieldsSupported: ["authorEmail", "authorId", "studentEmail", "createdBy", "userEmail", "ownerEmail"],
    equipTitle: {
      status: equipTitle.response.status,
      updatedStories: equipTitle.json.updatedStories
    },
    equipBadge: {
      status: equipBadge.response.status,
      updatedStories: equipBadge.json.updatedStories
    },
    balanceBefore: beforeStats.pergaminsAvailable,
    balanceAfter: afterStats.pergaminsAvailable,
    transactionsBefore: beforeTransactions,
    transactionsAfter: afterTransactions,
    sampleDecoration: emailStoryAfterBadge.authorDecoration,
    otherStoryUnchanged: otherStoryAfterBadge.authorDecoration
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
