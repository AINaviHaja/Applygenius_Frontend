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
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { setPlanDetails } from "../../store/slices/landingSlice";
import { getAxios } from "../../../api/axiosInstance";

const StatusCard = () => {
  const [steps, setSteps] = useState([
    { text: "Analyzing Resume", status: "active", visible: false },
    { text: "Matching Jobs", status: "pending", visible: false },
    { text: "Optimizing Content", status: "pending", visible: false },
    { text: "Generating Application Kit", status: "pending", visible: false },
  ]);
  const { planDetails } = useSelector((state) => state.landing);
  const dispatch = useDispatch();

  console.log(planDetails, "plan details");

  useEffect(() => {
    if (Object.keys(planDetails)?.length == 0) {
      getAxios("getsubscription", "get", false)
        .then((res) => {
          dispatch(setPlanDetails(res));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);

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

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const token = Cookies.get("token");
  const { planDetails } = useSelector((state) => state.landing);
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState({
    howItWorks: false,
    testimonials: false,
    features: false,
    pricing: false,
  });
  console.log(planDetails, "plan details");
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

  const userid = Cookies.get("userid");
  console.log(userProfileInfo?.email, "userProfileInfo?.email");

  const handleClick = async (plan) => {
    if (token != undefined) {
      const postdata = {
        userid: userid,
        plan_id: plan?.pricingId,
        emailid: userProfileInfo?.email,
      };

      try {
        const response = await getAxios("checkout", "post", postdata, false);

        if (response && response[0].checkoutUrl) {
          window.location.href = response[0].checkoutUrl; // Redirect to Stripe checkout URL
        } else {
          alert("Failed to get checkout URL");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
      }
    } else {
      navigate("/signin");
    }
  };

  const handleSignUp = () => {
    navigate("/signup");
  };
  return (
    <div className="min-h-screen overflow-hidden">
      <Navigation />

      {/* Hero Section */}
      <section className="hero-gradient relative min-h-[90vh] flex items-center pt-16">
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

        {/* Main Content Container */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center justify-between">
          {/* Left Content */}
          <div className="w-full lg:w-7/12 text-left space-y-6">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight fade-in-up">
              Smarter CVs, Faster Job Offers
              <span className="block mt-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">
                AI-Powered Tailoring for Mid-Career Professionals
              </span>
            </h1>
            <p
              className="text-base md:text-lg text-blue-100 max-w-2xl fade-in-up"
              style={{ animationDelay: "0.2s" }}
            >
              Get 3 Free Tailored CVs Per Month. Let AI customize your resume to
              match any job description in seconds.
            </p>
            <div
              className="flex flex-col sm:flex-row gap-4 fade-in-up"
              style={{ animationDelay: "0.4s" }}
            >
              <button
                onClick={handleSignUp}
                className="cta-button bg-white text-blue-600 px-6 py-2 rounded-lg hover:bg-opacity-90 transition flex items-center justify-center text-lg font-semibold mb-3"
              >
                {/* {isAuthenticated || token ? "Dashboard" : "Sign up for free"} */}
                {"Sign up for free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right Content - Status Card */}
          <div className="hidden lg:block w-4/12 mt-8 lg:mt-0">
            <StatusCard />
          </div>
        </div>

        {/* Wave SVG */}
        <svg
          className="absolute left-0 right-0 bottom-0 w-full"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          <path
            fill="#fff"
            fillOpacity="1"
            d="M0,32L48,37.3C96,43,192,53,288,58.7C384,64,480,64,576,58.7C672,53,768,43,864,42.7C960,43,1056,53,1152,53.3C1248,53,1344,43,1392,37.3L1440,32L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z"
          ></path>
        </svg>
      </section>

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
                title: "Upload Your CV",
                description: "Start by uploading your CV.",
              },
              {
                icon: <FileText className="h-8 w-8 text-blue-600" />,
                title: "Paste Job Description",
                description: "Add the job description you're targeting.",
              },
              {
                icon: <Zap className="h-8 w-8 text-blue-600" />,
                title: "Get Optimized CV",
                description: "Receive your ATS-optimized CV instantly.",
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
        </div>
      </section>

      {/* Features Section */}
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
              Designed specifically for mid-career professionals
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
      </section>

      {/* Success Stories Section */}
      <section
        id="testimonials"
        className={`py-20 bg-gray-50 transition-all duration-500 transform ${
          isVisible.testimonials
            ? "translate-y-0 opacity-100"
            : "translate-y-10 opacity-0"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Success Stories
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Real results from professionals who transformed their careers
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Rajesh Sharma",
                role: "Senior Software Engineer",
                company: "TCS",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/10.jpg",
                quote:
                  "ApplyGenius helped me land a great job at <span class='highlight'> TCS </span> in just 2 weeks! The <span class='highlight'> AI-powered optimization </span> made my resume stand out.",
                featured: true,
              },
              {
                name: "Priya Nair",
                role: "Product Marketing Manager",
                company: "Infosys",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/7.jpg",
                quote:
                  "Using ApplyGenius was <span class='highlight'>life-changing</span>. Went from zero callbacks to <span class='highlight'>5 interview offers in one week</span>!",
                featured: false,
              },
              {
                name: "Amit Verma",
                role: "Data Scientist",
                company: "Amazon",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/14.jpg",
                quote:
                  "The <span class='highlight'> AI </span> resume tailoring is amazing. I secured a <span class='highlight'> ₹25 LPA </span> package after just 3 job applications!",
                featured: false,
              },
              {
                name: "Sneha Reddy",
                role: "UX Design Lead",
                company: "Wipro",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/4.jpg",
                quote:
                  "From endless rejections to <span class='highlight'>multiple offers in 10 days</span>. The ATS optimization really works!",
                featured: false,
              },
              {
                name: "Ananya Iyer",
                role: "Finance Director",
                company: "ICICI Bank",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/8.jpg",
                quote:
                  "<span class='highlight'>Doubled my salary</span> with the perfectly tailored resume. Worth every penny!",
                featured: false,
              },
              {
                name: "Rohit Mehta",
                role: "Project Manager",
                company: "Microsoft",
                image:
                  "https://mighty.tools/mockmind-api/content/cartoon/9.jpg",
                quote:
                  "ApplyGenius helped me <span class='highlight'>transition industries seamlessly</span>. Now working my dream role!",
                featured: true,
              },
            ].map((testimonial, index) => testimonialCard(testimonial, index))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="pricing"
        className={`py-20 bg-gray-50 transition-all duration-500 transform ${
          isVisible.pricing
            ? "translate-y-0 opacity-100"
            : "translate-y-10 opacity-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Try 3 CV Tailorings for Free – Subscribe only if you love it
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "ApplyGenius Free",
                price: "0",
                period: "",
                features: [
                  "3 CV Tailorings",
                  "Basic ATS Optimization",
                  "Standard Support",
                  "24h Response Time",
                ],
              },
              {
                name: planDetails?.[1]?.pricingName || "ApplyGenius Pro",
                price: planDetails?.[1]?.unitAmount || "9.90",
                period: "/month",
                popular: true,
                features: [
                  "Unlimited CV Tailorings",
                  "Advanced ATS Optimization",
                  "Priority Support",
                  "Instant Response Time",
                  "Interview Tips",
                  "Career Coaching",
                ],
                currency: planDetails?.[1]?.currency,
                description: planDetails?.[1]?.description,
                pricingId: planDetails?.[1]?.pricingId,
                pricingName: planDetails?.[1]?.pricingName,
                productId: planDetails?.[1]?.productId,
                unitAmount: planDetails?.[1]?.unitAmount,
              },
              {
                name: planDetails?.[0]?.pricingName || "ApplyGenius Enterprise",
                price: planDetails?.[0]?.unitAmount || "99.0",
                period: "/month",
                features: [
                  "Everything in Professional",
                  "Custom Branding",
                  "Team Management",
                  "API Access",
                  "Dedicated Account Manager",
                  "Custom Integration",
                ],
                currency: planDetails?.[0]?.currency,
                description: planDetails?.[0]?.description,
                pricingId: planDetails?.[0]?.pricingId,
                pricingName: planDetails?.[0]?.pricingName,
                productId: planDetails?.[0]?.productId,
                unitAmount: planDetails?.[0]?.unitAmount,
              },
            ].map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 ${
                  plan.popular
                    ? "border-2 border-transparent bg-gradient-to-r from-[#0C98EE] to-[#E442FC] p-[2px]"
                    : ""
                }`}
              >
                <div
                  className={`h-full w-full rounded-xl bg-white p-6 ${
                    plan.popular ? "relative z-10" : ""
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white px-4 py-1 rounded-full text-sm font-semibold">
                        Most Popular
                      </span>
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-gray-900">
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-bold text-blue-600">
                      ${plan.price}
                    </span>
                    <span className="ml-1 text-xl text-gray-500">
                      {plan.period}
                    </span>
                  </div>
                  <ul className="mt-8 space-y-4">
                    {plan.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-center">
                        <Check className="h-5 w-5 text-green-500 mr-2" />
                        <span className="text-gray-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleClick(plan)}
                    className={`mt-8 w-full px-4 py-2 rounded-lg transition ${
                      plan.popular
                        ? "bg-gradient-to-r from-[#0C98EE] to-[#E442FC] text-white hover:opacity-90"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {
                      // plan.price === "0" &&
                      token != undefined
                        ? "Subscribe Now"
                        : "Start now for free"
                    }
                  </button>
                  {console.log(token, "check is authenticated")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
