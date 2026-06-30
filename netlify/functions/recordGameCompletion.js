const crypto = require("node:crypto");
const { Timestamp } = require("firebase-admin/firestore");
const { db, FieldValue } = require("./_firebaseAdmin");
const { requireStudent } = require("./_auth");
const { HttpError, errorResponse, json, parseJsonBody, requirePost } = require("./_http");

const DEFAULT_STATS = {
  completedChallengesCount: 0,
  completedChallengeIds: [],
  unlockedTitles: [],
  currentTitle: "",
  pergaminsAvailable: 0,
  pergaminsTotalEarned: 0,
  pergaminsSpent: 0,
  pergaminTransactions: [],
  pergaminActionLedger: {},
  pergaminDailyLedger: {},
  ownedRewards: ["libro_historico_sepia"],
  lastPergaminReward: null
};

const GAME_REWARDS = Object.freeze({
  "telegraph-connectors": 20,
  "story-builder": 40,
  "story-whisper": 50,
  "error-hunters": 15,
  "spelling-duel": 25,
  "spelling-goal": 20,
  "spelling-meteorites": 25,
  "spelling-rescue": 25,
  "accent-pendulum": 25,
  "spelling-gunslinger": 25,
  "spelling-cowboy": 30,
  "spelling-ninja": 25,
  telegraph_connectors: 12,
  spelling_runes: 12,
  story_map: 15
});

function cleanGameId(value = "") {
  return String(value || "").trim();
}

function assertSafeGameId(gameId = "") {
  if (!gameId) throw new HttpError(400, "invalid-argument", "Falta juego.");
  if (!/^[a-z0-9_-]{2,80}$/.test(gameId)) {
    throw new HttpError(400, "invalid-argument", "GameId invalido.");
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeStats(data = {}) {
  const stats = { ...DEFAULT_STATS, ...data };
  stats.completedChallengeIds = Array.isArray(stats.completedChallengeIds) ? stats.completedChallengeIds : [];
  stats.unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  stats.ownedRewards = Array.isArray(stats.ownedRewards) ? stats.ownedRewards : [];
  if (!stats.ownedRewards.includes("libro_historico_sepia")) stats.ownedRewards.push("libro_historico_sepia");
  stats.pergaminTransactions = Array.isArray(stats.pergaminTransactions) ? stats.pergaminTransactions : [];
  stats.pergaminActionLedger = stats.pergaminActionLedger && typeof stats.pergaminActionLedger === "object" ? stats.pergaminActionLedger : {};
  stats.pergaminDailyLedger = stats.pergaminDailyLedger && typeof stats.pergaminDailyLedger === "object" ? stats.pergaminDailyLedger : {};
  stats.pergaminsAvailable = Math.max(0, Number(stats.pergaminsAvailable || 0));
  stats.pergaminsTotalEarned = Math.max(0, Number(stats.pergaminsTotalEarned || 0));
  stats.pergaminsSpent = Math.max(0, Number(stats.pergaminsSpent || 0));
  return stats;
}

function transactionIdFromKey(idempotencyKey) {
  return crypto.createHash("sha256").update(idempotencyKey).digest("hex").slice(0, 48);
}

function getCourseId(data = {}) {
  return String(data.courseId || data.course || data.curso || "").trim();
}

function rewardForGame(gameId) {
  if (!(gameId in GAME_REWARDS)) {
    throw new HttpError(404, "not-found", "Juego no existe o no esta activo.");
  }
  return GAME_REWARDS[gameId];
}

async function recordGameCompletion({ email, profile, gameId }, tx) {
  assertSafeGameId(gameId);
  const amount = rewardForGame(gameId);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(412, "failed-precondition", "Juego sin recompensa valida.");
  }

  const statsRef = db.doc(`studentStats/${email}`);
  const statsSnap = await tx.get(statsRef);
  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});
  const today = todayKey();
  const idempotencyKey = `gameComplete:${email}:${gameId}:${today}`;
  const transactionRef = db.doc(`pergaminTransactions/${transactionIdFromKey(idempotencyKey)}`);
  const existingTxSnap = await tx.get(transactionRef);

  if (existingTxSnap.exists || stats.pergaminActionLedger?.[idempotencyKey]) {
    const existing = existingTxSnap.exists ? existingTxSnap.data() || {} : {};
    return {
      ok: true,
      duplicate: true,
      gameId,
      amount: existing.amount || 0,
      balanceBefore: existing.balanceBefore ?? stats.pergaminsAvailable,
      balanceAfter: existing.balanceAfter ?? stats.pergaminsAvailable,
      transactionId: existingTxSnap.exists ? transactionRef.id : ""
    };
  }

  const balanceBefore = Number(stats.pergaminsAvailable || 0);
  const balanceAfter = balanceBefore + amount;
  const dayLedger = stats.pergaminDailyLedger?.[today] || {};

  stats.pergaminsAvailable = balanceAfter;
  stats.pergaminsTotalEarned = Number(stats.pergaminsTotalEarned || 0) + amount;
  stats.pergaminActionLedger = { ...(stats.pergaminActionLedger || {}), [idempotencyKey]: true };
  stats.pergaminDailyLedger = {
    ...(stats.pergaminDailyLedger || {}),
    [today]: {
      ...dayLedger,
      [gameId]: Number(dayLedger[gameId] || 0) + 1
    }
  };
  stats.lastUpdated = FieldValue.serverTimestamp();

  const transaction = {
    studentId: email,
    studentEmail: email,
    courseId: getCourseId(profile),
    amount,
    type: "earn",
    action: "recordGameCompletion",
    reason: "Juego educativo completado",
    source: "netlify-functions",
    sourceAction: "recordGameCompletion",
    sourceId: gameId,
    gameId,
    createdBy: email,
    createdByRole: "student",
    createdAt: Timestamp.now(),
    balanceBefore,
    balanceAfter,
    idempotencyKey
  };
  const compactTransaction = {
    id: transactionRef.id,
    ...transaction,
    createdAt: new Date().toISOString()
  };
  stats.pergaminTransactions = [compactTransaction, ...(stats.pergaminTransactions || [])].slice(0, 80);
  stats.lastPergaminReward = compactTransaction;

  tx.set(statsRef, stats, { merge: true });
  tx.create(transactionRef, transaction);

  return {
    ok: true,
    duplicate: false,
    gameId,
    amount,
    balanceBefore,
    balanceAfter,
    transactionId: transactionRef.id
  };
}

exports.handler = async function (event) {
  try {
    const methodResponse = requirePost(event);
    if (methodResponse) return methodResponse;

    const { email, profile } = await requireStudent(event);
    const body = parseJsonBody(event);
    const data = body.data && typeof body.data === "object" ? body.data : body;
    const gameId = cleanGameId(data.gameId);

    const result = await db.runTransaction((tx) => recordGameCompletion({ email, profile, gameId }, tx));
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
