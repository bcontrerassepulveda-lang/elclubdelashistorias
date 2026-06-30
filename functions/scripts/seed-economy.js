"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

function firebaseConfigProjectId() {
  try {
    return JSON.parse(process.env.FIREBASE_CONFIG || "{}").projectId || "";
  } catch {
    return "";
  }
}

const isProductionSeed = process.argv.includes("--production");
const projectId = process.env.GCLOUD_PROJECT
  || process.env.GOOGLE_CLOUD_PROJECT
  || process.env.FIREBASE_PROJECT_ID
  || firebaseConfigProjectId()
  || "cuentos-b4afc";
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || "";

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  if (!isProductionSeed) {
    throw new Error("Define FIRESTORE_EMULATOR_HOST para sembrar solo en el emulador.");
  }
  if (process.env.ALLOW_PRODUCTION_ECONOMY_SEED !== "true"
    || process.env.CONFIRM_PRODUCTION_ECONOMY_SEED !== projectId) {
    throw new Error(`Seed de produccion bloqueado. Define ALLOW_PRODUCTION_ECONOMY_SEED=true y CONFIRM_PRODUCTION_ECONOMY_SEED=${projectId}.`);
  }
}

function initializeAdmin() {
  if (getApps().length) return;

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (clientEmail && privateKey) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, "\n")
      }),
      projectId
    });
    return;
  }

  if (credentialPath) {
    initializeApp({
      credential: cert(JSON.parse(fs.readFileSync(credentialPath, "utf8"))),
      projectId
    });
    return;
  }

  initializeApp({ projectId });
}

initializeAdmin();

const db = getFirestore();
const appRoot = path.resolve(__dirname, "..", "..");
const appJsPath = path.join(appRoot, "app.js");

const DEFAULT_TITLE_RULES = [
  [1, "Novato de las Historias"], [3, "Soñador Creativo"], [5, "Papel y Pluma"],
  [10, "Aprendiz de Escritor"], [15, "Narrador Valiente"], [20, "Creador de Aventuras"],
  [25, "Explorador de Mundos"], [30, "Tejedor de Tramas"], [35, "Guardián de Relatos"],
  [40, "Maestro de la Imaginación"], [45, "Autor Destacado"], [50, "Leyenda de las Historias"],
  [55, "Forjador de Personajes"], [60, "Arquitecto de Mundos"], [65, "Brújula de Aventuras"],
  [70, "Cronista del Curso"], [75, "Inventor de Destinos"], [80, "Guardián de la Biblioteca"],
  [85, "Voz de la Fantasía"], [90, "Embajador de Relatos"], [95, "Alquimista de Palabras"],
  [100, "Capitán de Historias"], [110, "Centinela de la Imaginación"], [120, "Sabio de los Cuentos"],
  [130, "Maestro de Travesías"], [140, "Heredero de Leyendas"], [150, "Soberano del Relato"],
  [165, "Creador de Universos"], [180, "Orfebre de Finales"], [200, "Leyenda Infinita"],
  [225, "Gran Maestro Narrador"], [250, "Inmortal de las Historias"]
];

const REQUIRED_STORE_REWARD_IDS = [
  "marco_basico",
  "marco_azul_creativo",
  "fondo_cuaderno",
  "fondo_biblioteca_magica",
  "libro_alto_contraste"
];

function extractStoreSnippet(source) {
  const start = source.indexOf("const KENNEY_CUBE_PETS");
  const end = source.indexOf("const PERGAMIN_LIMITS");
  if (start < 0 || end < 0 || end <= start) {
    throw new Error("No se pudo ubicar el catalogo de tienda en app.js");
  }
  return `${source.slice(start, end)}\nglobalThis.__CLUB_STORE_REWARDS__ = CLUB_STORE_REWARDS;`;
}

function loadStoreRewards() {
  const source = fs.readFileSync(appJsPath, "utf8");
  const sandbox = {};
  vm.runInNewContext(extractStoreSnippet(source), sandbox, {
    filename: "store-catalog-from-app.js",
    timeout: 3000
  });
  if (!Array.isArray(sandbox.__CLUB_STORE_REWARDS__)) {
    throw new Error("CLUB_STORE_REWARDS no se pudo extraer como arreglo");
  }
  return sandbox.__CLUB_STORE_REWARDS__;
}

function rarityFromPrice(price = 0) {
  if (price >= 300) return "legendary";
  if (price >= 180) return "epic";
  if (price >= 100) return "rare";
  if (price > 0) return "common";
  return "starter";
}

function normalizeReward(reward) {
  const price = Math.max(0, Number(reward.cost ?? reward.price ?? 0));
  return {
    id: reward.id,
    name: reward.name || reward.id,
    type: reward.category || reward.type || "reward",
    category: reward.category || reward.type || "reward",
    price,
    cost: price,
    asset: reward.asset || reward.modelAsset || "",
    modelAsset: reward.modelAsset || "",
    emoji: reward.emoji || "",
    description: reward.description || "",
    rarity: reward.rarity || rarityFromPrice(price),
    active: reward.isActive !== false && reward.active !== false,
    isActive: reward.isActive !== false && reward.active !== false,
    requiredTitle: reward.requiredTitle || "",
    requiredReward: reward.requiredReward || "",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    seededBy: "seed-economy"
  };
}

function assertRequiredStoreRewards(rewards) {
  const seededIds = new Set(rewards.map(reward => reward.id));
  const missingIds = REQUIRED_STORE_REWARD_IDS.filter(id => !seededIds.has(id));
  if (missingIds.length) {
    throw new Error(`Seed incompleto: faltan rewards reales de tienda: ${missingIds.join(", ")}`);
  }
}

function normalizeTitleRule([requiredCompletedChallenges, name]) {
  const id = `default-${requiredCompletedChallenges}`;
  return {
    id,
    name,
    requiredCompletedChallenges,
    criteria: {
      type: "completedChallenges",
      requiredCompletedChallenges
    },
    active: true,
    status: "active",
    reward: {
      type: "title",
      titleName: name
    },
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    seededBy: "seed-economy"
  };
}

async function commitBatches(collectionName, records) {
  let total = 0;
  for (let offset = 0; offset < records.length; offset += 400) {
    const batch = db.batch();
    records.slice(offset, offset + 400).forEach(record => {
      batch.set(db.collection(collectionName).doc(record.id), record, { merge: true });
    });
    await batch.commit();
    total += Math.min(400, records.length - offset);
  }
  return total;
}

async function main() {
  const rewards = loadStoreRewards().map(normalizeReward);
  assertRequiredStoreRewards(rewards);
  const titleRules = DEFAULT_TITLE_RULES.map(normalizeTitleRule);
  const rewardCount = await commitBatches("rewards", rewards);
  const titleCount = await commitBatches("titleRules", titleRules);
  console.log(JSON.stringify({
    ok: true,
    target: process.env.FIRESTORE_EMULATOR_HOST ? "emulator" : "production",
    projectId,
    rewards: rewardCount,
    titleRules: titleCount,
    requiredStoreRewardsPresent: REQUIRED_STORE_REWARD_IDS,
    rewardIds: rewards.map(reward => reward.id)
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
