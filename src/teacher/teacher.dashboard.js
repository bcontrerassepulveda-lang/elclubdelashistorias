export function getTeacherCourseCount(user = {}) {
  return Array.isArray(user.assignedCourses) ? user.assignedCourses.length : 0;
}
