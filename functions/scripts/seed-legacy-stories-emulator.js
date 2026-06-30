"use strict";

const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");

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

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Seed legacy bloqueado. Define FIRESTORE_EMULATOR_HOST para usar solo Firestore Emulator.");
}

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

const qaEmail = "11111111-1@cuentos.cl";
const sameCourseEmail = "legacy.samecourse@cuentos.cl";
const otherCourseEmail = "legacy.othercourse@cuentos.cl";
const qaCourse = "QA-1A";
const otherCourse = "QA-2B";
const realLegacyStudents = [
  { email: "jhon.ceron@cuentos.cl", name: "JHON BRAYAN CERON SERRANO", rut: "44444444-4", courseId: qaCourse },
  { email: "jeleth.quijada@cuentos.cl", name: "JELETH MIA QUIJADA MEJIAS", rut: "55555555-5", courseId: qaCourse },
  { email: "luna.baeza@cuentos.cl", name: "LUNA VICTORIA BAEZA GARZON", rut: "66666666-6", courseId: qaCourse },
  { email: "violeta.giraldo@cuentos.cl", name: "VIOLETA GIRALDO BEDOYA", rut: "77777777-7", courseId: qaCourse },
  { email: "maira.romero@cuentos.cl", name: "MAIRA ALESSANDRA ROMERO POTES", rut: "88888888-8", courseId: qaCourse },
  { email: "javier.abreu@cuentos.cl", name: "JAVIER ALEXANDER ABREU DIAZ", rut: "99999999-9", courseId: qaCourse },
  { email: "jose.estrada@cuentos.cl", name: "JOSE EMMANUEL ESTRADA LOPEZ", rut: "10101010-1", courseId: qaCourse },
  { email: "jose.hidalgo@cuentos.cl", name: "JOSE DAVID HIDALGO GONZALEZ", rut: "20202020-2", courseId: qaCourse },
  { email: "catalina.valdes@cuentos.cl", name: "CATALINA IGNACIA VALDES ROJAS", rut: "30303030-3", courseId: qaCourse },
  { email: "melanie.moreno@cuentos.cl", name: "MELANIE LILIANA MORENO GONZALEZ", rut: "40404040-4", courseId: qaCourse },
  { email: "liz.baeza@cuentos.cl", name: "LIZ VIOLETA BAEZA GARZON", rut: "50505050-5", courseId: otherCourse }
];

function now() {
  return FieldValue.serverTimestamp();
}

function storyText(topic) {
  return [
    `Este es un cuento antiguo de prueba sobre ${topic}.`,
    "Fue creado para revisar que la biblioteca pueda leer documentos con formatos anteriores.",
    "La historia conserva su contenido original mientras la migracion completa campos tecnicos.",
    "Al final, el club descubre que ordenar los datos tambien ayuda a cuidar las historias."
  ].join(" ");
}

function baseStory(title, author) {
  const body = storyText(title.toLowerCase());
  return {
    title,
    body,
    content: body,
    author,
    ratingCount: 0,
    ratingSum: 0,
    votes: 0,
    comments: [],
    createdAt: Timestamp.fromDate(new Date("2026-06-01T12:00:00.000Z")),
    seededBy: "seed-legacy-stories-emulator"
  };
}

async function seedUsers() {
  const users = [
    {
      id: qaEmail,
      email: qaEmail,
      name: "QA Student",
      rut: "11111111-1",
      role: "student",
      active: true,
      disabled: false,
      courseId: qaCourse,
      course: qaCourse,
      curso: qaCourse
    },
    {
      id: sameCourseEmail,
      email: sameCourseEmail,
      name: "Legacy Same Course",
      rut: "22222222-2",
      role: "student",
      active: true,
      disabled: false,
      courseId: qaCourse,
      course: qaCourse,
      curso: qaCourse
    },
    {
      id: otherCourseEmail,
      email: otherCourseEmail,
      name: "Legacy Other Course",
      rut: "33333333-3",
      role: "student",
      active: true,
      disabled: false,
      courseId: otherCourse,
      course: otherCourse,
      curso: otherCourse
    }
  ].concat(realLegacyStudents.map(student => ({
    id: student.email,
    email: student.email,
    name: student.name,
    rut: student.rut,
    role: "student",
    active: true,
    disabled: false,
    courseId: student.courseId,
    course: student.courseId,
    curso: student.courseId
  })));

  const batch = db.batch();
  users.forEach(user => {
    batch.set(db.collection("users").doc(user.id), {
      ...user,
      updatedAt: now(),
      seededBy: "seed-legacy-stories-emulator"
    }, { merge: true });
  });
  await batch.commit();
  return users.length;
}

async function seedStories() {
  const realLegacyStories = [
    ["legacy-real-lampara-magica", "na lampara magica", "JHON BRAYAN CERON SERRANO", 12],
    ["legacy-real-casa-azul", "El espiritu de la casa azul", "JELETH MIA QUIJADA MEJIAS", 7],
    ["legacy-real-gata-luna", "La gata y la luna rosada", "LUNA VICTORIA BAEZA GARZON", 15],
    ["legacy-real-bella-bailarina", "la bella bailarina", "VIOLETA GIRALDO BEDOYA", 7],
    ["legacy-real-gato-ana", "el gato y Ana", "MAIRA ALESSANDRA ROMERO POTES", 9],
    ["legacy-real-princesa", "La princesa", "JAVIER ALEXANDER ABREU DIAZ", 8],
    ["legacy-real-hermano-hermana", "el hermano y la hermana", "JOSE EMMANUEL ESTRADA LOPEZ", 8],
    ["legacy-real-casa-bosque", "la casa del bosque", "JOSÉ DAVID HIDALGO GONZÁLEZ", 12],
    ["legacy-real-abuela-llaves", "la abuela y las llaves", "CATALINA IGNACIA VALDÉS ROJAS", 8],
    ["legacy-real-nina-pobre", "la nina pobre", "MELANIE LILIANA MORENO GONZALEZ", 0],
    ["legacy-real-otro-curso-terror", "La casa del terror", "LIZ VIOLETA BAEZA GARZON", 7],
    ["legacy-real-zero-warning", "Final alternativo de Caperucita Roja", "Zero", 0],
    ["legacy-real-docente-warning", "123", "Docente", 0]
  ].map(([id, title, author, votes]) => ({
    id,
    data: {
      ...baseStory(title, author),
      votes,
      ratingCount: votes,
      ratingSum: votes * 5
    }
  }));

  const stories = [
    {
      id: "legacy-compatible-course-author",
      data: {
        ...baseStory("Cuento nuevo compatible", "QA Student"),
        authorEmail: qaEmail,
        authorId: qaEmail,
        studentEmail: qaEmail,
        createdBy: qaEmail,
        userEmail: qaEmail,
        ownerEmail: qaEmail,
        courseId: qaCourse,
        course: qaCourse,
        curso: qaCourse,
        status: "published",
        published: true
      }
    },
    {
      id: "legacy-only-curso",
      data: {
        ...baseStory("Cuento legacy solo curso", "Autor Legacy Curso"),
        curso: qaCourse
      }
    },
    {
      id: "legacy-createdby-email",
      data: {
        ...baseStory("Cuento legacy createdBy", "Legacy Same Course"),
        createdBy: sameCourseEmail
      }
    },
    {
      id: "legacy-useremail",
      data: {
        ...baseStory("Cuento legacy userEmail", "QA Student"),
        userEmail: qaEmail
      }
    },
    {
      id: "legacy-other-course",
      data: {
        ...baseStory("Cuento de otro curso", "Legacy Other Course"),
        createdBy: otherCourseEmail
      }
    },
    {
      id: "legacy-insufficient-data",
      data: {
        ...baseStory("Cuento legacy sin datos suficientes", "Autor Desconocido")
      }
    }
  ].concat(realLegacyStories);

  const batch = db.batch();
  stories.forEach(story => {
    batch.set(db.collection("stories").doc(story.id), {
      ...story.data,
      updatedAt: now()
    }, { merge: true });
  });
  await batch.commit();
  return stories.length;
}

async function main() {
  const usersSeeded = await seedUsers();
  const storiesSeeded = await seedStories();

  console.log(JSON.stringify({
    ok: true,
    projectId,
    firestoreHost: process.env.FIRESTORE_EMULATOR_HOST,
    usersSeeded,
    storiesSeeded,
    storyIds: storiesSeeded
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
