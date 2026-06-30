import { normalizeRole } from "../shared/query-utils.js";

function statsRef(firestore, db) {
  return firestore.collection(db, "studentStats");
}

export function getStatsQueryForStudent(firestore, db, user = {}) {
  const id = user.email || user.rut || user.name || "";
  return id ? [firestore.doc(db, "studentStats", id)] : [];
}

export function getStatsQueryForTeacher(firestore, db, studentIds = []) {
  return [...new Set(studentIds.filter(Boolean))]
    .map(studentId => firestore.doc(db, "studentStats", studentId));
}

export function getStatsQueryForAdmin(firestore, db) {
  return [statsRef(firestore, db)];
}

export function getStatsQueryForUser(firestore, db, user = {}, options = {}) {
  const role = normalizeRole(user.role);
  if (role === "admin") return getStatsQueryForAdmin(firestore, db, user);
  if (role === "teacher") return getStatsQueryForTeacher(firestore, db, options.studentIds || []);
  return getStatsQueryForStudent(firestore, db, user);
}
