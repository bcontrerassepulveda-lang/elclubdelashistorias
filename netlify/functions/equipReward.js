const { db, FieldValue } = require("./_firebaseAdmin");
const { requireStudent } = require("./_auth");
const { HttpError, errorResponse, json, parseJsonBody, requirePost } = require("./_http");
const { buildAuthorDecorationForStudent, updateAuthorStoriesDecoration } = require("./_authorDecoration");

function cleanId(value = "") {
  return String(value || "").trim();
}

function normalizeStats(data = {}) {
  return {
    ownedRewards: Array.isArray(data.ownedRewards) ? data.ownedRewards : [],
    mascotNames: data.mascotNames && typeof data.mascotNames === "object" && !Array.isArray(data.mascotNames)
      ? data.mascotNames
      : {},
    pergaminsAvailable: Math.max(0, Number(data.pergaminsAvailable || 0)),
    pergaminsSpent: Math.max(0, Number(data.pergaminsSpent || 0)),
    pergaminsTotalEarned: Math.max(0, Number(data.pergaminsTotalEarned || 0))
  };
}

function validateMascotName(value = "") {
  const name = String(value || "").trim().slice(0, 40);
  if (!name) return "";
  if (!/^[\p{L}\p{N} .,'!-]{1,40}$/u.test(name)) {
    throw new HttpError(400, "invalid-argument", "Nombre de mascota invalido.");
  }
  return name;
}

function updateForRewardCategory(category, rewardId, stats, data) {
  const update = { lastUpdated: FieldValue.serverTimestamp() };
  if (category === "frame") update.equippedFrame = rewardId;
  else if (category === "background") update.equippedBackground = rewardId;
  else if (category === "desk_theme") update.equippedWritingDesk = rewardId;
  else if (category === "title_effect") update.equippedTitleEffect = rewardId;
  else if (category === "magic_book") update.equippedMagicBook = rewardId;
  else if (category === "mascot") {
    const mascotName = validateMascotName(data.mascotName);
    update.equippedMascot = rewardId;
    if (mascotName) {
      update.mascotNames = {
        ...stats.mascotNames,
        [rewardId]: mascotName
      };
    }
  } else {
    throw new HttpError(412, "failed-precondition", "Tipo de recompensa no equipable.");
  }
  return update;
}

async function equipReward({ email, rewardId, data }, tx) {
  const rewardRef = db.doc(`rewards/${rewardId}`);
  const statsRef = db.doc(`studentStats/${email}`);
  const rewardSnap = await tx.get(rewardRef);
  const statsSnap = await tx.get(statsRef);

  if (!rewardSnap.exists) throw new HttpError(404, "not-found", "Recompensa no existe en Firestore.");
  const reward = rewardSnap.data() || {};
  if (reward.active === false || reward.isActive === false) {
    throw new HttpError(412, "failed-precondition", "Recompensa inactiva.");
  }

  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});
  if (!stats.ownedRewards.includes(rewardId)) {
    throw new HttpError(403, "permission-denied", "No tienes esta recompensa.");
  }

  const category = cleanId(reward.category || reward.type);
  const update = updateForRewardCategory(category, rewardId, stats, data);
  tx.set(statsRef, update, { merge: true });

  return {
    ok: true,
    equipped: rewardId,
    category,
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
    const rewardId = cleanId(data.rewardId);
    if (!rewardId) throw new HttpError(400, "invalid-argument", "Falta recompensa.");

    const result = await db.runTransaction((tx) => equipReward({ email, rewardId, data }, tx));
    if (result.category === "title_effect") {
      const decoration = await buildAuthorDecorationForStudent(email);
      const decorationResult = await updateAuthorStoriesDecoration(email, decoration);
      result.authorDecoration = decorationResult.decoration;
      result.updatedStories = decorationResult.updatedStories;
    }
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
