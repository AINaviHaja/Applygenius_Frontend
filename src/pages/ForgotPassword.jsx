import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await getAxios("Forgotpassword", "post", { email }, false);
      message.success("Code sent to email");
      navigate("/reset-password", { state: { email } });
    } catch (error) {
      const errorMessage = error?.response?.data?.Message || "Email not found";
      message.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-lg">
        {/* Logo */}
        <div className="flex items-center justify-center">
          <a href="/" className="flex items-center">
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
            <span className="ml-2 text-2xl font-bold text-gray-900">
              ApplyGenius<span className="text-[#E442FC]">.ai</span>
            </span>
          </a>
        </div>

        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Forgot Password?</h2>
          <p className="mt-2 text-sm text-gray-600">
            No worries! We'll send you an Code to sign in.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleForgotPassword} className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm"
              placeholder="Enter your email to reset password"
            />
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#0C98EE] hover:bg-[#0C98EE]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0C98EE] ${
              isLoading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Sending Code..." : "Send Code"}
          </button>

          <p className="text-sm text-center text-gray-600">
            Remembered your password?{" "}
            <a
              href="/signin"
              className="font-medium text-[#0C98EE] hover:text-[#0C98EE]/80"
            >
              Sign in
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
