import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import posthog from "posthog-js";

export function Navigation() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const token = Cookies.get("token");

  const handlePostHog = (category, label) => {
    posthog.capture("button_clicked", {
      category: category,
      label: label,
    });
  };

  const handleClick = () => {
    if ((isAuthenticated || token) && userProfileInfo?._id) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }
    posthog.capture("button_clicked", {
      category:
        isAuthenticated || (token != undefined && token != null)
          ? "Dashboard"
          : "Sign In",
      label:
        isAuthenticated || (token != undefined && token != null)
          ? "User try to sign in"
          : "User going to dashboard",
    });
    navigate(
      isAuthenticated || (token != undefined && token != null)
        ? "/applications"
        : "/signin"
    );
  };

  const handleSignUp = () => {
    navigate("/signin");
  };

  return (
    <nav className="fixed w-full z-50 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <svg
              className="h-10 w-10 md:h-10 md:w-10 transition-all duration-300"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#E442FC"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="30"
                fill="none"
                stroke="#0C98EE"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="15"
                fill="none"
                stroke="#19DA08"
                strokeWidth="6"
              />
            </svg>
            <span className="ml-2 text-l md:text-2xl font-extrabold text-gray-900">
              ApplyGenius<span className="text-[#E543FC] font-bold">.ai</span>
            </span>
          </Link>

          {/* Buttons */}
          <div className="flex items-center space-x-2 md:space-x-8">
            {/* <button
              onClick={handleSignUp}
              className="px-3 py-1 text-xs md:px-6 md:py-2 md:text-base  rounded-lg bg-secondary text-white hover:bg-secondary/90 transition-all duration-300"
            >
              Sign Up
            </button> */}
            {/* <button
              onClick={handleClick}
              className="px-3 py-1 text-xs md:px-6 md:py-2 md:text-base rounded-lg bg-primarybtn text-white hover:bg-primarybtn/90 transition-all duration-300"
            >
              {isAuthenticated || token ? "Dashboard" : "Sign In"}
            </button> */}
            <button
              onClick={handleClick}
              className="px-3 py-1 text-xs md:px-6 md:py-2 md:text-base rounded-lg border border-black text-black bg-transparent hover:bg-black hover:text-white transition-all duration-300"
            >
              {isAuthenticated || (token != undefined && token != null)
                ? "Dashboard"
                : "Sign Up / Sign In"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
