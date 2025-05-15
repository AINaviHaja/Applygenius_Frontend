import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import {
  ArrowRight,
  Check,
  Upload,
  FileText,
  Zap,
  Shield,
  Target,
  Clock,
  Award,
  Star,
  Lock,
} from "lucide-react";
import { Navigation } from "../../components/landingpage/Navigation";
import { Footer } from "../../components/landingpage/Footer";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";
import SuccessStories from "../../components/landingpage/SuccessStories";
import SubscriptionPlan from "../../components/landingpage/SubscriptionPlan";
import { Helmet } from "react-helmet-async";
import posthog from "posthog-js";

const StatusCard = () => {
  const [steps, setSteps] = useState([
    {
      text: "Marketing Resume Analysis – Pinpoint and fix weak spots in your marketing CV",
      status: "active",
      visible: false,
    },
    {
      text: "Role Matching for Marketing – Align your resume perfectly with any marketing position",
      status: "pending",
      visible: false,
    },
    {
      text: "ATS Keyword Optimization – Include terms like SEO, PPC, content strategy, and campaign management to pass screenings",
      status: "pending",
      visible: false,
    },
    {
      text: "AI Marketing Application Kit – Resume & cover letter tailored specifically for marketing roles in seconds",
      status: "pending",
      visible: false,
    },
  ]);

  useEffect(() => {
    let currentStep = 1;
    let timer;

    const updateSteps = () => {
      if (currentStep < steps.length) {
        setSteps((prevSteps) =>
          prevSteps.map((step, index) => ({
            ...step,
            visible: index <= currentStep,
            status:
              index < currentStep
                ? "completed"
                : index === currentStep
                ? "active"
                : "pending",
          }))
        );
        currentStep++;
      } else {
        setTimeout(() => {
          currentStep = 1;
          setSteps((prevSteps) =>
            prevSteps.map((step, index) => ({
              ...step,
              visible: index === 0,
              status: index === 0 ? "active" : "pending",
            }))
          );
          timer = setTimeout(updateSteps, 1000);
        }, 3000);
        return;
      }
      timer = setTimeout(updateSteps, 1500);
    };

    timer = setTimeout(updateSteps, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-lg border border-white/20">
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`transform transition-all duration-500 ${
              step.visible
                ? "translate-x-0 opacity-100"
                : "translate-x-10 opacity-0"
            }`}
          >
            <div className="flex items-center space-x-3">
              <div
                className={`flex-shrink-0 h-4 w-4 flex items-center justify-center rounded-full
                ${
                  step.status === "completed"
                    ? "bg-green-500"
                    : step.status === "active"
                    ? "bg-blue-500"
                    : "bg-gray-300"
                }`}
              >
                {step.status === "completed" ? (
                  <Check className="h-3 w-3 text-white" />
                ) : step.status === "active" ? (
                  <div className="h-2 w-2 bg-white rounded-full" />
                ) : null}
              </div>
              <span
                className={`text-sm font-medium ${
                  step.status === "completed"
                    ? "text-green-100"
                    : step.status === "active"
                    ? "text-white"
                    : "text-gray-300"
                }`}
              >
                {step.text}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const testimonialCard = (testimonial, index) => (
  <div
    key={index}
    className={`testimonial-card bg-white p-8 rounded-xl shadow-lg transition-all duration-300 ${
      testimonial.featured
        ? "testimonial-gradient-border bg-gradient-to-r from-[#0C98EE] to-[#E442FC]"
        : ""
    }`}
  >
    <div className="flex flex-col items-center mb-6">
      <img
        src={testimonial.image}
        alt={testimonial.name}
        className="w-14 h-14 rounded-full object-cover mb-4"
      />
      <div className="text-center">
        <h3
          className={`font-semibold text-lg ${
            testimonial.featured ? "text-white" : "text-gray-900"
          }`}
        >
          {testimonial.name}
        </h3>
        <p
          className={`text-sm ${
            testimonial.featured ? "text-white" : "text-gray-500"
          }`}
        >
          {testimonial.role}
        </p>
        <p
          className={`text-sm ${
            testimonial.featured ? "text-white" : "text-gray-500"
          }`}
        >
          {testimonial.company}
        </p>
      </div>
    </div>
    <p
      className={`text-lg italic ${
        testimonial.featured ? "text-white" : "text-gray-700"
      } text-center`}
      dangerouslySetInnerHTML={{ __html: `"${testimonial.quote}"` }}
    />
    <div className="mt-6 flex justify-center">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`h-5 w-5 ${
            testimonial.featured ? "text-white" : "text-yellow-400"
          } fill-current`}
        />
      ))}
    </div>
  </div>
);

export function MarketingHomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const token = Cookies.get("token");
  // const { planDetails } = useSelector((state) => state.landing);
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState({
    howItWorks: false,
    testimonials: false,
    features: false,
    pricing: false,
  });

  // console.log(planDetails, "plan details");
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);

      ["howItWorks", "testimonials", "features", "pricing"].forEach(
        (sectionId) => {
          const element = document.getElementById(sectionId);
          if (element) {
            const rect = element.getBoundingClientRect();
            setIsVisible((prev) => ({
              ...prev,
              [sectionId]: rect.top < window.innerHeight && rect.bottom >= 0,
            }));
          }
        }
      );
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePostHog = (category, label) => {
    if ((isAuthenticated || token) && userProfileInfo?._id) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }
    posthog.capture("button_clicked", {
      category: category,
      label: label,
    });
  };

  const handleSignUp = (text) => {
    handlePostHog(isAuthenticated || token ? "Dashboard" : "login", text);
    navigate(isAuthenticated || token ? "/applications" : "/signin");
  };
  return (
    <>
      <Helmet>
        <title>ApplyGenius.ai – Tailor Your Marketing Resume</title>
        <meta
          name="description"
          content="AI‑powered tool to instantly tailor your marketing CV, pass ATS, and land interviews. No credit card required."
        />
        {/* <meta
          property="og:title"
          content="Tailor Your Marketing Resume with AI"
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/marketing-cover.png" />
        <meta
          property="og:url"
          content="https://applygenius.ai/marketing-resume"
        /> */}
      </Helmet>
      <div className="min-h-screen overflow-hidden">
        <Navigation />
        {/* Hero Section */}
        <section className="hero-gradient relative min-h-[90vh] flex items-center justify-center pt-0 md:pt-10">
          {/* Background pattern */}
          <div className="absolute inset-0 parallax">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 50%, white 1px, transparent 1px)",
                backgroundSize: "50px 50px",
                transform: `translateY(${scrollY * 0.5}px)`,
              }}
            />
          </div>

          {/* Main Content */}
          <div className="container mx-auto px-4 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center justify-between">
            {/* Left Content */}
            <div className="w-full lg:w-6/12 text-left space-y-6 mt-[5rem] md:mt-0">
              <h1 className="text-white text-4xl md:text-5xl lg:text-5xl font-normal leading-tight">
                Pass ATS
                <br />
                <span className="font-bold text-white ">
                  Land Marketing Interviews
                </span>
              </h1>
              <p className="text-blue-100 text-base md:text-lg leading-relaxed">
                Tailor your marketing resume in seconds with AI.
                <br />
                No credit card required.
              </p>

              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() =>
                    handleSignUp("Optimize Your Marketing CV for FREE")
                  }
                  className="bg-[#D946EF] hover:bg-[#c137dc] text-white px-6 py-3 rounded-lg text-lg font-semibold flex items-center justify-center transition"
                >
                  Optimize Your Marketing CV for FREE
                  <ArrowRight className="ml-2 w-5 h-5" />
                </button>
              </div>

              {/* Star Section - Exact Match */}
              <div className="flex items-center gap-3 mt-4">
                {/* User Avatars (4 Gray Circles) */}
                <div className="flex -space-x-1.5">
                  {[
                    "https://mighty.tools/mockmind-api/content/human/91.jpg", // 👨 with glasses, analyst vibe
                    "https://mighty.tools/mockmind-api/content/human/54.jpg", // 👩 young female
                    "https://mighty.tools/mockmind-api/content/human/73.jpg", // 👨 mature Indian male
                    "https://mighty.tools/mockmind-api/content/human/68.jpg", // 👩 Indian female, confident smile
                  ].map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`user-${i}`}
                      className="w-7 h-7 rounded-full border border-white object-cover"
                    />
                  ))}
                </div>

                {/* Stars and Text */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    {/* 4 Full Stars with #FFAE42 */}
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 text-[#FFAE42] fill-[#FFAE42]"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.189 3.675a1 1 0 00.95.69h3.862c.969 0 1.371 1.24.588 1.81l-3.124 2.27a1 1 0 00-.364 1.118l1.19 3.675c.3.921-.755 1.688-1.54 1.118l-3.125-2.27a1 1 0 00-1.176 0l-3.125 2.27c-.784.57-1.838-.197-1.539-1.118l1.19-3.675a1 1 0 00-.364-1.118L2.4 9.102c-.783-.57-.38-1.81.588-1.81h3.862a1 1 0 00.95-.69l1.189-3.675z" />
                      </svg>
                    ))}
                  </div>
                  {/* Rating Text */}
                  <span className="text-xs text-[#D9D9D9] mt-1">
                    Used by 3,500+ marketing professionals
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card */}
            <div className="hidden lg:block w-full max-w-sm">
              <StatusCard />
            </div>
          </div>

          {/* Bottom Wave SVG */}
          <svg
            className="absolute left-0 right-0 bottom-0 w-full"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
          >
            <path
              fill="#fff"
              d="M0,32L48,37.3C96,43,192,53,288,58.7C384,64,480,64,576,58.7C672,53,768,43,864,42.7C960,43,1056,53,1152,53.3C1248,53,1344,43,1392,37.3L1440,32L1440,100L0,100Z"
            />
          </svg>
        </section>

        {/* How It Works Section */}
        {/* <section
        id="howItWorks"
        className={`py-16 md:py-20 bg-white transition-all duration-500 transform ${
          isVisible.howItWorks
            ? "translate-y-0 opacity-100"
            : "translate-y-10 opacity-0"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              How It Works
            </h2>
            <p className="mt-4 text-lg md:text-xl text-gray-600">
              Three simple steps to your perfectly tailored CV
            </p>
          </div>
          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Upload className="h-8 w-8 text-blue-600" />,
                title: "Upload Current CV",
                description: "No complex forms, just drag and drop.",
              },
              {
                icon: <FileText className="h-8 w-8 text-blue-600" />,
                title: "Paste Job Description",
                description: "Show us the role you want.",
              },
              {
                icon: <Zap className="h-8 w-8 text-blue-600" />,
                title: "Get Your Optimized CV",
                description: "Show us the role you want.",
              },
            ].map((step, index) => (
              <div
                key={index}
                className="relative bg-white p-6 md:p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex justify-center">{step.icon}</div>
                <h3 className="mt-4 text-lg md:text-xl font-semibold text-gray-900 text-center">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm md:text-base text-gray-600 text-center">
                  {step.description}
                </p>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="h-6 w-6 text-gray-300" />
                  </div>
                )}
              </div>
            ))}
                  <div className="flex justify-center items-center"> 
    <button
      onClick={handleSignUp}
      className="bg-secondary text-white
        px-6 py-2 rounded-lg hover:bg-secondary/90 transition
        flex items-center justify-center text-lg font-semibold"
    >
      {"Try It Free – No Credit Card Required"}
    </button>
</div>
          </div>
        </div>
      </section> */}
        {/* How It Works Section */}
        <section
          id="howItWorks"
          className={`py-16 md:py-20 bg-white transition-all duration-500 transform ${
            isVisible.howItWorks
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                How It Works
              </h2>
              <p className="mt-4 text-lg md:text-xl text-gray-600">
                Three simple steps to your perfectly tailored CV
              </p>
            </div>

            <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Upload className="h-8 w-8 text-blue-600" />,
                  title: "Upload Current CV",
                  description: "No complex forms, just drag and drop",
                },
                {
                  icon: <FileText className="h-8 w-8 text-blue-600" />,
                  title: "Paste Job Description",
                  description: "Show us the role you want",
                },
                {
                  icon: <Zap className="h-8 w-8 text-blue-600" />,
                  title: "Get Your Optimized CV",
                  description: "AI rewrites it to match the job perfectly",
                },
              ].map((step, index) => (
                <div
                  key={index}
                  className="relative bg-white p-6 md:p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex justify-center">{step.icon}</div>
                  <h3 className="mt-4 text-lg md:text-xl font-semibold text-gray-900 text-center">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm md:text-base text-gray-600 text-center">
                    {step.description}
                  </p>
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <ArrowRight className="h-6 w-6 text-gray-300" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Centered Button */}
            <div className="flex justify-center items-center mt-12">
              <button
                onClick={() =>
                  handleSignUp("Try It Free – No Credit Card Required")
                }
                className="bg-secondary text-white px-6 py-3 rounded-lg hover:bg-secondary/90 transition text-lg font-semibold"
              >
                Try It Free – No Credit Card Required
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        {/* <section
        id="features"
        className={`py-20 bg-white transition-all duration-500 transform ${
          isVisible.features
            ? "translate-y-0 opacity-100"
            : "translate-y-10 opacity-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center fade-in-up">
            <h2 className="text-3xl font-bold text-gray-900">
              Why Choose ApplyGenius.ai?
            </h2>
            <p className="mt-4 text-xl text-gray-600">
            You’re qualified. You’re experienced. But your CV isn’t getting you interviews.
            </p>
            <p className="mt-4 text-sm text-gray-400">
            That’s not your fault—hiring systems filter out most CVs before a human even sees them. ApplyGenius.ai fixes that instantly, tailoring your CV for every job so you finally get noticed and land interviews faster.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Target className="h-8 w-8 text-blue-600" />,
                title: "AI Precision",
                description:
                  "Perfect alignment with job requirements using advanced AI.",
              },
              {
                icon: <Clock className="h-8 w-8 text-blue-600" />,
                title: "Save Time",
                description: "Get a tailored CV in seconds, not hours.",
              },
              {
                icon: <Shield className="h-8 w-8 text-blue-600" />,
                title: "ATS-Optimized",
                description: "Beat automated recruitment systems consistently.",
              },
              {
                icon: <Award className="h-8 w-8 text-blue-600" />,
                title: "For Professionals",
                description:
                  "Specifically designed for experienced career moves.",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex justify-center">{feature.icon}</div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900 text-center">
                  {feature.title}
                </h3>
                <p className="mt-2 text-gray-600 text-center text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section> */}
        <section
          id="features"
          className={`py-20 bg-white transition-all duration-500 transform ${
            isVisible.features
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center fade-in-up">
              <h2 className="text-3xl font-bold text-gray-900">
                Why Choose ApplyGenius.ai?
              </h2>
              <p className="mt-4 text-xl text-gray-600">
                Hiring systems filter out most CVs before they’re seen.
                ApplyGenius.ai tailors yours instantly, helping you land
                interviews faster.
              </p>
              {/* <p className="mt-4 text-gray-500" style={{ fontSize: "14px" }}>
              That’s not your fault—hiring systems filter out most CVs before a
              human even sees them. <br />
              ApplyGenius.ai fixes that instantly, tailoring your CV for every
              job so you finally get noticed and land interviews faster.
            </p> */}
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: <Target className="h-8 w-8 text-blue-600" />,
                  title: "AI Precision",
                  description:
                    "Perfect alignment with job requirements using advanced AI.",
                },
                {
                  icon: <Clock className="h-8 w-8 text-blue-600" />,
                  title: "Save Time",
                  description: "Get a tailored CV in seconds, not hours.",
                },
                {
                  icon: <Shield className="h-8 w-8 text-blue-600" />,
                  title: "ATS-Optimized",
                  description:
                    "Beat automated recruitment systems consistently.",
                },
                {
                  icon: <Award className="h-8 w-8 text-blue-600" />,
                  title: "For Professionals",
                  description:
                    "Specifically designed for experienced career moves.",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex justify-center">{feature.icon}</div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 text-center">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-600 text-center text-sm">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Centered Button */}
            <div className="flex justify-center items-center mt-12">
              <button
                onClick={() =>
                  handleSignUp("Get Started Free – Get 3 Tailored CVs")
                }
                className="bg-secondary text-white px-6 py-3 rounded-lg hover:bg-secondary/90 transition text-lg font-semibold"
              >
                Get Started Free – Get 3 Tailored CVs
              </button>
            </div>
          </div>
        </section>

        {/* Success Stories Section */}
        <SuccessStories isVisible={isVisible} landingPage={true} />
        <SubscriptionPlan isVisible={isVisible} landingPage={true} />
        <Footer />
      </div>
    </>
  );
}
