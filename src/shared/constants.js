export const ROLES = Object.freeze({
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin"
});

export const ROLE_ALIASES = Object.freeze({
  student: ROLES.STUDENT,
  estudiante: ROLES.STUDENT,
  alumno: ROLES.STUDENT,
  teacher: ROLES.TEACHER,
  docente: ROLES.TEACHER,
  profesor: ROLES.TEACHER,
  admin: ROLES.ADMIN,
  administrator: ROLES.ADMIN,
  administrador: ROLES.ADMIN,
  teacher_admin: ROLES.ADMIN,
  docente_admin: ROLES.ADMIN
});

export const VIEWS = Object.freeze({
  CREATE: "crear",
  WRITING: "escritura",
  LIBRARY: "guardados",
  MY_STORIES: "miscuentos",
  STORE: "tienda",
  GAMES: "juegos",
  MY_LEVEL: "mi-nivel",
  TEACHER: "docente",
  COURSES: "cursos",
  STUDENTS: "estudiantes",
  CHALLENGES: "desafios",
  IMPORTS: "importar",
  TEAM: "equipo",
  AUDIT: "historial",
  SETTINGS: "configuracion"
});

export const STORY_STATUS = Object.freeze({
  DRAFT: "draft",
  PUBLISHED: "published",
  APPROVED: "approved",
  PENDING_REVIEW: "pending_review",
  RETURNED: "returned",
  HIDDEN: "hidden",
  DELETED: "deleted"
});

export const REWARD_TYPES = Object.freeze({
  FRAME: "frame",
  TITLE_EFFECT: "title_effect",
  BACKGROUND: "background",
  MASCOT: "mascot",
  MAGIC_BOOK: "magic_book"
});

export const STORAGE_KEYS = Object.freeze({
  STORIES_LOCAL: "stories_local",
  ADMIN_CHALLENGES: "admin_challenges",
  ADMIN_TITLE_RULES: "admin_title_rules",
  ADMIN_ACTION_LOGS: "admin_action_logs",
  THEME: "app_theme",
  THEME_LAST_CHANGE: "app_theme_last_change"
});
