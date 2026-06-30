"use strict";

const { initializeApp, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

function firebaseConfigProjectId() {
  try {
    return JSON.parse(process.env.FIREBASE_CONFIG || "{}").projectId || "";
  } catch {
    return "";
  }
}

const projectId = process.env.GCLOUD_PROJECT
  || process.env.GOOGLE_CLOUD_PROJECT
  || firebaseConfigProjectId()
  || "cuentos-b4afc";

const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST || "";
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "";

if (!firestoreHost || !authHost) {
  throw new Error("Seed QA bloqueado. Define FIRESTORE_EMULATOR_HOST y FIREBASE_AUTH_EMULATOR_HOST para usar solo emuladores.");
}

if (!getApps().length) initializeApp({ projectId });

const auth = getAuth();
const db = getFirestore();

const qaEmail = "qa.student@example.cl";
const qaPassword = "Test123456!";
const qaRut = "11111111-1";
const appLoginEmail = `${qaRut}@cuentos.cl`;
const appLoginPassword = "club123";
const courseId = "QA-1A";

async function upsertAuthUser(email, password, displayName) {
  try {
    const user = await auth.getUserByEmail(email);
    await auth.updateUser(user.uid, {
      email,
      password,
      displayName,
      disabled: false,
      emailVerified: true
    });
    return { email, uid: user.uid, action: "updated" };
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    const user = await auth.createUser({
      email,
      password,
      displayName,
      disabled: false,
      emailVerified: true
    });
    return { email, uid: user.uid, action: "created" };
  }
}

function studentProfile(email, name, rut = "") {
  return {
    email,
    name,
    rut,
    role: "student",
    active: true,
    disabled: false,
    courseId,
    course: courseId,
    curso: courseId,
    updatedAt: FieldValue.serverTimestamp(),
    seededBy: "seed-qa-student"
  };
}

function studentStats() {
  return {
    pergaminsAvailable: 180,
    pergaminsTotalEarned: 260,
    pergaminsSpent: 80,
    ownedRewards: [
      "libro_historico_sepia",
      "marco_bosque_encantado",
      "fondo_biblioteca_magica"
    ],
    unlockedTitles: [
      "Novato de las Historias",
      "Sonador Creativo",
      "Papel y Pluma"
    ],
    completedChallengesCount: 5,
    completedChallengeIds: [
      "qa-story-structure",
      "qa-connectors",
      "qa-vocabulary",
      "qa-revision",
      "qa-reading"
    ],
    challengeProgress: {
      "qa-story-structure": 1,
      "qa-connectors": 1,
      "qa-vocabulary": 1,
      "qa-revision": 1,
      "qa-reading": 1
    },
    equippedTitle: "Papel y Pluma",
    currentTitle: "Papel y Pluma",
    level: 5,
    xp: 420,
    publishedStoriesCount: 3,
    oracleUsesCount: 2,
    totalVotesReceived: 8,
    forgedCharactersCount: 3,
    forgedHeroesCount: 2,
    forgedVillainsCount: 1,
    commentsMadeCount: 6,
    commentsReceivedCount: 4,
    ratingsGivenCount: 5,
    ratedStoryIds: ["qa-story-1", "qa-story-2"],
    pergaminTransactions: [],
    pergaminActionLedger: {},
    pergaminDailyLedger: {},
    equippedFrame: "marco_bosque_encantado",
    equippedBackground: "fondo_biblioteca_magica",
    equippedWritingDesk: "",
    equippedBadges: [],
    equippedTitleEffect: "",
    equippedMascot: "",
    equippedMagicBook: "libro_historico_sepia",
    mascotNames: {},
    lastPergaminReward: null,
    lastUpdated: FieldValue.serverTimestamp(),
    seededBy: "seed-qa-student"
  };
}

function storyBody() {
  return [
    "La aprendiz del club encontro una puerta escondida detras de la biblioteca.",
    "Antes de abrirla, reviso sus notas, ordeno sus ideas y penso en el problema del cuento.",
    "Luego uso conectores para unir cada escena: primero observo, despues pregunto y finalmente escribio una solucion.",
    "Su historia mostro personajes claros, un conflicto interesante y un cierre esperanzador para todo el curso."
  ].join(" ");
}

async function seedChallenges() {
  const records = [
    {
      id: "qa-story-structure",
      title: "Ordena tu aventura",
      description: "Escribe un cuento con inicio, conflicto y final.",
      type: "stories_published",
      target: 3,
      skill: "Estructura narrativa",
      status: "active",
      active: true,
      assignedCourses: [courseId],
      courseId,
      rewardPergamins: 60,
      rewardTitle: "Papel y Pluma"
    },
    {
      id: "qa-connectors",
      title: "Puentes de palabras",
      description: "Usa conectores para que tus ideas avancen con claridad.",
      type: "comments_made",
      target: 6,
      skill: "Coherencia y conectores",
      status: "active",
      active: true,
      assignedCourses: [courseId],
      courseId,
      rewardPergamins: 40
    },
    {
      id: "qa-vocabulary",
      title: "Palabras brillantes",
      description: "Incorpora vocabulario preciso en tus relatos.",
      type: "keyword",
      keyword: "biblioteca",
      target: 1,
      skill: "Vocabulario",
      status: "active",
      active: true,
      assignedCourses: [courseId],
      courseId,
      rewardPergamins: 30
    }
  ];

  const batch = db.batch();
  records.forEach(record => {
    batch.set(db.collection("challenges").doc(record.id), {
      ...record,
      updatedAt: FieldValue.serverTimestamp(),
      seededBy: "seed-qa-student"
    }, { merge: true });
  });
  await batch.commit();
  return records.length;
}

async function seedStories(email, name) {
  const records = [
    {
      id: "qa-story-1",
      title: "La puerta de las palabras",
      body: storyBody(),
      author: name,
      authorId: email,
      authorEmail: email,
      courseId,
      course: courseId,
      curso: courseId,
      status: "published",
      published: true,
      ratingCount: 4,
      ratingSum: 18,
      comments: [
        {
          author: "QA Teacher",
          authorId: "qa.teacher@example.cl",
          authorRole: "teacher",
          text: "Buen avance en la estructura del relato.",
          createdAt: new Date().toISOString()
        }
      ]
    },
    {
      id: "qa-story-2",
      title: "El mapa del bosque lector",
      body: `${storyBody()} ${storyBody()}`,
      author: name,
      authorId: email,
      authorEmail: email,
      courseId,
      course: courseId,
      curso: courseId,
      status: "published",
      published: true,
      ratingCount: 4,
      ratingSum: 17,
      comments: []
    }
  ];

  const batch = db.batch();
  records.forEach(record => {
    batch.set(db.collection("stories").doc(record.id), {
      ...record,
      updatedAt: FieldValue.serverTimestamp(),
      seededBy: "seed-qa-student"
    }, { merge: true });
  });
  await batch.commit();
  return records.length;
}

async function main() {
  const authUsers = await Promise.all([
    upsertAuthUser(qaEmail, qaPassword, "QA Student"),
    upsertAuthUser(appLoginEmail, appLoginPassword, "QA Student")
  ]);

  await Promise.all([
    db.collection("users").doc(qaEmail).set(studentProfile(qaEmail, "QA Student"), { merge: true }),
    db.collection("users").doc(appLoginEmail).set(studentProfile(appLoginEmail, "QA Student", qaRut), { merge: true }),
    db.collection("courses").doc(courseId).set({
      id: courseId,
      name: "Curso QA 1A",
      label: "QA-1A",
      courseId,
      active: true,
      updatedAt: FieldValue.serverTimestamp(),
      seededBy: "seed-qa-student"
    }, { merge: true }),
    db.collection("studentStats").doc(qaEmail).set(studentStats(), { merge: true }),
    db.collection("studentStats").doc(appLoginEmail).set(studentStats(), { merge: true })
  ]);

  const [challengeCount, storyCount] = await Promise.all([
    seedChallenges(),
    seedStories(appLoginEmail, "QA Student")
  ]);

  console.log(JSON.stringify({
    ok: true,
    target: "emulator",
    projectId,
    firestoreHost,
    authHost,
    requiredQaUser: {
      email: qaEmail,
      password: qaPassword
    },
    appLoginUser: {
      rut: qaRut,
      email: appLoginEmail,
      password: appLoginPassword
    },
    authUsers,
    courseId,
    documents: {
      users: [qaEmail, appLoginEmail],
      studentStats: [qaEmail, appLoginEmail],
      challenges: challengeCount,
      stories: storyCount
    }
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
