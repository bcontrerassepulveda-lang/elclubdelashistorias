export function getEconomyApiBase() {
  const explicit = globalThis.window?.CLUB_ECONOMY_API_BASE
    || globalThis.ECONOMY_API_BASE
    || "";
  if (explicit) return String(explicit).replace(/\/$/, "");

  const hostname = globalThis.window?.location?.hostname || "";
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return "http://localhost:8888/.netlify/functions";
  }
  return "/.netlify/functions";
}

export async function getCurrentIdToken(firebaseContext = {}) {
  const auth = firebaseContext.auth;
  if (!auth?.currentUser) {
    const error = new Error("Sesion expirada o usuario no autenticado.");
    error.status = 401;
    error.code = "unauthenticated";
    throw error;
  }
  return auth.currentUser.getIdToken();
}

export async function callEconomyFunction(firebaseContext = {}, functionName = "", data = {}) {
  if (!functionName) {
    const error = new Error("Funcion economica no definida.");
    error.status = 400;
    error.code = "invalid-argument";
    throw error;
  }

  const token = await getCurrentIdToken(firebaseContext);
  const response = await fetch(`${getEconomyApiBase()}/${functionName}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ data })
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.ok === false) {
    const backendError = payload?.error || {};
    const error = new Error(backendError.message || response.statusText || "Error de economia segura.");
    error.status = response.status;
    error.code = backendError.code || `http-${response.status}`;
    error.payload = payload;
    throw error;
  }

  return payload;
}
