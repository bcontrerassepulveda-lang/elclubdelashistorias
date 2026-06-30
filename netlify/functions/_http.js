function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };
}

function json(statusCode, payload) {
  return {
    statusCode,
    headers: corsHeaders(),
    body: JSON.stringify(payload)
  };
}

function noContent() {
  return {
    statusCode: 204,
    headers: corsHeaders(),
    body: ""
  };
}

function parseJsonBody(event) {
  if (!event.body) return {};
  try {
    return JSON.parse(event.body);
  } catch {
    throw new HttpError(400, "invalid-argument", "JSON invalido.");
  }
}

function requirePost(event) {
  if (event.httpMethod === "OPTIONS") return noContent();
  if (event.httpMethod !== "POST") {
    throw new HttpError(405, "method-not-allowed", "Metodo no permitido");
  }
  return null;
}

class HttpError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function statusFromCode(code = "") {
  if (code === "unauthenticated") return 401;
  if (code === "permission-denied") return 403;
  if (code === "not-found") return 404;
  if (code === "already-exists") return 409;
  if (code === "failed-precondition") return 412;
  if (code === "invalid-argument") return 400;
  if (code === "method-not-allowed") return 405;
  return 500;
}

function errorResponse(error) {
  const code = error.code || "internal";
  const statusCode = error.statusCode || statusFromCode(code);
  return json(statusCode, {
    ok: false,
    error: {
      code,
      message: error.message || "Error interno"
    }
  });
}

module.exports = {
  HttpError,
  corsHeaders,
  errorResponse,
  json,
  noContent,
  parseJsonBody,
  requirePost
};
