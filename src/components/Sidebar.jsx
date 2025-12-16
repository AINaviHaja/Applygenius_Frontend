import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, setUserProfileInfo } from "../store/slices/authSlice";
import {
  DocumentDuplicateIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { ArrowUpCircleIcon, Lock, UserCircleIcon } from "lucide-react";
import {
  ArrowLeftEndOnRectangleIcon,
  LockClosedIcon,
} from "@heroicons/react/24/solid";
import PricingScreen from "./PricingScreen";
import {
  setPaymentHistory,
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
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

function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { userProfileInfo } = useSelector((state) => state.auth);
  const { showPricing, subscriptionDetails } = useSelector(
    (state) => state.subscription
  );
  const { planDetails } = useSelector((state) => state.landing);

  // console.log(userProfileInfo, "29 profile");
  const navigation = [
    {
      name: "Application Kit",
      href: "/applications",
      icon: DocumentDuplicateIcon,
    },
    { name: "Settings", href: "/settings", icon: Cog6ToothIcon },
  ];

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

  const userInitial =
    userProfileInfo?.profile?.firstName?.charAt(0)?.toUpperCase() ||
    userProfileInfo?.profile?.lastName?.charAt(0)?.toUpperCase() ||
    "U";

  const userName = `${userProfileInfo?.profile?.firstName || ""} ${
    userProfileInfo?.profile?.lastName || ""
  }`.trim();

  console.log("useeffect called");
  const planName =
    (planDetails?.length > 0 &&
      planDetails?.find((x) => x.pricingId == subscriptionDetails?.plan_id)
        ?.pricingName) ||
    "";

  return (
    <>
      <div className={`h-screen ${open ? "block" : "hidden"} md:block`}>
        <div className="h-full w-52 bg-white overflow-hidden flex flex-col">
          {/* Logo */}
          <div className="flex items-center justify-center w-full mt-4">
            <a
              className="flex items-center"
              // href="/"
            >
              <svg
                className="h-8 w-8 sm:h-5 sm:w-5"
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
              <span className="ml-1 text-lg sm:text-md font-bold text-gray-900">
                ApplyGenius<span className="text-[#E543FC]">.ai</span>
              </span>
            </a>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col pt-8">
            <nav className="flex-1 px-3 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      navigate(item.href);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                      isActive
                        ? "bg-primarybtn text-white"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon
                      className={`mr-3 flex-shrink-0 h-5 w-5 ${
                        isActive ? "text-white" : "text-gray-400"
                      }`}
                    />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User Info & Sign Out */}
          <div className="p-4 border-t">
            {/* User Info */}
            {/* {userName && (
              <div className="flex items-center mb-4">
                <div className="h-8 w-8 rounded-full bg-primarybtn bg-opacity-10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primarybtn">
                    {userInitial}
                  </span>
                </div>
                <span className="ml-3 text-sm font-medium text-gray-900">
                  {userName}
                </span>
              </div>
            )} */}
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

            {/* Sign Out Button */}
            <button
              onClick={() => {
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
              }}
              className="flex items-center w-full px-4 py-2 mb-4 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <ArrowLeftEndOnRectangleIcon className="h-5 w-5 mr-2 text-gray-400" />
              Sign Out
            </button>

            {/* Upgrade Button*/}
            {/* {console.log(subscriptionDetails, "check subscription details")} */}
            {subscriptionDetails?.is_free && (
              <Tooltip
                style={{
                  backgroundColor: "#fff",
                  color: "#28A745",
                  fontWeight: 500,
                  borderRadius: "8px",
                }}
                title="Upgrade your plan to access premium features"
                placement="top"
              >
                <button
                  onClick={() => {
                    trackUpgradeCTAClicked({
                      userId: userid,
                      email: userProfileInfo?.email,
                      ctaLocation: "sidebar",
                    });
                    navigate("/pricing");
                  }}
                  className="flex items-center w-full px-4 py-2 mb-4  rounded-full bg-[#28A745] text-white text-sm font-medium hover:bg-[#218838] transition-colors duration-200 shadow-sm"
                >
                  {/* <ArrowUpCircleIcon className="h-5 w-5 mr-2 text-white" /> */}
                  <LockClosedIcon className="w-5 h-5 mr-2 text-white" />
                  Upgrade
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
