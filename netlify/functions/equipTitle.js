const { db, FieldValue } = require("./_firebaseAdmin");
const { requireStudent } = require("./_auth");
const { HttpError, errorResponse, json, parseJsonBody, requirePost } = require("./_http");
const { buildAuthorDecorationForStudent, updateAuthorStoriesDecoration } = require("./_authorDecoration");

function cleanTitle(value = "") {
  return String(value || "").trim().slice(0, 120);
}

function normalizeStats(data = {}) {
  return {
    unlockedTitles: Array.isArray(data.unlockedTitles) ? data.unlockedTitles : [],
    currentTitle: data.currentTitle || "",
    equippedTitle: data.equippedTitle || "",
    pergaminsAvailable: Math.max(0, Number(data.pergaminsAvailable || 0)),
    pergaminsSpent: Math.max(0, Number(data.pergaminsSpent || 0)),
    pergaminsTotalEarned: Math.max(0, Number(data.pergaminsTotalEarned || 0))
  };
}

async function equipTitle({ email, titleName }, tx) {
  const statsRef = db.doc(`studentStats/${email}`);
  const statsSnap = await tx.get(statsRef);
  const stats = normalizeStats(statsSnap.exists ? statsSnap.data() : {});

  if (!stats.unlockedTitles.includes(titleName)) {
    throw new HttpError(403, "permission-denied", "No tienes este titulo desbloqueado.");
  }

  tx.set(statsRef, {
    currentTitle: titleName,
    equippedTitle: titleName,
    lastUpdated: FieldValue.serverTimestamp()
  }, { merge: true });

  return {
    ok: true,
    titleName,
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
    const titleName = cleanTitle(data.titleName || data.titleId);
    if (!titleName) throw new HttpError(400, "invalid-argument", "Falta titulo.");

    const result = await db.runTransaction((tx) => equipTitle({ email, titleName }, tx));
    const decoration = await buildAuthorDecorationForStudent(email);
    const decorationResult = await updateAuthorStoriesDecoration(email, decoration);
    result.authorDecoration = decorationResult.decoration;
    result.updatedStories = decorationResult.updatedStories;
    return json(200, result);
  } catch (error) {
    return errorResponse(error);
  }
};
