"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID || "cuentos-b4afc";
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const exportPath = process.env.FIRESTORE_ECONOMY_EXPORT_PATH
  || path.join(os.homedir(), "firebase-exports", "cuentos-prod-economy.json");

if (!credentialPath) {
  throw new Error("Define GOOGLE_APPLICATION_CREDENTIALS con la ruta del service account JSON.");
}

if (process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Export bloqueado: no ejecutes lectura de produccion con FIRESTORE_EMULATOR_HOST activo.");
}

if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(fs.readFileSync(credentialPath, "utf8"))),
    projectId
  });
}

const db = getFirestore();

function serialize(value) {
  if (value == null) return value;
  if (value instanceof Timestamp || typeof value.toDate === "function") {
    return { __type: "timestamp", value: value.toDate().toISOString() };
  }
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, serialize(item)]));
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
  const [
    studentStats,
    pergaminTransactions,
    rewards,
    titleRules
  ] = await Promise.all([
    exportCollection("studentStats"),
    exportCollection("pergaminTransactions"),
    exportCollection("rewards"),
    exportCollection("titleRules")
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    projectId,
    collections: {
      studentStats,
      pergaminTransactions,
      rewards,
      titleRules
    }
  };

  fs.mkdirSync(path.dirname(exportPath), { recursive: true });
  fs.writeFileSync(exportPath, JSON.stringify(payload, null, 2), "utf8");

  console.log(JSON.stringify({
    ok: true,
    projectId,
    exportPath,
    studentStats: studentStats.length,
    pergaminTransactions: pergaminTransactions.length,
    rewards: rewards.length,
    titleRules: titleRules.length
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
