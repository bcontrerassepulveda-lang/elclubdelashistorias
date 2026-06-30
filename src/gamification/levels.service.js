export function clampLevel(level = 0, maxLevel = 50) {
  return Math.max(0, Math.min(maxLevel, Number(level || 0)));
}
