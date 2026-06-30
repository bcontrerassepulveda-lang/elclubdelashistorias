import { callEconomyFunction as callNetlifyEconomyFunction } from "../shared/economy-api.service.js";

export function getPergaminBalance(stats = {}) {
  return Number(stats.pergamins || 0);
}

export function canUseEconomyFunctions(firebaseContext = {}) {
  return Boolean(firebaseContext.auth);
}

export async function callEconomyFunction(firebaseContext = {}, name = "", payload = {}) {
  return callNetlifyEconomyFunction(firebaseContext, name, payload);
}

export function inferAwardSource(transactionInput = {}) {
  const actionKey = String(transactionInput.actionKey || "");
  if (actionKey.startsWith("publish:")) return "publishStory";
  if (actionKey.startsWith("oracle-publish:")) return "oraclePublish";
  if (actionKey.startsWith("read:")) return "readStory";
  if (actionKey.startsWith("comment:")) return "comment";
  if (actionKey.startsWith("spell:")) return "spellCheck";
  if (actionKey.startsWith("draft:")) return "saveDraft";
  if (actionKey.startsWith("challenge:")) return "challengeComplete";
  if (actionKey.startsWith("game:")) return "gameComplete";
  return "";
}

export function inferSourceId(transactionInput = {}) {
  if (transactionInput.relatedStoryId) return transactionInput.relatedStoryId;
  const actionKey = String(transactionInput.actionKey || "");
  const parts = actionKey.split(":");
  if (parts.length > 1) return parts[1];
  return "";
}

export async function requestPergaminAward(firebaseContext = {}, transactionInput = {}) {
  const source = transactionInput.source || inferAwardSource(transactionInput);
  if (!source) throw new Error("Fuente de pergaminos no soportada por backend");
  return callEconomyFunction(firebaseContext, "awardPergamins", {
    source,
    sourceId: transactionInput.sourceId || inferSourceId(transactionInput),
    metadata: {
      actionKey: transactionInput.actionKey || "",
      fingerprint: transactionInput.fingerprint || "",
      gameId: transactionInput.gameId || "",
      commentText: transactionInput.commentText || ""
    }
  });
}

export async function recordGameCompletion(firebaseContext = {}, { gameId = "" } = {}) {
  return callEconomyFunction(firebaseContext, "recordGameCompletion", { gameId });
}

export async function completeChallenge(firebaseContext = {}, { challengeId = "" } = {}) {
  return callEconomyFunction(firebaseContext, "completeChallenge", { challengeId });
}

export function canApplyPergaminTransaction(stats = {}, { type = "earn", amount = 0, actionKey = "" } = {}) {
  const value = Math.abs(Number(amount || 0));
  if (!value) return false;
  if (actionKey && stats.pergaminActionLedger?.[actionKey]) return false;
  if (type === "spend" && Number(stats.pergaminsAvailable || 0) < value) return false;
  return true;
}

export function applyPergaminTransaction(stats = {}, transactionInput = {}) {
  const type = transactionInput.type || "earn";
  const amount = Math.abs(Number(transactionInput.amount || 0));
  const signedAmount = type === "spend" ? -amount : amount;
  const nextStats = {
    ...stats,
    pergaminsAvailable: Number(stats.pergaminsAvailable || 0) + signedAmount,
    pergaminsTotalEarned: Number(stats.pergaminsTotalEarned || 0) + (type === "earn" ? amount : 0),
    pergaminsSpent: Number(stats.pergaminsSpent || 0) + (type === "spend" ? amount : 0),
    pergaminActionLedger: { ...(stats.pergaminActionLedger || {}) },
    pergaminTransactions: Array.isArray(stats.pergaminTransactions) ? [...stats.pergaminTransactions] : []
  };
  if (transactionInput.actionKey) nextStats.pergaminActionLedger[transactionInput.actionKey] = true;

  const transaction = {
    id: transactionInput.id || crypto.randomUUID(),
    studentId: transactionInput.studentId || "",
    studentName: transactionInput.studentName || "",
    type,
    amount: signedAmount,
    reason: transactionInput.reason || "",
    message: transactionInput.message || "",
    relatedStoryId: transactionInput.relatedStoryId || "",
    createdAt: transactionInput.createdAt || new Date().toISOString(),
    balanceAfter: nextStats.pergaminsAvailable
  };

  nextStats.pergaminTransactions = [transaction, ...nextStats.pergaminTransactions].slice(0, 80);
  nextStats.lastPergaminReward = transaction;
  nextStats.lastUpdated = transaction.createdAt;
  return { stats: nextStats, transaction };
}
