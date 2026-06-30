export function normalizeHashRoute(hash = "") {
  return String(hash || "").replace(/^#/, "") || "crear";
}
