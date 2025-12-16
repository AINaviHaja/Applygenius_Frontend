import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  setUser,
  setIsNewUser,
  setIsAuthenticated,
} from "../store/slices/authSlice";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { message } from "antd";
import ReCAPTCHA from "react-google-recaptcha";
import { ArrowLeftIcon } from "lucide-react";
import { trackConversion } from "../utils/conversionTracking";
import { trackRedditConversion } from "../utils/redditConversionTracking";
import { trackLogin } from "../utils/eventTracking";

function OTPVerification() {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [isLoadingResend, setIsLoadingResend] = useState("");
  const [isAutoVerifying, setIsAutoVerifying] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const inputRef = useRef(null);
  const recaptchaRef = useRef(null); // Ref for reCAPTCHA
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [isRecaptchaExecuted, setIsRecaptchaExecuted] = useState(false);
  const token = Cookies.get("token");

  // Get email from location state
  const email = location.state?.email || "";
  // const password = location.state.password || "";
  // const conformpassword = location.state.conformpassword;

  useEffect(() => {
    if (token) {
      navigate("/applications", { replace: true });
    }
  }, [token, navigate]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const emailFromQuery = queryParams.get("email");
    const codeFromQuery = queryParams.get("code");

    if (emailFromQuery && codeFromQuery) {
      setOtp(codeFromQuery);
      setIsAutoVerifying(true);
      submitOTP(emailFromQuery, codeFromQuery, "redirect", () => {
        setIsAutoVerifying(false);
      });
    }
  }, []);

  useEffect(() => {
    // Focus the input field when component mounts
    if (inputRef.current) {
      inputRef.current.focus();
    }

    // Start countdown timer
    const timer = setInterval(() => {
      setCountdown((prevCount) => {
        if (prevCount <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevCount - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOtpChange = (e) => {
    const value = e.target.value;
    // Only allow numbers and limit to 6 digits
    // if (/^\d*$/.test(value) && value.length <= 6) {
    setOtp(value);
    setError("");
    // }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   if (otp.length !== 6) {
  //     setError("Please enter a valid 6-digit OTP");
  //     return;
  //   }

  //   setIsLoading(true);

  //   // Simulate OTP verification and user check
  //   setTimeout(() => {
  //     // For demo purposes, any 6-digit OTP is valid
  //     if (otp.length === 6) {
  //       // Set user as authenticated
  //       dispatch(setUser({ email }));
  //       const data = {
  //         email: email,
  //         code: otp,
  //       };
  //       // Set user as authenticated
  //       getAxios("verify-otp", "post", data, false)
  //         .then(async (res) => {
  //           dispatch(setUser({ email }));
  //           if (res && res.length > 0) {
  //             const { email, userid, token, existinguser } = res[0];
  //             // Save token and userid in sessionStorage
  //             // dispatch(setIsAuthenticated(true));
  //             Cookies.set("token", token, { expires: 7 }); // Expires in 7 days
  //             Cookies.set("userid", userid, { expires: 7 });
  //             localStorage.setItem("existinguser", existinguser);
  //             dispatch(setIsNewUser(!existinguser));
  //             // getAxios("getprfile", "post", { userid: userid }, false)
  //             //   .then((res) => {
  //             //     // console.log(res, "get profile details");
  //             //     Cookies.set("role", res?.[0]?.role);
  //             //     // Cookies.set("userdetails", JSON.stringify(res?.[0]));
  //             //   })
  //             //   .catch((e) => {
  //             //     console.log(e);
  //             //   });
  //             // Navigate to applications page
  //             navigate("/applications");
  //           }
  //         })
  //         .catch((e) => {
  //           // console.log(e);
  //           setIsLoading(false);
  //           setError(e?.response?.data?.message);
  //         });

  //       // Simulate checking if user is new or existing
  //       // For demo: if OTP starts with 1, treat as existing user
  //     } else {
  //       setError("Invalid OTP. Please try again.");
  //     }
  //   }, 1500);
  // };

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
    setIsRecaptchaExecuted(false);
    submitOTP(email, otp);
  };

  const handleLogin = async (data) => {
    try {
      const response = await getAxios("SignIn", "post", data, false);
      if (response && response.length > 0) {
        const { email, userid, token, existinguser } = response[0];
        Cookies.set("token", token, { expires: 7 });
        Cookies.set("userid", userid, { expires: 7 });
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

  // const submitOTP = (email, otp) => {
  //   setIsLoading(true);

  //   const data = { email, code: otp };

  //   getAxios("verify-otp", "post", data, false)
  //     .then((res) => {
  //       // console.log(res, "verify otp response");
  //       if (res && res.length > 0) {
  //         console.log(res, "verify otp response");
  //         const { email, userid, token, existinguser } = res[0];

  //         Cookies.set("token", token, { expires: 7 });
  //         Cookies.set("userid", userid, { expires: 7 });

  //         dispatch(setUser({ email }));
  //         dispatch(setIsNewUser(!existinguser));

  //         navigate("/applications");
  //       }
  //       // const data = { email, password };
  //       // handleLogin(data);
  //     })
  //     .catch((error) => {
  //       message.error(
  //         error?.response?.data?.message ||
  //           error?.response?.data?.Message ||
  //           "Check the code is valid or not"
  //       );
  //       setError(
  //         error?.response?.data?.message ||
  //           error?.response?.data?.Message ||
  //           "Check the code is valid or not"
  //       );
  //     })
  //     .finally(() => {
  //       setIsLoading(false);
  //       setRecaptchaToken(null);
  //       setIsRecaptchaExecuted(false);
  //     });
  // };

  const submitOTP = (email, otp, type, callback) => {
    setIsLoading(true);

    const data = { email, code: otp };

    getAxios("verify-otp", "post", data, false)
      .then((res) => {
        if (res && res.length > 0) {
          const { email, userid, token, existinguser } = res[0];

          // Track authentication step completed - code entered
          trackAuthenticationStepCompleted({
            userId: userid,
            email: email,
            stepType: "code_entered",
            authFlow: existinguser ? "login" : "signup",
          });

          Cookies.set("token", token, { expires: 7 });
          Cookies.set("userid", userid, { expires: 7 });
          dispatch(setUser({ email }));
          dispatch(setIsNewUser(!existinguser));

          // Track onboarding completion (SignUp conversion for new users)
          trackOnboardingCompleted({
            userId: userid,
            email: email,
            method: "email",
          });

          getAxios("Gethistory", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setPaymentHistory(res));
            })
            .catch((e) => {
              console.log(e);
            });
          navigate("/applications");
        }
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the code is valid or not"
        );
        setError(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the code is valid or not"
        );
        if (type == "redirect") {
          navigate("/signin", { replace: true });
        }
      })
      .finally(() => {
        setIsLoading(false);
        if (callback) callback();
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    if (!recaptchaToken) {
      if (!isRecaptchaExecuted) {
        setIsRecaptchaExecuted(true);
        recaptchaRef.current.execute(); // Execute reCAPTCHA
      }
      return;
    }

    submitOTP(email, otp);
  };

  const handleResendOTP = () => {
    setIsLoadingResend(true);
    const data = { email };

    getAxios("user-getcode", "post", data, false)
      .then((res) => {
        setIsLoadingResend(false);
        message.success("Code sent to email");
      })
      .catch((error) => {
        setIsLoadingResend(false);
        message.error(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the entered OTP"
        );
        setError(
          error?.response?.data?.message ||
            error?.response?.data?.Message ||
            "Check the entered OTP"
        );
      })
      .finally(() => {
        setIsLoading(false);
        setRecaptchaToken(null);
        setIsRecaptchaExecuted(false);
      });
  };

  if (isAutoVerifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        {/* Circular Spinner */}
        <div className="w-12 h-12 border-4 border-blue-300 border-t-[#0C98EE] rounded-full animate-spin"></div>

        {/* Label */}
        <p className="mt-6 text-lg font-medium text-gray-700 tracking-wide">
          Signing in to{" "}
          <span className="font-semibold text-[#E442FC]">ApplyGenius.ai</span>
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-sm">
        {/* <div className="flex items-center justify-center w-full">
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
        </div> */}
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
        {/* <div className="text-center">
          <h2 className="text-2xl sm:text-2xl font-bold text-gray-900">
            Your <span className="text-blue-600">AI-Powered</span> Job
            Application Assistant
          </h2>
        </div> */}
        <div className="text-center">
          <p className="mt-2 text-sm text-gray-600">
            Enter the Code we sent to {email || "your email"}
          </p>
        </div>

        <form
          className="mt-6 sm:mt-8 space-y-4 sm:space-y-6"
          onSubmit={handleSubmit}
        >
          <div>
            <label htmlFor="otp" className="sr-only">
              One-Time Password
            </label>
            <input
              id="otp"
              name="otp"
              type="text"
              ref={inputRef}
              autoComplete="one-time-code"
              required
              className="appearance-none relative block w-full h-12 sm:h-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 text-lg sm:text-base text-center tracking-widest"
              placeholder="123456"
              value={otp}
              onChange={handleOtpChange}
              // inputMode="numeric"
              // pattern="[0-9]*"
            />
          </div>
          {error && <p className="text-red-500 flex-1">{error}</p>}

          {/* Invisible reCAPTCHA */}
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey="6LeLlfMqAAAAAMjWkcaoSqbFPj1XnW2-y31KHMkI"
            // sitekey="6LdXA_QqAAAAALZ1uFD6J-Cyx3mxgjY7NkS9YCMl"
            size="invisible"
            onChange={handleRecaptchaChange}
          />

          <div>
            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#0C98EE] hover:bg-[#0C98EE]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0C98EE] ${
                isLoading || otp.length !== 6
                  ? "opacity-75 cursor-not-allowed"
                  : ""
              }`}
              // className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
              //   isLoading || otp.length !== 6
              //     ? "opacity-70 cursor-not-allowed"
              //     : ""
              // }`}
            >
              {isLoading ? "Loading ..." : "Get Started"}
            </button>
          </div>
          <div className="flex justify-between items-center w-full mt-4 text-sm text-gray-600">
            {/* Back Button (left aligned) */}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-[#0C98EE] font-medium transition"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-1" />
              Back
            </button>

            {/* Resend Code (right aligned) */}
            <button
              type="button"
              disabled={isLoadingResend}
              onClick={handleResendOTP}
              className={`font-medium text-[#0C98EE] hover:text-[#0C98EE]/80 ${
                isLoadingResend ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              {isLoadingResend ? "Sending..." : "Resend Code"}
            </button>
          </div>
        </form>

        {/* <div className="text-center">
          <p className="text-sm text-gray-500">
            Didn't receive the code?{" "}
            {countdown > 0 ? (
              <span className="text-gray-400">Resend in {countdown}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResendOTP}
                className="text-blue-600 hover:text-blue-500 font-medium"
              >
                Resend OTP
              </button>
            )}
          </p>
        </div> */}
      </div>

      {/* First time here text - moved outside the box */}
      {/* <p className="mt-4 sm:mt-6 text-center text-sm text-gray-600">
        First time here? Your account is created instantly when you sign up.
      </p> */}
    </div>
  );
}

export default OTPVerification;
