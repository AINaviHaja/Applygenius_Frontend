import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Login from "./pages/Login";
import OTPVerification from "./pages/OTPVerification";
import Dashboard from "./pages/Dashboard";
import Resume from "./pages/Resume";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Settings from "./pages/Settings";
import AddCV from "./pages/AddCV";
import ButtonDemoPage from "./pages/ButtonDemoPage";
import PrivateRoute from "./components/PrivateRoute";
import Sidebar from "./components/Sidebar";
import { HomePage } from "./components/landingpage/HomePage";
import UploadScreen from "./pages/UploadScreen";
import JobProfileScreen from "./pages/JobProfileScreen";
import CreateApplicationKit from "./pages/CreateApplicationKit";
import { PrivacyPolicy } from "./components/landingpage/PrivacyPolicy";
import { TermsOfService } from "./components/landingpage/TermsOfService";
import { Blog } from "./components/landingpage/Blog";
import { ContactUs } from "./components/landingpage/ContactUs";
import { HelpCenter } from "./components/landingpage/HelpCenter";
import Signup from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PricingPage from "./pages/PricingPage";
import appInsights from "./appInsights";
import Navbar from "./components/Navbar";
import { useDispatch, useSelector } from "react-redux";
import PricingScreen from "./components/PricingScreen";
import { Success } from "./pages/Success";
import {
  resetSubscription,
  setPaymentHistory,
  setSubscriptionDetails,
} from "./store/slices/subscriptionSlice";
import Cookies from "js-cookie";
import { getAxios } from "../api/axiosInstance";
import { setPlanDetails } from "./store/slices/landingSlice";
import GlobalInitializer from "./components/GlobalInitializer";
import FallbackRedirect from "./FallbackRedirect";
import { SalesHomepage } from "./components/Saleslandingpage/SalesHomepage";
import SignIn from "./pages/SignIn";
import { resetApplicationKit } from "./store/slices/applicationKitSlice";
import { resetResume } from "./store/slices/resumeSlice";
import { logoutAndReset } from "./logoutAndReset";
import { isTokenValid } from "./validateToken";
import { MarketingHomePage } from "./components/landingpage/MarketingHomePage";
import posthog from "posthog-js";
import ErrorBoundary from "./components/ErrorBoundary";
import FeedbackButton from "./components/FeedbackButton";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // const { showPricing, subscriptionDetails } = useSelector(
  //   (state) => state.subscription
  // );
  const { user, userProfileInfo } = useSelector((state) => state.auth);
  // const { planDetails } = useSelector((state) => state.landing);
  // console.log(planDetails, "planDetails");

  // console.log(showPricing, "show pricing");
  const location = useLocation();
  const userid = Cookies.get("userid");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // console.log(subscriptionDetails, "subscriptionDetails");
  useEffect(() => {
    // Track in Azure Application Insights
    appInsights.trackPageView({ name: location.pathname });

    // Track in PostHog with standardized properties
    posthog.capture("$pageview", {
      page_path: location.pathname + location.search,
      page_location: window.location.href,
      page_title: document.title,
    });

    // Track in GTM dataLayer - GTM will forward to GA4 and Reddit
    if (typeof window !== "undefined" && window.dataLayer) {
      window.dataLayer.push({
        event: "pageview",
        page_path: location.pathname + location.search,
        page_location: window.location.href,
        page_title: document.title,
        reddit_event_name: "PageVisit",
      });
    }
  }, [location]);

  useEffect(() => {
    // Reset all modal-related states when app loads
    dispatch(resetApplicationKit());
    dispatch(resetResume());
    dispatch(resetSubscription());
  }, [dispatch]);

  useEffect(() => {
    if (userProfileInfo?.email) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }
  }, [userProfileInfo]);

  useEffect(() => {
    // if (userid != "undefined" && userid != null) {
    getAxios("getprfile-v2", "post", { userid }, false)
      .then((res) => {
        console.log("getting user data");
      })
      .catch((e) => console.log(e));
  }, []);

  useEffect(() => {
    const token = Cookies.get("token");
    const valid = isTokenValid();

    if (token && !valid) {
      logoutAndReset(); // Clears cookies + Redux
      // navigate("/signin"); // Redirect to sign-in
    }

    // If token is valid and user is on auth pages, redirect to applications
    if (token && valid) {
      const authPages = [
        "/signin",
        "/signup",
        "/verify-code",
        "/forgot-password",
      ];
      if (authPages.includes(location.pathname)) {
        navigate("/applications");
      }
    }
  }, [location.pathname, navigate]);

  // useEffect(() => {
  //   // if (Object.keys(subscriptionDetails)?.length == 0) {
  //   getAxios("sub_user_details", "post", { userId: userid }, false)
  //     .then((res) => {
  //       dispatch(setSubscriptionDetails(res?.[0]));
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  //   // }
  //   getAxios("Gethistory", "post", { userId: userid }, false)
  //     .then((res) => {
  //       dispatch(setPaymentHistory(res));
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // }, [user]);

  // useEffect(() => {
  //   if (Object.keys(planDetails)?.length == 0) {
  //     getAxios("getsubscription-v2", "get", false)
  //       .then((res) => {
  //         dispatch(setPlanDetails(res));
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   }
  // }, []);

  const Layout = ({ children }) => (
    <div className="min-h-screen flex">
      <div className="hidden md:block">
        <Sidebar open={true} setOpen={setSidebarOpen} />
      </div>
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <Navbar setOpen={setSidebarOpen} />
        <main className="flex-1 bg-gray-50">
          <div className="w-full mx-auto">{children}</div>
        </main>
      </div>
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex max-w-xs w-full">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
          </div>
        </div>
      )}
      {/* {showPricing && <PricingScreen />} */}
    </div>
  );
  const ExternalRedirect = ({ url }) => {
    useEffect(() => {
      window.location.href = url;
    }, [url]);

    return null;
  };
  return (
    <>
      {/* <GlobalInitializer /> */}
      <FeedbackButton />
      <ErrorBoundary>
        <Routes>
          <Route
            path="/"
            // element={<ExternalRedirect url="https://applygenius.ai" />}
            element={<HomePage />}
          />
          {/* <Route path="/sales-resume" element={<SalesHomepage />} />
          <Route path="/marketing-resume" element={<MarketingHomePage />} /> */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-code" element={<OTPVerification />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/upload" element={<UploadScreen />} />
          <Route path="/job-profile" element={<JobProfileScreen />} />
          <Route
            path="/create-application-kit"
            element={<CreateApplicationKit />}
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/resume"
            element={
              <PrivateRoute>
                <Layout>
                  <Resume />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/resume/add"
            element={
              <PrivateRoute>
                <Layout>
                  <AddCV />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <PrivateRoute>
                <Layout>
                  <Applications />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <PrivateRoute>
                <Layout>
                  <Jobs />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Layout>
                  <Settings />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/button-demo"
            element={
              <PrivateRoute>
                <Layout>
                  <ButtonDemoPage />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/success"
            element={
              <PrivateRoute>
                <Success />
              </PrivateRoute>
            }
          />
          <Route
            path="/pricing"
            element={
              <PrivateRoute>
                <PricingPage />
              </PrivateRoute>
            }
          />
          {/* <Route
          path="*"
          element={
            <PrivateRoute>
              <Navigate to="/applications" replace />
            </PrivateRoute>
          }
        /> */}
          <Route path="*" element={<FallbackRedirect />} />
        </Routes>
      </ErrorBoundary>
    </>
  );
}

export default App;
