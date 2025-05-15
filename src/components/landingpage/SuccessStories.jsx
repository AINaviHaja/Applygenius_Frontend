import { Star } from "lucide-react";
import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import posthog from "posthog-js";

function SuccessStories({ isVisible, landingPage }) {
  const { isAuthenticated, userProfileInfo } = useSelector(
    (state) => state.auth
  );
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
  const token = Cookies.get("token");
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
  const navigate = useNavigate();

  const handleSignUp = () => {
    handlePostHog(
      isAuthenticated || token ? "Dashboard" : "Sign In",
      "Try AI CV Tailoring Free"
    );
    navigate(isAuthenticated || token ? "/applications" : "/signin");
  };
  return (
    <section
      id="testimonials"
      className={`py-20 ${
        landingPage ? "bg-gray-50" : "bg-white"
      } transition-all duration-500 transform 
        ${
          isVisible?.testimonials
            ? "translate-y-0 opacity-100"
            : "translate-y-10 opacity-0"
        }
      `}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Success Stories</h2>
          <p className="mt-4 text-xl text-gray-600">
            Real People. Real Results. More Interviews. Less Effort.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Rajiv Patel",
              role: "Senior Software Engineer",
              company: "Google",
              image: "https://mighty.tools/mockmind-api/content/human/41.jpg",
              quote:
                "I was applying for months with no response. Within <span class='highlight'>two weeks of using ApplyGenius</span>, I got 5 interview calls! The AI instantly optimized my CV, and recruiters finally noticed me.",
              featured: true,
            },
            {
              name: "Emily Carter ",
              role: "Marketing Manager",
              company: "Unilever",
              image: "https://mighty.tools/mockmind-api/content/human/111.jpg",
              quote:
                "I used to spend hours rewriting my CV for every job.<span class='highlight'> Now, ApplyGenius does it in seconds!</span> The AI-tailored CV got me shortlisted for my dream role!",
              featured: false,
            },
            {
              name: "Arjun Mehta",
              role: "Finance Analyst",
              company: "Deloitte",
              image: "https://mighty.tools/mockmind-api/content/human/91.jpg",
              quote:
                "I wasn’t getting interview calls, even with 5+ years of experience. ApplyGenius <span class='highlight'> matched my CV to job descriptions perfectly</span>, and I landed a <span class='highlight'> higher-paying role in just 3 applications!</span>",
              featured: false,
            },
            {
              name: "Sophia Martinez ",
              role: "UX Designer",
              company: "Microsoft",
              image: "https://mighty.tools/mockmind-api/content/human/108.jpg",
              quote:
                "After <span class='highlight'> endless rejections</span>, I finally found what was wrong—my CV wasn’t ATS-friendly!<span class='highlight'> ApplyGenius fixed it instantly, and I got multiple offers in 10 days.</span>",
              featured: false,
            },
            {
              name: "Ahmed Khan ",
              role: "Project Manager",
              company: "Amazon",
              image: "https://mighty.tools/mockmind-api/content/human/79.jpg",
              quote:
                "I was stuck in the same job for years. <span class='highlight'> ApplyGenius helped me transition to a new industry seamlessly</span>. Now, I’m in a role I love!",
              featured: false,
            },
            {
              name: "Rohit Mehta",
              role: "Project Manager",
              company: "Microsoft",
              image: "https://mighty.tools/mockmind-api/content/human/96.jpg",
              quote:
                "ApplyGenius helped me <span class='highlight'>transition industries seamlessly</span>. Now working my dream role!",
              featured: true,
            },
          ].map((testimonial, index) => testimonialCard(testimonial, index))}
        </div>
        {/* Centered Button */}
        {landingPage && (
          <div className="flex justify-center items-center mt-12">
            <button
              onClick={handleSignUp}
              className="bg-secondary text-white px-6 py-3 rounded-lg hover:bg-secondary/90 transition text-lg font-semibold"
            >
              Try AI CV Tailoring Free!
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default SuccessStories;
