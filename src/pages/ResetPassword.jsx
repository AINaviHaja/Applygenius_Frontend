import { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";
import zxcvbn from "zxcvbn";
import { setUser, setUserProfileInfo } from "../store/slices/authSlice";
import Cookies from "js-cookie";
import { useDispatch } from "react-redux";
import ReCAPTCHA from "react-google-recaptcha";
import {
  setPaymentHistory,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";

function ResetPassword() {
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [isRecaptchaExecuted, setIsRecaptchaExecuted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const dispatch = useDispatch();
  const recaptchaRef = useRef(null);

  const getPasswordStrength = (password) => {
    const result = zxcvbn(password);
    return result.score;
  };

  const getPasswordStrengthColor = (strength) => {
    const colors = ["#ff4d4f", "#ffa940", "#fadb14", "#73d13d", "#52c41a"];
    return colors[strength];
  };

  const validatePassword = (password) => {
    const strength = getPasswordStrength(password);
    if (strength < 2) {
      return "Password is too weak. Include uppercase, lowercase, numbers, and special characters.";
    }
    return "";
  };

  const handleResendOTP = async () => {
    if (!email) {
      setError(
        "Email not found. Please try the forgot password process again."
      );
      return;
    }

    setIsResending(true);
    setError("");

    try {
      await getAxios("Forgotpassword", "post", { email }, false);
      message.success("New Code sent to your email");
    } catch (error) {
      const errorMessage =
        error?.response?.data?.Message || "Failed to resend Code";
      message.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  const handleRecaptchaChange = (token1) => {
    setRecaptchaToken(token1);
    // console.log("reCAPTCHA Token:", token1);
    setIsRecaptchaExecuted(false); // Reset so it doesn't keep executing
    handleReset(token1);
  };

  const handleLogin = async (data) => {
    try {
      const response = await getAxios("SignIn", "post", data, false);
      if (response && response.length > 0) {
        const { email, userid, token, existinguser } = response[0];
        Cookies.set("token", token, { expires: 7 });
        Cookies.set("userid", userid, { expires: 7 });
        getAxios("sub_user_details", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setSubscriptionDetails(res?.[0]));
          })
          .catch((e) => {
            console.log(e);
          });
        getAxios("Gethistory", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setPaymentHistory(res));
          })
          .catch((e) => {
            console.log(e);
          });
        getAxios("getprfile-v2", "post", { userid }, false)
          .then((res) => {
            Cookies.set("role", res?.[0]?.role);
            dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
          })
          .catch(console.log);
        dispatch(setUser({ email }));
        navigate("/applications");
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.Message || "Invalid credentials";
      message.error(errorMessage);
      setError(errorMessage);
    }
  };

  const handleReset = async () => {
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const data = {
      email,
      OTP: otp,
      password: newPassword,
      conformpassword: confirmPassword,
    };

    try {
      await getAxios("resetpassword", "post", data, false).then(async (res) => {
        message.success("Password reset successfully");
        const logindata = { email, password: newPassword };
        await handleLogin(logindata);
      });

      // navigate("/signin");
    } catch (error) {
      const errorMessage =
        error?.response?.data?.Message ||
        "Invalid Code or password reset failed";
      message.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError(
        "Email not found. Please try the forgot password process again."
      );
      return;
    }
    if (!recaptchaToken) {
      if (!isRecaptchaExecuted) {
        setIsRecaptchaExecuted(true);
        recaptchaRef.current.execute(); // Trigger reCAPTCHA before submitting
      }
      return;
    }
    handleReset();
  };

  const passwordStrength = newPassword ? getPasswordStrength(newPassword) : -1;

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
          <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter the Code sent to your email and create a new password
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleResetPassword} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="otp" className="sr-only">
                OTP
              </label>
              <input
                id="otp"
                name="otp"
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm"
                placeholder="Enter Code"
              />
            </div>

            <div className="relative">
              <label htmlFor="newPassword" className="sr-only">
                New Password
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm pr-10"
                placeholder="Create new password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showNewPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>

            {newPassword && (
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div
                      key={index}
                      className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor:
                          index <= passwordStrength
                            ? getPasswordStrengthColor(passwordStrength)
                            : "#e4e4e7",
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  {passwordStrength >= 0 &&
                    ["Very weak", "Weak", "Fair", "Strong", "Very strong"][
                      passwordStrength
                    ]}
                </p>
              </div>
            )}

            <div className="relative">
              <label htmlFor="confirmPassword" className="sr-only">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm pr-10"
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey="6LeLlfMqAAAAAMjWkcaoSqbFPj1XnW2-y31KHMkI"
            // sitekey="6LdXA_QqAAAAALZ1uFD6J-Cyx3mxgjY7NkS9YCMl"
            size="invisible"
            onChange={handleRecaptchaChange}
          />
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#0C98EE] hover:bg-[#0C98EE]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0C98EE] ${
              isLoading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Resetting password..." : "Reset password"}
          </button>

          <p className="text-sm text-center text-gray-600">
            Didn't receive?{" "}
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={isResending}
              className={`font-medium text-[#0C98EE] hover:text-[#0C98EE]/80 ${
                isResending ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              {isResending ? "Sending..." : "Resend Code"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
