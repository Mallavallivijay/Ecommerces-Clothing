import React from 'react';
import BackButton from '../BackButton';
export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
            <BackButton />
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Kamakhya Silks : Privacy Policy</h1>
        <p className="mb-4 text-gray-700 text-sm">
          At Kamakhya Silks Textiles, we are committed to protecting your privacy and ensuring a safe online experience. This Privacy Policy outlines how we collect, use, and protect your personal information.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">1. Information We Collect</h2>
        <p className="mb-4 text-gray-700 text-sm">
          We may collect personal data including your name, email address, phone number, shipping and billing address, and payment details when you register, place an order, or interact with our services.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">2. How We Use Your Information</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Your information helps us to process orders, improve customer service, personalize your experience, and send promotional communications. We do not sell or share your personal data with third parties for their marketing purposes.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">3. Data Protection</h2>
        <p className="mb-4 text-gray-700 text-sm">
          We implement security measures to safeguard your data from unauthorized access. Your sensitive payment information is encrypted during transmission.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">4. Cookies and Tracking</h2>
        <p className="mb-4 text-gray-700 text-sm">
          We use cookies to enhance your browsing experience and analyze site traffic. You can control cookies through your browser settings.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">5. Your Rights</h2>
        <p className="mb-4 text-gray-700 text-sm">
          You can access, update, or delete your personal data at any time by contacting our support team. You may also opt out of receiving marketing emails.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">6. Changes to This Policy</h2>
        <p className="mb-4 text-gray-700 text-sm">
          We may update this policy occasionally. Any changes will be posted on this page with an updated effective date.
        </p>

        <p className="mt-6 text-gray-700 text-sm">
          For any questions about this Privacy Policy, please contact our customer support team.<br />
          <span className="flex flex-col gap-2 mt-4">
            <a
              href="tel:+919876543210"
              className="inline-block w-fit bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 text-xs"
            >
              Call: +91 98765 43210
            </a>
            <a
              href="mailto:kamakhyasilks@gmail.com"
              className="inline-block w-fit bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 text-xs"
            >
              Email: kamakhyasilks@gmail.com
            </a>
          </span>
          <br />
          Thank you for trusting Kamakhya Silks Textiles.
        </p>
      </div>
    </div>
  );
}
