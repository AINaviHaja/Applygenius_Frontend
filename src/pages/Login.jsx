import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { getAxios } from "../../api/axiosInstance";
import { message } from "antd";
import Cookies from "js-cookie";
import { setUser, setUserProfileInfo } from "../store/slices/authSlice";
import ReCAPTCHA from "react-google-recaptcha";
import {
  setPaymentHistory,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [isRecaptchaExecuted, setIsRecaptchaExecuted] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = Cookies.get("token");
  const recaptchaRef = useRef(null); // Ref for reCAPTCHA

  useEffect(() => {
    if (token) {
      navigate("/applications", { replace: true });
    }
  }, [token, navigate]);

  // useEffect(() => {
  //   // Google Analytics
  //   const gtagScript = document.createElement("script");
  //   gtagScript.src = "https://www.googletagmanager.com/gtag/js?id=G-H4986YQJDV";
  //   gtagScript.async = true;
  //   document.head.appendChild(gtagScript);

  //   const gtagInlineScript = document.createElement("script");
  //   gtagInlineScript.innerHTML = `
  //     window.dataLayer = window.dataLayer || [];
  //     function gtag(){dataLayer.push(arguments);}
  //     gtag('js', new Date());
  //     gtag('config', 'G-H4986YQJDV');
  //   `;
  //   document.head.appendChild(gtagInlineScript);

  //   // Microsoft Clarity
  //   const clarityScript = document.createElement("script");
  //   clarityScript.innerHTML = `
  //     (function(c,l,a,r,i,t,y){
  //       c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}
  //       t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  //       y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  //     })(window, document, "clarity", "script", "qmjwwxg4td");
  //   `;
  //   document.head.appendChild(clarityScript);
  // }, []);

  const handleRecaptchaChange = (token1) => {
    setRecaptchaToken(token1);
    console.log("reCAPTCHA Token:", token1);
    setIsRecaptchaExecuted(false); // Reset so it doesn't keep executing
    submitLogin(token1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      message.error("Both email and password are required");
      return;
    }

    if (!recaptchaToken) {
      if (!isRecaptchaExecuted) {
        setIsRecaptchaExecuted(true);
        recaptchaRef.current.execute(); // Trigger reCAPTCHA before submitting
      }
      return;
    }

    submitLogin(recaptchaToken);
  };

  const submitLogin = async (token) => {
    // e.preventDefault();

    setIsLoading(true);
    const data = { email, password };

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
    } finally {
      setIsLoading(false);
      setRecaptchaToken(null); // Reset reCAPTCHA after submission
      setIsRecaptchaExecuted(false); // Allow re-execution when needed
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
          <h2 className="text-2xl font-bold text-gray-900">
            Smarter, Faster Job Applications with AI
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to access your personalized job application tools
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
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
                placeholder="Enter your best email to get started"
              />
            </div>

            <div className="relative">
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-[#0C98EE] focus:border-[#0C98EE] sm:text-sm pr-10"
                placeholder="Enter your password"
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
            </div>
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <div className="flex items-center justify-between">
            <div className="text-sm ml-auto">
              <a
                href="/forgot-password"
                className="font-medium text-[#0C98EE] hover:text-[#0C98EE]/80"
              >
                Forgot password?
              </a>
            </div>
          </div>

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
            {isLoading ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-sm text-center text-gray-600">
            Don't have an account?{" "}
            <a
              href="/signin"
              className="font-medium text-[#0C98EE] hover:text-[#0C98EE]/80"
            >
              Sign In
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
