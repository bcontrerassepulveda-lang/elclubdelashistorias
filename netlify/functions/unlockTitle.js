const { db, FieldValue } = require("./_firebaseAdmin");
const { requireStudent } = require("./_auth");
const { HttpError, errorResponse, json, parseJsonBody, requirePost } = require("./_http");

function cleanId(value = "") {
  return String(value || "").trim().slice(0, 160);
}

function cleanTitle(value = "") {
  return String(value || "").trim().slice(0, 120);
}

function normalizeStats(data = {}) {
  return {
    completedChallengesCount: Number(data.completedChallengesCount || 0),
    completedChallengeIds: Array.isArray(data.completedChallengeIds) ? data.completedChallengeIds : [],
    unlockedTitles: Array.isArray(data.unlockedTitles) ? data.unlockedTitles : [],
    currentTitle: data.currentTitle || "",
    level: Number(data.level || 0),
    xp: Number(data.xp || 0),
    pergaminsAvailable: Math.max(0, Number(data.pergaminsAvailable || 0)),
    pergaminsSpent: Math.max(0, Number(data.pergaminsSpent || 0)),
    pergaminsTotalEarned: Math.max(0, Number(data.pergaminsTotalEarned || 0))
  };
}

function isActiveRule(rule = {}) {
  if (rule.active === false || rule.status === "inactive" || rule.status === "archived") return false;
  return rule.active === true || rule.status === "active";
}

function requiredChallengesFromRule(rule = {}) {
  return Number(
    rule.requiredCompletedChallenges
    ?? rule.criteria?.requiredCompletedChallenges
    ?? rule.criteria?.completedChallengesCount
    ?? rule.criteria?.count
    ?? 0
  );
}

function requiredIdsFromRule(rule = {}) {
  const criteria = rule.criteria && typeof rule.criteria === "object" ? rule.criteria : {};
  const ids = criteria.requiredChallengeIds || criteria.completedChallengeIds || rule.requiredChallengeIds || [];
  return Array.isArray(ids) ? ids.filter(Boolean) : [];
}

function requiredTitlesFromRule(rule = {}) {
  const criteria = rule.criteria && typeof rule.criteria === "object" ? rule.criteria : {};
  const titles = criteria.requiredTitles || rule.requiredTitles || [];
  const single = criteria.requiredTitle || rule.requiredTitle || "";
  return [...(Array.isArray(titles) ? titles : []), single].filter(Boolean);
}

function assertRuleCriteria(rule = {}, stats = {}) {
  const requiredCompletedChallenges = requiredChallengesFromRule(rule);
  if (requiredCompletedChallenges && stats.completedChallengesCount < requiredCompletedChallenges) {
    throw new HttpError(412, "failed-precondition", "Aun no cumple los requisitos.");
  }

  const completedSet = new Set(stats.completedChallengeIds || []);
  const missingChallenge = requiredIdsFromRule(rule).find(id => !completedSet.has(id));
  if (missingChallenge) {
    throw new HttpError(412, "failed-precondition", "Faltan desafios requeridos.");
  }

  const titleSet = new Set(stats.unlockedTitles || []);
  const missingTitle = requiredTitlesFromRule(rule).find(title => !titleSet.has(title));
  if (missingTitle) {
    throw new HttpError(412, "failed-precondition", "Falta titulo previo requerido.");
  }

  const criteria = rule.criteria && typeof rule.criteria === "object" ? rule.criteria : {};
  const requiredLevel = Number(criteria.requiredLevel ?? criteria.level ?? rule.requiredLevel ?? 0);
  if (requiredLevel && stats.level < requiredLevel) {
    throw new HttpError(412, "failed-precondition", "Nivel insuficiente.");
  }

  const requiredXp = Number(criteria.requiredXp ?? criteria.xp ?? rule.requiredXp ?? 0);
  if (requiredXp && stats.xp < requiredXp) {
    throw new HttpError(412, "failed-precondition", "XP insuficiente.");
  }
}

async function getRuleByName(titleName, tx) {
  const snap = await tx.get(db.collection("titleRules").where("name", "==", titleName).limit(5));
  const activeDoc = snap.docs.find(doc => isActiveRule(doc.data() || {}));
  if (activeDoc) return { id: activeDoc.id, ...activeDoc.data() };
  if (!snap.empty) throw new HttpError(412, "failed-precondition", "Titulo no esta activo.");
  throw new HttpError(404, "not-found", "Titulo no existe.");
}

async function getRule(data, tx) {
  const ruleId = cleanId(data.titleRuleId || data.titleId || data.id);
  if (ruleId) {
    const snap = await tx.get(db.doc(`titleRules/${ruleId}`));
    if (!snap.exists) throw new HttpError(404, "not-found", "Regla de titulo no existe.");
    return { id: snap.id, ...snap.data() };
  }

  const titleName = cleanTitle(data.titleName);
  if (titleName) return getRuleByName(titleName, tx);

  throw new HttpError(400, "invalid-argument", "Falta regla de titulo.");
}

async function unlockTitle({ email, data }, tx) {
  const rule = await getRule(data, tx);
  if (!isActiveRule(rule)) throw new HttpError(412, "failed-precondition", "Titulo no esta activo.");

  const titleName = cleanTitle(rule.name || rule.reward?.titleName || data.titleName);
  if (!titleName) throw new HttpError(412, "failed-precondition", "Regla sin nombre de titulo.");

  const statsRef = db.doc(`studentStats/${email}`);
  const statsSnap = await tx.get(statsRef);
  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});

  if (stats.unlockedTitles.includes(titleName)) {
    return {
      ok: true,
      duplicate: true,
      titleName,
      unlockedTitles: stats.unlockedTitles,
      balanceBefore: stats.pergaminsAvailable,
      balanceAfter: stats.pergaminsAvailable
    };
  }

  assertRuleCriteria(rule, stats);

  const unlockedTitles = [...new Set([...(stats.unlockedTitles || []), titleName])];
  const currentTitle = stats.currentTitle || titleName;
  tx.set(statsRef, {
    unlockedTitles,
    currentTitle,
    lastUpdated: FieldValue.serverTimestamp()
  }, { merge: true });

  return {
    ok: true,
    duplicate: false,
    titleRuleId: rule.id,
    titleName,
    unlockedTitles,
    balanceBefore: stats.pergaminsAvailable,
    balanceAfter: stats.pergaminsAvailable
  };
}

exports.handler = async function (event) {
  try {
    const methodResponse = requirePost(event);
    if (methodResponse) return methodResponse;

    const { email } = await requireStudent(event);
    const body = parseJsonBody(event);
    const data = body.data && typeof body.data === "object" ? body.data : body;

    const result = await db.runTransaction((tx) => unlockTitle({ email, data }, tx));
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
