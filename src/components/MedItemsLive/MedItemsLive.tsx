/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Link } from "react-router-dom";
import CommonWrapper from "@/common/CommonWrapper";
import PrimaryButton from "@/common/PrimaryButton";
import { useGetMarkedProductsQuery } from "@/Redux/Features/products/products.api";
import {
  useAddWishlistMutation,
  useGetAllWishListQuery,
  useRemoveWishListMutation,
} from "@/Redux/Features/wishlist/wishlist.api";
import { toast } from "sonner";
import ProductSlider from "@/common/ProductSlider";
import { Spinner } from "../ui/spinner";

const MedItemsLive: React.FC = () => {
  const { data: wishlistProducts } = useGetAllWishListQuery({});
  const [addWishlist, { isError, error }] = useAddWishlistMutation();
  const [removeWishList] = useRemoveWishListMutation();
  const { data, isLoading } = useGetMarkedProductsQuery('mditems');

  const products = data?.data || [];

  const handleWishlist = async (id: string) => {
    let toastId;
    try {
      toastId = toast.loading("Loading...");
      const wishlist = wishlistProducts?.data?.find(
        (item: any) => item.productId?._id === id
      );
      if (!wishlist) {
        const res = await addWishlist(id).unwrap();
        if (isError) console.log(error);
        if (res.success)
          toast.success("Product added to wishlist", { id: toastId });
        else toast.error("Something went wrong!", { id: toastId });
      } else {
        const res = await removeWishList(id).unwrap();
        if (res.success) toast.success(res.message, { id: toastId });
      }
    } catch (error) {
      toast.error((error as any).data.message, { id: toastId });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-content-center">
        <Spinner />
      </div>
    );
  }

  // Don't render if no products marked as MD Items Live
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <CommonWrapper>
      <div className="bg-linear-to-b from-orange-50 via-orange-50/50 to-transparent w-full max-w-[1500px] mx-auto p-4 sm:p-6 lg:p-8 rounded-2xl">
        <div className="w-full px-2 sm:px-4 md:px-6 xl:px-0">
          {/* Header Section with Live Indicator */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h3 className="font-montserrat text-website-color-blue font-semibold text-2xl sm:text-3xl">
                  MDItems Live
                </h3>
                <div className="flex items-center gap-1.5 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
                  <span className="w-2 h-2 bg-white rounded-full animate-ping absolute"></span>
                  <span className="w-2 h-2 bg-white rounded-full relative"></span>
                  <span>LIVE</span>
                </div>
              </div>
              <p className="text-gray-600 text-sm sm:text-base max-w-xl">
                Real-time availability. Limited stock on featured medical supplies and equipment.
              </p>
            </div>

            <Link to="/shop" className="self-start sm:self-auto">
              <PrimaryButton
                type="Secondary"
                title="View All Products"
                className="bg-primary-blue hover:bg-primary-blue/90 text-white text-sm px-6 py-2.5 rounded-lg transition-colors shadow-sm"
              />
            </Link>
          </div>

          {/* Live Stock Counter (Optional) */}
          <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
            <svg 
              className="w-4 h-4 text-green-500" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path 
                fillRule="evenodd" 
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                clipRule="evenodd" 
              />
            </svg>
            <span className="font-medium text-green-600">
              {products.length} {products.length === 1 ? 'item' : 'items'} available now
            </span>
          </div>

          {/* Product Slider */}
          <div className="w-full">
            <ProductSlider
              products={products}
              wishlistProducts={wishlistProducts}
              handleWishlist={handleWishlist}
              isLoading={isLoading}
            />
          </div>

          {/* Additional Info Banner */}
          <div className="mt-16 bg-blue-50 border border-blue-100 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-primary-blue">Live inventory updates.</span> Stock levels refresh automatically. Order now for fastest processing.
            </p>
          </div>
        </div>
      </div>
    </CommonWrapper>
  );
};

export default MedItemsLive;