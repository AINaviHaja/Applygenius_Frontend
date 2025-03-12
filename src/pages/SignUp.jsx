import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      message.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const data = { email, password, conformpassword: confirmPassword };

    getAxios("Create-account", "post", data, false)
      .then((res) => {
        console.log(res, "check response");
        message.success("OTP sent to email");
        navigate("/verify-otp", {
          state: { email, password, conformpassword: confirmPassword },
        });
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the entered OTP"
        );
        setIsLoading(false);
        setError(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the entered OTP"
        );
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 space-y-6 bg-white shadow-md rounded-md">
        <div className="flex items-center justify-center w-full">
          <a className="flex items-center" href="/">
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
              ></circle>
              <circle
                cx="50"
                cy="50"
                r="25"
                fill="none"
                stroke="#0C98EE"
                strokeWidth="5"
              ></circle>
              <circle
                cx="50"
                cy="50"
                r="12"
                fill="none"
                stroke="#19DA08"
                strokeWidth="5"
              ></circle>
            </svg>
            <span className="ml-1 text-lg sm:text-md font-bold text-gray-900 text-center">
              ApplyGenius<span className="text-[#E543FC]">.ai</span>
            </span>
          </a>
        </div>
        <div className="text-center">
          <h2 className="text-2xl sm:text-2xl font-bold text-gray-900">
            Your <span className="text-blue-600">AI-Powered</span> Job
            Application Assistant
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign Up to access your personalized job application tools
          </p>
        </div>
        {/* <h2 className="text-xl font-bold text-center">Sign Up</h2> */}
        <form onSubmit={handleSignup}>
          <input
            type="email"
            placeholder="Email"
            className="w-full p-2 border rounded-md"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 border rounded-md mt-3"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full p-2 border rounded-md mt-3"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <div className="flex justify-start text-sm">
            {/* Error Message for Weak Password */}
            {error && <p className="text-red-500">{error}</p>}
            {/* <a href="/forgot-password" className="text-blue-600">
              Forgot Password
            </a> */}
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-md mt-3"
          >
            {isLoading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        <p className="text-center text-sm">
          Already have an account?{" "}
          <a href="/signin" className="text-blue-600">
            Sign In
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;
