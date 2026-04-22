import React from 'react';

const PaymentSkeleton: React.FC = () => {
  return (
    <div className="bg-white font-sans animate-fadeIn">
      <div className="space-y-6">
        {/* Header Skeleton */}
        <header className="flex items-center gap-3 mb-6">
          <div className="w-6 h-6 bg-gray-200 rounded-md skeleton" />
          <div className="h-8 bg-gray-200 rounded-md w-48 skeleton" />
        </header>

        {/* Amount Banner Skeleton */}
        <section className="bg-[#f8fafc] rounded-lg p-4 flex justify-between items-center mb-6">
          <div className="h-4 bg-gray-200 rounded w-24 skeleton" />
          <div className="h-6 bg-gray-200 rounded w-28 skeleton" />
        </section>

        {/* Card Details Skeleton */}
        <section className="border border-gray-200 rounded-lg p-4 mb-6 space-y-6">
          <div className="flex justify-between items-center">
            <div className="h-4 bg-gray-200 rounded w-32 skeleton" />
            <div className="flex gap-2">
              <div className="w-8 h-5 bg-gray-200 rounded skeleton" />
              <div className="w-8 h-5 bg-gray-200 rounded skeleton" />
            </div>
          </div>

          <div className="space-y-4">
            {/* Cardholder Name */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-40 skeleton" />
              <div className="h-10 bg-gray-100 rounded-[4px] w-full skeleton" />
            </div>

            {/* Card Number */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-24 skeleton" />
              <div className="h-10 bg-gray-100 rounded-[4px] w-full skeleton" />
            </div>

            {/* Expiry & CVV */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-20 skeleton" />
              <div className="h-10 bg-gray-100 rounded-[4px] w-full skeleton" />
            </div>
          </div>

          {/* Billing Address Skeleton */}
          <div className="pt-4 border-t border-gray-100 mt-6 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-36 mb-4 skeleton" />
            <div className="space-y-4">
              <div className="h-10 bg-gray-100 rounded-[4px] w-full skeleton" />
              <div className="h-10 bg-gray-100 rounded-[4px] w-full skeleton" />
              <div className="grid grid-cols-2 gap-4">
                <div className="h-10 bg-gray-100 rounded-[4px] skeleton" />
                <div className="h-10 bg-gray-100 rounded-[4px] skeleton" />
              </div>
            </div>
          </div>

          {/* Button Skeleton */}
          <div className="h-12 bg-gray-200 rounded-md mt-6 skeleton opacity-50" />
        </section>
      </div>

      {/* Footer Skeleton */}
      <footer className="border-t border-gray-200 pt-6 mt-6 flex justify-center items-center gap-6">
        <div className="h-3 bg-gray-100 rounded w-16 skeleton" />
        <div className="h-3 bg-gray-100 rounded w-20 skeleton" />
      </footer>
    </div>
  );
};

export default PaymentSkeleton;
