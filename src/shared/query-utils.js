const FIRESTORE_IN_LIMIT = 10;

export function normalizeRole(role = "") {
  const value = String(role || "").trim().toLowerCase();
  if (["admin", "administrator", "administrador", "teacher_admin", "docente_admin"].includes(value)) return "admin";
  if (["teacher", "docente", "profesor"].includes(value)) return "teacher";
  if (["student", "estudiante", "alumno"].includes(value)) return "student";
  return "";
}

export function normalizeCourseId(value = "") {
  return String(value || "").trim();
}

export function getUserCourse(user = {}) {
  return normalizeCourseId(user.courseId || user.course || user.curso || "");
}

export function getAssignedCourses(user = {}) {
  const raw = Array.isArray(user.assignedCourses)
    ? user.assignedCourses
    : Array.isArray(user.chatCourses)
      ? user.chatCourses
      : [];
  return [...new Set(raw.map(normalizeCourseId).filter(Boolean))];
}

export function chunkForInQuery(values = [], size = FIRESTORE_IN_LIMIT) {
  const unique = [...new Set(values.map(normalizeCourseId).filter(Boolean))];
  const chunks = [];
  for (let index = 0; index < unique.length; index += size) {
    chunks.push(unique.slice(index, index + size));
  }
  return chunks;
}

export function snapshotDocsToRecords(snapshot, normalizer = (id, data) => ({ id, ...data })) {
  const records = [];
  snapshot?.forEach?.(doc => records.push(normalizer(doc.id, doc.data())));
  return records;
}

export function dedupeById(records = []) {
  const seen = new Set();
  return records.filter(record => {
    const id = record?.id || record?.email || record?.rut || JSON.stringify(record);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function getLegacyCourseFields() {
  return ["courseId", "course", "curso"];
}
