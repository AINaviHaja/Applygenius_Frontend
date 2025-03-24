import { Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Star } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setShowPricing } from "../store/slices/subscriptionSlice";
import { getAxios } from "../../api/axiosInstance";
import { setPlanDetails } from "../store/slices/landingSlice";
import Cookies from "js-cookie";
import SuccessStories from "./landingpage/SuccessStories";
import SubscriptionPlan from "./landingpage/SubscriptionPlan";

function PricingScreen() {
  const dispatch = useDispatch();
  const { showPricing, subscriptionDetails } = useSelector(
    (state) => state.subscription
  );
  const { planDetails } = useSelector((state) => state.landing);
  const { userProfileInfo } = useSelector((state) => state.auth);
  const userid = Cookies.get("userid");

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

  const onClose = () => {
    dispatch(setShowPricing(false));
  };

  console.log(subscriptionDetails, "check plan details");
  // const plans = [
  //   {
  //     name: "ApplyGenius Free",
  //     price: "0",
  //     period: "",
  //     features: [
  //       "3 CV Tailorings",
  //       "Basic ATS Optimization",
  //       "Standard Support",
  //       "24h Response Time",
  //     ],
  //   },
  //   {
  //     name: planDetails?.[1]?.pricingName,
  //     price: planDetails?.[1]?.unitAmount,
  //     period: "/month",
  //     popular: true,
  //     features: [
  //       "Unlimited CV Tailorings",
  //       "Advanced ATS Optimization",
  //       "Priority Support",
  //       "Instant Response Time",
  //       "Interview Tips",
  //       "Career Coaching",
  //     ],
  //     currency: planDetails?.[1]?.currency,
  //     description: planDetails?.[1]?.description,
  //     pricingId: planDetails?.[1]?.pricingId,
  //     pricingName: planDetails?.[1]?.pricingName,
  //     productId: planDetails?.[1]?.productId,
  //     unitAmount: planDetails?.[1]?.unitAmount,
  //   },
  //   {
  //     name: planDetails?.[0]?.pricingName,
  //     price: planDetails?.[0]?.unitAmount,
  //     period: "/month",
  //     features: [
  //       "Everything in Professional",
  //       "Custom Branding",
  //       "Team Management",
  //       "API Access",
  //       "Dedicated Account Manager",
  //       "Custom Integration",
  //     ],
  //     currency: planDetails?.[0]?.currency,
  //     description: planDetails?.[0]?.description,
  //     pricingId: planDetails?.[0]?.pricingId,
  //     pricingName: planDetails?.[0]?.pricingName,
  //     productId: planDetails?.[0]?.productId,
  //     unitAmount: planDetails?.[0]?.unitAmount,
  //   },
  // ];
  // ?.filter((x) => x.pricingId != subscriptionDetails?.plan_id);

  const handleSubscribeNow = async (plan) => {
    console.log(plan, "plan details");
    const postdata = {
      userid: userid,
      plan_id: plan?.pricingId,
      emailid: userProfileInfo?.email,
    };

    try {
      const response = await getAxios("checkout", "post", postdata, false);

      if (response && response[0].checkoutUrl) {
        onClose();
        window.location.href = response[0].checkoutUrl; // Redirect to Stripe checkout URL
      } else {
        alert("Failed to get checkout URL");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong. Please try again.");
    }
  };
  const isVisible = { testimonials: true, pricing: true };
  return (
    <Transition.Root show={showPricing} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-50 overflow-hidden"
        onClose={onClose}
      >
        <div className="modal-box  bg-base-100 absolute inset-0">
          {/* <div className=" modal-box bg-base-100 h-screen max-h-full w-full max-w-full"> */}
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto scrollbar-hide">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto">
                  {/* Close Button with Rotation Animation */}
                  <div className="absolute right-0 top-0 pr-4 pt-4">
                    <button
                      type="button"
                      className="rounded-full p-2 text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-300 hover:rotate-180"
                      onClick={onClose}
                    >
                      <span className="sr-only">Close</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="bg-white px-4 pt-5 sm:p-6 w-full">
                    <div className="text-center">
                      <h2 className="text-3xl font-bold text-gray-900">
                        Simple, Transparent Pricing
                      </h2>
                      <p className="mt-4 text-xl text-gray-600">
                        Choose the plan that best fits your needs
                      </p>
                    </div>

                    {/* Pricing Section */}
                    <SubscriptionPlan
                      isVisible={isVisible}
                      showCloseButton={true}
                      onClose={onClose}
                      landingPage={false}
                    />

                    {/* Testimonials Section */}
                    <SuccessStories isVisible={isVisible} landingPage={false} />
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default PricingScreen;
