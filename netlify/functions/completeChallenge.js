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

function cleanId(value = "") {
  return String(value || "").trim();
}

function normalizeStats(data = {}) {
  const stats = { ...DEFAULT_STATS, ...data };
  stats.completedChallengeIds = Array.isArray(stats.completedChallengeIds) ? stats.completedChallengeIds : [];
  stats.unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  stats.ownedRewards = Array.isArray(stats.ownedRewards) ? stats.ownedRewards : [];
  if (!stats.ownedRewards.includes("libro_historico_sepia")) stats.ownedRewards.push("libro_historico_sepia");
  stats.pergaminTransactions = Array.isArray(stats.pergaminTransactions) ? stats.pergaminTransactions : [];
  stats.pergaminActionLedger = stats.pergaminActionLedger && typeof stats.pergaminActionLedger === "object" ? stats.pergaminActionLedger : {};
  stats.pergaminsAvailable = Math.max(0, Number(stats.pergaminsAvailable || 0));
  stats.pergaminsTotalEarned = Math.max(0, Number(stats.pergaminsTotalEarned || 0));
  stats.pergaminsSpent = Math.max(0, Number(stats.pergaminsSpent || 0));
  stats.completedChallengesCount = Number(stats.completedChallengesCount || stats.completedChallengeIds.length || 0);
  return stats;
}

function transactionIdFromKey(idempotencyKey) {
  return crypto.createHash("sha256").update(idempotencyKey).digest("hex").slice(0, 48);
}

function getCourseId(data = {}) {
  return cleanId(data.courseId || data.course || data.curso || "");
}

function normalizeCourseList(value) {
  const source = Array.isArray(value) ? value : (value ? [value] : []);
  return [...new Set(source.map(item => cleanId(item)).filter(Boolean))];
}

function getChallengeCourses(challenge = {}) {
  return [
    ...normalizeCourseList(challenge.courseId),
    ...normalizeCourseList(challenge.course),
    ...normalizeCourseList(challenge.curso),
    ...normalizeCourseList(challenge.courses),
    ...normalizeCourseList(challenge.assignedCourses),
    ...normalizeCourseList(challenge.allowedCourses)
  ];
}

function assertChallengeCourse(challenge = {}, profile = {}) {
  const challengeCourses = getChallengeCourses(challenge);
  if (!challengeCourses.length) return;
  const profileCourses = [
    ...normalizeCourseList(profile.courseId),
    ...normalizeCourseList(profile.course),
    ...normalizeCourseList(profile.curso),
    ...normalizeCourseList(profile.assignedCourses)
  ];
  if (!challengeCourses.some(course => profileCourses.includes(course))) {
    throw new HttpError(403, "permission-denied", "Desafio no asignado a tu curso.");
  }
}

function isActiveChallenge(challenge = {}) {
  if (challenge.active === false || challenge.status === "inactive" || challenge.status === "archived") return false;
  return challenge.active === true || challenge.status === "active";
}

function rewardAmount(challenge = {}) {
  const raw = challenge.rewardPergamins ?? challenge.reward ?? challenge.pergamins ?? 0;
  const amount = Number(raw || 0);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(412, "failed-precondition", "Recompensa de desafio invalida.");
  }
  return Math.floor(amount);
}

async function completeChallenge({ email, profile, challengeId }, tx) {
  const challengeRef = db.doc(`challenges/${challengeId}`);
  const statsRef = db.doc(`studentStats/${email}`);
  const challengeSnap = await tx.get(challengeRef);
  if (!challengeSnap.exists) throw new HttpError(404, "not-found", "Desafio no existe.");

  const challenge = challengeSnap.data() || {};
  if (!isActiveChallenge(challenge)) throw new HttpError(412, "failed-precondition", "Desafio inactivo.");
  assertChallengeCourse(challenge, profile);

  const statsSnap = await tx.get(statsRef);
  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});
  if (stats.completedChallengeIds.includes(challengeId)) {
    return {
      ok: true,
      duplicate: true,
      challengeId,
      amount: 0,
      balanceBefore: stats.pergaminsAvailable,
      balanceAfter: stats.pergaminsAvailable,
      completedChallengesCount: stats.completedChallengeIds.length
    };
  }

  const amount = rewardAmount(challenge);
  const balanceBefore = Number(stats.pergaminsAvailable || 0);
  const balanceAfter = balanceBefore + amount;

  stats.completedChallengeIds = [...new Set([...(stats.completedChallengeIds || []), challengeId])];
  stats.completedChallengesCount = stats.completedChallengeIds.length;
  if (challenge.rewardTitle) {
    stats.unlockedTitles = [...new Set([...(stats.unlockedTitles || []), challenge.rewardTitle])];
  }
  stats.lastUpdated = FieldValue.serverTimestamp();

  let transactionId = "";
  if (amount > 0) {
    const idempotencyKey = `challengeComplete:${email}:${challengeId}`;
    const transactionRef = db.doc(`pergaminTransactions/${transactionIdFromKey(idempotencyKey)}`);
    const existingTxSnap = await tx.get(transactionRef);
    if (existingTxSnap.exists) {
      return {
        ok: true,
        duplicate: true,
        challengeId,
        amount: existingTxSnap.data()?.amount || amount,
        balanceBefore: existingTxSnap.data()?.balanceBefore,
        balanceAfter: existingTxSnap.data()?.balanceAfter,
        transactionId: transactionRef.id,
        completedChallengesCount: stats.completedChallengesCount
      };
    }

    stats.pergaminsAvailable = balanceAfter;
    stats.pergaminsTotalEarned = Number(stats.pergaminsTotalEarned || 0) + amount;
    stats.pergaminActionLedger = { ...(stats.pergaminActionLedger || {}), [idempotencyKey]: true };

    const transaction = {
      studentId: email,
      studentEmail: email,
      courseId: getCourseId(profile) || getCourseId(challenge),
      amount,
      type: "earn",
      action: "completeChallenge",
      reason: "Desafio completado",
      source: "netlify-functions",
      sourceAction: "completeChallenge",
      sourceId: challengeId,
      challengeId,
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
    tx.create(transactionRef, transaction);
    transactionId = transactionRef.id;
  }

  tx.set(statsRef, stats, { merge: true });
  return {
    ok: true,
    duplicate: false,
    challengeId,
    amount,
    balanceBefore,
    balanceAfter: amount > 0 ? balanceAfter : balanceBefore,
    transactionId,
    completedChallengesCount: stats.completedChallengesCount
  };
}

exports.handler = async function (event) {
  try {
    const methodResponse = requirePost(event);
    if (methodResponse) return methodResponse;

    const { email, profile } = await requireStudent(event);
    const body = parseJsonBody(event);
    const data = body.data && typeof body.data === "object" ? body.data : body;
    const challengeId = cleanId(data.challengeId);
    if (!challengeId) throw new HttpError(400, "invalid-argument", "Falta desafio.");

    const result = await db.runTransaction((tx) => completeChallenge({ email, profile, challengeId }, tx));
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
