import { Fragment, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUserProfileInfo } from "../store/slices/authSlice";
import {
  setPaymentHistory,
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { Menu, Transition } from "@headlessui/react";
import {
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import Cookies from "js-cookie";
import { getAxios } from "../../api/axiosInstance";
import { ArrowUpCircleIcon } from "lucide-react";
import PricingScreen from "./PricingScreen";
import { setPlanDetails } from "../store/slices/landingSlice";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import { setJobData } from "../store/slices/applicationKitSlice";
import { Avatar, Tag, Tooltip } from "antd";
import {
  CheckCircleOutlined,
  DashboardOutlined,
  CloseCircleOutlined,
  CheckOutlined,
  TrophyOutlined,
  RocketOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import {
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitResumeType,
} from "../store/slices/resumeSlice";
import { persistor } from "../store/store";
import { logoutAndReset } from "../logoutAndReset";
import { trackUpgradeCTAClicked } from "../utils/eventTracking";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfileInfo } = useSelector((state) => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigation = [
    {
      name: "Application Kit",
      href: "/applications",
      disabled: false,
    },
    {
      name: "Settings",
      href: "/settings",
      disabled: false,
    },
  ];

  const userid = Cookies.get("userid");
  const { user } = useSelector((state) => state.auth);
  const { showPricing, subscriptionDetails } = useSelector(
    (state) => state.subscription
  );
  const { planDetails } = useSelector((state) => state.landing);
  // const { planDetails } = useSelector((state) => state.landing);
  // const { subscriptionDetails, paymentHistory } = useSelector(
  //   (state) => state.subscription
  // );
  // console.log(planDetails, "planDetails");

  // useEffect(() => {
  //   if (Object.keys(userProfileInfo)?.length == 0) {
  //     getAxios("getprfile", "post", { userid: userid }, false)
  //       .then((res) => {
  //         Cookies.set("role", res?.[0]?.role);
  //         dispatch(setUserProfileInfo(res?.[0]));
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   }
  // }, []);

  // useEffect(() => {
  //   console.log();
  //   if (Object.keys(subscriptionDetails)?.length == 0) {
  //     if (userid) {
  //       getAxios("sub_user_details", "post", { userId: userid }, false)
  //         .then((res) => {
  //           dispatch(setSubscriptionDetails(res?.[0]));
  //         })
  //         .catch((e) => {
  //           console.log(e);
  //         });
  //     }

  //     if (
  //       paymentHistory?.length == 0 ||
  //       Object.keys(paymentHistory)?.length == 0
  //     ) {
  //       getAxios("Gethistory", "post", { userId: userid }, false)
  //         .then((res) => {
  //           dispatch(setPaymentHistory(res));
  //         })
  //         .catch((e) => {
  //           console.log(e);
  //         });
  //     }
  //   }
  // }, []);

  // useEffect(() => {
  //   if (Object.keys(planDetails)?.length == 0) {
  //     getAxios("getsubscription-v2", "get", false)
  //       .then((res) => {
  //         dispatch(setPlanDetails(res));
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   }
  // }, []);
  console.log("useeffect called");
  const handleSignOut = () => {
    // dispatch(logout());
    // dispatch(setSubscriptionDetails([]));
    // dispatch(setPaymentHistory([]));
    // dispatch(setUserProfileInfo(""));
    // dispatch(setJobData([]));
    // dispatch(setInitFile({}));
    // dispatch(setInitResumeType(""));
    // dispatch(setInitCvFileType(""));
    // dispatch(setInitextractedCVText(""));
    // persistor.purge(); // Clears Redux Persist storage
    // localStorage.removeItem("persist:root"); // Removes persisted state from localStorage
    // navigate("/");
    logoutAndReset();
  };

  const userInitial =
    userProfileInfo?.profile?.firstName?.charAt(0)?.toUpperCase() ||
    userProfileInfo?.profile?.lastName?.charAt(0)?.toUpperCase() ||
    "U";

  const userName = `${userProfileInfo?.profile?.firstName || ""} ${
    userProfileInfo?.profile?.lastName || ""
  }`.trim();

  const planName =
    (planDetails?.length > 0 &&
      planDetails?.find((x) => x.pricingId == subscriptionDetails?.plan_id)
        ?.pricingName) ||
    "";

  return (
    <nav className="md:hidden bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center">
            <a
              // href="/"
              className="flex items-center"
            >
              <svg
                className="h-8 w-8"
                viewBox="0 0 100 100"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#E442FC"
                  strokeWidth="5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="25"
                  fill="none"
                  stroke="#0C98EE"
                  strokeWidth="5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="12"
                  fill="none"
                  stroke="#19DA08"
                  strokeWidth="5"
                />
              </svg>
              <span className="ml-2 text-xl font-bold text-gray-900">
                ApplyGenius<span className="text-[#E442FC]">.ai</span>
              </span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(true)}
            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-out Menu */}
      <Transition show={isMenuOpen} as={Fragment}>
        <div className="fixed inset-0 z-50">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div
              className="fixed inset-0 bg-gray-600 bg-opacity-75"
              onClick={() => setIsMenuOpen(false)}
            />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="transform transition ease-in-out duration-300"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in-out duration-300"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="relative flex flex-col w-full max-w-xs bg-white h-full">
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <div className="flex items-center">
                  <svg
                    className="h-8 w-8"
                    viewBox="0 0 100 100"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#E442FC"
                      strokeWidth="5"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="25"
                      fill="none"
                      stroke="#0C98EE"
                      strokeWidth="5"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="12"
                      fill="none"
                      stroke="#19DA08"
                      strokeWidth="5"
                    />
                  </svg>
                  <span className="ml-2 text-xl font-bold text-gray-900">
                    ApplyGenius<span className="text-[#E442FC]">.ai</span>
                  </span>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-md p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <nav className="px-4 py-4 space-y-2">
                  {navigation.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <button
                        key={item.name}
                        onClick={() => {
                          navigate(item.href);
                          setIsMenuOpen(false);
                        }}
                        disabled={item.disabled}
                        className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                          isActive
                            ? "bg-primarybtn text-white"
                            : "text-gray-600 hover:bg-gray-50"
                        } ${
                          item.disabled ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t px-4 py-4">
                {userName && (
                  <div className="py-3 rounded-lg mb-2 px-2">
                    <div className="flex items-start space-x-3">
                      {/* Avatar */}
                      <Avatar
                        size={32}
                        style={{
                          backgroundColor: "#E0F2FE",
                          color: "#0EA5E9",
                          fontWeight: 600,
                          fontSize: "14px",
                        }}
                      >
                        {userInitial}
                      </Avatar>

                      {/* Name, Email and Plan stacked */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">
                          {userName}
                        </p>
                        <p
                          className="text-xs text-gray-500 truncate"
                          title={userProfileInfo?.email}
                        >
                          {userProfileInfo?.email}
                        </p>

                        {/* Plan Tag */}
                        {planName && (
                          <div className="mt-1 max-w-[180px]">
                            {planName.includes("Pro") ||
                            planName.includes("Enterprise") ? (
                              <Tag
                                icon={null}
                                color="gold"
                                className="inline-flex items-start gap-1 rounded-full px-3 py-1 text-xs font-semibold leading-snug whitespace-normal break-words"
                              >
                                <CrownOutlined className="text-xs mt-[1px]" />
                                <span className="break-words">
                                  {planName.replace(/\s*\(.*?\)/g, "")}
                                </span>
                              </Tag>
                            ) : (
                              <Tag
                                className="text-xs rounded-full px-3 py-0.5 font-medium break-words whitespace-normal"
                                color="default"
                              >
                                {planName.replace(/\s*\(.*?\)/g, "")}
                              </Tag>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                  Sign Out
                </button>

                {/* Upgrade Button*/}
                <Tooltip
                  style={{
                    backgroundColor: "#fff",
                    color: "#28A745",
                    fontWeight: 500,
                    borderRadius: "8px",
                  }}
                  title="Unlock Pro: Get AI-optimized CVs, tailored cover letters, ATS tools, career coaching, priority support, and exclusive job-hunting bonuses."
                  placement="top"
                >
                  <button
                    onClick={() => {
                      trackUpgradeCTAClicked({
                        userId: userid,
                        email: userProfileInfo?.email,
                        ctaLocation: "navbar",
                      });
                      navigate("/pricing");
                    }}
                    className="flex items-center w-full px-4 py-2 mb-4  rounded-full bg-[#28A745] text-white text-sm font-medium hover:bg-[#218838] transition-colors duration-200 shadow-sm"
                  >
                    <LockClosedIcon className="h-5 w-5 mr-2 text-white" />
                    Upgrade
                  </button>
                </Tooltip>
                {/* Pricing Screen Modal */}
                {/* <PricingScreen
                  isOpen={showPricing}
                  onClose={() => setShowPricing(false)}
                /> */}
              </div>
            </div>
          </Transition.Child>
        </div>
      </Transition>
    </nav>
  );
}

export default Navbar;
