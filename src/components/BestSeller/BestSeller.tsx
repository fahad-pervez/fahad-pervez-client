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

const BestSeller: React.FC = () => {
  const { data: wishlistProducts } = useGetAllWishListQuery({});
  const [addWishlist, { isError, error }] = useAddWishlistMutation();
  const [removeWishList] = useRemoveWishListMutation();
  const { data, isLoading } = useGetMarkedProductsQuery('bestseller');

  const products = data?.data || [];

  // Get user country for dynamic pricing
  const userCountry = localStorage.getItem('userCountry') || 'Bangladesh';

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

  // Don't render if no products marked as best seller
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <CommonWrapper>
      <div className="w-full px-4 sm:px-8 xl:px-0 pt-10 bg-[#F1F5F8]">
        <div className="flex items-center gap-5">
          <h3 className="font-semibold capitalize mb-4 text-website-color-blue py-10">
            Best Seller
          </h3>
          <Link to="/shop" className="mb-4 inline-block">
            <PrimaryButton
              type="Secondary"
              title="Shop All"
              className="bg-transparent text-sm! border-none shadow-none text-primary-blue capitalize underline"
            />
          </Link>
        </div>
        <ProductSlider
          products={products}
          wishlistProducts={wishlistProducts}
          handleWishlist={handleWishlist}
          isLoading={isLoading}
          userCountry={userCountry}
        />
      </div>
    </CommonWrapper>
  );
};

export default BestSeller;