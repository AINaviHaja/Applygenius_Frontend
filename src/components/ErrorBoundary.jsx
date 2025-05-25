import React, { Component } from "react";
import {
  ArrowPathIcon,
  ShieldExclamationIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application encountered an error:", error);

    // Optional: Send to error reporting service
    // reportErrorToService(error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden"
          >
            {/* Top colored section with gradient */}
            <div className="bg-gradient-to-r from-[#0C98EE] to-[#E442FC] p-8 text-white">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="flex justify-center"
              >
                <motion.div
                  animate={{
                    y: [0, -5, 0],
                    opacity: [1, 0.8, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                  className="bg-white/20 p-4 rounded-full backdrop-blur-sm"
                >
                  <ShieldExclamationIcon className="h-12 w-12" />
                </motion.div>
              </motion.div>
              <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-2xl font-bold text-center mt-4"
              >
                We're having trouble loading this page
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-center text-white/90 mt-2 text-lg"
              >
                Let's get you back on track
              </motion.p>
            </div>

            {/* Content section */}
            <div className="p-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="mb-8"
              >
                <p className="text-gray-600 text-center text-lg">
                  Don't worry, your data is safe. Our team has been notified and
                  is working on a fix.
                </p>
              </motion.div>

              {/* Action button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="flex justify-center"
              >
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={this.handleReload}
                  className="flex items-center justify-center px-8 py-4 bg-primarybtn text-white rounded-lg hover:bg-primarybtn/90 transition shadow-lg text-lg font-medium"
                >
                  <ArrowPathIcon className="h-5 w-5 mr-2" />
                  Reload Page
                </motion.button>
              </motion.div>

              {/* Support info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="mt-8 text-center"
              >
                <div className="inline-flex items-center justify-center px-4 py-2 bg-blue-50 rounded-full">
                  <EnvelopeIcon className="h-4 w-4 text-primarybtn mr-2" />
                  <p className="text-sm text-gray-700">
                    Need help? Contact{" "}
                    <a
                      href="mailto:support@applygenius.ai"
                      className="text-primarybtn font-medium hover:underline"
                    >
                      support@applygenius.ai
                    </a>
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
