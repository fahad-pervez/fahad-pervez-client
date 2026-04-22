/* eslint-disable @typescript-eslint/no-explicit-any */
// ProductDetail.tsx
import { ChevronRight } from "lucide-react";
import { useParams } from "react-router-dom";
import ProductDetailsTab from "@/components/ProductDetails/ProductDetailsTab";
import ProductCard from "@/components/ProductDetails/ProductCard";
import ProductGalary from "@/components/ProductDetails/ProductGalary";
import { useGetProductByIdQuery, useGetAllProductsQuery } from "@/Redux/Features/products/products.api";
import { Spinner } from "@/components/ui/spinner";
import CommonWrapper from "@/common/CommonWrapper";
import { useMemo } from "react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useGetProductByIdQuery({ id });
  const { data: allProductsData } = useGetAllProductsQuery({});

  // Get user's country from localStorage
  const userCountry = localStorage.getItem('userCountry') || 'Bangladesh';

  // Transform product data with country-specific pricing
  const transformedProduct = useMemo(() => {
    if (!data?.data) return null;

    const product = data.data;

    // Find pricing for user's country
    const countryPrice = product.countryPricing?.find(
      (cp: any) => cp.country === userCountry
    );

    // Fallback to first available country if user's country not found
    const pricing = countryPrice || product.countryPricing?.[0];

    if (!pricing) return product;

    return {
      ...product,
      currency: pricing.currency,
      pricePerUnit: pricing.pricePerUnit,
      specialPrice: pricing.specialPrice,
      currentCountry: pricing.country
    };
  }, [data, userCountry]);

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-content-center">
        <Spinner />
      </div>
    );
  }

  if (!transformedProduct) {
    return (
      <div className="min-h-screen grid place-content-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Product not found</h2>
          <p className="text-gray-600">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Filter products by same category, limit to 3
  const relatedProducts = allProductsData?.data
    ?.filter((p: any) => p.productCategory === transformedProduct.productCategory && p._id !== transformedProduct._id)
    .slice(0, 3) || [];

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 mt-10">
      <CommonWrapper>
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 mb-6 flex-wrap">
          <a
            href="/"
            className="text-gray-600 hover:text-gray-900 text-sm sm:text-base"
          >
            Shop
          </a>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <a
            href="/categories"
            className="text-gray-600 hover:text-gray-900 text-sm sm:text-base"
          >
            Categories
          </a>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className="text-gray-900 text-sm sm:text-base font-medium">
            {transformedProduct?.productName}
          </span>
        </nav>

        {/* Main Content */}
        <ProductGalary product={transformedProduct} />

        {/* Currency Info Banner */}
        {transformedProduct.currentCountry !== userCountry && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Note:</span> Prices shown in {transformedProduct.currency} for {transformedProduct.currentCountry} (your detected location: {userCountry})
            </p>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="py-[60px] mt-16">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Related Products</h2>
            <div className="">
              <ProductCard products={relatedProducts} />
            </div>
          </div>
        )}

        <ProductDetailsTab productId={transformedProduct._id} />
      </CommonWrapper>
    </div>
  );
}