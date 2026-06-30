const { db, FieldValue } = require("./_firebaseAdmin");

function cleanText(value = "", maxLength = 160) {
  return String(value || "").trim().slice(0, maxLength);
}

function normalizeStats(data = {}) {
  return {
    currentTitle: cleanText(data.currentTitle || ""),
    equippedTitle: cleanText(data.equippedTitle || ""),
    equippedTitleEffect: cleanText(data.equippedTitleEffect || ""),
    equippedBadge: cleanText(data.equippedBadge || ""),
    equippedRewards: data.equippedRewards && typeof data.equippedRewards === "object" && !Array.isArray(data.equippedRewards)
      ? data.equippedRewards
      : {}
  };
}

function resolveEquippedBadgeId(stats = {}) {
  const equippedRewards = stats.equippedRewards && typeof stats.equippedRewards === "object" ? stats.equippedRewards : {};
  return cleanText(
    stats.equippedBadge
    || stats.equippedTitleEffect
    || equippedRewards.badge
    || equippedRewards.insignia
    || equippedRewards.title_effect
    || ""
  );
}

async function resolveEquippedBadge(stats = {}) {
  const equippedBadgeId = resolveEquippedBadgeId(stats);
  if (!equippedBadgeId) {
    return {
      equippedBadgeId: "",
      equippedBadgeName: "",
      equippedBadgeIcon: ""
    };
  }

  const rewardSnap = await db.doc(`rewards/${equippedBadgeId}`).get();
  const reward = rewardSnap.exists ? rewardSnap.data() || {} : {};
  return {
    equippedBadgeId,
    equippedBadgeName: cleanText(reward.name || reward.label || ""),
    equippedBadgeIcon: cleanText(reward.emoji || reward.icon || "", 20)
  };
}

async function buildAuthorDecoration(studentStats = {}) {
  const stats = normalizeStats(studentStats);
  const badge = await resolveEquippedBadge(stats);
  return {
    equippedTitle: cleanText(stats.equippedTitle || stats.currentTitle || ""),
    ...badge,
    updatedAt: FieldValue.serverTimestamp()
  };
}

async function buildAuthorDecorationForStudent(studentEmail) {
  const statsSnap = await db.doc(`studentStats/${studentEmail}`).get();
  return buildAuthorDecoration(statsSnap.exists ? statsSnap.data() || {} : {});
}

async function getStoryDocsForAuthor(studentEmail) {
  const storiesRef = db.collection("stories");
  const authorFields = [
    "authorEmail",
    "authorId",
    "studentEmail",
    "createdBy",
    "userEmail",
    "ownerEmail"
  ];
  const docsByPath = new Map();
  for (const field of authorFields) {
    const snap = await storiesRef.where(field, "==", studentEmail).get();
    snap.docs.forEach(docSnap => docsByPath.set(docSnap.ref.path, docSnap));
  }
  return [...docsByPath.values()];
}

async function commitStoryDecorationBatches(storyDocs, decoration) {
  let updatedStories = 0;
  for (let offset = 0; offset < storyDocs.length; offset += 450) {
    const batch = db.batch();
    storyDocs.slice(offset, offset + 450).forEach(docSnap => {
      batch.update(docSnap.ref, {
        authorDecoration: decoration,
        authorTitle: decoration.equippedTitle || "",
        authorEquippedTitleEffect: decoration.equippedBadgeId || ""
      });
    });
    await batch.commit();
    updatedStories += Math.min(450, storyDocs.length - offset);
  }
  return updatedStories;
}

async function updateAuthorStoriesDecoration(studentEmail, decoration = null) {
  const nextDecoration = decoration || await buildAuthorDecorationForStudent(studentEmail);
  const storyDocs = await getStoryDocsForAuthor(studentEmail);
  if (!storyDocs.length) {
    return {
      updatedStories: 0,
      decoration: nextDecoration
    };
  }

  const updatedStories = await commitStoryDecorationBatches(storyDocs, nextDecoration);
  return {
    updatedStories,
    decoration: nextDecoration
  };
}

module.exports = {
  buildAuthorDecoration,
  buildAuthorDecorationForStudent,
  resolveEquippedBadge,
  resolveEquippedBadgeId,
  updateAuthorStoriesDecoration
};
