import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";
import zxcvbn from "zxcvbn";
import ReCAPTCHA from "react-google-recaptcha";

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const recaptchaRef = useRef(null);
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [isRecaptchaExecuted, setIsRecaptchaExecuted] = useState(false);

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const getPasswordStrength = (password) => {
    const result = zxcvbn(password);
    return result.score; // 0-4 (0 being weakest, 4 being strongest)
  };

  const getPasswordStrengthColor = (strength) => {
    const colors = ["#ff4d4f", "#ffa940", "#fadb14", "#73d13d", "#52c41a"];
    return colors[strength];
  };

  // const validatePassword = (password) => {
  //   const strength = getPasswordStrength(password);
  //   if (strength < 2) {
  //     return "Password is too weak. Include uppercase, lowercase, numbers, and special characters.";
  //   }
  //   return "";
  // };

  const validatePassword = (password) => {
    if (password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    return "";
  };

  const getWeakPasswordWarning = (password) => {
    const strength = getPasswordStrength(password);
    return strength < 2
      ? "Your password is weak. Consider adding symbols, uppercase, and numbers."
      : "";
  };

  // const handleSignup = async (e) => {
  //   e.preventDefault();
  //   setError("");

  //   // Validate password strength
  //   // const passwordError = validatePassword(password);
  //   // if (passwordError) {
  //   //   setError(passwordError);
  //   //   return;
  //   // }

  //   // if (password !== confirmPassword) {
  //   //   setError("Passwords do not match");
  //   //   return;
  //   // }

  //   setIsLoading(true);
  //   const data = { email };

  //   try {
  //     await getAxios("user-getcode", "post", data, false);
  //     message.success("Code sent to email");
  //     navigate("/verify-code", {
  //       state: { email },
  //     });
  //   } catch (error) {
  //     const errorMessage =
  //       error?.response?.data?.message ||
  //       error?.response?.data?.Message ||
  //       "Failed to create account";
  //     message.error(errorMessage);
  //     setError(errorMessage);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!recaptchaToken) {
      if (!isRecaptchaExecuted) {
        setIsRecaptchaExecuted(true);
        recaptchaRef.current.execute(); // Trigger reCAPTCHA
      }
      return;
    }

    setIsLoading(true);
    const data = { email };

    try {
      await getAxios("user-getcode", "post", data, false);
      message.success("Code sent to email");
      navigate("/verify-code", { state: { email } });
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        "Failed to create account";
      message.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setRecaptchaToken(null);
      setIsRecaptchaExecuted(false);
    }
  };

  const passwordStrength = password ? getPasswordStrength(password) : -1;

  const onFormSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!recaptchaToken) {
      recaptchaRef.current.execute(); // Run reCAPTCHA
      return;
    }

    onVerified(recaptchaToken); // Proceed if already verified
  };

  const onVerified = async (token) => {
    setIsLoading(true);
    const data = { email };

    try {
      await getAxios("user-getcode", "post", data, false);
      message.success("Code sent to email");
      navigate("/verify-code", { state: { email } });
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        "Failed to create account";
      message.error(errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setRecaptchaToken(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-lg">
        {/* Logo */}
        <div className="flex items-center justify-center">
          <a href="https://applygenius.ai/" className="flex items-center">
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
          <h2 className="text-2xl font-bold text-gray-900">
            Smarter, Faster Job Applications with AI
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Get personalized job application tools by entering your email.
          </p>
        </div>

        {/* Form */}
        {/* <form onSubmit={handleSignup} className="mt-8 space-y-6"> */}
        <form onSubmit={onFormSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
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
                placeholder="Enter your email"
              />
            </div>

            {/* <div className="relative">
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm pr-10"
                placeholder="Create password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div> */}

            {/* {password && (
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
            )} */}

            {/* <div className="relative">
              <label htmlFor="confirmPassword" className="sr-only">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm pr-10"
                placeholder="Confirm password"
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
            </div> */}
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#0C98EE] hover:bg-[#0C98EE]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0C98EE] ${
              isLoading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Getting login code..." : "Get Login Code"}
          </button>

          <p className="text-sm text-center text-gray-600">
            By signing up, you agree to
            <a
              href="/terms"
              className="font-medium text-[#0C98EE] hover:text-[#0C98EE]/80"
            >
              Terms of Service
            </a>
            .
          </p>
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey="6LeLlfMqAAAAAMjWkcaoSqbFPj1XnW2-y31KHMkI"
            // sitekey="6LdXA_QqAAAAALZ1uFD6J-Cyx3mxgjY7NkS9YCMl"
            size="invisible"
            onChange={(token) => {
              setRecaptchaToken(token);
              onVerified(token); // Proceed once verified
            }}
          />

          {/* <ReCAPTCHA
            ref={recaptchaRef}
            // sitekey="6LeLlfMqAAAAAMjWkcaoSqbFPj1XnW2-y31KHMkI"
            sitekey="6LdXA_QqAAAAALZ1uFD6J-Cyx3mxgjY7NkS9YCMl"
            size="invisible"
            onChange={(token) => {
              setRecaptchaToken(token);
              setIsRecaptchaExecuted(false);
              handleSignup(new Event("submit")); // Auto-submit again after token
            }}
          /> */}
        </form>
      </div>
    </div>
  );
}

export default SignIn;
