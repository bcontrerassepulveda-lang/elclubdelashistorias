import { chunkForInQuery, getAssignedCourses, getUserCourse, normalizeRole } from "../shared/query-utils.js";

function coursesRef(firestore, db) {
  return firestore.collection(db, "courses");
}

export function getCoursesQueryForTeacher(firestore, db, user = {}) {
  const courses = getAssignedCourses(user);
  if (!courses.length) return [];
  const ref = coursesRef(firestore, db);
  return chunkForInQuery(courses).map(chunk => chunk.length === 1
    ? firestore.query(ref, firestore.where("id", "==", chunk[0]))
    : firestore.query(ref, firestore.where("id", "in", chunk)));
}

export function getCoursesQueryForAdmin(firestore, db) {
  return [coursesRef(firestore, db)];
}

export function getCoursesQueryForUser(firestore, db, user = {}) {
  const role = normalizeRole(user.role);
  if (role === "admin") return getCoursesQueryForAdmin(firestore, db, user);
  if (role === "teacher") return getCoursesQueryForTeacher(firestore, db, user);
  const course = getUserCourse(user);
  return course ? [firestore.doc(db, "courses", course)] : [];
}
