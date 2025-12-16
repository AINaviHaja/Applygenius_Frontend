import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";
import {
  setRenewalMode,
  setShowPricing,
  setSubscriptionDetails,
  setPaymentHistory,
} from "../../store/slices/subscriptionSlice";
import { message } from "antd";
import Cookies from "js-cookie";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { setUserProfileInfo } from "../../store/slices/authSlice";
import posthog from "posthog-js";
import {
  trackUpgradeCTAClicked,
  trackCheckoutStarted,
} from "../../utils/eventTracking";

function SubscriptionPlan({ isVisible, landingPage }) {
  const { planDetails } = useSelector((state) => state.landing);

  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();
  const token = Cookies.get("token");
  const { subscriptionDetails, renewalMode } = useSelector(
    (state) => state.subscription
  );
  const navigate = useNavigate();
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [nextBillingInfo, setNextBillingInfo] = useState(null);

  const userid = Cookies.get("userid");

  const currentPlan =
    planDetails?.length > 0
      ? planDetails?.find((p) => p.pricingId === subscriptionDetails?.plan_id)
      : "";
  const currentBillingCycle = currentPlan?.billing_cycle;

  const getInfoMessage = () => {
    if (!subscriptionDetails || subscriptionDetails?.is_free) return null;

    const isActive = subscriptionDetails?.is_active === "active";
    const isCancelled =
      subscriptionDetails?.is_active === "cancelled" ||
      subscriptionDetails?.is_active === "canceled";

    if (isCancelled && renewalMode) {
      const nextBillingDate = new Date(subscriptionDetails?.next_billing_date);
      const today = new Date();

      if (today < nextBillingDate) {
        return {
          type: "info",
          message: `Your current ${currentBillingCycle} plan expires on ${nextBillingDate.toLocaleDateString(
            undefined,
            {
              year: "numeric",
              month: "short",
              day: "numeric",
            }
          )}. Your renewed plan will activate immediately after expiration.`,
        };
      }
    }

    if (isActive && !renewalMode) {
      const nextBillingDate = new Date(subscriptionDetails?.next_billing_date);
      return {
        type: "warning",
        message: `Your current ${currentBillingCycle} plan renews on ${nextBillingDate.toLocaleDateString(
          undefined,
          {
            year: "numeric",
            month: "short",
            day: "numeric",
          }
        )}. Any plan changes will take effect after this date.`,
      };
    }

    return null;
  };

  const infoMessage = getInfoMessage();

  const handlePostHog = (category, label) => {
    if ((isAuthenticated || token) && userProfileInfo?._id) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }

    posthog.capture("button_clicked", {
      category: category,
      label: label,
    });
  };

  useEffect(() => {
    if (
      Object.keys(userProfileInfo)?.length == 0 ||
      userProfileInfo?.length == 0
    ) {
      getAxios("getprfile-v2", "post", { userid: userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);

  useEffect(() => {
    if (Object.keys(planDetails)?.length == 0 || planDetails?.length == 3) {
      getAxios("getsubscription-v2", "get", false)
        .then((res) => {
          dispatch(setPlanDetails(res));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);

  // Fetch next billing information
  useEffect(() => {
    if (
      subscriptionDetails?.stripe_subscription_id &&
      subscriptionDetails?.is_active === "active"
    ) {
      getAxios(
        `next-billing?sub_id=${subscriptionDetails.stripe_subscription_id}`,
        "get",
        false
      )
        .then((res) => {
          if (res) {
            setNextBillingInfo(res);
          }
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      setNextBillingInfo(null);
    }
  }, [subscriptionDetails]);

  console.log(planDetails, "plan details");
  const handleClick = async (plan) => {
    handlePostHog("Subscription", plan?.pricingName);
    // console.log(plan, "selected plan");
    // console.log(
    //   plan?.billing_cycle == "monthly" && subscriptionDetails?.is_free
    //     ? plan?.coupon_code
    //     : "",
    //   plan?.coupon_code,
    //   "plan billing cycle"
    // );
    if (plan?.isEnterprise) {
      window.location.href = "https://applygenius.ai/contact";
      return;
    }

    if (token != undefined) {
      setLoadingPlanId(plan?.pricingId);

      // Check if user has an active subscription and wants to upgrade/downgrade
      if (
        !renewalMode &&
        subscriptionDetails?.is_active === "active" &&
        !subscriptionDetails?.is_free &&
        subscriptionDetails?.stripe_subscription_id
      ) {
        const currentPlan = planDetails?.find(
          (p) => p.pricingId === subscriptionDetails?.plan_id
        );
        const currentBillingCycle = currentPlan?.billing_cycle;
        const selectedBillingCycle = plan?.billing_cycle;

        // Determine if there's a scheduled switch to a different plan
        const nextPlanBillingCycle = nextBillingInfo?.priceId
          ? planDetails?.find((x) => x.pricingId === nextBillingInfo.priceId)
              ?.billing_cycle
          : currentBillingCycle;

        const hasScheduledSwitch = nextPlanBillingCycle !== currentBillingCycle;

        // Scenario 1: User clicks on their CURRENT ACTIVE plan AND there's a scheduled switch
        // This means they want to REVERT the scheduled switch
        if (
          currentBillingCycle === selectedBillingCycle &&
          hasScheduledSwitch
        ) {
          const postData = {
            subscription_Id: subscriptionDetails?.stripe_subscription_id,
            email: userProfileInfo?.email,
            action: "renew",
            name:
              (userProfileInfo?.profile?.firstName || "") +
              " " +
              (userProfileInfo?.profile?.lastName || ""),
            userid: userid,
          };

          try {
            await getAxios("cancel-sub", "post", postData, false);

            // Refresh subscription details and payment history
            const [subRes, historyRes] = await Promise.all([
              getAxios("sub_user_details", "post", { userId: userid }, false),
              getAxios("Gethistory", "post", { userId: userid }, false),
            ]);

            dispatch(setSubscriptionDetails(subRes?.[0]));
            dispatch(setPaymentHistory(historyRes));

            message.success(
              `Successfully reverted to ${currentBillingCycle} plan`
            );
            navigate(-1);
            setLoadingPlanId(null);
            return;
          } catch (error) {
            console.error("Revert plan error:", error);
            message.error("Failed to revert plan change");
            setLoadingPlanId(null);
            return;
          }
        }

        // Scenario 2: User wants to switch to a DIFFERENT plan (monthly <-> annual)
        if (currentBillingCycle !== selectedBillingCycle) {
          const postData = {
            subscription_Id: subscriptionDetails?.stripe_subscription_id,
            email: userProfileInfo?.email,
            name:
              (userProfileInfo?.profile?.firstName || "") +
              " " +
              (userProfileInfo?.profile?.lastName || ""),
            newpriceid: plan?.pricingId,
            userid: userid,
          };

          try {
            await getAxios("plan-change", "post", postData, false);

            // Refresh subscription details and payment history
            const [subRes, historyRes] = await Promise.all([
              getAxios("sub_user_details", "post", { userId: userid }, false),
              getAxios("Gethistory", "post", { userId: userid }, false),
            ]);
            console.log(subRes, "sub res after plan change");
            console.log(historyRes, "history res after plan change");
            dispatch(setSubscriptionDetails(subRes?.[0]));
            dispatch(setPaymentHistory(historyRes));

            message.success(
              currentBillingCycle === "monthly"
                ? "Successfully upgraded to annual plan"
                : "Successfully switched to monthly plan"
            );

            // Track upgrade CTA clicked (ViewContent conversion)
            if (currentBillingCycle === "monthly") {
              trackUpgradeCTAClicked({
                userId: userid,
                email: userProfileInfo?.email,
                ctaLocation: "subscription_change",
                planSelected: plan?.pricingName,
              });
            }

            navigate(-1);
            setLoadingPlanId(null);
            return;
          } catch (error) {
            console.error("Plan change error:", error);
            message.error("Failed to change plan");
            setLoadingPlanId(null);
            return;
          }
        }
      }

      // Check if this is a renewal and if it's before next billing date
      if (renewalMode) {
        const nextBillingDate = new Date(
          subscriptionDetails?.next_billing_date
        );
        const today = new Date();

        // If renewing before next billing date
        if (today < nextBillingDate) {
          // Get current plan billing cycle
          const currentPlan = planDetails?.find(
            (p) => p.pricingId === subscriptionDetails?.plan_id
          );
          const currentBillingCycle = currentPlan?.billing_cycle;
          const selectedBillingCycle = plan?.billing_cycle;

          // Check if user is switching plan type (monthly <-> annual)
          if (currentBillingCycle !== selectedBillingCycle) {
            // Switching plan type - use plan-change API
            const postData = {
              subscription_Id: subscriptionDetails?.stripe_subscription_id,
              email: userProfileInfo?.email,
              name:
                (userProfileInfo?.profile?.firstName || "") +
                " " +
                (userProfileInfo?.profile?.lastName || ""),
              newpriceid: plan?.pricingId,
              userid: userid,
            };

            try {
              await getAxios("plan-change", "post", postData, false);

              // Refresh subscription details and payment history
              const [subRes, historyRes] = await Promise.all([
                getAxios("sub_user_details", "post", { userId: userid }, false),
                getAxios("Gethistory", "post", { userId: userid }, false),
              ]);
              console.log(subRes, "sub res after plan change");
              console.log(historyRes, "history res after plan change");
              dispatch(setSubscriptionDetails(subRes?.[0]));
              dispatch(setPaymentHistory(historyRes));

              message.success("Plan changed successfully");
              dispatch(setRenewalMode(false));

              // Track upgrade CTA clicked during renewal (ViewContent conversion)
              if (
                currentBillingCycle === "monthly" &&
                selectedBillingCycle === "yearly"
              ) {
                trackUpgradeCTAClicked({
                  userId: userid,
                  email: userProfileInfo?.email,
                  ctaLocation: "renewal_upgrade",
                  planSelected: plan?.pricingName,
                });
              }

              navigate(-1);
              setLoadingPlanId(null);
              return;
            } catch (error) {
              console.error("Plan change error:", error);
              message.error("Failed to change plan");
              setLoadingPlanId(null);
              return;
            }
          } else {
            // Same plan type - use cancel-sub API with renew action
            const postData = {
              subscription_Id: subscriptionDetails?.stripe_subscription_id,
              email: userProfileInfo?.email,
              action: "renew",
              name:
                (userProfileInfo?.profile?.firstName || "") +
                " " +
                (userProfileInfo?.profile?.lastName || ""),
              userid: userid,
            };

            try {
              await getAxios("cancel-sub", "post", postData, false);

              // Refresh subscription details and payment history
              const [subRes, historyRes] = await Promise.all([
                getAxios("sub_user_details", "post", { userId: userid }, false),
                getAxios("Gethistory", "post", { userId: userid }, false),
              ]);

              dispatch(setSubscriptionDetails(subRes?.[0]));
              dispatch(setPaymentHistory(historyRes));

              message.success("Subscription renewed successfully");
              dispatch(setRenewalMode(false));
              navigate(-1);
              setLoadingPlanId(null);
              return;
            } catch (error) {
              console.error("Renewal error:", error);
              message.error("Failed to renew subscription");
              setLoadingPlanId(null);
              return;
            }
          }
        }
        // If after next billing date, treat as new purchase (continue with normal flow)
        dispatch(setRenewalMode(false));
      }

      const postdata = {
        userid: userid,
        plan_id: plan?.pricingId,
        emailid: userProfileInfo?.email || "",
        coupon:
          plan?.billing_cycle == "monthly" && subscriptionDetails?.is_free
            ? true
            : false,
        coupon_id:
          plan?.billing_cycle == "monthly" && subscriptionDetails?.is_free
            ? plan?.coupon_code
            : "",
      };

      // Track upgrade CTA clicked (ViewContent conversion)
      trackUpgradeCTAClicked({
        userId: userid,
        email: userProfileInfo?.email,
        ctaLocation: "pricing_page",
        planSelected: plan?.pricingName,
      });

      try {
        const response = await getAxios("checkout", "post", postdata, false);
        if (response && response[0].checkoutUrl) {
          // Track checkout started
          trackCheckoutStarted({
            userId: userid,
            email: userProfileInfo?.email,
            checkoutId: response[0].sessionId || Date.now().toString(),
            planId: plan?.pricingId,
            value: parseFloat(plan?.unitAmount) || 0,
            currency: "GBP",
          });

          window.location.href = response[0].checkoutUrl;
        } else {
          alert("Failed to get checkout URL");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
      } finally {
        setLoadingPlanId(null);
      }
    } else {
      navigate("/signin");
    }
  };

  const getFilteredPlans = () => {
    if (!planDetails || planDetails.length === 0) return [];
    return planDetails.filter((plan) => plan.billing_cycle === billingCycle);
  };

  const filteredPlans = getFilteredPlans();

  const freePlan = filteredPlans.find((p) => p.is_free === true);
  const proPlan = filteredPlans.find(
    (p) => p.cv_limit === "50" && p.is_free === false
  );
  const enterprisePlan = filteredPlans.find(
    (p) => p.cv_limit === "unlimited" && p.is_free === false
  );

  const currentPlanAmount =
    (planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount) ||
    0;

  const calculateSavings = (plan) => {
    if (billingCycle === "yearly" && plan) {
      const monthlyEquivalent = planDetails.find(
        (p) => p.productId === plan.productId && p.billing_cycle === "monthly"
      );
      if (monthlyEquivalent) {
        const yearlyCost = parseFloat(plan.unitAmount);
        const monthlyCost = parseFloat(monthlyEquivalent.unitAmount) * 12;
        const savings = monthlyCost - yearlyCost;
        return savings > 0 ? savings : 0;
      }
    }
    return 0;
  };
  console.log(subscriptionDetails, "subscription details");
  const getMonthlyEquivalent = (plan) => {
    if (billingCycle === "yearly" && plan) {
      return (parseFloat(plan.unitAmount) / 12).toFixed(0);
    }
    const price = parseFloat(plan.unitAmount);
    if (billingCycle === "monthly" && plan.cv_limit === "50" && !plan.is_free) {
      return (price * 0.5).toFixed(0);
    }
    return price.toFixed(plan.is_free ? 0 : 2);
  };

  const getOriginalMonthlyPrice = (plan) => {
    if (billingCycle === "yearly" && plan) {
      const monthlyPlan = planDetails.find(
        (p) => p.productId === plan.productId && p.billing_cycle === "monthly"
      );
      if (monthlyPlan) {
        return parseFloat(monthlyPlan.unitAmount).toFixed(0);
      }
    }
    if (billingCycle === "monthly" && plan.cv_limit === "50" && !plan.is_free) {
      return parseFloat(plan.unitAmount).toFixed(0);
    }
    return null;
  };

  const getFreeDuration = (plan) => {
    const savings = calculateSavings(plan);
    if (savings > 0) {
      const monthlyPrice = parseFloat(
        planDetails.find(
          (p) => p.productId === plan.productId && p.billing_cycle === "monthly"
        )?.unitAmount || 0
      );
      if (monthlyPrice > 0) {
        return (savings / monthlyPrice).toFixed(1);
      }
    }
    return 0;
  };

  const renderPlanCard = (plan, planType) => {
    if (!plan) return null;
    // console.log(plan, "render plan card");
    const isEnterprise = planType === "enterprise";
    const isPro = planType === "pro";
    const isFree = planType === "free";

    const badgeText =
      plan?.pricingName || (isFree ? "Free" : isPro ? "Pro" : "Enterprise");
    const freeDuration = getFreeDuration(plan);
    const savings = plan?.savedAmount || calculateSavings(plan);
    const monthlyPrice = getMonthlyEquivalent(plan);
    const originalPrice = getOriginalMonthlyPrice(plan);
    // console.log(
    //   freeDuration,
    //   "free duration",
    //   savings,
    //   "savings",
    //   monthlyPrice,
    //   "monthly price",
    //   originalPrice,
    //   "original price"
    // );
    return (
      <div
        className={`relative rounded-3xl overflow-hidden ${
          isPro
            ? "bg-gradient-to-br from-sky-500 to-sky-500 shadow-2xl transform scale-105"
            : "bg-white shadow-lg"
        }`}
      >
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div
              className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide ${
                isPro ? "bg-white text-sky-600" : "bg-pink-500 text-white"
              }`}
            >
              {badgeText}
            </div>
            {billingCycle === "yearly" && freeDuration > 0 && (
              <div
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                  isPro
                    ? "bg-green-400 text-white"
                    : "bg-green-100 text-green-800"
                }`}
              >
                You get {freeDuration} months for Free
              </div>
            )}
            {isPro && billingCycle === "monthly" && (
              <div className="inline-flex items-center rounded-full bg-green-400 px-3 py-1 text-xs font-bold text-white">
                50% off first 3 months
              </div>
            )}
          </div>

          <div className="mb-2 flex items-baseline gap-2">
            <span
              className={`text-6xl font-bold ${
                isPro ? "text-white" : "text-gray-900"
              }`}
            >
              ${monthlyPrice}
            </span>
            <span
              className={`text-lg ${isPro ? "text-white/80" : "text-gray-500"}`}
            >
              /mo
            </span>
            {originalPrice && (
              <span
                className={`text-3xl line-through ${
                  isPro ? "text-white/50" : "text-gray-400"
                }`}
              >
                ${originalPrice}
              </span>
            )}
          </div>

          {billingCycle === "yearly" && savings > 0 && (
            <div className="mb-6">
              <span
                className={`text-sm font-semibold ${
                  isPro ? "text-yellow-300" : "text-yellow-600"
                }`}
              >
                Save ${savings.toFixed(0)}/year
              </span>
              <span
                className={`text-sm ml-2 ${
                  isPro ? "text-white/70" : "text-gray-500"
                }`}
              >
                Billed as ${plan.unitAmount}/year
              </span>
            </div>
          )}

          <div className="mt-8 mb-8">
            <h4
              className={`text-sm font-semibold mb-4 ${
                isPro ? "text-white" : "text-gray-900"
              }`}
            >
              What's included:
            </h4>
            <ul className="space-y-3">
              {plan.description
                ?.filter(
                  (item) =>
                    !item.includes("🎁 BONUS") &&
                    !item.includes("Everything in Free")
                )
                ?.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check
                      className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                        isPro ? "text-white" : "text-blue-500"
                      }`}
                    />
                    <span
                      className={`text-sm leading-relaxed ${
                        isPro ? "text-white" : "text-gray-700"
                      }`}
                    >
                      {feature.includes("–")
                        ? feature.split("–")[0].trim()
                        : feature}
                    </span>
                  </li>
                ))}
            </ul>
          </div>

          <button
            onClick={() =>
              handleClick({
                ...plan,
                isEnterprise: isEnterprise,
              })
            }
            disabled={
              !isEnterprise &&
              (loadingPlanId === plan.pricingId ||
                (plan.pricingId === subscriptionDetails?.plan_id &&
                  !renewalMode &&
                  // Allow clicking if there's a scheduled switch and user wants to revert
                  !(
                    nextBillingInfo?.priceId &&
                    nextBillingInfo.priceId !== subscriptionDetails?.plan_id
                  )) ||
                (isFree && parseInt(currentPlanAmount) > 0))
            }
            className={`w-full px-6 py-3.5 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              isPro
                ? "text-white hover:opacity-90 shadow-lg"
                : "border-2 border-pink-500 text-pink-600 hover:bg-pink-50"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            style={isPro ? { backgroundColor: "rgb(74, 222, 128)" } : {}}
          >
            {loadingPlanId === plan.pricingId ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : renewalMode &&
              plan.pricingId === subscriptionDetails?.plan_id ? (
              <>
                Renew Plan <span className="text-lg">→</span>
              </>
            ) : plan.pricingId === subscriptionDetails?.plan_id &&
              !renewalMode ? (
              "Current Plan"
            ) : isEnterprise ? (
              <>
                Contact Us <span className="text-lg">→</span>
              </>
            ) : isFree && parseInt(currentPlanAmount) > 0 ? (
              "Already Claimed"
            ) : (
              <>
                Upgrade now <span className="text-lg">→</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      id="pricing"
      className={`py-20 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 transition-all duration-500 transform ${
        isVisible.pricing
          ? "translate-y-0 opacity-100"
          : "translate-y-10 opacity-0"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-gray-900 mb-3">
            Your Next Interview Starts Here.
            <br />
            Get the Job.
          </h2>
          <p className="text-lg text-gray-600">
            while everyone is scrambling with rejected applications, you'll walk
            in prepared - backend by AI that knows exactly what hiring manager
            wants.
          </p>
        </div>

        {infoMessage && (
          <div
            className={`max-w-4xl mx-auto mb-8 p-4 rounded-lg border-l-4 ${
              infoMessage.type === "info"
                ? "bg-blue-50 border-blue-500"
                : "bg-amber-50 border-amber-500"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {infoMessage.type === "info" ? (
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5 text-amber-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    infoMessage.type === "info"
                      ? "text-blue-800"
                      : "text-amber-800"
                  }`}
                >
                  {infoMessage.message}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="relative flex items-center justify-center gap-4 mb-12">
          <span
            className={`text-lg font-semibold transition-colors ${
              billingCycle === "monthly" ? "text-gray-900" : "text-gray-500"
            }`}
          >
            Monthly
          </span>
          <button
            onClick={() =>
              setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")
            }
            className="relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 shadow-sm"
            style={{
              backgroundColor: "#0C98EE",
              border: "2px solid #0C98EE",
            }}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
                billingCycle === "yearly" ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          </button>
          <span
            className={`text-lg font-semibold transition-colors ${
              billingCycle === "yearly" ? "text-gray-900" : "text-gray-500"
            }`}
          >
            Annual
          </span>
          {billingCycle === "yearly" && (
            <span className="absolute left-1/2 ml-32 inline-flex items-center rounded-full bg-green-400 px-3 py-1 text-xs font-bold text-white animate-in fade-in slide-in-from-left-2 duration-300">
              Save up to 30%
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-6xl mx-auto">
          {renderPlanCard(freePlan, "free")}
          {renderPlanCard(proPlan, "pro")}
          {renderPlanCard(enterprisePlan, "enterprise")}
        </div>
      </div>
    </section>
  );
}

export default SubscriptionPlan;
