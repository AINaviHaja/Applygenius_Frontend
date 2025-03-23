import { Star } from "lucide-react";
import React from "react";

function SuccessStories({ isVisible, landingPage }) {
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
            Real results from professionals who transformed their careers
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Rajesh Sharma",
              role: "Senior Software Engineer",
              company: "TCS",
              image: "https://mighty.tools/mockmind-api/content/cartoon/10.jpg",
              quote:
                "ApplyGenius helped me land a great job at <span class='highlight'> TCS </span> in just 2 weeks! The <span class='highlight'> AI-powered optimization </span> made my resume stand out.",
              featured: true,
            },
            {
              name: "Priya Nair",
              role: "Product Marketing Manager",
              company: "Infosys",
              image: "https://mighty.tools/mockmind-api/content/cartoon/7.jpg",
              quote:
                "Using ApplyGenius was <span class='highlight'>life-changing</span>. Went from zero callbacks to <span class='highlight'>5 interview offers in one week</span>!",
              featured: false,
            },
            {
              name: "Amit Verma",
              role: "Data Scientist",
              company: "Amazon",
              image: "https://mighty.tools/mockmind-api/content/cartoon/14.jpg",
              quote:
                "The <span class='highlight'> AI </span> resume tailoring is amazing. I secured a <span class='highlight'> ₹25 LPA </span> package after just 3 job applications!",
              featured: false,
            },
            {
              name: "Sneha Reddy",
              role: "UX Design Lead",
              company: "Wipro",
              image: "https://mighty.tools/mockmind-api/content/cartoon/4.jpg",
              quote:
                "From endless rejections to <span class='highlight'>multiple offers in 10 days</span>. The ATS optimization really works!",
              featured: false,
            },
            {
              name: "Ananya Iyer",
              role: "Finance Director",
              company: "ICICI Bank",
              image: "https://mighty.tools/mockmind-api/content/cartoon/8.jpg",
              quote:
                "<span class='highlight'>Doubled my salary</span> with the perfectly tailored resume. Worth every penny!",
              featured: false,
            },
            {
              name: "Rohit Mehta",
              role: "Project Manager",
              company: "Microsoft",
              image: "https://mighty.tools/mockmind-api/content/cartoon/9.jpg",
              quote:
                "ApplyGenius helped me <span class='highlight'>transition industries seamlessly</span>. Now working my dream role!",
              featured: true,
            },
          ].map((testimonial, index) => testimonialCard(testimonial, index))}
        </div>
      </div>
    </section>
  );
}

export default SuccessStories;
