import React from 'react';
import BackButton from '../BackButton';
export default function ReturnRefundPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Kamakhya Silks : Return & Refund Policy</h1>

        <p className="mb-4 text-gray-700 text-sm">
          Thank you for shopping at Kamakhya Silks Textiles. If you are not entirely satisfied with your purchase, we’re here to help. This policy explains the process and conditions for returns and refunds.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">1. Eligibility for Returns</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Returns are accepted within 7 days of product delivery. The product must be unused, in original packaging, and in the same condition as received. Customized products are not eligible for return.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">2. Initiating a Return</h2>
        <p className="mb-4 text-gray-700 text-sm">
          To initiate a return, contact our support team with your order ID, reason for return, and images (if applicable). We will provide return instructions and shipping details.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">3. Refund Process</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Once we receive and inspect the returned item, we will notify you about the approval or rejection of your refund. If approved, the refund will be processed within 5–7 business days to your original payment method.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">4. Exchanges</h2>
        <p className="mb-4 text-gray-700 text-sm">
          We offer exchanges for the same item in a different size or color, subject to stock availability. Contact support to arrange an exchange.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mt-6 mb-2">5. Non-Returnable Items</h2>
        <p className="mb-4 text-gray-700 text-sm">
          Items that are custom-made, altered, or worn are not eligible for return or refund. Final sale items also cannot be returned.
        </p>

        <p className="mt-6 text-gray-700 text-sm">
          For any queries about returns and refunds, please contact our customer support team.<br />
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
