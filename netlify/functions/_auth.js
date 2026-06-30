const { auth, db } = require("./_firebaseAdmin");
const { HttpError } = require("./_http");

function canonicalRole(role = "") {
  const value = String(role || "").trim().toLowerCase();
  if (value === "docente") return "teacher";
  if (value === "administrador") return "admin";
  return value;
}

async function requireStudent(event) {
  const header = event.headers.authorization || event.headers.Authorization || "";
  if (!header.startsWith("Bearer ")) {
    throw new HttpError(401, "unauthenticated", "Falta Authorization Bearer token");
  }

  const token = header.slice("Bearer ".length);
  const decoded = await auth.verifyIdToken(token);
  const email = decoded.email;
  if (!email) throw new HttpError(401, "unauthenticated", "Token sin email.");

  const snap = await db.doc(`users/${email}`).get();
  if (!snap.exists) throw new HttpError(403, "permission-denied", "Perfil no registrado.");

  const profile = snap.data() || {};
  if (profile.active === false || profile.disabled === true) {
    throw new HttpError(403, "permission-denied", "Perfil deshabilitado.");
  }
  if (canonicalRole(profile.role) !== "student") {
    throw new HttpError(403, "permission-denied", "Solo estudiantes pueden usar esta funcion.");
  }

  return {
    decoded,
    email,
    uid: decoded.uid,
    profile: { id: snap.id, ...profile }
  };
}

module.exports = {
  requireStudent
};
