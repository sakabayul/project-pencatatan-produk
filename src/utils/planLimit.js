export const canAddProduct = (plan, currentTotalProducts) => {
  if (!plan) return false;

  const max = plan.limits.maxProducts;

  return currentTotalProducts < max;
};

export const canAddTransaction = (plan, currentTotalTransactions) => {
  if (!plan) return false;

  const max = plan.limits.maxTransactions;

  return currentTotalTransactions < max;
};

export const canUseFeature = (plan, featureName) => {
  if (!plan) return false;

  return plan.features[featureName] === true;
};