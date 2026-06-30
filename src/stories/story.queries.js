import { chunkForInQuery, getAssignedCourses, getLegacyCourseFields, getUserCourse, normalizeRole } from "../shared/query-utils.js";

function collectionRef(firestore, db) {
  return firestore.collection(db, "stories");
}

function orderByCreatedAt(firestore) {
  return firestore.orderBy("createdAt", "desc");
}

function queryByCourseField(firestore, ref, field, course) {
  return firestore.query(ref, firestore.where(field, "==", course));
}

function queryByCourseChunk(firestore, ref, field, courses) {
  return firestore.query(ref, firestore.where(field, "in", courses));
}

export function getStoriesQueryForStudent(firestore, db, user = {}) {
  const ref = collectionRef(firestore, db);
  const course = getUserCourse(user);
  const queries = [
    firestore.query(ref, firestore.where("status", "==", "published")),
    firestore.query(ref, firestore.where("status", "==", "approved"))
  ];
  if (course) {
    getLegacyCourseFields().forEach(field => queries.push(queryByCourseField(firestore, ref, field, course)));
  }
  if (user.email) {
    queries.push(firestore.query(ref, firestore.where("authorEmail", "==", user.email)));
    queries.push(firestore.query(ref, firestore.where("authorId", "==", user.email)));
  }
  if (user.rut) {
    queries.push(firestore.query(ref, firestore.where("authorId", "==", user.rut)));
  }
  return queries;
}

export function getStoriesQueryForTeacher(firestore, db, user = {}) {
  const ref = collectionRef(firestore, db);
  const courses = getAssignedCourses(user);
  if (!courses.length) return [];
  const queries = [];
  getLegacyCourseFields().forEach(field => {
    chunkForInQuery(courses).forEach(chunk => {
      queries.push(chunk.length === 1
        ? queryByCourseField(firestore, ref, field, chunk[0])
        : queryByCourseChunk(firestore, ref, field, chunk));
    });
  });
  return queries;
}

export function getStoriesQueryForAdmin(firestore, db) {
  const ref = collectionRef(firestore, db);
  return [firestore.query(ref, orderByCreatedAt(firestore))];
}

export function getStoriesQueryForUser(firestore, db, user = {}) {
  const role = normalizeRole(user.role);
  if (role === "admin") return getStoriesQueryForAdmin(firestore, db, user);
  if (role === "teacher") return getStoriesQueryForTeacher(firestore, db, user);
  return getStoriesQueryForStudent(firestore, db, user);
}
