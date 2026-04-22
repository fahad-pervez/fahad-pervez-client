import React from "react";
import CommonWrapper from "@/common/CommonWrapper";
import { useGetAllPartnersQuery } from "@/Redux/Features/partners/partnersApi";

const BrandsOfTheWeek: React.FC = () => {
  const { data: partnersData, isLoading, isError } = useGetAllPartnersQuery();

  const brands = partnersData?.data || [];

  // Duplicate brands to create seamless scrolling
  const scrollingBrands = brands.length > 0 ? [...brands, ...brands] : [];

  if (isLoading) {
    return (
      <CommonWrapper>
        <section className="pt-20">
          <h3 className="font-semibold text-gray-800 mb-6">Brands of the Week</h3>
          <div className="flex gap-6 justify-center">
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className="w-32 h-16 sm:w-40 sm:h-20 bg-gray-200 rounded-md animate-pulse"
              />
            ))}
          </div>
        </section>
      </CommonWrapper>
    );
  }

  if (isError || brands.length === 0) {
    return null; // Don't show section if no brands
  }

  return (
    <CommonWrapper>
      <section className="pt-20 overflow-hidden">
        <h3 className="font-semibold text-gray-800 mb-6">Brands of the Week</h3>

        <div className="relative w-full overflow-hidden">
          <div className="flex animate-marquee gap-6">
            {scrollingBrands.map((brand, index) => (
              <div
                key={`${brand._id}-${index}`}
                className="w-32 h-16 sm:w-40 sm:h-20 flex items-center justify-center p-2 bg-white rounded-md border border-gray-200"
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Add this in your global CSS (or tailwind config) */}
        <style>
          {`
            @keyframes marquee {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            
            .animate-marquee {
              display: flex;
              width: max-content;
              animation: marquee 20s linear infinite;
            }
          `}
        </style>
      </section>
    </CommonWrapper>
  );
};

export default BrandsOfTheWeek;