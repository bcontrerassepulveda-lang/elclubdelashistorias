import { chunkForInQuery, getAssignedCourses, getLegacyCourseFields, normalizeRole } from "../shared/query-utils.js";

function usersRef(firestore, db) {
  return firestore.collection(db, "users");
}

function queryStudentsByCourseField(firestore, ref, field, courses) {
  const roleFilters = ["student", "estudiante", "alumno"];
  const queries = [];
  chunkForInQuery(courses).forEach(courseChunk => {
    roleFilters.forEach(role => {
      queries.push(courseChunk.length === 1
        ? firestore.query(ref, firestore.where(field, "==", courseChunk[0]), firestore.where("role", "==", role))
        : firestore.query(ref, firestore.where(field, "in", courseChunk), firestore.where("role", "==", role)));
    });
  });
  return queries;
}

export function getStudentsQueryForTeacher(firestore, db, user = {}) {
  const courses = getAssignedCourses(user);
  if (!courses.length) return [];
  const ref = usersRef(firestore, db);
  return getLegacyCourseFields().flatMap(field => queryStudentsByCourseField(firestore, ref, field, courses));
}

export function getUsersQueryForAdmin(firestore, db) {
  return [usersRef(firestore, db)];
}

export function getUsersQueryForUser(firestore, db, user = {}) {
  const role = normalizeRole(user.role);
  if (role === "admin") return getUsersQueryForAdmin(firestore, db, user);
  if (role === "teacher") return getStudentsQueryForTeacher(firestore, db, user);
  if (user.email) return [firestore.doc(db, "users", user.email)];
  return [];
}
