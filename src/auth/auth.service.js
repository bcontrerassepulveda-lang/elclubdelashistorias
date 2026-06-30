import { normalizeRole, isAdmin, isStaff, isStudent } from "./permissions.js";

export function getCurrentUserFromState(state = {}) {
  return {
    name: state.name || "",
    role: normalizeRole(state.role || ""),
    rut: state.rut || "",
    email: state.email || "",
    course: state.course || "",
    assignedCourses: Array.isArray(state.assignedCourses) ? state.assignedCourses : []
  };
}

export function buildSessionPayload(user = {}) {
  return {
    role: normalizeRole(user.role || ""),
    name: user.name || "",
    rut: user.rut || "",
    email: user.email || "",
    course: user.course || "",
    assignedCourses: Array.isArray(user.assignedCourses) ? user.assignedCourses : []
  };
}

export function isActiveUserProfile(userData, expectedRole) {
  if (!userData || userData.active === false || userData.disabled === true) return false;
  const role = normalizeRole(userData.role);
  return expectedRole === "staff"
    ? role === "teacher" || role === "admin"
    : role === expectedRole;
}

export { normalizeRole, isAdmin, isStaff, isStudent };
