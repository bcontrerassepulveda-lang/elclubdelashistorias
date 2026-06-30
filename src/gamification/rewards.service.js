import { callEconomyFunction } from "../shared/economy-api.service.js";

export function ownsReward(stats = {}, rewardId = "") {
  return Array.isArray(stats.ownedRewards) && stats.ownedRewards.includes(rewardId);
}

async function callRewardFunction(firebaseContext = {}, name = "", payload = {}) {
  return callEconomyFunction(firebaseContext, name, payload);
}

export async function purchaseReward(firebaseContext = {}, rewardId = "") {
  return callRewardFunction(firebaseContext, "purchaseReward", { rewardId });
}

export async function equipReward(firebaseContext = {}, rewardId = "", options = {}) {
  return callRewardFunction(firebaseContext, "equipReward", {
    rewardId,
    mascotName: options.mascotName || ""
  });
}

export function canEquipReward(stats = {}, rewardId = "") {
  return ownsReward(stats, rewardId);
}
