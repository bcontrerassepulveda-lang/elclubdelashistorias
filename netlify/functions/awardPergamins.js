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

const DAILY_LIMITS = {
  comment: 5,
  readStory: 3,
  spellCheck: 2,
  saveDraft: 3,
  gameComplete: 1
};

const GAME_REWARDS = {
  telegraph_connectors: 12,
  spelling_runes: 12,
  story_map: 15,
  default: 10
};

function cleanId(value = "") {
  return String(value || "").trim();
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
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

function wordCount(text = "") {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function storyReward(body = "") {
  const length = String(body || "").trim().length;
  if (length < 300 || wordCount(body) < 50) return { amount: 0, tier: 0, length };
  if (length < 600) return { amount: 20, tier: 1, length };
  if (length < 1000) return { amount: 40, tier: 2, length };
  if (length < 1500) return { amount: 70, tier: 3, length };
  if (length < 2500) return { amount: 100, tier: 4, length };
  return { amount: 140, tier: 5, length };
}

function hasArtificialRepetition(text = "") {
  const words = String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 40) return false;
  return new Set(words).size / words.length < 0.32;
}

function assertDailyLimit(stats, source, limit) {
  if (!Number.isFinite(limit)) return;
  const today = todayKey();
  const dayLedger = stats.pergaminDailyLedger?.[today] || {};
  if (Number(dayLedger[source] || 0) >= limit) {
    throw new HttpError(412, "failed-precondition", "Limite diario alcanzado.");
  }
  stats.pergaminDailyLedger = {
    ...(stats.pergaminDailyLedger || {}),
    [today]: {
      ...dayLedger,
      [source]: Number(dayLedger[source] || 0) + 1
    }
  };
}

async function resolveAward({ source, sourceId, metadata }, email, tx) {
  const id = cleanId(sourceId);
  if (source === "publishStory") {
    const storyRef = db.doc(`stories/${id}`);
    const storySnap = await tx.get(storyRef);
    if (!storySnap.exists) throw new HttpError(404, "not-found", "Cuento no encontrado.");
    const story = storySnap.data() || {};
    if (![story.authorEmail, story.authorId].includes(email)) {
      throw new HttpError(403, "permission-denied", "No eres autor del cuento.");
    }
    if (story.deleted || story.reported || story.status === "deleted") {
      throw new HttpError(412, "failed-precondition", "El cuento no puede recibir recompensa.");
    }
    if (hasArtificialRepetition(story.body || story.content || "")) {
      throw new HttpError(412, "failed-precondition", "El cuento necesita mas variedad.");
    }
    const reward = storyReward(story.body || story.content || "");
    if (!reward.amount) {
      throw new HttpError(412, "failed-precondition", "El cuento no cumple el minimo para recompensa.");
    }
    return {
      amount: reward.amount,
      reason: "Publicacion de cuento",
      idempotencyKey: `publishStory:${email}:${id}:tier:${reward.tier}`,
      sourceId: id,
      courseId: getCourseId(story)
    };
  }

  if (source === "oraclePublish") {
    const storyRef = db.doc(`stories/${id}`);
    const storySnap = await tx.get(storyRef);
    if (!storySnap.exists) throw new HttpError(404, "not-found", "Cuento no encontrado.");
    const story = storySnap.data() || {};
    if (![story.authorEmail, story.authorId].includes(email)) {
      throw new HttpError(403, "permission-denied", "No eres autor del cuento.");
    }
    const oracleUses = Array.isArray(story.oracleResults) ? story.oracleResults.length : 0;
    if (!oracleUses) throw new HttpError(412, "failed-precondition", "No hay usos del Oraculo para premiar.");
    return {
      amount: Math.min(oracleUses * 10, 50),
      reason: "Oraculo utilizado en cuento publicado",
      idempotencyKey: `oraclePublish:${email}:${id}`,
      sourceId: id,
      courseId: getCourseId(story)
    };
  }

  if (source === "readStory") {
    if (!id) throw new HttpError(400, "invalid-argument", "Falta cuento.");
    return {
      amount: 8,
      reason: "Lectura completa de cuento",
      idempotencyKey: `readStory:${email}:${id}:${todayKey()}`,
      sourceId: id,
      dailyLimit: DAILY_LIMITS.readStory
    };
  }

  if (source === "comment") {
    const commentText = String(metadata?.commentText || "");
    if (commentText.trim().length < 25) throw new HttpError(412, "failed-precondition", "Comentario demasiado corto.");
    return {
      amount: 8,
      reason: "Comentario lector valido",
      idempotencyKey: `comment:${email}:${id}`,
      sourceId: id,
      dailyLimit: DAILY_LIMITS.comment
    };
  }

  if (source === "spellCheck") {
    return {
      amount: 10,
      reason: "Revision de ortografia",
      idempotencyKey: `spellCheck:${email}:${todayKey()}:${cleanId(metadata?.fingerprint).slice(0, 60)}`,
      sourceId: cleanId(metadata?.fingerprint),
      dailyLimit: DAILY_LIMITS.spellCheck
    };
  }

  if (source === "saveDraft") {
    return {
      amount: 6,
      reason: "Borrador valido guardado",
      idempotencyKey: `saveDraft:${email}:${id || todayKey()}`,
      sourceId: id,
      dailyLimit: DAILY_LIMITS.saveDraft
    };
  }

  if (source === "gameComplete") {
    const gameId = cleanId(metadata?.gameId || id || "default");
    return {
      amount: GAME_REWARDS[gameId] || GAME_REWARDS.default,
      reason: "Juego educativo completado",
      idempotencyKey: `gameComplete:${email}:${gameId}:${todayKey()}`,
      sourceId: gameId,
      dailyLimit: DAILY_LIMITS.gameComplete
    };
  }

  if (source === "challengeComplete") {
    const challengeId = cleanId(id);
    if (!challengeId) throw new HttpError(400, "invalid-argument", "Falta desafio.");
    return {
      amount: 60,
      reason: "Desafio narrativo completado",
      idempotencyKey: `challengeComplete:${email}:${challengeId}`,
      sourceId: challengeId
    };
  }

  throw new HttpError(400, "invalid-argument", "Fuente de recompensa no soportada.");
}

async function applyTransaction({ email, studentId, type, amount, reason, source, sourceId, idempotencyKey, courseId, profile, mutateStats }, tx) {
  const statsRef = db.doc(`studentStats/${studentId}`);
  const transactionRef = db.doc(`pergaminTransactions/${transactionIdFromKey(idempotencyKey)}`);
  const statsSnap = await tx.get(statsRef);
  const existingTxSnap = await tx.get(transactionRef);
  if (existingTxSnap.exists) {
    const existing = existingTxSnap.data() || {};
    return {
      ok: true,
      duplicate: true,
      amount: existing.amount || 0,
      balanceBefore: existing.balanceBefore,
      balanceAfter: existing.balanceAfter,
      transactionId: transactionRef.id
    };
  }

  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});
  if (typeof mutateStats === "function") mutateStats(stats);
  const balanceBefore = Number(stats.pergaminsAvailable || 0);
  const signedAmount = type === "spend" ? -Math.abs(amount) : Math.abs(amount);
  if (type === "spend" && balanceBefore < Math.abs(amount)) {
    throw new HttpError(412, "failed-precondition", "Saldo insuficiente.");
  }
  const balanceAfter = balanceBefore + signedAmount;

  stats.pergaminsAvailable = balanceAfter;
  if (type === "earn") stats.pergaminsTotalEarned = Number(stats.pergaminsTotalEarned || 0) + Math.abs(amount);
  if (type === "spend") stats.pergaminsSpent = Number(stats.pergaminsSpent || 0) + Math.abs(amount);
  stats.pergaminActionLedger = { ...(stats.pergaminActionLedger || {}), [idempotencyKey]: true };

  const transaction = {
    studentId,
    courseId: courseId || getCourseId(profile),
    amount: signedAmount,
    type,
    reason,
    source,
    sourceId: sourceId || "",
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
    amount: signedAmount,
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
    const source = cleanId(data.source);
    const sourceId = cleanId(data.sourceId);
    const metadata = data.metadata && typeof data.metadata === "object" ? data.metadata : {};
    if (!source) throw new HttpError(400, "invalid-argument", "Falta fuente de recompensa.");

    const result = await db.runTransaction(async (tx) => {
      const award = await resolveAward({ source, sourceId, metadata }, email, tx);
      return applyTransaction({
        email,
        studentId: email,
        type: "earn",
        amount: award.amount,
        reason: award.reason,
        source,
        sourceId: award.sourceId,
        idempotencyKey: award.idempotencyKey,
        courseId: award.courseId,
        profile,
        mutateStats: (stats) => {
          if (award.dailyLimit) assertDailyLimit(stats, source, award.dailyLimit);
        }
      }, tx);
    });

    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
