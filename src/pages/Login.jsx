import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { Target } from "lucide-react";
import { getAxios } from "../../api/axiosInstance";
import { message } from "antd";
import Cookies from "js-cookie";
import { setIsNewUser, setUser } from "../store/slices/authSlice";
import { Eye, EyeOff } from "lucide-react"; // Import icons

function Login() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState("");
  const token = Cookies.get("token");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const signUpEmail = location.state?.email || "";
  const signUpPassword = location.state?.password || "";

  // Redirect if already authenticated
  useEffect(() => {
    if (token) {
      navigate("/applications", { replace: true });
    }
  }, [token, navigate]);

  useEffect(() => {
    setEmail(signUpEmail || "");
    setPassword(signUpPassword || "");
  }, []);

  useEffect(() => {
    // Google Analytics
    const gtagScript = document.createElement("script");
    gtagScript.src = "https://www.googletagmanager.com/gtag/js?id=G-H4986YQJDV";
    gtagScript.async = true;
    document.head.appendChild(gtagScript);

    const gtagInlineScript = document.createElement("script");
    gtagInlineScript.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-H4986YQJDV');
    `;
    document.head.appendChild(gtagInlineScript);

    // Microsoft Clarity
    const clarityScript = document.createElement("script");
    clarityScript.innerHTML = `
        (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "qmjwwxg4td");
    `;
    document.head.appendChild(clarityScript);
  }, []);

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    // Check if password is at least 6 characters
    // if (newPassword.length < 6) {
    //   setError("Password must be at least 6 characters long");
    // } else {
    //   setError("");
    // }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   if (!email.trim() || !password.trim()) {
  //     message.error("Both username and password are required");
  //     return;
  //   }

  //   setIsLoading(true);

  //   const data = { email: email, code: password };

  //   getAxios("signup", "post", data, false)
  //     .then(async (res) => {
  //       dispatch(setUser({ email }));
  //       if (res && res.length > 0) {
  //         const { email, userid, token, existinguser } = res[0];
  //         // Save token and userid in sessionStorage
  //         // dispatch(setIsAuthenticated(true));
  //         Cookies.set("token", token, { expires: 7 }); // Expires in 7 days
  //         Cookies.set("userid", userid, { expires: 7 });
  //         localStorage.setItem("existinguser", existinguser);
  //         dispatch(setIsNewUser(!existinguser));
  //         // getAxios("getprfile", "post", { userid: userid }, false)
  //         //   .then((res) => {
  //         //     // console.log(res, "get profile details");
  //         //     Cookies.set("role", res?.[0]?.role);
  //         //     // Cookies.set("userdetails", JSON.stringify(res?.[0]));
  //         //   })
  //         //   .catch((e) => {
  //         //     console.log(e);
  //         //   });
  //         // Navigate to applications page
  //         navigate("/applications");
  //       }
  //     })
  //     .catch((e) => {
  //       message.error("Invalid username or password");
  //     })
  //     .finally(() => {
  //       setIsLoading(false);
  //     });
  // };

  const handleSubmit = async (e) => {
    setError("");
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      message.error("Both email and password are required");
      return;
    }

    setIsLoading(true);

    const data = { email: email, password: password };

    getAxios("SignIn", "post", data, false)
      .then((res) => {
        if (res && res.length > 0) {
          const { email, userid, token, existinguser } = res[0];

          Cookies.set("token", token, { expires: 7 });
          Cookies.set("userid", userid, { expires: 7 });

          dispatch(setUser({ email }));
          dispatch(setIsNewUser(!existinguser));

          navigate("/applications");
        }
      })
      .catch((error) => {
        console.log(error?.response?.data?.Message, "error");
        message.error(
          error?.response?.data?.Message || "Username or password is incorrect"
        );
        setError(
          error?.response?.data?.Message || "Username or password is incorrect"
        );
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 bg-opacity-10 py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-lg">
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
            Sign in to access your personalized job application tools
          </p>
        </div>

        {/* <div className="mt-6 sm:mt-8 space-y-4">
          <button
            type="button"
            className="w-full flex justify-center items-center px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <svg
              className="h-5 w-5 mr-2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in Instantly with Google
          </button>

          <button
            type="button"
            className="w-full flex justify-center items-center px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <svg
              className="h-5 w-5 mr-2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                fill="#0077B5"
              />
            </svg>
            Sign in Instantly with LinkedIn
          </button>
        </div>

        <div className="relative my-4 sm:my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>  */}

        <form className="mt-6 space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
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
              className="appearance-none relative block w-full px-3 py-2.5 sm:py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 text-sm"
              placeholder="Enter your email to get started"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {/* Password Field */}
          <div className="relative">
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"} // Toggle visibility
              autoComplete="current-password"
              required
              minLength={6} // Enforce minimum length
              className="appearance-none relative block w-full px-3 py-2.5 sm:py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 text-sm pr-10"
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
            />

            {/* Eye Icon Button */}
            <button
              type="button"
              className="absolute inset-y-0 right-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-700" />
              ) : (
                <Eye className="h-5 w-5 text-gray-500 hover:text-gray-700" />
              )}
            </button>
          </div>
          <div className="flex justify-between text-sm">
            {/* Error Message for Weak Password */}
            {error && <p className="text-red-500">{error}</p>}
            <a href="/forgot-password" className="text-blue-600">
              Forgot Password
            </a>
          </div>

          {/* Google reCAPTCHA */}
          {/* <div className="flex items-center">
            <div className="g-recaptcha-mock border border-gray-200 rounded-md p-2 sm:p-3 flex items-center w-full">
              <div className="flex items-center">
                <div className="w-5 h-5 sm:w-6 sm:h-6 border border-gray-300 rounded mr-2 sm:mr-3 flex-shrink-0 flex items-center justify-center">
                  <div className="w-2 h-2 sm:w-3 sm:h-3 bg-white border border-gray-300 rounded-sm"></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-700">
                  I'm not a robot
                </span>
              </div>
              <div className="ml-auto flex flex-col items-end">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"
                    fill="#4285F4"
                  />
                </svg>
                <span className="text-xs text-gray-500 mt-1">reCAPTCHA</span>
                <span className="text-xs text-gray-500">Privacy - Terms</span>
              </div>
            </div>
          </div> */}

          <div>
            <button
              type="submit"
              // disabled={isLoading}
              // className={`group relative w-full flex justify-center py-2.5 sm:py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
              //   isLoading ? "opacity-70 cursor-not-allowed" : ""
              // }`}
              disabled={isLoading || !email || !password}
              className={`group relative w-full flex justify-center py-2.5 sm:py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                isLoading || !email || !password
                  ? "opacity-70 cursor-not-allowed"
                  : ""
              }`}
            >
              {isLoading ? "Logging in..." : "Sign In"}
            </button>
          </div>

          <p className="text-sm text-center">
            Don't have an account?{" "}
            <a href="/signup" className="text-blue-600">
              Sign Up
            </a>
          </p>
        </form>
      </div>

      {/* First time here text - moved outside the box */}
    </div>
  );
}

export default Login;
