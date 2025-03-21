import { Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Star } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setShowPricing } from "../store/slices/subscriptionSlice";
import { getAxios } from "../../api/axiosInstance";
import { setPlanDetails } from "../store/slices/landingSlice";
import Cookies from "js-cookie";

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
      getAxios("getsubscription", "get", false)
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
  const plans = [
    {
      name: planDetails?.[1]?.pricingName,
      price: planDetails?.[1]?.unitAmount,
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
      name: planDetails?.[0]?.pricingName,
      price: planDetails?.[0]?.unitAmount,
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
  ];
  // ?.filter((x) => x.pricingId != subscriptionDetails?.plan_id);

  const testimonials = [
    {
      name: "Rajesh Sharma",
      role: "Senior Software Engineer",
      company: "TCS",
      image: "https://mighty.tools/mockmind-api/content/cartoon/10.jpg",
      quote:
        "ApplyGenius helped me land a great job at <span class='highlight'> TCS </span> in just 2 weeks! The <span class='highlight'> AI-powered optimization </span> made my resume stand out.",
      featured: true,
    },
    {
      name: "Priya Nair",
      role: "Product Marketing Manager",
      company: "Infosys",
      image: "https://mighty.tools/mockmind-api/content/cartoon/7.jpg",
      quote:
        "Using ApplyGenius was <span class='highlight'>life-changing</span>. Went from zero callbacks to <span class='highlight'>5 interview offers in one week</span>!",
    },
    {
      name: "Amit Verma",
      role: "Data Scientist",
      company: "Amazon",
      image: "https://mighty.tools/mockmind-api/content/cartoon/14.jpg",
      quote:
        "The <span class='highlight'> AI </span> resume tailoring is amazing. I secured a <span class='highlight'> ₹25 LPA </span> package after just 3 job applications!",
    },
    {
      name: "Sneha Reddy",
      role: "UX Design Lead",
      company: "Wipro",
      image: "https://mighty.tools/mockmind-api/content/cartoon/4.jpg",
      quote:
        "From endless rejections to <span class='highlight'>multiple offers in 10 days</span>. The ATS optimization really works!",
      featured: false,
    },
    {
      name: "Ananya Iyer",
      role: "Finance Director",
      company: "ICICI Bank",
      image: "https://mighty.tools/mockmind-api/content/cartoon/8.jpg",
      quote:
        "<span class='highlight'>Doubled my salary</span> with the perfectly tailored resume. Worth every penny!",
      featured: false,
    },
    {
      name: "Rohit Mehta",
      role: "Project Manager",
      company: "Microsoft",
      image: "https://mighty.tools/mockmind-api/content/cartoon/9.jpg",
      quote:
        "ApplyGenius helped me <span class='highlight'>transition industries seamlessly</span>. Now working my dream role!",
      featured: true,
    },
  ];
  console.log(userProfileInfo, "user profile info");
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

                  <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4 w-full">
                    {/* Pricing Section */}
                    <div className="text-center mb-12">
                      <h2 className="text-3xl font-bold text-gray-900">
                        Simple, Transparent Pricing
                      </h2>
                      <p className="mt-4 text-xl text-gray-600">
                        Choose the plan that best fits your needs
                      </p>
                    </div>

                    {/* Centered Plans with Animation */}
                    <div className="max-w-4xl mx-auto">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-center items-start">
                        {plans.map((plan, index) => (
                          <Transition.Child
                            as="div"
                            enter="transition ease-out duration-300 delay-150"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="transition ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                            key={index}
                          >
                            <div
                              className={`relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
                                plan.popular
                                  ? "border-2 border-transparent bg-gradient-to-r from-[#0C98EE] to-[#E442FC] p-[2px]"
                                  : "border border-gray-200"
                              }`}
                            >
                              <div
                                className={`h-full w-full rounded-xl bg-white p-8 ${
                                  plan.popular ? "relative z-10" : ""
                                }`}
                              >
                                {plan.popular && (
                                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                                      Most Popular
                                    </span>
                                  </div>
                                )}
                                <h3 className="text-2xl font-bold text-gray-900 mt-4">
                                  {plan.name}
                                </h3>
                                <div className="mt-4 flex items-baseline">
                                  <span className="text-5xl font-bold text-blue-600">
                                    ${plan.price}
                                  </span>
                                  <span className="ml-1 text-xl text-gray-500">
                                    {plan.period}
                                  </span>
                                </div>
                                <ul className="mt-8 space-y-4">
                                  {plan.features.map((feature, fIndex) => (
                                    <li
                                      key={fIndex}
                                      className="flex items-center"
                                    >
                                      <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                                      <span className="text-gray-600">
                                        {feature}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                                <button
                                  onClick={() => handleSubscribeNow(plan)}
                                  className={`mt-8 w-full px-6 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 ${
                                    plan.popular
                                      ? "bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white hover:opacity-90"
                                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                  }`}
                                >
                                  Subscribe Now
                                </button>
                              </div>
                            </div>
                          </Transition.Child>
                        ))}
                      </div>
                    </div>

                    {/* Testimonials Section */}
                    <div className="mt-20 text-center">
                      <h2 className="text-3xl font-bold text-gray-900">
                        Trusted by job seekers
                      </h2>
                      <p className="mt-4 text-xl text-gray-600">
                        Real results from professionals who transformed their
                        careers
                      </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                      {testimonials.map((testimonial, index) => (
                        <div
                          key={index}
                          className={`testimonial-card bg-white p-8 rounded-xl shadow-lg transition-all duration-300 hover:-translate-y-1 ${
                            testimonial.featured
                              ? "testimonial-gradient-border bg-gradient-to-r from-[#0C98EE] to-[#E442FC]"
                              : ""
                          }`}
                        >
                          <div className="flex flex-col items-center mb-6">
                            <img
                              src={testimonial.image}
                              alt={testimonial.name}
                              className="w-14 h-14 rounded-full object-cover mb-4"
                            />
                            <div className="text-center">
                              <h3
                                className={`font-semibold text-lg ${
                                  testimonial.featured
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}
                              >
                                {testimonial.name}
                              </h3>
                              <p
                                className={`text-sm ${
                                  testimonial.featured
                                    ? "text-white"
                                    : "text-gray-500"
                                }`}
                              >
                                {testimonial.role}
                              </p>
                              <p
                                className={`text-sm ${
                                  testimonial.featured
                                    ? "text-white"
                                    : "text-gray-500"
                                }`}
                              >
                                {testimonial.company}
                              </p>
                            </div>
                          </div>
                          <p
                            className={`text-lg italic ${
                              testimonial.featured
                                ? "text-white"
                                : "text-gray-700"
                            } text-center`}
                            dangerouslySetInnerHTML={{
                              __html: `"${testimonial.quote}"`,
                            }}
                          />
                          <div className="mt-6 flex justify-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-5 w-5 ${
                                  testimonial.featured
                                    ? "text-white"
                                    : "text-yellow-400"
                                } fill-current`}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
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
