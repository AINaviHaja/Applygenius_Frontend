import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";
import Cookies from "js-cookie";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

function SubscriptionPlan({ isVisible, landingPage }) {
  const { planDetails } = useSelector((state) => state.landing);
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();
  const token = Cookies.get("token");
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const navigate = useNavigate();
  console.log(planDetails, subscriptionDetails, "plan details");
  const userid = Cookies.get("userid");
  console.log(userProfileInfo?.email, "userProfileInfo?.email");
  const handleClick = async (plan) => {
    if (token != undefined) {
      // const postdata = {
      //   userid: userid,
      //   plan_id: plan?.pricingId,
      //   emailid: userProfileInfo?.email,
      // };

      // try {
      //   const response = await getAxios("checkout", "post", postdata, false);

      //   if (response && response[0].checkoutUrl) {
      //     window.location.href = response[0].checkoutUrl; // Redirect to Stripe checkout URL
      //   } else {
      //     alert("Failed to get checkout URL");
      //   }
      // } catch (error) {
      //   console.error("Error:", error);
      //   alert("Something went wrong. Please try again.");
      // }
      navigate("/applications");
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
              features: [
                "3 AI-Optimized CVs Per Month – Tailored to job descriptions to make your profile stand out.",
                "3 AI-Written Cover Letters – Designed to grab recruiters’ attention.",
                "Basic ATS Optimization – Ensures your CV passes applicant tracking systems.",
                "Standard Support (48h Response Time)",
                "🎁 BONUS",
                "LinkedIn Profile Optimization Guide(PDF, AI-generated) – Stand out in recruiter searches & get more inbound job opportunities.",
                "Exclusive Webinar: How to Get 5x More Interviews in 30 Days – Actionable strategies to increase interview callbacks.",
              ],
              currency: planDetails?.[2]?.currency,
              description: planDetails?.[2]?.description,
              pricingId: planDetails?.[2]?.pricingId,
              pricingName: planDetails?.[2]?.pricingName,
              productId: planDetails?.[2]?.productId,
              unitAmount: planDetails?.[2]?.unitAmount,
              disable:
                planDetails?.[2]?.pricingId == subscriptionDetails?.plan_id,
            },
            {
              name: planDetails?.[1]?.pricingName || "ApplyGenius Pro",
              price: planDetails?.[1]?.unitAmount || "9.90",
              period: "/month",
              popular: true,
              features: planDetails?.[1]?.description,
              currency: planDetails?.[1]?.currency,
              description:
                // planDetails?.[1]?.description||
                [
                  "50 AI-Optimized CVs Per Month – Ensures every job application stands out.",
                  "50 AI-Written Cover Letters – Crafted to get recruiters interested instantly.",
                  "Advanced ATS Optimization – Pass resume screenings & reach hiring managers.",
                  "Priority Support – Get faster responses & guidance.",
                  "Weekly Career Coaching Calls – Insider strategies to ace applications & interviews.",
                  "🎁 BONUS",
                  "Everything in Free PLUS",
                  "Tech Resume Masterclass (AI-generated PDF + Video) – What hiring managers actually look for in a resume.",
                  "Mock Interview AI Tool – Practice, improve, and feel confident before real interviews.",
                  "AI-Generated Cover Letter for Any Job – Helps you stand out in the first 10 seconds.",
                  "Personalized Job Alerts – Be the first to apply for high-quality job openings.",
                ],
              pricingId: planDetails?.[1]?.pricingId,
              pricingName: planDetails?.[1]?.pricingName,
              productId: planDetails?.[1]?.productId,
              unitAmount: planDetails?.[1]?.unitAmount,
              disable:
                planDetails?.[1]?.pricingId == subscriptionDetails?.plan_id,
            },
            {
              name: planDetails?.[0]?.pricingName || "ApplyGenius Enterprise",
              price: planDetails?.[0]?.unitAmount || "99.0",
              period: "/month",
              features: planDetails?.[0]?.description,
              currency: planDetails?.[0]?.currency,
              description:
                // planDetails?.[0]?.description,
                [
                  "Unlimited AI CVs & Cover Letters – No application limits, maximize opportunities.",
                  "Custom Branding – Agencies & schools can offer CV optimization under their own name.",
                  "Team Management – Manage multiple job seekers in one platform.",
                  "Dedicated Account Manager – Personalized support to help job seekers succeed.",
                  "🎁 BONUS",
                  "White-Label Resume Service – Sell AI-enhanced CVs under your brand.",
                  "Done-for-You Resume Optimization (Team-Wide) – Ensure every candidate gets noticed.",
                  "Job Referral Network Access – Insider access to hidden, high-quality job opportunities.",
                ],
              pricingId: planDetails?.[0]?.pricingId,
              pricingName: planDetails?.[0]?.pricingName,
              productId: planDetails?.[0]?.productId,
              unitAmount: planDetails?.[0]?.unitAmount,
              disable:
                planDetails?.[0]?.pricingId == subscriptionDetails?.plan_id,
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
              {console.log(plan?.disable, plan, "check plan disable")}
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
                  {plan.features?.length > 0 &&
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
                {console.log(
                  plan?.disable,
                  subscriptionDetails,
                  parseInt(subscriptionDetails?.price),
                  parseInt(plan.price),
                  "check disable"
                )}
                <button
                  onClick={() => handleClick(plan)}
                  disabled={
                    token != undefined &&
                    (plan?.disable ||
                      parseInt(currentPlanAmount) > parseInt(plan.price))
                  }
                  className={`mt-8 w-full px-4 py-2 rounded-lg transition ${
                    plan.popular
                      ? "bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white hover:opacity-90"
                      : "bg-primarybtn text-white hover:bg-primarybtn/90"
                    // : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {
                    // plan.price === "0" &&
                    // plan?.disable
                    //   ? "Already Subscribed"
                    //   : plan.price == "0" && token != undefined
                    //   ? "Free plan"
                    //   : parseInt(currentPlanAmount) > parseInt(plan.price)
                    //   ? "Subscribe Now"
                    //   : token != undefined && plan.price != "0"
                    //   ? "Upgrade"
                    //   :
                    plan?.pricingId == "1"
                      ? "Claim Your Free CVs Now"
                      : plan?.pricingId == "price_1R1RUlBwLuFquGRfDnMWuh4L"
                      ? "Upgrade & Land that job"
                      : plan?.pricingId == "price_1R1RVwBwLuFquGRfuErrJ9tN"
                      ? "Book a Demo"
                      : "Claim Your Free CVs Now"
                  }
                </button>
                {console.log(token, "check is authenticated")}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SubscriptionPlan;
