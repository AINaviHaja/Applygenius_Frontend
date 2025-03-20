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
          <a href="/" className="hover:text-blue-600">Home</a>
        </li>
        <li>/</li>
        <li>Payment Policy</li>
      </ol>
    </nav>

    <h1 className="text-4xl font-bold text-gray-900 mb-8">Payment Policy</h1>
    <p className="text-gray-600 mb-8">Last updated: March 14, 2025</p>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Subscription Plans</h2>
      <ul className="list-disc pl-6 text-gray-600 space-y-2">
        <li><strong>Accepted Payment Methods:</strong> Major credit/debit cards, PayPal, and other clearly indicated methods at checkout.</li>
        <li><strong>Billing Cycle:</strong> Charged automatically each month on your renewal date.</li>
        <li><strong>Payment Confirmation:</strong> After payment, you'll receive an email confirmation, and you'll get immediate access to ApplyGenius.ai.</li>
      </ul>
    </section>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Refund Policy</h2>
      <ul className="list-disc pl-6 text-gray-600 space-y-2">
        <li><strong>Non-Refundable:</strong> Monthly subscriptions are non-refundable once billed. No refunds for partial months or unused subscription periods.</li>
        <li><strong>Cancellation:</strong> You may cancel your subscription at any time from your account dashboard. The cancellation becomes effective at the end of your current billing cycle. You will retain access until that date. No partial refunds will be provided.</li>
      </ul>
    </section>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Managing Your Subscription</h2>
      <ul className="list-disc pl-6 text-gray-600 space-y-2">
        <li><strong>Dashboard Management:</strong> You can upgrade, downgrade, or cancel your subscription directly through the ApplyGenius.ai dashboard.</li>
        <li><strong>Upgrades:</strong> Take effect immediately, with additional charges if applicable.</li>
        <li><strong>Downgrades:</strong> Take effect at the end of your current billing cycle.</li>
        <li><strong>Post-Cancellation Access:</strong> You will retain access until the end of your current billing period. No refunds for unused time.</li>
      </ul>
    </section>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Failed Payments</h2>
      <ul className="list-disc pl-6 text-gray-600 space-y-2">
        <li><strong>Notification:</strong> If your payment fails, you'll be notified via email. You have 7 days to update your payment details.</li>
        <li><strong>Access Suspension:</strong> If payment isn't updated after the grace period, your premium access will be paused until valid payment details are provided.</li>
      </ul>
    </section>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Policy Changes</h2>
      <p className="text-gray-600">
        ApplyGenius.ai reserves the right to update this policy periodically. Significant updates will be communicated via email or account notifications.
      </p>
    </section>

    <section className="mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Contact Information</h2>
      <p className="text-gray-600">If you have questions regarding payments or subscriptions, please contact us at:</p>
      <ul className="list-none pl-6 text-gray-600 space-y-2">
        <li><strong>Email:</strong> info@applygenius.ai</li>
      </ul>
    </section>
  </div>
</main>

      <Footer />
    </div>
  );
}
