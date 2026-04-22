  // src/pages/Checkout/components/OrderSummary.tsx
  import React from 'react';
  import { Package, Lock, AlertCircle, Loader } from 'lucide-react';
  import { useNavigate } from 'react-router-dom';

  interface CartItem {
    id: string;
    image: string;
    title: string;
    quantity: number;
    totalPrice: number;
    currency?: string;
  }

  interface ShippingRate {
    name: string;
    price: number;
    deliveryDays: string;
    currency: string;
  }

  interface OrderSummaryProps {
    cartItems: CartItem[];
    subtotal: number;
    shippingFee: number;
    tax: number;
    total: number;
    currency: string; // Single currency for entire order
    selectedShipping: ShippingRate | null;
    error: string;
    loading: boolean;
    scriptLoaded: boolean;
    isCreatingOrder: boolean;
    isProcessing: boolean;
    userProfileData: any;
    hasSufficientBalance: boolean;
    paymentMethod: 'WALLET' | 'GATEWAY';
    onPlaceOrder: () => void;
  }

  const OrderSummary: React.FC<OrderSummaryProps> = ({
    cartItems,
    subtotal,
    shippingFee,
    tax,
    total,
    currency,
    selectedShipping,
    error,
    loading,
    scriptLoaded,
    isCreatingOrder,
    isProcessing,
    userProfileData,
    hasSufficientBalance,
    paymentMethod,
    onPlaceOrder
  }) => {
    const navigate  = useNavigate();
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6 flex flex-col max-h-[calc(100vh-4rem)]">
        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Package className="w-6 h-6 text-indigo-600" />
          Order Summary
        </h2>

        <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
          {cartItems.map((item) => (
            <div key={item.id} className="flex gap-3 pb-3 border-b">
              <img src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-lg" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">{item.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                <p className="text-sm font-semibold text-indigo-600">
                  {currency} {item.totalPrice?.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span className="font-semibold">{currency} {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <div className="flex flex-col">
              <span>Shipping</span>
              {selectedShipping && (
                <span className="text-xs text-gray-500">{selectedShipping.name}</span>
              )}
            </div>
            <span className="font-semibold">
              {selectedShipping ? `${currency} ${shippingFee.toFixed(2)}` : 'Select method'}
            </span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax (5%)</span>
            <span className="font-semibold">{currency} {tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t-2">
            <span>Total</span>
            <span>{currency} {total.toFixed(2)}</span>
          </div>
        </div>

        {selectedShipping && (
          <div className="mb-6 p-3 bg-blue-50 rounded-lg text-sm">
            <p className="text-gray-700">
              <strong>Estimated Delivery:</strong><br />
              {selectedShipping.deliveryDays} business days
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t shrink-0">
        <button
          onClick={!userProfileData?.data ? () => navigate('/login') : onPlaceOrder}
          disabled={
            userProfileData?.data && (
              loading || 
              !scriptLoaded || 
              isCreatingOrder || 
              isProcessing || 
              (paymentMethod === 'WALLET' && !hasSufficientBalance) ||
              !selectedShipping
            )
          }
          className="w-full cursor-pointer bg-linear-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
        >
          {loading || isCreatingOrder ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : !scriptLoaded && paymentMethod === 'GATEWAY' ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Loading...
            </>
          ) : !userProfileData?.data ? (
            <>
              Login to Place Order
            </>
          ) : (
            <>
              <Lock className="w-5 h-5" />
              Place Order - {currency} {total.toFixed(2)}
            </>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Lock className="w-3 h-3" />
          <span>Secure checkout • {paymentMethod === 'WALLET' ? 'Wallet' : 'Mastercard'}</span>
        </div>
        </div>
      </div>
    );
  };

  export default OrderSummary;