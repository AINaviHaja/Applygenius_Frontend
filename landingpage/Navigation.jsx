import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Target } from "lucide-react";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

export function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const token = Cookies.get("token");
  const isHomePage = location.pathname === "/";

  const handleClick = () => {
    if (isAuthenticated || token) {
      navigate("/applications");
    } else {
      navigate("/login");
    }
  };

  return (
    <nav className="fixed w-full bg-white/80 backdrop-blur-sm z-50 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center">
            <Target className="h-8 w-8 text-blue-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">
              ApplyGenius<span className="text-blue-600">.ai</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            {isHomePage ? (
              <>
                <a
                  href="#how-it-works"
                  className="text-gray-600 hover:text-gray-900"
                >
                  How It Works
                </a>
                <a
                  href="#pricing"
                  className="text-gray-600 hover:text-gray-900"
                >
                  Pricing
                </a>
              </>
            ) : (
              <Link to="/" className="text-gray-600 hover:text-gray-900">
                Home
              </Link>
            )}
            <button
              onClick={handleClick}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {isAuthenticated || token ? "Dashboard" : "Click to Login"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
