"use strict";

const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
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
  || process.env.FIREBASE_PROJECT_ID
  || firebaseConfigProjectId()
  || "cuentos-b4afc";

const newPassword = process.env.NEW_STUDENT_PASSWORD || "club123";
const isEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST);
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
const createMissingAuthUsers = process.env.CREATE_MISSING_STUDENT_AUTH_USERS === "true";

if (newPassword.length < 6) {
  throw new Error("Firebase Auth exige claves de 6 caracteres o mas.");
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

const auth = getAuth();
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

async function loadStudentProfiles() {
  const snap = await db.collection("users").get();
  return snap.docs
    .map(doc => ({ id: doc.id, data: doc.data() || {} }))
    .filter(({ id, data }) => isStudentProfile(id, data))
    .map(({ id, data }) => ({
      docId: id,
      email: cleanText(data.email || (String(id).includes("@") ? id : "")),
      name: cleanText(data.name || data.displayName || "")
    }))
    .filter(profile => profile.email);
}

async function updateAuthPassword(profile) {
  try {
    const user = await auth.getUserByEmail(profile.email);
    await auth.updateUser(user.uid, {
      password: newPassword,
      disabled: false
    });
    return { email: profile.email, status: "updated" };
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      if (createMissingAuthUsers) {
        await auth.createUser({
          email: profile.email,
          password: newPassword,
          displayName: profile.name || profile.email,
          disabled: false,
          emailVerified: true
        });
        return { email: profile.email, status: "created-auth-user" };
      }
      return { email: profile.email, status: "missing-auth-user" };
    }
    return { email: profile.email, status: "error", message: error.message };
  }
}

async function markProfiles(profiles) {
  for (let offset = 0; offset < profiles.length; offset += 400) {
    const batch = db.batch();
    profiles.slice(offset, offset + 400).forEach(profile => {
      batch.set(db.collection("users").doc(profile.docId), {
        studentPasswordUpdatedAt: FieldValue.serverTimestamp(),
        studentPasswordPolicy: "shared-club123"
      }, { merge: true });
    });
    await batch.commit();
  }
}

async function main() {
  const profiles = await loadStudentProfiles();
  const results = [];

  for (const profile of profiles) {
    results.push(await updateAuthPassword(profile));
  }

  await markProfiles(profiles);

  const counts = results.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  console.log(JSON.stringify({
    ok: true,
    target: isEmulator ? "emulator" : "production",
    projectId,
    newPasswordLength: newPassword.length,
    createMissingAuthUsers,
    studentsFound: profiles.length,
    counts,
    missingAuthUsers: results.filter(item => item.status === "missing-auth-user").map(item => item.email),
    errors: results.filter(item => item.status === "error")
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
