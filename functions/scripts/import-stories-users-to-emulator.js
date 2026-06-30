"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID || "cuentos-b4afc";
const importPath = process.env.FIRESTORE_EXPORT_PATH
  || path.join(os.homedir(), "firebase-exports", "cuentos-prod-stories-users.json");

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Import bloqueado. Define FIRESTORE_EMULATOR_HOST para escribir solo en Emulator.");
}

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

function deserialize(value) {
  if (value == null) return value;
  if (Array.isArray(value)) return value.map(deserialize);
  if (typeof value === "object") {
    if (value.__type === "timestamp" && value.value) {
      return Timestamp.fromDate(new Date(value.value));
    }
    const out = {};
    Object.entries(value).forEach(([key, item]) => {
      out[key] = deserialize(item);
    });
    return out;
  }
  return value;
}

async function commitCollection(name, docs = []) {
  let written = 0;
  for (let offset = 0; offset < docs.length; offset += 400) {
    const batch = db.batch();
    docs.slice(offset, offset + 400).forEach(doc => {
      batch.set(db.collection(name).doc(doc.id), deserialize(doc.data || {}), { merge: true });
    });
    await batch.commit();
    written += Math.min(400, docs.length - offset);
  }
  return written;
}

async function main() {
  const payload = JSON.parse(fs.readFileSync(importPath, "utf8"));
  const users = payload.collections?.users || [];
  const stories = payload.collections?.stories || [];

  const usersWritten = await commitCollection("users", users);
  const storiesWritten = await commitCollection("stories", stories);

  console.log(JSON.stringify({
    ok: true,
    projectId,
    firestoreHost: process.env.FIRESTORE_EMULATOR_HOST,
    importPath,
    usersWritten,
    storiesWritten
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
