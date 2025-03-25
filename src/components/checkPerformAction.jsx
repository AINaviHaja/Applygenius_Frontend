const checkPerformAction = (
  planDetails,
  subscriptionDetails,
  actionType,
  currentCvCount
) => {
  const currentPlan =
    planDetails?.length > 0 &&
    planDetails?.find(
      (plan) => plan.pricingId === subscriptionDetails?.plan_id
    );

  if (!currentPlan) return false;

  const isEnterprise =
    currentPlan.pricingName ===
    "ApplyGenius Enterprise (Get Hired Tier – For Bootcamps, Agencies & Teams)";
  const isPro =
    currentPlan.pricingName === "ApplyGenius Pro (Get More Interviews Tier)";
  const isFree = currentPlan.is_free;
  // console.log(isEnterprise, isPro, isFree, "check which plan");
  const now = new Date();
  const nextBillingDate = new Date(subscriptionDetails.next_billing_date);
  const isExpired = nextBillingDate < now;
  // console.log(currentCvCount < 3, "current cv count");
  if (isFree) {
    switch (actionType) {
      case "create":
        return currentCvCount < 3;
      case "download":
        return currentCvCount < 3;
      case "edit":
        return currentCvCount < 3;
      case "selectTemplate":
        return false;
      default:
        return false;
    }
  }

  if (
    isPro &&
    subscriptionDetails.is_active === "active" &&
    // ||
    // subscriptionDetails?.is_active === "canceled" ||
    // subscriptionDetails?.is_active === "cancelled"
    !isExpired
  ) {
    switch (actionType) {
      case "create":
        return currentCvCount < 50;
      case "edit":
      case "download":
        return true;
      case "selectTemplate":
        return false;
      default:
        return false;
    }
  }

  if (
    isEnterprise &&
    (subscriptionDetails.is_active === "active" ||
      subscriptionDetails?.is_active === "canceled" ||
      subscriptionDetails?.is_active === "cancelled") &&
    !isExpired
  ) {
    return true;
  }

  return false;
};
export default checkPerformAction;
