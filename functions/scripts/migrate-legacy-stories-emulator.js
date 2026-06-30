"use strict";

const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const projectId = process.env.GCLOUD_PROJECT
  || process.env.GOOGLE_CLOUD_PROJECT
  || "cuentos-b4afc";

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Define FIRESTORE_EMULATOR_HOST para migrar solo en el emulador.");
}

if (!getApps().length) initializeApp({ projectId });

const db = getFirestore();

function cleanText(value = "") {
  return String(value || "").trim();
}

function normalizeKey(value = "") {
  return cleanText(value).toLowerCase();
}

function normalizeNameKey(value = "") {
  return normalizeKey(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function looksLikeEmail(value = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanText(value));
}

function normalizeCourse(data = {}) {
  return cleanText(data.courseId || data.course || data.curso || "");
}

function getStoryIdentityCandidates(story = {}) {
  return [
    story.authorEmail,
    story.studentEmail,
    story.createdBy,
    story.userEmail,
    story.ownerEmail,
    story.authorId,
    story.email
  ].map(cleanText).filter(Boolean);
}

function chooseEmailFromStory(story = {}, userMaps) {
  const candidates = getStoryIdentityCandidates(story);
  const directEmail = candidates.find(looksLikeEmail);
  if (directEmail) return normalizeKey(directEmail);

  const rutCandidate = candidates
    .map(normalizeKey)
    .find(value => userMaps.byRut.has(value));
  if (rutCandidate) return userMaps.byRut.get(rutCandidate).email;

  const authorName = normalizeNameKey(story.author || story.authorName || "");
  if (authorName && userMaps.byNameUnique.has(authorName)) {
    return userMaps.byNameUnique.get(authorName).email;
  }

  return "";
}

function getUserCourse(profile = {}) {
  return normalizeCourse(profile);
}

function shouldDefaultPublished(story = {}) {
  const status = cleanText(story.status).toLowerCase();
  if (["draft", "deleted", "hidden", "returned", "pending_review"].includes(status)) return false;
  if (story.deleted === true || story.hidden === true) return false;
  return true;
}

function createUserMaps(users) {
  const byEmail = new Map();
  const byRut = new Map();
  const byNameValues = new Map();

  users.forEach(user => {
    if (user.email) byEmail.set(normalizeKey(user.email), user);
    if (user.id && looksLikeEmail(user.id)) byEmail.set(normalizeKey(user.id), user);
    if (user.rut) byRut.set(normalizeKey(user.rut), user);
    if (user.name) {
      const key = normalizeNameKey(user.name);
      byNameValues.set(key, [...(byNameValues.get(key) || []), user]);
    }
  });

  const byNameUnique = new Map();
  byNameValues.forEach((matches, key) => {
    if (matches.length === 1) byNameUnique.set(key, matches[0]);
  });

  return { byEmail, byRut, byNameUnique };
}

async function loadUsers() {
  const snap = await db.collection("users").get();
  return snap.docs.map(doc => {
    const data = doc.data() || {};
    return {
      id: doc.id,
      ...data,
      email: normalizeKey(data.email || (looksLikeEmail(doc.id) ? doc.id : ""))
    };
  });
}

function buildStoryUpdate(story = {}, userMaps) {
  const update = {};
  const warnings = [];
  const missingBefore = [];

  const email = chooseEmailFromStory(story, userMaps);
  const profile = email ? userMaps.byEmail.get(normalizeKey(email)) : null;
  const inferredCourse = profile ? getUserCourse(profile) : "";
  const existingCourse = normalizeCourse(story);
  const course = existingCourse || inferredCourse;

  ["authorEmail", "studentEmail", "createdBy", "userEmail", "ownerEmail"].forEach(field => {
    if (!cleanText(story[field])) missingBefore.push(field);
  });
  ["courseId", "course", "curso"].forEach(field => {
    if (!cleanText(story[field])) missingBefore.push(field);
  });
  if (!cleanText(story.status)) missingBefore.push("status");
  if (typeof story.published !== "boolean") missingBefore.push("published");

  if (email) {
    ["authorEmail", "studentEmail", "createdBy", "userEmail", "ownerEmail"].forEach(field => {
      if (!cleanText(story[field])) update[field] = email;
    });
    if (!cleanText(story.authorId)) update.authorId = email;
  } else {
    warnings.push("No se pudo inferir email del autor.");
  }

  if (course) {
    if (!cleanText(story.courseId)) update.courseId = course;
    if (!cleanText(story.course)) update.course = course;
    if (!cleanText(story.curso)) update.curso = course;
  } else {
    warnings.push("No se pudo inferir curso del cuento.");
  }

  if (!cleanText(story.status) && shouldDefaultPublished(story)) {
    update.status = "published";
  }
  if (typeof story.published !== "boolean" && shouldDefaultPublished({ ...story, ...update })) {
    update.published = true;
  }

  if (warnings.length) {
    update.migrationWarning = warnings.join(" ");
  } else if (story.migrationWarning) {
    update.migrationWarning = FieldValue.delete();
  }

  if (Object.keys(update).length) {
    update.updatedAt = FieldValue.serverTimestamp();
    update.migratedLegacyStoryAt = FieldValue.serverTimestamp();
    update.migratedLegacyStoryBy = "migrate-legacy-stories-emulator";
  }

  return {
    update,
    warnings,
    missingBefore,
    inferredEmail: email,
    inferredCourse: course
  };
}

async function commitUpdates(records) {
  let updated = 0;
  for (let offset = 0; offset < records.length; offset += 400) {
    const batch = db.batch();
    records.slice(offset, offset + 400).forEach(record => {
      batch.update(record.ref, record.update);
    });
    await batch.commit();
    updated += Math.min(400, records.length - offset);
  }
  return updated;
}

async function main() {
  const users = await loadUsers();
  const userMaps = createUserMaps(users);
  const storiesSnap = await db.collection("stories").get();
  const updates = [];
  const missingFieldCounts = {};
  const warningSamples = [];
  let warningCount = 0;

  storiesSnap.docs.forEach(doc => {
    const story = doc.data() || {};
    const result = buildStoryUpdate(story, userMaps);
    result.missingBefore.forEach(field => {
      missingFieldCounts[field] = (missingFieldCounts[field] || 0) + 1;
    });
    if (result.warnings.length) {
      warningCount += 1;
      if (warningSamples.length < 12) {
        warningSamples.push({
          id: doc.id,
          title: story.title || "",
          warnings: result.warnings
        });
      }
    }
    if (Object.keys(result.update).length) {
      updates.push({
        ref: doc.ref,
        id: doc.id,
        update: result.update,
        inferredEmail: result.inferredEmail,
        inferredCourse: result.inferredCourse
      });
    }
  });

  const updated = await commitUpdates(updates);
  console.log(JSON.stringify({
    ok: true,
    projectId,
    firestoreHost: process.env.FIRESTORE_EMULATOR_HOST,
    storiesScanned: storiesSnap.size,
    storiesMigrated: updated,
    storiesWithWarning: warningCount,
    missingFieldCounts,
    warningSamples,
    sampleMigrated: updates.slice(0, 10).map(item => ({
      id: item.id,
      inferredEmail: item.inferredEmail,
      inferredCourse: item.inferredCourse,
      fields: Object.keys(item.update).filter(field => !["updatedAt", "migratedLegacyStoryAt"].includes(field))
    }))
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
