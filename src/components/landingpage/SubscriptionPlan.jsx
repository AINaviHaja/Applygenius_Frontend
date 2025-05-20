import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";
import Cookies from "js-cookie";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { setUserProfileInfo } from "../../store/slices/authSlice";
import posthog from "posthog-js";

function SubscriptionPlan({ isVisible, landingPage }) {
  const { planDetails } = useSelector((state) => state.landing);
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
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
  const dispatch = useDispatch();
  const token = Cookies.get("token");
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const navigate = useNavigate();
  const [loadingPlanId, setLoadingPlanId] = useState(null);

  // console.log(planDetails, subscriptionDetails, "plan details");

  const userid = Cookies.get("userid");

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
    if (Object.keys(planDetails)?.length == 0) {
      getAxios("getsubscription-v2", "get", false)
        .then((res) => {
          dispatch(setPlanDetails(res));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);

  console.log(userProfileInfo, "userProfileInfo?.email");

  const handleClick = async (plan) => {
    handlePostHog("Subscription", plan?.pricingName);
    if (token != undefined) {
      setLoadingPlanId(plan?.pricingId); // start loading spinner

      const postdata = {
        userid: userid,
        plan_id: plan?.pricingId,
        emailid: userProfileInfo?.email || "",
      };

      try {
        const response = await getAxios("checkout", "post", postdata, false);
        if (response && response[0].checkoutUrl) {
          window.location.href = response[0].checkoutUrl;
        } else {
          alert("Failed to get checkout URL");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
      } finally {
        setLoadingPlanId(null); // stop loading
      }
    } else {
      navigate("/signin");
    }
  };

  const currentPlanAmount =
    (planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount) ||
    0;
  return (
    <section
      id="pricing"
      className={`py-20 ${
        landingPage ? "bg-gray-50" : "bg-white"
      } transition-all duration-500 transform ${
        isVisible.pricing
          ? "translate-y-0 opacity-100"
          : "translate-y-10 opacity-0"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {landingPage && (
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Try 3 CV Tailorings for Free – Subscribe only if you love it
            </p>
          </div>
        )}

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: planDetails?.[2]?.pricingName || "ApplyGenius Free",
              price: planDetails?.[2]?.unitAmount || "0",
              period: "",
              features: planDetails?.[2]?.description,
              currency: planDetails?.[2]?.currency,
              description: planDetails?.[2]?.description,
              pricingId: planDetails?.[2]?.pricingId,
              pricingName: planDetails?.[2]?.pricingName,
              productId: planDetails?.[2]?.productId,
              unitAmount: planDetails?.[2]?.unitAmount,
              disable:
                planDetails?.[2]?.pricingId == subscriptionDetails?.plan_id,
              btnname:
                parseInt(currentPlanAmount) >
                parseInt(planDetails?.[2]?.unitAmount)
                  ? "Already Claimed Free Cvs"
                  : "Claim Your Free CVs Now",
            },
            {
              name: planDetails?.[1]?.pricingName || "ApplyGenius Pro",
              price: planDetails?.[1]?.unitAmount || "9.90",
              period: "/month",
              popular: true,
              features: planDetails?.[1]?.description,
              currency: planDetails?.[1]?.currency,
              description: planDetails?.[1]?.description,
              pricingId: planDetails?.[1]?.pricingId,
              pricingName: planDetails?.[1]?.pricingName,
              productId: planDetails?.[1]?.productId,
              unitAmount: planDetails?.[1]?.unitAmount,
              disable:
                planDetails?.[1]?.pricingId == subscriptionDetails?.plan_id,
              btnname: "Upgrade & Land that job",
            },
            {
              name: planDetails?.[0]?.pricingName || "ApplyGenius Enterprise",
              price: planDetails?.[0]?.unitAmount || "99.0",
              period: "/month",
              features: planDetails?.[0]?.description,
              currency: planDetails?.[0]?.currency,
              description: planDetails?.[0]?.description,
              pricingId: planDetails?.[0]?.pricingId,
              pricingName: planDetails?.[0]?.pricingName,
              productId: planDetails?.[0]?.productId,
              unitAmount: planDetails?.[0]?.unitAmount,
              disable: true,
              btnname: "Book a Demo",
            },
          ].map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white p-8 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 ${
                plan.popular
                  ? "border-2 border-transparent bg-gradient-to-r from-[#0C98EE] to-[#E442FC] p-[2px]"
                  : ""
              }`}
            >
              {/* {console.log(plan?.disable, plan, "check plan disable")} */}
              <div
                className={`h-full w-full rounded-xl bg-white p-6 ${
                  plan.popular ? "relative z-10" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-2xl font-bold text-gray-900">
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-bold text-blue-600">
                    ${plan.price}
                  </span>
                  <span className="ml-1 text-xl text-gray-500">
                    {plan.period}
                  </span>
                </div>
                <ul className="mt-8 space-y-4">
                  {Array.isArray(plan.features) &&
                    plan.features?.map((feature, fIndex) => (
                      <li
                        key={fIndex}
                        className={`flex ${
                          feature.includes("BONUS")
                            ? "items-center"
                            : "items-start"
                        }`}
                      >
                        {!feature.includes("BONUS") && (
                          <Check className="h-5 w-5 min-w-[20px] min-h-[20px] text-green-500 mr-2" />
                        )}
                        <span
                          className={`${
                            feature.includes("BONUS")
                              ? "text-md font-semibold text-gray-800"
                              : "text-gray-600 text-sm"
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                </ul>
                {/* {console.log(
                  plan?.disable,
                  subscriptionDetails,
                  parseInt(subscriptionDetails?.price),
                  parseInt(plan.price),
                  "check disable"
                )} */}
                <button
                  onClick={() => handleClick(plan)}
                  disabled={
                    loadingPlanId === plan.pricingId ||
                    plan?.disable ||
                    parseInt(currentPlanAmount) > parseInt(plan.price)
                  }
                  className={`mt-8 w-full px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 ${
                    plan.popular
                      ? "bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white hover:opacity-90"
                      : "bg-primarybtn text-white hover:bg-primarybtn/90"
                  } ${
                    loadingPlanId === plan.pricingId
                      ? "cursor-not-allowed opacity-70"
                      : ""
                  }`}
                >
                  {loadingPlanId === plan.pricingId ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 50 50">
                        <defs>
                          <linearGradient
                            id="spinner-gradient"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="0%"
                          >
                            <stop offset="0%" stopColor="white" />
                            <stop
                              offset="100%"
                              stopColor="white"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                        <circle
                          cx="25"
                          cy="25"
                          r="20"
                          fill="none"
                          stroke="url(#spinner-gradient)"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                      </svg>
                      Hold Tight, Upgrading...
                    </>
                  ) : plan?.pricingId == subscriptionDetails?.plan_id &&
                    (subscriptionDetails?.is_active === "canceled" ||
                      subscriptionDetails?.is_active === "cancelled") ? (
                    "Renew It"
                  ) : plan?.pricingId == subscriptionDetails?.plan_id ? (
                    "Current Plan"
                  ) : (
                    plan.btnname
                  )}
                </button>

                {/* {console.log(token, "check is authenticated")} */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SubscriptionPlan;
