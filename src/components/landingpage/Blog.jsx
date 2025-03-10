import React, { useState } from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { Search, Clock, User, ChevronRight, Mail, Send } from "lucide-react";

export function Blog() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    // TODO: Implement newsletter subscription
    setEmail("");
    alert(
      "Thank you for subscribing! Check your email to confirm your subscription."
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-16 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Career Insights & Job Application Tips
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your go-to resource for expert career advice, AI-powered job search
            insights, and resume optimization tips!
          </p>
        </div>

        {/* Featured Articles */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            Featured Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "The Future of AI in Job Applications",
                description:
                  "How AI is revolutionizing the hiring process and what job seekers need to know.",
                image:
                  "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
                author: "Sarah Chen",
                date: "March 15, 2025",
              },
              {
                title: "10 ATS-Friendly Resume Tips to Land More Interviews",
                description:
                  "Optimize your CV to get past applicant tracking systems (ATS) and impress recruiters.",
                image:
                  "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
                author: "Michael Rodriguez",
                date: "March 12, 2025",
              },
              {
                title: "How to Tailor Your Resume for Any Job in 60 Seconds",
                description:
                  "The quick and effective way to use AI to customize your resume for any job listing.",
                image:
                  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
                author: "Emma Thompson",
                date: "March 10, 2025",
              },
            ].map((article, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition"
              >
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {article.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{article.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {article.author}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {article.date}
                    </div>
                  </div>
                  <button className="mt-4 text-blue-600 hover:text-blue-800 font-medium flex items-center">
                    Read More
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Newsletter Subscription */}
        <section className="bg-blue-50 rounded-xl p-8 mb-16">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Subscribe for Weekly Updates!
            </h2>
            <p className="text-gray-600 mb-6">
              Never miss an update! Sign up for our newsletter to get exclusive
              career insights delivered straight to your inbox.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex gap-4 max-w-md mx-auto"
            >
              <div className="flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
              >
                Subscribe
                <Send className="h-4 w-4 ml-2" />
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
