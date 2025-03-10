import React from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function PrivacyPolicy() {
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
              <li>Privacy Policy</li>
            </ol>
          </nav>

          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Privacy Policy
          </h1>
          <p className="text-gray-600 mb-8">Effective Date: {currentDate}</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              1. Introduction
            </h2>
            <p className="text-gray-600">
              Welcome to ApplyGenius.ai ("we," "our," or "us"). We are committed
              to protecting your personal data and respecting your privacy. This
              Privacy Policy explains how we collect, use, disclose, and
              safeguard your information when you use our AI-powered CV
              tailoring services, including when you link your LinkedIn profile
              to our platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              2. Information We Collect
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              A. General Information
            </h3>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Personal Identification Information:</strong> Name,
                email address, and contact details.
              </li>
              <li>
                <strong>Professional Information:</strong> Employment history,
                education details, and other CV-related data.
              </li>
              <li>
                <strong>Usage Data:</strong> Information on how you interact
                with our website and services.
              </li>
              <li>
                <strong>Technical Data:</strong> IP address, browser type, and
                operating system.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              B. LinkedIn Integration Data
            </h3>
            <p className="text-gray-600 mb-3">
              When you connect your LinkedIn profile, we may access:
            </p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Basic Profile Information:</strong> Name, job title,
                profile image, industry.
              </li>
              <li>
                <strong>Work Experience & Education:</strong> Job history,
                certifications, skills, and educational background.
              </li>
              <li>
                <strong>Contact Information:</strong> Email address (if
                authorized).
              </li>
            </ul>
            <p className="text-gray-600 mt-3">
              <strong>Important:</strong> We DO NOT collect or store LinkedIn
              passwords. Authentication is handled via OAuth 2.0, and users can
              revoke access at any time through their LinkedIn account settings.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              3. How We Use Your Information
            </h2>
            <p className="text-gray-600 mb-4">We use the collected data to:</p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>Provide and maintain our services.</li>
              <li>Auto-fill CV sections using LinkedIn profile data.</li>
              <li>Analyze job descriptions and suggest resume improvements.</li>
              <li>
                Provide AI-driven career insights and optimize job applications.
              </li>
              <li>Personalize user experience.</li>
              <li>Improve our website and services.</li>
              <li>
                Communicate with you, including sending updates and promotional
                materials.
              </li>
              <li>Ensure compliance with legal obligations.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              4. Sharing Your Information
            </h2>
            <p className="text-gray-600 mb-4">
              We may share your information with:
            </p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Service Providers:</strong> Third-party vendors who
                assist in service delivery.
              </li>
              <li>
                <strong>Legal Authorities:</strong> When required by law or to
                protect our rights.
              </li>
              <li>
                <strong>Business Transfers:</strong> In case of mergers,
                acquisitions, or asset sales.
              </li>
            </ul>
            <p className="text-gray-600 mt-4">
              <strong>Important:</strong> We DO NOT sell or share your LinkedIn
              data with third parties.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              5. Data Security
            </h2>
            <p className="text-gray-600">
              We implement industry-standard security measures to protect your
              data. All resume data and LinkedIn information is encrypted both
              in transit and at rest. However, no method of transmission over
              the internet is 100% secure. While we strive to protect your
              personal information, we cannot guarantee its absolute security.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              6. Your Data Protection Rights
            </h2>
            <p className="text-gray-600 mb-4">
              Depending on your jurisdiction, you have the right to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 space-y-2">
              <li>Access the personal data we hold about you.</li>
              <li>Request correction of inaccurate data.</li>
              <li>Request deletion of your personal data.</li>
              <li>Object to or restrict processing of your data.</li>
              <li>Withdraw consent at any time.</li>
              <li>Disconnect your LinkedIn profile at any time.</li>
              <li>Request a copy of your stored information.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              7. Third-Party Links and Integrations
            </h2>
            <p className="text-gray-600 mb-4">
              Our website may contain links to third-party sites. We are not
              responsible for their privacy practices. We encourage you to
              review their privacy policies.
            </p>
            <p className="text-gray-600">
              For LinkedIn integration, we comply with LinkedIn API policies,
              GDPR, and applicable data privacy laws. LinkedIn users can revoke
              API access via their LinkedIn account settings at any time.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              8. Changes to This Privacy Policy
            </h2>
            <p className="text-gray-600">
              We may update this Privacy Policy from time to time. We will
              notify you of any changes by posting the new policy on this page
              with an updated effective date.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              9. Contact Us
            </h2>
            <p className="text-gray-600">
              If you have any questions or concerns about this Privacy Policy,
              please contact us at:
            </p>
            <ul className="list-none pl-6 text-gray-600 space-y-2">
              <li>
                <strong>Email:</strong> privacy@applygenius.ai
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
