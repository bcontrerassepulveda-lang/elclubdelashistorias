"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID || "cuentos-b4afc";
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const exportPath = process.env.FIRESTORE_EXPORT_PATH
  || path.join(os.homedir(), "firebase-exports", "cuentos-prod-stories-users.json");

if (!credentialPath) {
  throw new Error("Define GOOGLE_APPLICATION_CREDENTIALS con la ruta del service account JSON.");
}

if (process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Export bloqueado: no ejecutes lectura de produccion con FIRESTORE_EMULATOR_HOST activo.");
}

if (!getApps().length) {
  const serviceAccount = JSON.parse(fs.readFileSync(credentialPath, "utf8"));
  initializeApp({
    credential: cert(serviceAccount),
    projectId
  });
}

const db = getFirestore();

function serialize(value) {
  if (value == null) return value;
  if (value instanceof Timestamp) {
    return { __type: "timestamp", value: value.toDate().toISOString() };
  }
  if (value && typeof value.toDate === "function") {
    return { __type: "timestamp", value: value.toDate().toISOString() };
  }
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value === "object") {
    const out = {};
    Object.entries(value).forEach(([key, item]) => {
      out[key] = serialize(item);
    });
    return out;
  }
  return value;
}

async function exportCollection(name) {
  const snap = await db.collection(name).get();
  return snap.docs.map(doc => ({
    id: doc.id,
    data: serialize(doc.data() || {})
  }));
}

async function main() {
  const [users, stories] = await Promise.all([
    exportCollection("users"),
    exportCollection("stories")
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    projectId,
    collections: {
      users,
      stories
    }
  };

  fs.mkdirSync(path.dirname(exportPath), { recursive: true });
  fs.writeFileSync(exportPath, JSON.stringify(payload, null, 2), "utf8");

  console.log(JSON.stringify({
    ok: true,
    projectId,
    exportPath,
    users: users.length,
    stories: stories.length
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
