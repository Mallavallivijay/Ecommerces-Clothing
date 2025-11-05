import React from 'react';
import BackButton from '../BackButton';

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <div className="max-w-4xl mx-auto bg-white  p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Kamakhya Silks : Terms of Use</h1>
        <p className="mb-4 text-gray-700 text-sm">
          Welcome to Kamakhya Silks Textiles, an e-commerce platform that provides a wide range of high-quality silk and textile products. By accessing or using our website, you agree to comply with and be bound by the following Terms of Use. These terms apply to all users of the site, including without limitation users who are browsers, vendors, customers, merchants, and contributors of content.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">1. Overview</h2>
        <p className="mb-4 text-gray-700 text-sm">
          An introduction to our platform, its services, and the core mission of Kamakhya Silks Textiles. We aim to bring traditional and premium silk products to the modern shopper through a seamless digital experience.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">2. Account Registration</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Users are required to register an account to make purchases. This section outlines the need for accurate personal details, maintaining confidentiality, and responsibilities linked with the account.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">3. Product Listings</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Details the presentation of our products, including descriptions, pricing, specifications, and image representation. We ensure all data is accurate to enhance customer trust.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">4. Orders and Payment</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Explains the process of placing orders and accepted payment methods. Includes conditions for order confirmation, payment failures, and customer notifications.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">5. Shipping & Delivery</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Covers dispatch timelines, estimated delivery durations, shipping partners, and tracking information. It also includes important notes on remote area deliveries and delays.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">6. Returns and Refunds</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Provides information on eligibility, return procedures, timelines, refund conditions, and non-returnable items. Helps customers understand how to initiate and track returns.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">7. Intellectual Property</h2>
        <p className="mb-4 text-gray-700 text-sm">
          States ownership of the content on our site—logos, images, text, designs—and prohibits duplication or reuse without permission to protect our brand identity.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">8. User Conduct</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Users must follow ethical behavior while using our platform. This includes avoiding fraud, abusive language, misinformation, or unlawful activity.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">9. Limitation of Liability</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Explains our legal limitations in case of damages, loss, or disputes that may arise due to the use of the website or products purchased.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">10. Modifications to the Terms</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Outlines our right to update or revise terms over time and encourages users to stay informed about changes for continued compliance.
        </p>

      <p className="mt-6 text-gray-700 text-sm">
          If you have any questions about these Terms, please contact our customer support team.<br />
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
          Thank you for choosing Kamakhya Silks Textiles.
        </p>
      </div>
    </div>
  );
}
