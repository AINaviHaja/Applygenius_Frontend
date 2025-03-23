import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";
import Cookies from "js-cookie";
import { Check } from "lucide-react";

function SubscriptionPlan({ isVisible, landingPage }) {
  const { planDetails } = useSelector((state) => state.landing);
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();
  const token = Cookies.get("token");
  console.log(planDetails, "plan details");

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
  const userid = Cookies.get("userid");
  console.log(userProfileInfo?.email, "userProfileInfo?.email");

  const handleClick = async (plan) => {
    if (token != undefined) {
      const postdata = {
        userid: userid,
        plan_id: plan?.pricingId,
        emailid: userProfileInfo?.email,
      };

      try {
        const response = await getAxios("checkout", "post", postdata, false);

        if (response && response[0].checkoutUrl) {
          window.location.href = response[0].checkoutUrl; // Redirect to Stripe checkout URL
        } else {
          alert("Failed to get checkout URL");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
      }
    } else {
      navigate("/signin");
    }
  };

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
              name: "ApplyGenius Free",
              price: "0",
              period: "",
              features: [
                "3 CV Tailorings",
                "Basic ATS Optimization",
                "Standard Support",
                "24h Response Time",
              ],
            },
            {
              name: planDetails?.[1]?.pricingName || "ApplyGenius Pro",
              price: planDetails?.[1]?.unitAmount || "9.90",
              period: "/month",
              popular: true,
              features: [
                "Unlimited CV Tailorings",
                "Advanced ATS Optimization",
                "Priority Support",
                "Instant Response Time",
                "Interview Tips",
                "Career Coaching",
              ],
              currency: planDetails?.[1]?.currency,
              description: planDetails?.[1]?.description,
              pricingId: planDetails?.[1]?.pricingId,
              pricingName: planDetails?.[1]?.pricingName,
              productId: planDetails?.[1]?.productId,
              unitAmount: planDetails?.[1]?.unitAmount,
            },
            {
              name: planDetails?.[0]?.pricingName || "ApplyGenius Enterprise",
              price: planDetails?.[0]?.unitAmount || "99.0",
              period: "/month",
              features: [
                "Everything in Professional",
                "Custom Branding",
                "Team Management",
                "API Access",
                "Dedicated Account Manager",
                "Custom Integration",
              ],
              currency: planDetails?.[0]?.currency,
              description: planDetails?.[0]?.description,
              pricingId: planDetails?.[0]?.pricingId,
              pricingName: planDetails?.[0]?.pricingName,
              productId: planDetails?.[0]?.productId,
              unitAmount: planDetails?.[0]?.unitAmount,
            },
          ].map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 ${
                plan.popular
                  ? "border-2 border-transparent bg-gradient-to-r from-[#0C98EE] to-[#E442FC] p-[2px]"
                  : ""
              }`}
            >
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
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleClick(plan)}
                  className={`mt-8 w-full px-4 py-2 rounded-lg transition ${
                    plan.popular
                      ? "bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white hover:opacity-90"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {
                    // plan.price === "0" &&
                    token != undefined ? "Subscribe Now" : "Start now for free"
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
