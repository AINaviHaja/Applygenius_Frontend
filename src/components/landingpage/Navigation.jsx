import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

export function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const token = Cookies.get("token");
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = () => {
    if (isAuthenticated || token) {
      navigate("/applications");
    } else {
      navigate("/login");
    }
  };

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-300 ${
        hasScrolled
          ? "bg-white/95 backdrop-blur-sm shadow-md"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center">
            <svg
              className="h-12 w-12"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer Circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={hasScrolled ? "#E442FC" : "#FFFFFF"}
                strokeWidth="6"
              />
              {/* Middle Circle */}
              <circle
                cx="50"
                cy="50"
                r="30"
                fill="none"
                stroke={hasScrolled ? "#0C98EE" : "#FFFFFF"}
                strokeWidth="6"
              />
              {/* Inner Circle */}
              <circle
                cx="50"
                cy="50"
                r="15"
                fill="none"
                stroke={hasScrolled ? "#19DA08" : "#FFFFFF"}
                strokeWidth="6"
              />
            </svg>

            <span
              className={`ml-2 text-2xl font-extrabold ${
                hasScrolled ? "text-gray-900" : "text-white"
              }`}
            >
              ApplyGenius
              <span className={hasScrolled ? "text-[#E543FC]" : "text-white"}>
                .ai
              </span>
            </span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={handleClick}
              className={`px-6 py-2 rounded-lg transition-all duration-300 ${
                hasScrolled
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
              }`}
            >
              {isAuthenticated || token ? "Dashboard" : "Login"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
