"use strict";

const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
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
  || process.env.FIREBASE_PROJECT_ID
  || firebaseConfigProjectId()
  || "cuentos-b4afc";

const isEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
const amount = Number(process.env.TEST_PERGAMIN_GRANT_AMOUNT || 500);
const todayKey = new Date().toISOString().slice(0, 10);
const grantKey = String(process.env.TEST_PERGAMIN_GRANT_KEY || todayKey).trim();
const allowRepeat = process.env.ALLOW_REPEAT_TEST_GRANT === "true";

if (!Number.isFinite(amount) || amount <= 0) {
  throw new Error("TEST_PERGAMIN_GRANT_AMOUNT debe ser un numero positivo.");
}

if (!grantKey) {
  throw new Error("TEST_PERGAMIN_GRANT_KEY no puede estar vacio.");
}

if (!isEmulator && !credentialPath) {
  throw new Error("Produccion bloqueada. Define GOOGLE_APPLICATION_CREDENTIALS.");
}

if (!getApps().length) {
  if (!isEmulator && credentialPath) {
    initializeApp({
      credential: cert(JSON.parse(fs.readFileSync(credentialPath, "utf8"))),
      projectId
    });
  } else {
    initializeApp({ projectId });
  }
}

const db = getFirestore();

function cleanText(value = "") {
  return String(value || "").trim();
}

function normalizeRole(role = "") {
  const value = cleanText(role).toLowerCase();
  if (["student", "estudiante", "alumno"].includes(value)) return "student";
  if (["teacher", "docente", "profesor"].includes(value)) return "teacher";
  if (["admin", "administrator", "administrador", "teacher_admin"].includes(value)) return "admin";
  return value;
}

function isStudentProfile(id, data = {}) {
  const email = cleanText(data.email || id).toLowerCase();
  const role = normalizeRole(data.role);
  if (role === "teacher" || role === "admin") return false;
  return role === "student" || email.endsWith("@cuentos.cl");
}

function safeTransactionId(email) {
  return `adminTestGrant_${email.replace(/[^a-zA-Z0-9]/g, "_")}_${grantKey.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function courseFromProfile(data = {}) {
  return cleanText(data.courseId || data.course || data.curso || "");
}

async function loadStudentProfiles() {
  const snap = await db.collection("users").get();
  return snap.docs
    .map(doc => ({ id: doc.id, data: doc.data() || {} }))
    .filter(({ id, data }) => isStudentProfile(id, data))
    .map(({ id, data }) => ({
      docId: id,
      email: cleanText(data.email || (String(id).includes("@") ? id : "")),
      name: cleanText(data.name || data.displayName || ""),
      courseId: courseFromProfile(data)
    }))
    .filter(profile => profile.email);
}

async function grantToStudent(profile) {
  const statsRef = db.collection("studentStats").doc(profile.email);
  const txRef = db.collection("pergaminTransactions").doc(safeTransactionId(profile.email));
  const idempotencyKey = `adminTestGrant:${profile.email}:${grantKey}`;

  return db.runTransaction(async transaction => {
    const existingTx = await transaction.get(txRef);
    if (existingTx.exists && !allowRepeat) {
      return {
        email: profile.email,
        status: "skipped-duplicate",
        transactionId: txRef.id
      };
    }

    const statsSnap = await transaction.get(statsRef);
    const stats = statsSnap.exists ? statsSnap.data() || {} : {};
    const balanceBefore = toNumber(stats.pergaminsAvailable);
    const totalBefore = toNumber(stats.pergaminsTotalEarned);
    const spent = toNumber(stats.pergaminsSpent);
    const balanceAfter = balanceBefore + amount;
    const totalAfter = totalBefore + amount;

    transaction.set(statsRef, {
      pergaminsAvailable: balanceAfter,
      pergaminsTotalEarned: totalAfter,
      pergaminsSpent: spent,
      lastUpdated: FieldValue.serverTimestamp(),
      testPergaminGrantAmount: amount,
      testPergaminGrantKey: grantKey,
      testPergaminGrantUpdatedAt: FieldValue.serverTimestamp()
    }, { merge: true });

    transaction.set(txRef, {
      studentId: profile.email,
      studentEmail: profile.email,
      courseId: profile.courseId,
      amount,
      type: "earn",
      action: "admin_test_grant",
      reason: "Bono de prueba para tienda y titulos",
      source: "admin-script",
      sourceId: `test-grant-${grantKey}`,
      createdBy: "admin-script",
      createdByRole: "admin",
      createdAt: FieldValue.serverTimestamp(),
      balanceBefore,
      balanceAfter,
      idempotencyKey
    }, { merge: false });

    return {
      email: profile.email,
      status: "granted",
      transactionId: txRef.id,
      balanceBefore,
      balanceAfter
    };
  });
}

async function main() {
  const profiles = await loadStudentProfiles();
  const results = [];

  for (const profile of profiles) {
    try {
      results.push(await grantToStudent(profile));
    } catch (error) {
      results.push({
        email: profile.email,
        status: "error",
        message: error.message
      });
    }
  }

  const counts = results.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  console.log(JSON.stringify({
    ok: !results.some(item => item.status === "error"),
    target: isEmulator ? "emulator" : "production",
    projectId,
    amount,
    grantKey,
    allowRepeat,
    studentsFound: profiles.length,
    counts,
    totalAdded: results.filter(item => item.status === "granted").length * amount,
    sample: results.slice(0, 10),
    errors: results.filter(item => item.status === "error")
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
