import { useGetMyOrdersQuery } from "@/Redux/Features/Order/Order.api";
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';
import { formatHumanReadableDate } from '@/utils/dateHelpers';

const MyRecentOrdersTable = () => {
  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Fetch logged-in user's orders (optional: filter for recent, e.g., last 5)
  const { data, isLoading, isError } = useGetMyOrdersQuery({});

  console.log(data)

  if (isLoading) return <p>Loading your orders...</p>;
  if (isError) return <p>Failed to load your orders.</p>;

  const orders = data?.data || [];

  // Take only recent 5 orders
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="bg-white shadow rounded-lg p-7 mt-6 w-full">
      <h2 className="text-3xl font-bold mb-7">My Recent Orders</h2>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100">
              <th className="px-4 py-2">Order No</th>
              <th className="px-4 py-2">Amount</th>
              <th className="px-4 py-2">Payment</th>
              <th className="px-4 py-2">Date</th>
            </tr>
          </thead>

          <tbody>
            {recentOrders.map((order: any) => (
              <tr key={order._id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-2">{order.orderNumber}</td>
                <td className="px-4 py-2">{currency} {order.totalPrice?.toFixed(2)}</td>
                <td className="px-4 py-2 capitalize">{order.paymentStatus}</td>
                <td className="px-4 py-2">
                  {formatHumanReadableDate(order.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {recentOrders.length === 0 && (
          <p className="text-center text-gray-500 py-4">
            You have no recent orders.
          </p>
        )}
      </div>
    </div>
  );
};

export default MyRecentOrdersTable;
