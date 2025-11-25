import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { setUserProfileInfo } from "../store/slices/authSlice";
import { message } from "antd";
import Navbar from "../components/Navbar"; // Add Navbar import
import ResumeList from "../components/Settings/ResumeList";
import { CreditCardOutlined, UserOutlined } from "@ant-design/icons";
import {
  setPaymentHistory,
  setShowPayment,
  setSubscriptionDetails,
  setShowPricing,
  setRenewalMode,
} from "../store/slices/subscriptionSlice";
import PaymentHistory from "../components/PaymentHistory";
import { setPlanDetails } from "../store/slices/landingSlice";
import { XMarkIcon } from "@heroicons/react/24/solid";
import PricingScreen from "../components/PricingScreen";

<h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
  <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
</h2>;

function Settings() {
  const { userProfileInfo } = useSelector((state) => state.auth);
  const { showPricing, subscriptionDetails, showPayment, paymentHistory } =
    useSelector((state) => state.subscription);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleCancelSubscription = () => {
    setShowCancelModal(true);
  };

  const handleRenewSubscription = () => {
    dispatch(setRenewalMode(true));
    dispatch(setShowPricing(true));
  };
  // console.log(userProfileInfo, "user profile info");
  // console.log(subscriptionDetails, "check subscription details");
  const confirmCancel = () => {
    const postData = {
      subscription_Id: subscriptionDetails?.stripe_subscription_id,
      // customerId: subscriptionDetails?.stripe_customer_id,
      email: userProfileInfo?.email,
      action: "cancel",
      name:
        (userProfileInfo?.profile?.firstName || "") +
        " " +
        (userProfileInfo?.profile?.lastName || ""),
      userid: userid,
    };
    getAxios("cancel-sub", "post", postData, false)
      .then((res) => {
        getAxios("sub_user_details", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setSubscriptionDetails(res?.[0]));
          })
          .catch((e) => {
            console.log(e);
          });
        getAxios("Gethistory", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setPaymentHistory(res));
          })
          .catch((e) => {
            console.log(e);
          });
        message.success("Subscription cancelled successfully");
        setShowCancelModal(false);
      })
      .catch((e) => {
        setShowCancelModal(false);
      });

    // console.log("Confirmed cancellation");
    // 🔗 Call your cancel API here
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
  };

  // const [showPayment, setShowPayment] = useState(false);

  const userid = Cookies.get("userid");
  const [submitDisable, setSubmitDisable] = useState(false);
  const dispatch = useDispatch();
  const { planDetails } = useSelector((state) => state.landing);
  const subAmount =
    (planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount) ||
    "0";
  const planName =
    (planDetails?.length > 0 &&
      planDetails?.find((x) => x.pricingId == subscriptionDetails?.plan_id)
        ?.pricingName) ||
    "";
  console.log(
    planDetails,
    planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount,
    "sub amount"
  );

  useEffect(() => {
    if (Object?.keys(planDetails)?.length == 0) {
      getAxios("getsubscription-v2", "get", false)
        .then((res) => {
          dispatch(setPlanDetails(res));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);
  useEffect(() => {
    if (!userProfileInfo || Object.keys(userProfileInfo)?.length === 0) {
      getAxios("getprfile-v2", "post", { userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
        })
        .catch((e) => console.log(e));
    }
    // if (Object.keys(PaymentHistory)?.length === 0) {
    //   getAxios("Gethistory", "post", { userId: userid }, false)
    //     .then((res) => {
    //       dispatch(setPaymentHistory(res));
    //     })
    //     .catch((e) => console.log(e));
    // }
  }, []);

  // useEffect(() => {
  //   getAxios("Gethistory", "post", { userId: userid }, false)
  //     .then((res) => {
  //       dispatch(setPaymentHistory(res));
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // }, []);

  const normalizeLocation = (loc) => {
    if (!loc) return "";

    // Case 1: already a "city, country" string
    if (typeof loc === "string") {
      return loc;
    }

    // Case 2: location is an object
    if (typeof loc === "object") {
      const city = loc.city || "";
      const country = loc.country || "";
      return `${city}${city && country ? ", " : ""}${country}`;
    }

    return "";
  };

  const [formData, setFormData] = useState({
    // fullName: `${userProfileInfo?.profile?.firstName || ""} ${
    //   userProfileInfo?.profile?.lastName || ""
    // }`.trim(),
    firstName: userProfileInfo?.profile?.firstName || "",
    lastName: userProfileInfo?.profile?.lastName || "",
    jobTitle: userProfileInfo?.profile?.jobTitle || "",
    linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
    phone: userProfileInfo?.profile?.phoneNumber || "",
    location: normalizeLocation(userProfileInfo?.profile?.location || ""),
  });

  console.log(userProfileInfo?.profile, "user profile info");

  useEffect(() => {
    setFormData({
      // fullName: `${userProfileInfo?.profile?.firstName || ""} ${
      //   userProfileInfo?.profile?.lastName || ""
      // }`.trim(),
      firstName: userProfileInfo?.profile?.firstName || "",
      lastName: userProfileInfo?.profile?.lastName || "",
      jobTitle: userProfileInfo?.profile?.jobTitle || "",
      linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
      phone: userProfileInfo?.profile?.phoneNumber || "",
      location: normalizeLocation(userProfileInfo?.profile?.location || ""),
    });
  }, [userProfileInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const refreshProfile = () => {
    getAxios("getprfile-v2", "post", { userid }, false)
      .then((res) => {
        // Cookies.set("role", res?.[0]?.role);
        dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
      })
      .catch((e) => console.log(e));
  };

  const handleSubmit = (e) => {
    setSubmitDisable(true);
    e.preventDefault();
    const postData = {
      userid: userid,
      profile: {
        firstName: formData?.firstName,
        lastName: formData?.lastName,
        jobTitle: formData?.jobTitle,
        phoneNumber: formData?.phone,
        linkedinProfile: formData?.linkedIn,
        location: formData?.location,
      },
    };
    getAxios("updateprofile-v2", "patch", postData, false)
      .then((res) => {
        setSubmitDisable(false);
        refreshProfile();
        message.success("Profile data updated successfully");
      })
      .catch((e) => {
        setSubmitDisable(false);
        message.error("Error on updating job profile");
      });
  };

  const MemoizedResumeList = React.memo(ResumeList);

  console.log(formData, "user profile info");
  return (
    <>
      {/* <Navbar /> Add Navbar component */}

      {/* <div className="py-10 bg-gray-100 min-h-screen mx-auto px-10 sm:px-6 lg:px-8">
        <ResumeList />
        <div className="flex justify-start items-start min-h-screen bg-gray-100 px-4 py-4">
          <div className="w-full bg-white shadow-lg rounded-xl p-8">
          <h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
          <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
           </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                {
                  name: "fullName",
                  label: "Your Full Name",
                  placeholder: "Enter your full name as shown on applications",
                },
                {
                  name: "jobTitle",
                  label: "Target Job Title",
                  placeholder:
                    "Enter the role you are applying for (e.g., Head of AI)",
                },
                {
                  name: "linkedIn",
                  label: "LinkedIn Profile",
                  placeholder:
                    "Paste your LinkedIn profile link (optional but recommended)",
                },
                {
                  name: "phone",
                  label: "Primary Contact Number",
                  placeholder: "Enter your mobile number (for recruiter calls)",
                },
                {
                  name: "location",
                  label: "City & Country",
                  placeholder: "Enter your city and country (e.g., London, UK)",
                },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-gray-700 font-medium mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm"
                    placeholder={field.placeholder}
                  />
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  disabled={submitDisable}
                  type="submit"
                  className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {submitDisable ? "Storing ..." : "Save & Proceed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div> */}
      <div className="py-10 bg-gray-100 min-h-screen mx-auto px-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6">
          {/* Resume List Section */}
          <div className="bg-white shadow-lg rounded-xl p-8">
            <MemoizedResumeList />
          </div>

          {/* Profile Information Section */}
          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
              <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile
              Information
            </h2>
            <hr className="border-t border-gray-300 mb-4" />
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                {
                  name: "firstName",
                  label: "Your First Name",
                  placeholder: "Enter your full name as shown on applications",
                },
                {
                  name: "lastName",
                  label: "Your Last Name",
                  placeholder: "Enter your full name as shown on applications",
                },
                {
                  name: "jobTitle",
                  label: "Target Job Title",
                  placeholder:
                    "Enter the role you are applying for (e.g., Head of AI)",
                },
                {
                  name: "linkedIn",
                  label: "LinkedIn Profile",
                  placeholder:
                    "Paste your LinkedIn profile link (optional but recommended)",
                },
                {
                  name: "phone",
                  label: "Primary Contact Number",
                  placeholder: "Enter your mobile number (for recruiter calls)",
                },
                {
                  name: "location",
                  label: "City & Country",
                  placeholder: "Enter your city and country (e.g., London, UK)",
                },
              ].map((field) => (
                <div key={field?.name}>
                  <label className="block text-gray-700 font-medium mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    name={field.name}
                    value={formData[field?.name]}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm"
                    placeholder={field?.placeholder}
                  />
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  disabled={submitDisable}
                  type="submit"
                  className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {submitDisable ? "Storing ..." : "Save & Proceed"}
                </button>
              </div>
            </form>
          </div>
          {/* {console.log(subscriptionDetails, "check subscription details")} */}
          {/* Billing Subscription Section */}

          {!subscriptionDetails?.is_free &&
            subscriptionDetails?.is_free != null && (
              <div className="bg-white shadow-lg rounded-xl p-8">
                <div className="flex justify-between mb-4 ">
                  <h2 className="text-md font-semibold text-gray-800 flex items-center">
                    <CreditCardOutlined className="mr-2 text-gray-800 text-lg" />{" "}
                    Billing
                  </h2>
                  {paymentHistory != null &&
                    paymentHistory?.length > 0 &&
                    Object.keys(paymentHistory?.[0])?.length > 0 && (
                      <button
                        onClick={() => dispatch(setShowPayment(true))}
                        className="px-6 py-3 text-primarybtn bg-white border border-primarybtn rounded-full hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        Payment History
                      </button>
                    )}
                </div>
                <hr className="border-t border-gray-300 mb-4" />

                {/* Subscription Details */}
                <div className="flex flex-col justify-between gap-4 bg-gray-50 p-4 rounded-lg relative">
                  <div className="flex justify-between items-center">
                    <div>
                      {/* {console.log(
                        (planDetails?.length > 0 &&
                          planDetails?.find(
                            (x) => x.pricingId == subscriptionDetails?.plan_id
                          )?.pricingName) ||
                          "",
                        subscriptionDetails,
                        "subscription details"
                      )} */}
                      <p className="text-gray-600 text-lg">
                        Your Plan: {planName?.replace(/\s*\(.*?\)/g, "")}
                      </p>
                      <p className="text-gray-800 text-xl font-semibold">
                        $ {subAmount}/ Month
                      </p>
                    </div>

                    {/* Subscription Status */}
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        subscriptionDetails?.is_active === "cancelled" ||
                        subscriptionDetails?.is_active === "canceled"
                          ? "bg-orange-100 text-orange-600"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {subscriptionDetails?.is_active === "cancelled" ||
                      subscriptionDetails?.is_active === "canceled"
                        ? "Cancelled"
                        : "Active"}
                    </span>
                  </div>

                  {/* Plan Dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-2">
                    <div className="rounded-lg border border-gray-100 p-3">
                      <p className="text-gray-500 font-medium mb-1">
                        {subscriptionDetails?.is_active === "cancelled" ||
                        subscriptionDetails?.is_active === "canceled"
                          ? "Last Payment Date"
                          : "Payment Date"}
                      </p>
                      <p className="text-gray-800 font-semibold">
                        {subscriptionDetails?.billing_start_date
                          ? new Date(
                              subscriptionDetails.billing_start_date
                            ).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "N/A"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-100 p-3">
                      <p className="text-gray-500 font-medium mb-1">
                        {subscriptionDetails?.is_active === "cancelled" ||
                        subscriptionDetails?.is_active === "canceled"
                          ? "Expires On"
                          : "Next Billing Date"}
                      </p>
                      <p className="text-gray-800 font-semibold">
                        {subscriptionDetails?.is_active === "cancelled" ||
                        subscriptionDetails?.is_active === "canceled"
                          ? new Date(
                              subscriptionDetails.next_billing_date
                            ).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : subscriptionDetails?.next_billing_date
                          ? new Date(
                              subscriptionDetails.next_billing_date
                            ).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "N/A"}
                      </p>
                    </div>
                    {(subscriptionDetails?.is_active === "cancelled" ||
                      subscriptionDetails?.is_active === "canceled") && (
                      <div className="rounded-lg border border-gray-100 p-3">
                        <p className="text-gray-500 font-medium mb-1">
                          Cancelled At
                        </p>
                        <p className="text-gray-800 font-semibold">
                          {subscriptionDetails?.canceled_at
                            ? new Date(
                                subscriptionDetails.canceled_at
                              ).toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })
                            : "N/A"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Cancel/Renew Subscription Buttons - bottom right */}
                  <div className="flex justify-end mt-4">
                    {subscriptionDetails?.is_active === "cancelled" ||
                    subscriptionDetails?.is_active === "canceled" ? (
                      // <button
                      //   onClick={handleRenewSubscription}
                      //   className="bg-green-100 text-green-600 hover:bg-green-200 px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                      // >
                      //   Renew My Plan
                      // </button>
                      <></>
                    ) : (
                      <button
                        onClick={handleCancelSubscription}
                        className="bg-red-100 text-red-600 hover:bg-red-200 px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                      >
                        Cancel My Plan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white rounded-2xl p-6 w-[90%] max-w-md shadow-xl border border-gray-200 animate-fadeIn relative">
            {/* Title with Close Icon */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎉</span>
                <h2 className="text-xl font-semibold text-gray-800">
                  You got the job?
                </h2>
              </div>

              {/* Close Icon */}
              <button
                onClick={closeCancelModal}
                className="text-gray-500 hover:text-gray-800 transition text-xl font-bold"
                aria-label="Close"
              >
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            {/* Message */}
            <p className="text-gray-600 mb-6 text-sm leading-relaxed">
              We're so glad{" "}
              <span className="font-semibold text-gray-800">ApplyGenius</span>{" "}
              helped you land your dream opportunity! 💼
              <br />
              You’ll continue to enjoy all premium features until the end of
              your current billing cycle.
            </p>

            {/* Buttons */}
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={closeCancelModal}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                No, Keep Subscription
              </button>
              <button
                onClick={confirmCancel}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                Yes, Cancel It
              </button>
            </div>
          </div>
        </div>
      )}

      {showPayment && (
        <PaymentHistory
          isOpen={showPayment}
          onClose={() => dispatch(setShowPayment(false))}
        />
      )}

      {showPricing && <PricingScreen />}
    </>
  );
}

export default Settings;
