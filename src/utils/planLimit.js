const isWithinLimit = (max, currentTotal) => {
  if (max === -1) return true;     // unlimited
  if (max == null) return false;   // safety
  
  return currentTotal < max;
};

export const canAddProduct = (plan, total) => {
  return plan ? isWithinLimit(plan?.planLimit?.maxProducts, total) : false;
};

export const canAddTransaction = (plan, total) => {
  return plan ? isWithinLimit(plan?.planLimit?.maxTransactions, total) : false;
};

export const canAddGuard = (plan, total) => {
  return plan ? isWithinLimit(plan?.planLimit?.maxUsers, total) : false;
};

export const canUseFeature = (plan, featureName) => {
  if (!plan) return false;

  return plan?.features?.[featureName] === true;
};