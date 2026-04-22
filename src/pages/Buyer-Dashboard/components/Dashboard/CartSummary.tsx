import { useAppSelector } from "@/hooks/useRedux";
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';

export default function CartSummary() {
  const cartItems = useAppSelector((state) => state.cart.items);

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Calculate total items and total value
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = cartItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

  return (
    <div className="w-full max-w-3xl mt-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Cart summary
          </h2>
          <a
            href="/my-cart"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm sm:text-base"
          >
            View Cart
          </a>
        </div>

        {/* Total Items */}
        <div className="mb-3">
          <p className="text-gray-900 text-base sm:text-lg">
            Total items: <span className="font-normal">{totalItems}</span>
          </p>
        </div>

        {/* Total Value */}
        <div className="mb-6">
          <p className="text-gray-900 text-base sm:text-lg">
            Total value:{' '}
            <span className="text-red-600 font-bold text-xl sm:text-2xl">
              {currency} {totalValue.toFixed(2)}
            </span>
          </p>
        </div>

        {/* Checkout Button */}
        {/* <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-lg py-4 rounded-lg transition-colors">
          Proceed to Checkout
        </button> */}
      </div>
    </div>
  );
}
