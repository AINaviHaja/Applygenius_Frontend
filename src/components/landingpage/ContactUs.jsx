import React from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import {
  MessageSquare,
  Mail,
  Phone,
  Building2,
  Globe,
  Linkedin,
  Twitter,
  Facebook,
  HelpCircle,
} from "lucide-react";

export function ContactUs() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 sm:px-6 lg:px-8">
        <div className="prose prose-blue max-w-none">
          <nav className="mb-8">
            <ol className="flex items-center space-x-2 text-sm text-gray-500">
              <li>
                <a href="/" className="hover:text-blue-600">
                  Home
                </a>
              </li>
              <li>/</li>
              <li>Contact Us</li>
            </ol>
          </nav>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
          <p className="text-xl text-gray-600 mb-12">
            We're here to help! Whether you have a question about our AI-powered
            CV tailoring, need assistance with your subscription, or just want
            to say hello, we'd love to hear from you.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center mb-4">
                <MessageSquare className="h-6 w-6 text-blue-600 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-900">
                  Customer Support
                </h2>
              </div>
              <ul className="space-y-4 text-gray-600">
                <li className="flex items-center">
                  <MessageSquare className="h-5 w-5 text-gray-400 mr-2" />
                  <span>
                    <strong>Live Chat:</strong> Available during business hours
                  </span>
                </li>
                <li className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-2" />
                  <span>
                    <strong>Email:</strong>{" "}
                    <a
                      href="mailto:support@applygenius.ai"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      support@applygenius.ai
                    </a>
                  </span>
                </li>
                <li className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-400 mr-2" />
                  <span>
                    <strong>Phone Support:</strong> Available for premium users
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center mb-4">
                <Building2 className="h-6 w-6 text-blue-600 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-900">
                  Business & Partnerships
                </h2>
              </div>
              <p className="text-gray-600 mb-4">
                Interested in partnering with us? We're always open to
                collaborations!
              </p>
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-2" />
                <a
                  href="mailto:business@applygenius.ai"
                  className="text-blue-600 hover:text-blue-800"
                >
                  business@applygenius.ai
                </a>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6 mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Where to Find Us
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="flex items-center mb-4">
                  <Building2 className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-gray-600">
                    <strong>Address:</strong>
                    <br />
                    123 Innovation Street
                    <br />
                    Tech City, TC 12345
                  </span>
                </div>
                <div className="flex items-center mb-4">
                  <Globe className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-gray-600">
                    <strong>Website:</strong>{" "}
                    <a href="/" className="text-blue-600 hover:text-blue-800">
                      www.applygenius.ai
                    </a>
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Follow Us
                </h3>
                <div className="space-y-4">
                  <a
                    href="#"
                    className="flex items-center text-gray-600 hover:text-blue-600"
                  >
                    <Linkedin className="h-5 w-5 mr-2" />
                    LinkedIn
                  </a>
                  <a
                    href="#"
                    className="flex items-center text-gray-600 hover:text-blue-600"
                  >
                    <Twitter className="h-5 w-5 mr-2" />
                    Twitter
                  </a>
                  <a
                    href="#"
                    className="flex items-center text-gray-600 hover:text-blue-600"
                  >
                    <Facebook className="h-5 w-5 mr-2" />
                    Facebook
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 text-center">
            <HelpCircle className="h-8 w-8 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Need Quick Answers?
            </h2>
            <p className="text-gray-600 mb-4">
              Check our Help Center – you might find the answer to your question
              right away!
            </p>
            <a
              href="/help"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Visit Help Center
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
