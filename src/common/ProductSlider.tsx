/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Globe, ShoppingCart, Heart } from "lucide-react";
import { Product } from "@/types/Product";
import { Spinner } from "@/components/ui/spinner";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { toast } from "sonner";
import { useAppDispatch } from "@/hooks/useRedux";
import { addToCart } from "@/store/Slices/CartSlice/cartSlice";
import {
  isProductAvailableInCountry,
  getAvailableCountries,
  formatCountryList,
} from "@/utils/productAvailability";

interface ProductSliderProps {
  products: Product[];
  wishlistProducts?: any;
  handleWishlist: (id: string) => void;
  isLoading?: boolean;
  userCountry?: string;
}

const ProductSlider: React.FC<ProductSliderProps> = ({
  products,
  wishlistProducts,
  handleWishlist,
  isLoading,
  userCountry,
}) => {
  const [slidesToShow, setSlidesToShow] = useState(6);
  const [slidesToScroll, setSlidesToScroll] = useState(2);
  const dispatch = useAppDispatch();

  const activeUserCountry =
    userCountry || localStorage.getItem("userCountry") || "Bangladesh";

  useEffect(() => {
    const updateSlides = () => {
      const width = window.innerWidth;
      if (width < 640) { setSlidesToShow(1); setSlidesToScroll(1); }
      else if (width < 768) { setSlidesToShow(2); setSlidesToScroll(1); }
      else if (width < 1024) { setSlidesToShow(3); setSlidesToScroll(1); }
      else if (width < 1280) { setSlidesToShow(4); setSlidesToScroll(2); }
      else { setSlidesToShow(6); setSlidesToScroll(2); }
    };
    updateSlides();
    window.addEventListener("resize", updateSlides);
    return () => window.removeEventListener("resize", updateSlides);
  }, []);

  if (isLoading)
    return (
      <div className="min-h-[200px] grid place-content-center">
        <Spinner />
      </div>
    );

  const settings = {
    infinite: true,
    autoplay: true,
    autoplaySpeed: 3000,
    speed: 500,
    cssEase: "ease-out",
    slidesToShow,
    slidesToScroll,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
  };

  const getCountryPricing = (product: Product) => {
    const pricing = product.countryPricing?.find(
      (cp: any) => cp.country === activeUserCountry
    );

    if (!pricing) {
      return {
        pricePerUnit: product.pricePerUnit || product.countryPricing?.[0]?.pricePerUnit || 0,
        specialPrice: product.specialPrice || product.countryPricing?.[0]?.specialPrice,
        currency: product.countryPricing?.[0]?.currency || "BHD",
      };
    }

    const now = new Date();
    const startDate = product.specialPriceStartingDate
      ? new Date(product.specialPriceStartingDate)
      : null;
    const endDate = product.specialPriceEndingDate
      ? new Date(product.specialPriceEndingDate)
      : null;

    const isSpecialPriceValid =
      pricing.specialPrice &&
      (!startDate || now >= startDate) &&
      (!endDate || now <= endDate);

    return {
      pricePerUnit: pricing.pricePerUnit,
      specialPrice: isSpecialPriceValid ? pricing.specialPrice : undefined,
      currency: pricing.currency || "BHD",
    };
  };

  const handleAddToCart = (product: Product, quantity: number) => {
    if (!isProductAvailableInCountry(product, activeUserCountry)) {
      toast.error(`This product is not available in ${activeUserCountry}`);
      return;
    }
    const pricing = getCountryPricing(product);
    const finalPrice = pricing.specialPrice || pricing.pricePerUnit;
    dispatch(
      addToCart({
        id: product._id!,
        image: product.mainImageUrl!,
        title: product.productName,
        pricePerUnit: finalPrice,
        quantity,
        totalPrice: finalPrice * quantity,
        productSKU: product.productSKU,
        length: product.length || 1,
        width: product.width || 1,
        height: product.height || 1,
        weight: product.weight || 1,
      })
    );
    toast.success("Product added to cart");
  };

  return (
    <div className="relative slider-container w-full">
      <Slider {...settings}>
        {products?.map((product) => {
          const wishlist = wishlistProducts?.data?.find(
            (item: any) => item.productId?._id === product?._id
          );
          const pricing = getCountryPricing(product);
          const isAvailable = isProductAvailableInCountry(product, activeUserCountry);
          const availableCountries = getAvailableCountries(product);
          const discountPercent =
            pricing.specialPrice && pricing.pricePerUnit
              ? Math.round(
                  ((pricing.pricePerUnit - pricing.specialPrice) /
                    pricing.pricePerUnit) *
                    100
                )
              : null;

          return (
            <div key={product._id} className="px-2 pb-1">
              <div
                className={`
                  group relative flex flex-col rounded-2xl overflow-hidden bg-white
                  border border-gray-100 shadow-sm
                  hover:shadow-xl hover:-translate-y-1
                  transition-all duration-300 ease-out
                  ${!isAvailable ? "opacity-80" : ""}
                `}
              >
                {/* ── TOP BADGES ─────────────────────────────── */}
                <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
                  {/* Availability pill */}
                  {isAvailable ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse" />
                      Available
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-orange-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
                      Unavailable
                    </span>
                  )}

                  {/* Discount badge */}
                  {discountPercent && (
                    <span className="inline-flex items-center bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                      -{discountPercent}%
                    </span>
                  )}
                </div>

                {/* ── WISHLIST BUTTON ─────────────────────────── */}
                <button
                  onClick={() => handleWishlist(product._id as string)}
                  className={`
                    absolute top-3 right-3 z-20
                    w-8 h-8 rounded-full flex items-center justify-center
                    shadow-md border border-white/60
                    transition-all duration-200 cursor-pointer
                    ${wishlist
                      ? "bg-red-500 hover:bg-red-600 scale-110"
                      : "bg-white/90 hover:bg-red-50 hover:border-red-200"
                    }
                  `}
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${wishlist ? "text-white fill-white" : "text-gray-400 hover:text-red-400"}`}
                  />
                </button>

                {/* ── IMAGE AREA + ADD TO CART OVERLAY ────────── */}
                <Link to={`/product-details/${product._id}`} className="block shrink-0">
                  <div className="relative w-full bg-gray-50 overflow-hidden" style={{ height: "192px" }}>
                    <img
                      src={product.mainImageUrl || "/bestsell.png"}
                      alt={product.productName}
                      className="absolute inset-0 w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Add to Cart — sits at bottom of image, slides up on hover, zero layout space */}
                    <button
                      disabled={!isAvailable}
                      onClick={(e) => {
                        e.preventDefault();
                        if (isAvailable) handleAddToCart(product, 1);
                      }}
                      className={`
                        absolute inset-x-0 bottom-0 z-10
                        flex items-center justify-center gap-2
                        h-10 text-sm font-semibold
                        translate-y-full group-hover:translate-y-0
                        transition-transform duration-300 ease-out
                        ${isAvailable
                          ? "bg-gray-900/90 hover:bg-blue-700 text-white cursor-pointer"
                          : "bg-gray-400/80 text-white cursor-not-allowed"
                        }
                      `}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {isAvailable ? "Add to Cart" : "Unavailable Here"}
                    </button>
                  </div>
                </Link>

                {/* ── PRODUCT DETAILS ─────────────────────────── */}
                <Link to={`/product-details/${product._id}`} className="flex flex-col flex-1">
                  <div className="p-3.5 flex flex-col gap-2.5">

                    {/* Product name */}
                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug min-h-[2.6rem]">
                      {product.productName}
                    </h4>

                    {/* Price row */}
                    <div className="flex items-baseline gap-2 flex-wrap">
                      {pricing.specialPrice ? (
                        <>
                          <span className="text-base font-bold text-blue-600">
                            {pricing.currency} {pricing.specialPrice.toFixed(2)}
                          </span>
                          <span className="text-xs text-gray-400 line-through">
                            {pricing.currency} {pricing.pricePerUnit?.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <span className="text-base font-bold text-gray-800">
                          {pricing.currency} {pricing.pricePerUnit?.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* ── COUNTRY AVAILABILITY ─────────────────────
                        Both states ALWAYS render exactly 2 lines
                        so every card is pixel-perfect the same height
                    ─────────────────────────────────────────────── */}
                    <div className="pt-2 border-t border-gray-100">
                      {isAvailable ? (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-2.5 py-2 flex flex-col gap-1">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 leading-tight">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                              <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </span>
                            Ships to {activeUserCountry}
                          </p>
                          {/* Line 2 — ALWAYS rendered */}
                          <p className="flex items-center gap-1 text-[10px] text-emerald-600 leading-tight h-4">
                            <Globe className="w-2.5 h-2.5 shrink-0" />
                            <span className="line-clamp-1">
                              {availableCountries.filter((c) => c !== activeUserCountry).length > 0
                                ? `Also: ${formatCountryList(availableCountries.filter((c) => c !== activeUserCountry))}`
                                : "Only available in your country"}
                            </span>
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-orange-50 border border-orange-100 px-2.5 py-2 flex flex-col gap-1">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold text-orange-700 leading-tight">
                            <span className="w-3.5 h-3.5 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                              <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            </span>
                            Not in {activeUserCountry}
                          </p>
                          {/* Line 2 — ALWAYS rendered */}
                          <p className="flex items-center gap-1 text-[10px] text-orange-600 leading-tight h-4">
                            <Globe className="w-2.5 h-2.5 shrink-0" />
                            <span className="line-clamp-1">
                              {availableCountries.length > 0
                                ? `Available: ${formatCountryList(availableCountries)}`
                                : "Not available in any region"}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>

                  </div>
                </Link>
              </div>
            </div>
          );
        })}
      </Slider>
    </div>
  );
};

const NextArrow = (props: any) => {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="hidden sm:flex absolute top-1/3 -right-5 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200 items-center justify-center hover:bg-blue-600 hover:border-blue-600 group transition-all duration-200"
    >
      <ChevronRight className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
    </button>
  );
};

const PrevArrow = (props: any) => {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="hidden sm:flex absolute top-1/3 -left-4 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200 items-center justify-center hover:bg-blue-600 hover:border-blue-600 group transition-all duration-200"
    >
      <ChevronLeft className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
    </button>
  );
};

export default ProductSlider;