export function isAdminRoute(route = "") {
  return ["equipo", "historial", "configuracion"].includes(route);
}
