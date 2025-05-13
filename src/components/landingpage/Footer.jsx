import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Linkedin, Twitter } from "lucide-react";
import posthog from "posthog-js";
import { useSelector } from "react-redux";

export function Footer() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );

  console.log(userProfileInfo, "user profile");
  const trackEvent = (eventName, properties = {}) => {
    if (isAuthenticated && userProfileInfo?._id) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }
    posthog.capture(eventName, properties);
  };

  const handleNavigation = (name, path) => {
    trackEvent("footer_" + name + "_clicked");
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="bg-[#2E2E2E] text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="text-lg font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <a
                  onClick={() => trackEvent("footer_features_clicked")}
                  href="#features"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  onClick={() => trackEvent("footer_pricing_clicked")}
                  href="#pricing"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Pricing
                </a>
              </li>
              <li>
                <button
                  onClick={() => handleNavigation("Privacy", "/privacy")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigation("Terms", "/terms")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Terms
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <a
                  onClick={() => trackEvent("footer_about_clicked")}
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  About
                </a>
              </li>
              <li>
                <button
                  onClick={() => handleNavigation("Blog", "/blog")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Blog
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => handleNavigation("Help", "/help")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Help Center
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigation("Contact", "/contact")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Connect</h4>
            <div className="flex space-x-4">
              {/* <a
                href="https://www.linkedin.com/company/applygenius-ai/posts/?feedView=all"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-transform hover:scale-110"
              >
                <Linkedin className="h-6 w-6" />
              </a> */}
              <a
                href="https://linkedin.com/company/applygenius-ai"
                onClick={(e) => {
                  e.preventDefault();
                  trackEvent("linkedin_clicked");
                  setTimeout(() => {
                    window.open(
                      "https://linkedin.com/company/applygenius-ai",
                      "_blank"
                    );
                  }, 300);
                }}
                className="text-gray-400 hover:text-white transition-transform hover:scale-110"
              >
                <Linkedin className="h-6 w-6" />
              </a>

              {/* <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-transform hover:scale-110"
              >
                <Twitter className="h-6 w-6" />
              </a> */}
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© 2025 ApplyGenius.ai. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
