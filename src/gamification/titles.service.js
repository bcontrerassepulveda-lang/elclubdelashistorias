import { callEconomyFunction } from "../shared/economy-api.service.js";

export function uniqueTitles(titles = []) {
  return [...new Set(Array.isArray(titles) ? titles.filter(Boolean) : [])];
}

async function callTitleFunction(firebaseContext = {}, name = "", payload = {}) {
  return callEconomyFunction(firebaseContext, name, payload);
}

export async function unlockTitle(firebaseContext = {}, titleRuleId = "") {
  return callTitleFunction(firebaseContext, "unlockTitle", { titleRuleId });
}

export async function equipTitle(firebaseContext = {}, titleName = "") {
  return callTitleFunction(firebaseContext, "equipTitle", { titleName });
}

export function hasUnlockedTitle(stats = {}, titleName = "") {
  return uniqueTitles(stats.unlockedTitles).includes(titleName);
}
