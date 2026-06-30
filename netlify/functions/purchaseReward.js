const crypto = require("node:crypto");
const { Timestamp } = require("firebase-admin/firestore");
const { db, FieldValue } = require("./_firebaseAdmin");
const { requireStudent } = require("./_auth");
const { HttpError, errorResponse, json, parseJsonBody, requirePost } = require("./_http");

const DEFAULT_STATS = {
  completedChallengesCount: 0,
  completedChallengeIds: [],
  unlockedTitles: [],
  publishedStoriesCount: 0,
  oracleUsesCount: 0,
  totalVotesReceived: 0,
  commentsMadeCount: 0,
  commentsReceivedCount: 0,
  ratingsGivenCount: 0,
  ratedStoryIds: [],
  challengeProgress: {},
  currentTitle: "",
  pergaminsAvailable: 0,
  pergaminsTotalEarned: 0,
  pergaminsSpent: 0,
  pergaminTransactions: [],
  pergaminActionLedger: {},
  pergaminDailyLedger: {},
  ownedRewards: ["libro_historico_sepia"],
  equippedFrame: "",
  equippedBackground: "",
  equippedWritingDesk: "",
  equippedBadges: [],
  equippedTitleEffect: "",
  equippedMascot: "",
  equippedMagicBook: "libro_historico_sepia",
  mascotNames: {},
  lastPergaminReward: null
};

function cleanId(value = "") {
  return String(value || "").trim();
}

function normalizeStats(data = {}) {
  const stats = { ...DEFAULT_STATS, ...data };
  stats.completedChallengeIds = Array.isArray(stats.completedChallengeIds) ? stats.completedChallengeIds : [];
  stats.unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  stats.ratedStoryIds = Array.isArray(stats.ratedStoryIds) ? stats.ratedStoryIds : [];
  stats.ownedRewards = Array.isArray(stats.ownedRewards) ? stats.ownedRewards : [];
  if (!stats.ownedRewards.includes("libro_historico_sepia")) stats.ownedRewards.push("libro_historico_sepia");
  stats.pergaminTransactions = Array.isArray(stats.pergaminTransactions) ? stats.pergaminTransactions : [];
  stats.pergaminActionLedger = stats.pergaminActionLedger && typeof stats.pergaminActionLedger === "object" ? stats.pergaminActionLedger : {};
  stats.pergaminDailyLedger = stats.pergaminDailyLedger && typeof stats.pergaminDailyLedger === "object" ? stats.pergaminDailyLedger : {};
  stats.challengeProgress = stats.challengeProgress && typeof stats.challengeProgress === "object" ? stats.challengeProgress : {};
  stats.pergaminsAvailable = Math.max(0, Number(stats.pergaminsAvailable || 0));
  stats.pergaminsTotalEarned = Math.max(0, Number(stats.pergaminsTotalEarned || 0));
  stats.pergaminsSpent = Math.max(0, Number(stats.pergaminsSpent || 0));
  return stats;
}

function transactionIdFromKey(idempotencyKey) {
  return crypto.createHash("sha256").update(idempotencyKey).digest("hex").slice(0, 48);
}

function getCourseId(data = {}) {
  return cleanId(data.courseId || data.course || data.curso || "");
}

async function purchaseReward({ email, profile, rewardId }, tx) {
  const rewardRef = db.doc(`rewards/${rewardId}`);
  const statsRef = db.doc(`studentStats/${email}`);
  const rewardSnap = await tx.get(rewardRef);
  if (!rewardSnap.exists) throw new HttpError(404, "not-found", "Recompensa no existe en Firestore.");

  const reward = rewardSnap.data() || {};
  if (reward.active === false || reward.isActive === false) {
    throw new HttpError(412, "failed-precondition", "Recompensa inactiva.");
  }

  const price = Number(reward.price ?? reward.cost ?? 0);
  if (!Number.isFinite(price) || price <= 0) {
    throw new HttpError(412, "failed-precondition", "Recompensa sin precio valido.");
  }

  const statsSnap = await tx.get(statsRef);
  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});
  if (stats.ownedRewards.includes(rewardId)) {
    throw new HttpError(409, "already-exists", "Recompensa ya comprada.");
  }
  if (reward.requiredTitle && !stats.unlockedTitles.includes(reward.requiredTitle)) {
    throw new HttpError(412, "failed-precondition", "Titulo requerido no desbloqueado.");
  }
  if (reward.requiredReward && !stats.ownedRewards.includes(reward.requiredReward)) {
    throw new HttpError(412, "failed-precondition", "Recompensa previa requerida.");
  }

  const balanceBefore = Number(stats.pergaminsAvailable || 0);
  if (balanceBefore < price) throw new HttpError(412, "failed-precondition", "Saldo insuficiente.");

  const idempotencyKey = `purchaseReward:${email}:${rewardId}`;
  const transactionRef = db.doc(`pergaminTransactions/${transactionIdFromKey(idempotencyKey)}`);
  const existingTxSnap = await tx.get(transactionRef);
  if (existingTxSnap.exists) {
    throw new HttpError(409, "already-exists", "Recompensa ya comprada.");
  }

  const balanceAfter = balanceBefore - price;
  stats.pergaminsAvailable = balanceAfter;
  stats.pergaminsSpent = Number(stats.pergaminsSpent || 0) + price;
  stats.ownedRewards = [...new Set([...(stats.ownedRewards || []), rewardId])];
  stats.pergaminActionLedger = { ...(stats.pergaminActionLedger || {}), [idempotencyKey]: true };

  const transaction = {
    studentId: email,
    studentEmail: email,
    courseId: getCourseId(profile),
    amount: -price,
    type: "spend",
    action: "purchaseReward",
    reason: `Compra de recompensa: ${reward.name || rewardId}`,
    source: "netlify-functions",
    sourceAction: "purchaseReward",
    sourceId: rewardId,
    rewardId,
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
  stats.lastUpdated = FieldValue.serverTimestamp();

  tx.set(statsRef, stats, { merge: true });
  tx.create(transactionRef, transaction);

  return {
    ok: true,
    duplicate: false,
    rewardId,
    price,
    amount: -price,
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
    const rewardId = cleanId(data.rewardId);
    if (!rewardId) throw new HttpError(400, "invalid-argument", "Falta recompensa.");

    const result = await db.runTransaction((tx) => purchaseReward({ email, profile, rewardId }, tx));
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
