// const checkPerformAction = (
//   planDetails,
//   subscriptionDetails,
//   actionType,
//   currentCvCount,
//   restrictEdit
// ) => {
//   const currentPlan =
//     planDetails?.length > 0 &&
//     planDetails?.find(
//       (plan) => plan.pricingId === subscriptionDetails?.plan_id
//     );

//   if (!currentPlan) return false;

//   const isEnterprise = currentPlan.pricingName?.includes(
//     "ApplyGenius Enterprise"
//   );
//   const isPro = currentPlan.pricingName?.includes("ApplyGenius Pro");
//   const isFree = currentPlan.is_free;
//   // console.log(isEnterprise, isPro, isFree, "check which plan");
//   const now = new Date();
//   const nextBillingDate = new Date(subscriptionDetails.next_billing_date);
//   const isExpired = nextBillingDate < now;
//   // console.log(currentCvCount < 3, "current cv count");
//   if (isFree) {
//     switch (actionType) {
//       case "create":
//         return subscriptionDetails?.cv_usage < 3;
//       // case "download":
//       //   return currentCvCount < 3;
//       case "edit":
//         return (
//           subscriptionDetails?.cv_usage < 3 ||
//           (subscriptionDetails?.cv_usage == 3 && restrictEdit)
//         );
//       case "selectTemplate":
//         return false;
//       default:
//         return false;
//     }
//   }

//   if (
//     isPro &&
//     (subscriptionDetails.is_active === "active" ||
//       subscriptionDetails?.is_active === "canceled" ||
//       subscriptionDetails?.is_active === "cancelled") &&
//     !isExpired
//   ) {
//     switch (actionType) {
//       case "create":
//         return subscriptionDetails?.cv_usage < 50;
//       case "edit":
//       case "download":
//         return true;
//       case "selectTemplate":
//         return true;
//       default:
//         return false;
//     }
//   }

//   if (
//     isEnterprise &&
//     (subscriptionDetails.is_active === "active" ||
//       subscriptionDetails?.is_active === "canceled" ||
//       subscriptionDetails?.is_active === "cancelled") &&
//     !isExpired
//   ) {
//     return true;
//   }

//   return false;
// };
// export default checkPerformAction;

const checkPerformAction = (
  planDetails,
  subscriptionDetails,
  actionType,
  currentCvCount,
  restrictEdit
) => {
  const currentPlan =
    planDetails?.length > 0 &&
    planDetails?.find(
      (plan) => plan.pricingId === subscriptionDetails?.plan_id
    );

  if (!currentPlan) return false;
  console.log(subscriptionDetails, "check subscription details");
  const isEnterprise =
    currentPlan.pricingName?.includes("Team") ||
    currentPlan.pricingName?.includes("ApplyGenius Enterprise");
  const isPro =
    currentPlan.pricingName?.includes("Pro") ||
    currentPlan.pricingName?.includes("ApplyGenius Pro");
  const isFree = currentPlan.is_free;

  const now = new Date();
  const nextBillingDate = new Date(subscriptionDetails.next_billing_date);
  const isExpired = nextBillingDate < now;

  // ⚠️ Treat expired Pro/Enterprise as Free Plan
  const treatAsFree = (isPro || isEnterprise) && isExpired;
  // console.log(
  //   currentPlan,
  //   now,
  //   currentPlan.next_billing_date,
  //   nextBillingDate,
  //   isExpired,
  //   "check expired"
  // );

  if (isFree || treatAsFree) {
    switch (actionType) {
      case "create":
        return (
          subscriptionDetails?.cv_usage < (subscriptionDetails?.cv_limit || 3)
        );
      case "edit":
        return (
          subscriptionDetails?.cv_usage <
            (subscriptionDetails?.cv_limit || 3) ||
          (subscriptionDetails?.cv_usage ===
            (subscriptionDetails?.cv_limit || 3) &&
            restrictEdit)
        );
      case "selectTemplate":
        return false;
      default:
        return false;
    }
  }

  if (
    isPro &&
    (subscriptionDetails?.is_active === "active" ||
      subscriptionDetails?.is_active === "canceled" ||
      subscriptionDetails?.is_active === "cancelled") &&
    !isExpired
  ) {
    switch (actionType) {
      case "create":
        return (
          subscriptionDetails?.cv_usage < (subscriptionDetails?.cv_limit || 50)
        );
      case "edit":
      case "download":
      case "selectTemplate":
        return true;
      default:
        return false;
    }
  }

  if (
    isEnterprise &&
    (subscriptionDetails?.is_active === "active" ||
      subscriptionDetails?.is_active === "canceled" ||
      subscriptionDetails?.is_active === "cancelled") &&
    !isExpired
  ) {
    return true;
  }

  return false;
};

export default checkPerformAction;
