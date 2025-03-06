import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const token = Cookies.get("token");
  const handleClick = () => {
    // console.log(isAuthenticated, token, "token authentication");
    if (isAuthenticated || token) {
      navigate("/applications");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-24 pb-16 sm:pt-32 sm:pb-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 tracking-tight leading-tight">
              Smarter CVs, Faster Job Offers
              <span className="block text-blue-600 mt-2">
                AI-Powered Tailoring for Mid-Career Professionals
              </span>
            </h1>
            <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
              Get 3 CV Tailorings for Free. Let AI customize your resume to
              match any job description in seconds.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <button
                onClick={handleClick}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition flex items-center text-lg font-semibold"
              >
                {isAuthenticated || token ? "Dashboard" : "Click to Login"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
              <button className="bg-white border-2 border-gray-200 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-50 transition text-lg font-semibold">
                Watch Demo
              </button>
            </div>
            <div className="mt-12">
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=2070&q=80"
                alt="AI Resume Analysis"
                className="rounded-xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-4 text-xl text-gray-600">
              Three simple steps to your perfectly tailored CV
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Upload className="h-8 w-8 text-blue-600" />,
                title: "Upload Your CV",
                description:
                  "Start by uploading your current CV in any format.",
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
              <div key={index} className="relative">
                <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition">
                  <div className="flex justify-center">{step.icon}</div>
                  <h3 className="mt-4 text-xl font-semibold text-gray-900 text-center">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-gray-600 text-center">
                    {step.description}
                  </p>
                </div>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="h-8 w-8 text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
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
                className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition"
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

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Success Stories
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Hear from professionals who landed their dream jobs
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Johnson",
                role: "Senior Product Manager",
                company: "Tech Giant",
                image:
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80",
                quote:
                  "ApplyGenius.ai helped me land interviews at top tech companies. The AI tailoring is incredible!",
              },
              {
                name: "Michael Chen",
                role: "Marketing Director",
                company: "Global Brand",
                image:
                  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80",
                quote:
                  "Got 3x more interview callbacks after using ApplyGenius.ai. Worth every penny!",
              },
              {
                name: "Emma Thompson",
                role: "Finance Manager",
                company: "Investment Firm",
                image:
                  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=80",
                quote:
                  "The ATS optimization feature is a game-changer. Highly recommended for professionals.",
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div className="ml-4">
                    <h3 className="font-semibold text-gray-900">
                      {testimonial.name}
                    </h3>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                    <p className="text-sm text-gray-500">
                      {testimonial.company}
                    </p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.quote}"</p>
                <div className="mt-4 flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-5 w-5 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-gray-50">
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
                name: "Free Trial",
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
                name: "Professional",
                price: "29",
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
              },
              {
                name: "Enterprise",
                price: "99",
                period: "/month",
                features: [
                  "Everything in Professional",
                  "Custom Branding",
                  "Team Management",
                  "API Access",
                  "Dedicated Account Manager",
                  "Custom Integration",
                ],
              },
            ].map((plan, index) => (
              <div
                key={index}
                className={`relative bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition ${
                  plan.popular ? "border-2 border-blue-600" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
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
                  onClick={handleClick}
                  className={`mt-8 w-full px-4 py-2 rounded-lg transition ${
                    plan.popular
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {plan.price === "0" ? "Start Free Trial" : "Subscribe Now"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Shield className="h-8 w-8 text-blue-600" />,
                title: "Secure Payments",
                description: "Protected by Stripe's enterprise-grade security",
              },
              {
                icon: <Lock className="h-8 w-8 text-blue-600" />,
                title: "Privacy First",
                description: "Your data is never shared or sold",
              },
              {
                icon: <Award className="h-8 w-8 text-blue-600" />,
                title: "Industry Compliant",
                description: "Follows global hiring best practices",
              },
            ].map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                {item.icon}
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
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
