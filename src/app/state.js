export const appModulesState = {
  modulesLoaded: false
};

let sharedState = null;

export function initSharedState(initialState = {}) {
  sharedState = initialState;
  return sharedState;
}

export function getSharedState() {
  return sharedState;
}

export function readState(selector = state => state) {
  return selector(sharedState);
}

export function updateState(patch = {}) {
  if (!sharedState) sharedState = {};
  Object.assign(sharedState, patch);
  return sharedState;
}
