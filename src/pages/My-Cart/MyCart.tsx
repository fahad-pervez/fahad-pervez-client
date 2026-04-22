import React from "react";
import { Minus, Plus, Trash2, Package, TrendingUp, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "@/store/Slices/CartSlice/cartSlice";

const MyCart: React.FC = () => {
  const cartItems = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  
  // Get the currency from the first item (assuming all items have same currency in a session)
  const currency = cartItems[0]?.currency || 'BHD';
  
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.totalPrice || 0),
    0
  );
  
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const savings = cartItems.reduce((sum, item) => {
    const originalPrice = item.pricePerUnit * 1.15; // Assuming 15% discount
    return sum + ((originalPrice - item.pricePerUnit) * item.quantity);
  }, 0);

  return (
    <div className="max-w-[80vw] mx-auto mt-28 mb-16">
      <div className="">
        {/* Cart Heading */}
        <h1 className="text-[32px] sm:text-[40px] lg:text-[48px] not-italic uppercase font-semibold text-center text-[#1C2A33] mb-8 sm:mb-10">
          My Cart
        </h1>

        {/* Cart Content */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Cart Items Section */}
          <div className="flex-1">
            <h3 className="mb-6">
              <span className="text-[24px] sm:text-[28px] text-[#1C2A33] font-semibold not-italic uppercase">
                CART
              </span>{" "}
              <span className="text-[#70797E] text-[15px] not-italic font-medium">
                {cartItems.length} Items
              </span>
            </h3>

            {/* Cart Items */} 
            {cartItems.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingBag size={64} className="mx-auto text-[#C9CCCE] mb-4" />
                <p className="text-[#70797E] text-[18px] font-medium">Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => {
                  const itemCurrency = item.currency || currency;
                  
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center border-b border-[#C9CCCE] hover:bg-[#F9FAFB] transition-colors"
                    >
                      {/* Product Image */}
                      <div className="shrink-0 w-full sm:w-[120px] md:w-40">
                        <div className="bg-[#E8EBED] rounded-lg aspect-square flex items-center justify-center p-2">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-contain rounded-sm"
                          />
                        </div>
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[18px] sm:text-[20px] md:text-[22px] font-semibold text-[#1C2A33] mb-2">
                          {item.title}
                        </h4>
                        <p className="text-[#70797E] text-[14px] font-medium mb-px">
                          Product Code: {item.productSKU}
                        </p>
                        <p className="text-[#70797E] text-[14px] font-medium mb-4">
                          Price per unit: {itemCurrency} {item?.pricePerUnit?.toFixed(2)}
                        </p>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex justify-around items-center gap-4 shadow-md p-2 rounded-full border border-[#E8EBED]">
                            <button
                              onClick={() => dispatch(decreaseQuantity(item.id))}
                              className="w-10 h-10 cursor-pointer rounded-full bg-[#E6F3FF] flex items-center justify-center hover:bg-[#CCE5FF] transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={16} className="text-[#0066FF]" />
                            </button>
                            <input
                              type="text"
                              value={item.quantity}
                              readOnly
                              className="w-10 h-10 rounded-full bg-[#EAEAEA] border border-[#BDBDBD] text-center text-[#1C2A33] font-medium text-[16px] outline-none"
                            />
                            <button
                              onClick={() => dispatch(increaseQuantity(item.id))}
                              className="w-10 h-10 cursor-pointer rounded-full flex items-center justify-center bg-[#E6F3FF] hover:bg-[#CCE5FF] transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus size={16} className="text-[#0066FF]" />
                            </button>
                          </div>

                          <button
                            onClick={() => dispatch(removeFromCart(item.id))}
                            className="flex items-center gap-2 text-[#FF4444] hover:text-[#CC0000] transition-colors text-[14px] font-medium"
                          >
                            <Trash2 size={16} />
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="shrink-0 self-start sm:self-center">
                        <p className="font-semibold text-[#0082FA] text-[24px] not-italic whitespace-nowrap">
                          {itemCurrency} {item?.totalPrice?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary Section */}
          <div className="w-full lg:w-[400px] shrink-0 mt-0 lg:mt-20">
            <div className="bg-white rounded-lg p-6 shadow-lg border border-[#E8EBED] sticky top-6">
              <h3 className="text-[24px] sm:text-[28px] font-semibold text-[#1C2A33] mb-6">
                Order Summary
              </h3>

              {/* Dynamic Statistics */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center p-3 bg-[#F0F7FF] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Package size={20} className="text-[#0066FF]" />
                    <span className="text-[#1C2A33] text-[15px] font-medium">
                      Total Items
                    </span>
                  </div>
                  <span className="text-[#1C2A33] text-[16px] font-bold">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-[#F0FFF4] rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={20} className="text-[#00C853]" />
                    <span className="text-[#1C2A33] text-[15px] font-medium">
                      You're Saving
                    </span>
                  </div>
                  <span className="text-[#00C853] text-[16px] font-bold">
                    {currency} {savings?.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#70797E] text-[16px] font-medium">
                    Subtotal
                  </span>
                  <span className="text-[#1C2A33] text-[16px] font-semibold">
                    {currency} {subtotal?.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#E8EBED] pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-[#1C2A33] text-[20px] font-semibold">
                    Total Amount
                  </span>
                  <span className="text-[#0066FF] text-[28px] font-bold">
                    {currency} {subtotal?.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link to={`/checkout`}>
                <button 
                  disabled={cartItems.length === 0}
                  className="w-full cursor-pointer bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-[16px] py-4 rounded-lg transition-all shadow-md hover:shadow-lg disabled:bg-[#C9CCCE] disabled:cursor-not-allowed disabled:hover:bg-[#C9CCCE]"
                >
                  Proceed to Checkout
                </button>
              </Link>

              {cartItems.length > 0 && (
                <p className="text-center text-[#70797E] text-[13px] mt-4">
                  Secure checkout • Safe payment
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyCart;