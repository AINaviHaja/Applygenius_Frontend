import React from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function HelpCenter() {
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
              <li>Help Center</li>
            </ol>
          </nav>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Help Center
            </h1>
            <p className="text-xl text-gray-600">
              Find answers to common questions about ApplyGenius.ai
            </p>
          </div>

          {/* FAQ Sections */}
          <div className="space-y-8">
            {/* General Questions */}
            <section className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                1. General Questions
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    What is ApplyGenius.ai?
                  </h3>
                  <p className="text-gray-600">
                    ApplyGenius.ai is your personal AI-powered career assistant.
                    We help you tailor your CV to match job descriptions,
                    ensuring you stand out to recruiters and applicant tracking
                    systems (ATS). Think of us as your smartest job search
                    companion!
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Who is ApplyGenius.ai for?
                  </h3>
                  <p className="text-gray-600">
                    We're designed for mid-career professionals, job seekers,
                    and career changers who want to boost their application
                    success rates without spending hours tweaking their resumes.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    How does ApplyGenius.ai work?
                  </h3>
                  <ol className="list-decimal pl-6 text-gray-600 space-y-2">
                    <li>
                      <strong>Upload your CV</strong> – Let us know where you're
                      starting from.
                    </li>
                    <li>
                      <strong>Paste a job description</strong> – Show us where
                      you're headed.
                    </li>
                    <li>
                      <strong>Get an AI-optimized CV</strong> – We'll fine-tune
                      your resume to get you noticed!
                    </li>
                  </ol>
                </div>
              </div>
            </section>

            {/* Subscription & Payment */}
            <section className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                2. Subscription & Payment
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    How much does ApplyGenius.ai cost?
                  </h3>
                  <p className="text-gray-600">
                    We offer affordable plans designed to fit every job seeker's
                    needs. Check out our{" "}
                    <a
                      href="#pricing"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Pricing Page
                    </a>{" "}
                    for details.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    What payment methods do you accept?
                  </h3>
                  <p className="text-gray-600">
                    We accept credit cards, debit cards, and digital wallets
                    through Stripe Checkout – safe, secure, and hassle-free!
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Can I cancel my subscription?
                  </h3>
                  <p className="text-gray-600">
                    Yes! You're in full control. Cancel anytime through your
                    Account Settings, and your subscription will remain active
                    until the end of your billing period.
                  </p>
                </div>
              </div>
            </section>

            {/* Privacy & Data Security */}
            <section className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                3. Privacy & Data Security
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Is my personal data safe with ApplyGenius.ai?
                  </h3>
                  <p className="text-gray-600">
                    Yes! We take your privacy seriously and comply with GDPR,
                    CCPA, and other global privacy regulations. Read our{" "}
                    <a
                      href="/privacy"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Privacy Policy
                    </a>{" "}
                    for details.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Do you store my CVs?
                  </h3>
                  <p className="text-gray-600">
                    Your CVs are temporarily stored for processing but are never
                    shared or sold. You can delete your CV anytime from your
                    account.
                  </p>
                </div>
              </div>
            </section>

            {/* Technical Issues & Support */}
            <section className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                4. Technical Issues & Support
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    ApplyGenius.ai isn't working properly. What should I do?
                  </h3>
                  <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>
                      <strong>Clear your browser cache</strong> and refresh the
                      page.
                    </li>
                    <li>
                      Ensure you're using an{" "}
                      <strong>updated web browser</strong> (Chrome, Firefox,
                      Edge).
                    </li>
                    <li>
                      Disable any{" "}
                      <strong>ad blockers or browser extensions</strong> that
                      might interfere.
                    </li>
                    <li>
                      If the issue persists, contact us at
                      support@applygenius.ai
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Which devices and browsers work best?
                  </h3>
                  <p className="text-gray-600">
                    We recommend using modern browsers like Chrome, Firefox,
                    Safari, or Edge for the best experience. You can also use
                    ApplyGenius.ai on both desktop and mobile devices.
                  </p>
                </div>
              </div>
            </section>

            {/* Contact Us */}
            <section className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                5. Contact Us
              </h2>

              <div className="space-y-4">
                <p className="text-gray-600">
                  Still have questions? We'd love to help! Reach out anytime:
                </p>
                <ul className="list-none space-y-3 text-gray-600">
                  <li>
                    <strong>Email:</strong>{" "}
                    <a
                      href="mailto:support@applygenius.ai"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      support@applygenius.ai
                    </a>
                  </li>
                  <li>
                    <strong>Live Chat:</strong> Available during business hours
                    on our website
                  </li>
                  <li>
                    <strong>Help Desk:</strong>{" "}
                    <a
                      href="#support"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      support.applygenius.ai
                    </a>
                  </li>
                </ul>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
