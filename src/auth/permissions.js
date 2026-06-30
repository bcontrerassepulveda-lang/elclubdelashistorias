import { ROLE_ALIASES, ROLES } from "../shared/constants.js";

export function normalizeRole(role = "") {
  return ROLE_ALIASES[String(role || "").toLowerCase()] || "";
}

export function isStudent(user = {}) {
  return normalizeRole(user.role) === ROLES.STUDENT;
}

export function isTeacher(user = {}) {
  return normalizeRole(user.role) === ROLES.TEACHER;
}

export function isAdmin(user = {}) {
  return normalizeRole(user.role) === ROLES.ADMIN;
}

export function isStaff(user = {}) {
  const role = normalizeRole(user.role);
  return role === ROLES.TEACHER || role === ROLES.ADMIN;
}

export function canCreateStory(user = {}) {
  return Boolean(user?.name) && (isStudent(user) || isStaff(user));
}

export function canCommentStory(user = {}) {
  return Boolean(user?.name) && (isStudent(user) || isStaff(user));
}

export function canReviewStory(user = {}) {
  return isTeacher(user) || isAdmin(user);
}

export function canManageStudents(user = {}) {
  return isTeacher(user) || isAdmin(user);
}

export function canDeleteStory(user = {}) {
  return isAdmin(user);
}

export function canManageStore(user = {}) {
  return isAdmin(user);
}

export function canAccessAdmin(user = {}) {
  return isAdmin(user);
}
