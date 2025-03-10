import React from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function TermsOfService() {
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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
              <li>Terms of Service</li>
            </ol>
          </nav>

          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Terms of Service
          </h1>
          <p className="text-gray-600 mb-8">Effective Date: {currentDate}</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              1. Acceptance of Terms
            </h2>
            <p className="text-gray-600">
              By accessing or using ApplyGenius.ai ("we," "our," or "us") and
              its services, you ("User," "you," or "your") agree to comply with
              and be bound by these Terms of Service ("Terms"). If you do not
              agree to these Terms, please refrain from using our services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              2. Description of Services
            </h2>
            <p className="text-gray-600 mb-4">
              ApplyGenius.ai provides an AI-powered platform that assists users
              in tailoring their CVs to specific job descriptions. Our services
              include:
            </p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>
                <strong>CV Analysis:</strong> Evaluating your existing resume
                content.
              </li>
              <li>
                <strong>Job Description Parsing:</strong> Interpreting job
                requirements.
              </li>
              <li>
                <strong>CV Tailoring:</strong> Adjusting your resume to align
                with specific job postings.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              3. User Responsibilities
            </h2>
            <p className="text-gray-600 mb-4">
              When using our services, you agree to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Provide Accurate Information:</strong> Ensure all data
                submitted is truthful and accurate.
              </li>
              <li>
                <strong>Use Services Lawfully:</strong> Refrain from using our
                platform for any illegal activities.
              </li>
              <li>
                <strong>Maintain Confidentiality:</strong> Keep your account
                credentials secure and confidential.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              4. Intellectual Property Rights
            </h2>
            <ul className="list-disc pl-6 text-gray-600 space-y-4">
              <li>
                <strong>Ownership:</strong> All content, features, and
                functionality on ApplyGenius.ai are the exclusive property of
                ApplyGenius.ai and are protected by international copyright,
                trademark, patent, trade secret, and other intellectual property
                laws.
              </li>
              <li>
                <strong>License:</strong> We grant you a limited, non-exclusive,
                non-transferable license to access and use our services for
                personal, non-commercial purposes.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              5. Payment and Subscription
            </h2>
            <ul className="list-disc pl-6 text-gray-600 space-y-4">
              <li>
                <strong>Free Trial:</strong> New users are entitled to 3 free CV
                tailorings.
              </li>
              <li>
                <strong>Subscriptions:</strong> Post-trial access requires a
                subscription. Details of plans and pricing are available on our{" "}
                <a
                  href="#pricing"
                  className="text-blue-600 hover:text-blue-800"
                >
                  Pricing Page
                </a>
                .
              </li>
              <li>
                <strong>Billing:</strong> Payments are processed via Stripe. By
                subscribing, you agree to Stripe's
                <a
                  href="https://stripe.com/legal"
                  className="text-blue-600 hover:text-blue-800 ml-1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms of Service
                </a>
                .
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              6. Termination
            </h2>
            <p className="text-gray-600">
              We reserve the right to suspend or terminate your access to our
              services without prior notice if you violate these Terms or engage
              in activities that may harm ApplyGenius.ai or its users.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              7. Contact Information
            </h2>
            <p className="text-gray-600">
              If you have any questions or concerns about these Terms, please
              contact us at:
            </p>
            <ul className="list-none pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Email:</strong> legal@applygenius.ai
              </li>
              <li>
                <strong>Address:</strong> 123 Innovation Street, Tech City, TC
                12345
              </li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
