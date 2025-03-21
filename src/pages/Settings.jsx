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
} from "../store/slices/subscriptionSlice";
import PaymentHistory from "../components/PaymentHistory";

<h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
  <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
</h2>;

function Settings() {
  const { userProfileInfo } = useSelector((state) => state.auth);
  const { showPricing, subscriptionDetails, showPayment, paymentHistory } =
    useSelector((state) => state.subscription);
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

  console.log(
    planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount,
    "sub amount"
  );
  useEffect(() => {
    if (!userProfileInfo || Object.keys(userProfileInfo)?.length === 0) {
      getAxios("getprfile", "post", { userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]));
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

  const [formData, setFormData] = useState({
    fullName: `${userProfileInfo?.profile?.firstName || ""} ${
      userProfileInfo?.profile?.lastName || ""
    }`.trim(),
    jobTitle: userProfileInfo?.profile?.jobTitle || "",
    linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
    phone: userProfileInfo?.profile?.phoneNumber || "",
    location: userProfileInfo?.profile?.location || "",
  });

  useEffect(() => {
    setFormData({
      fullName: `${userProfileInfo?.profile?.firstName || ""} ${
        userProfileInfo?.profile?.lastName || ""
      }`.trim(),
      jobTitle: userProfileInfo?.profile?.jobTitle || "",
      linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
      phone: userProfileInfo?.profile?.phoneNumber || "",
      location: userProfileInfo?.profile?.location || "",
    });
  }, [userProfileInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    setSubmitDisable(true);
    e.preventDefault();
    const postData = {
      userid: userid,
      profile: {
        firstName: formData?.fullName?.split(" ")?.[0],
        lastName: formData?.fullName?.split(" ")?.[1],
        jobTitle: formData?.jobTitle,
        phoneNumber: formData?.phone,
        linkedinProfile: formData?.linkedIn,
        location: formData?.location,
      },
    };
    getAxios("updateprofile-v2", "patch", postData, false)
      .then((res) => {
        setSubmitDisable(false);
        console.log(res?.[0], "updated profile data");
        dispatch(setUserProfileInfo(res?.[0]));
        message.success("Profile data updated successfully");
      })
      .catch((e) => {
        setSubmitDisable(false);
        message.error("Error on updating job profile");
      });
  };

  const MemoizedResumeList = React.memo(ResumeList);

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
          {console.log(subscriptionDetails, "check subscription details")}
          {/* Billing Subscription Section */}

          {!subscriptionDetails?.is_free &&
            subscriptionDetails?.is_free != null && (
              <div className="bg-white shadow-lg rounded-xl p-8">
                <div className="flex justify-between mb-4 ">
                  <h2 className="text-md font-semibold text-gray-800 flex items-center">
                    <CreditCardOutlined className="mr-2 text-gray-800 text-lg" />{" "}
                    Billing
                  </h2>
                  {Object.keys(paymentHistory?.[0]).length > 0 && (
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
                <div className="flex flex-col gap-4 bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-600 text-lg">
                        Regular Subscriptions
                      </p>
                      <p className="text-gray-800 text-xl font-semibold">
                        {subAmount}/ Month
                      </p>
                    </div>
                    {/* Cancel button can go here if needed */}
                  </div>
                  {console.log(subscriptionDetails, "subscription details 304")}
                  {/* Plan Dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-2">
                    <div className="rounded-lg border border-gray-100">
                      <p className="text-gray-500 font-medium mb-1">
                        Payment Date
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

                    <div className="rounded-lg border border-gray-100">
                      <p className="text-gray-500 font-medium mb-1">
                        Next Billing Date
                      </p>
                      <p className="text-gray-800 font-semibold">
                        {subscriptionDetails?.next_billing_date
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
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
      {showPayment && (
        <PaymentHistory
          isOpen={showPayment}
          onClose={() => dispatch(setShowPayment(false))}
        />
      )}
    </>
  );
}

export default Settings;
