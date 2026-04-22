import PrimaryButton from "@/common/PrimaryButton";
import { Spinner } from "@/components/ui/spinner";
import { useAppDispatch } from "@/hooks/useRedux";
import { useGetMeQuery } from "@/Redux/Features/auth/auth.api";
import {
  useGetAllWishListQuery,
  useRemoveWishListMutation,
} from "@/Redux/Features/wishlist/wishlist.api";
import { addToCart } from "@/store/Slices/CartSlice/cartSlice";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { getCountryPricing } from "@/utils/currencyHelper";

export interface ProductItem {
  id: string;
  name: string;
  price: string;
  oldPrice: string;
  image: string;
  currency: string;
}

interface CountryPrice {
  country: string;
  currency: string;
  pricePerUnit: number;
  specialPrice?: number;
}

interface WishlistProduct {
  productId: {
    _id: string;
    productName: string;
    pricePerUnit: number;
    specialPrice: number;
    mainImageUrl: string;
    productSKU: string;
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
    countryPricing?: CountryPrice[];
  };
}

const WishlistGrid = () => {
  const { data, isLoading } = useGetMeQuery(null);
  const userId = data?.data?._id;
  const { data: wishlist, isLoading: wishLoading } =
    useGetAllWishListQuery(userId);
  const [removeWishlist] = useRemoveWishListMutation();
  const dispatch = useAppDispatch();

  // Get user country for dynamic pricing
  const userCountry = localStorage.getItem('userCountry') || 'Bangladesh';

  if (isLoading || wishLoading) return <Spinner />;

  const products =
    wishlist?.data.map((item: WishlistProduct) => {
      const pricing = getCountryPricing(item.productId, userCountry);
      const currency = pricing?.currency || 'BHD';
      const pricePerUnit = pricing?.pricePerUnit || item.productId.pricePerUnit;
      const specialPrice = pricing?.specialPrice || item.productId.specialPrice;

      return {
        id: item.productId._id,
        name: item.productId.productName,
        price: `${currency} ${(specialPrice || pricePerUnit).toFixed(2)}`,
        oldPrice: `${currency} ${pricePerUnit.toFixed(2)}`,
        image: item.productId.mainImageUrl,
        currency: currency,
      };
    }) || [];

  const handleRemove = async (id: string) => {
    let toastId;
    let result;
    try {
      toastId = toast.loading("Removing from wishlist...");
      result = await removeWishlist(id).unwrap();
      if (result?.success === true) {
        toast.success("Wishlist removed successfully!", { id: toastId });
      } else {
        toast.error("Update failed. Please try again.", { id: toastId });
      }
    } catch {
      toast.error("Failed to add product to wishlist", { id: toastId });
    }
  };


  const handleAddToCart = async (id: string) => {
    const addProducts = wishlist?.data.find((item: WishlistProduct) => item.productId._id === id).productId;

    // Get country-specific pricing
    const userCountry = localStorage.getItem('userCountry') || 'Bangladesh';
    const pricing = getCountryPricing(addProducts, userCountry);
    const currency = pricing?.currency || 'BHD';
    const pricePerUnit = pricing?.pricePerUnit || addProducts.pricePerUnit;
    const specialPrice = pricing?.specialPrice || addProducts.specialPrice;
    const finalPrice = specialPrice || pricePerUnit;

    const items = {
      id: addProducts._id!,
      image: addProducts.mainImageUrl!,
      title: addProducts.productName,
      pricePerUnit: finalPrice,
      quantity: 1,
      totalPrice: finalPrice * 1,
      productSKU: addProducts.productSKU,
      length: addProducts.length || 1,
      width: addProducts.width || 1,
      height: addProducts.height || 1,
      weight: addProducts.weight || 1,
      currency: currency,
    };

    dispatch(addToCart(items));
    toast.success("Product added to cart successfully!");
    await removeWishlist(id).unwrap();
  };

  const handleMoveAllToCart = async () => {
    console.log(wishlist.data)
    const userCountry = localStorage.getItem('userCountry') || 'Bangladesh';

    for (const item of wishlist?.data || []) {
      console.log(item)
      const prod = item.productId;

      // Get country-specific pricing
      const pricing = getCountryPricing(prod, userCountry);
      const currency = pricing?.currency || 'BHD';
      const pricePerUnit = pricing?.pricePerUnit || prod.pricePerUnit;
      const specialPrice = pricing?.specialPrice || prod.specialPrice;
      const finalPrice = specialPrice || pricePerUnit;

      const items = {
        id: prod._id!,
        image: prod.mainImageUrl!,
        title: prod.productName,
        pricePerUnit: finalPrice,
        quantity: 1,
        totalPrice: finalPrice * 1,
        productSKU: prod.productSKU,
        currency: currency,
      };
      dispatch(addToCart(items as any));
      await removeWishlist(prod._id).unwrap();
    }
    toast.success("All products moved to cart successfully!");
  }
  return (
    <div className="mb-6">
      <div className="flex flex-row items-center justify-between gap-3 mb-6">
        <h2 className="text-lg font-semibold text-gray-800">WISHLIST</h2>
        <PrimaryButton
          type="Primary"
          title={wishlist?.data.length ? "Move All to Cart" : "Wishlist is empty"}
          className="text-base!"
          disabled={wishlist?.data.length ? false : true}
          onClick={handleMoveAllToCart}
        />

      </div>
      <div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 
     gap-6"
      >
        {products.map((product: ProductItem) => (
          <div
            key={product.id}
            className="bg-white rounded-xl shadow hover:shadow-lg transition flex flex-col"
          >
            {/* Image */}
            <div className="relative h-64 w-full">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain rounded-t-xl"
              />
              <button
                onClick={() => handleRemove(product.id)}
                className={`absolute top-3 right-3 p-2 rounded-full shadow-sm transition bg-red-500 cursor-pointer`}
              >
                <Heart className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Product Info */}
            <div className="p-4 flex flex-col flex-1">
              <h3 className="text-sm font-semibold text-gray-800 mb-2 line-clamp-2">
                {product.name}
              </h3>
              <div className="flex items-center gap-2 mt-auto">
                <span className="text-sm font-bold text-gray-900">
                  {product.price}
                </span>
                {product.price !== product.oldPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    {product.oldPrice}
                  </span>
                )}
              </div>
              <button
                className="bg-blue-600 hover:bg-blue-700 py-2 px-4 text-white rounded-md text-sm sm:text-base transition cursor-pointer"
                onClick={() => handleAddToCart(product.id)}
              >
                Add to cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WishlistGrid;
