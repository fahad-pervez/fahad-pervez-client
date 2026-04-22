import { useAppSelector } from "@/hooks/useRedux";
import { Order } from "@/types/OrderTypes";
import { Link } from "react-router-dom";
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';

export default function OrderTable({ data }: { data: Order[] }) {
  const orders = data;
  const role = useAppSelector((state) => state.auth.user?.role);

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  const getStatusClasses = (status: string) => {
    const classes: Record<string, string> = {
      CONFIRMED: "bg-purple-100 text-purple-700",
      PENDING: "bg-cyan-100 text-cyan-600",
      DELIVERED: "bg-green-100 text-green-600",
      SHIPPED: "bg-blue-100 text-blue-600",
      "OUT_FOR_DELIVERY": "bg-orange-100 text-orange-600",
      CANCELLED: "bg-red-100 text-red-600",
      PROCESSING: "bg-yellow-100 text-yellow-600",
    };
    return classes[status] || "bg-gray-100 text-gray-600";
  };

  const formatStatus = (status: string) => {
    return status
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getProductsQuantity = (order: Order) =>
    order.products.reduce((total, item) => total + item.quantity, 0);

  const getProductNames = (order: Order) => {
    if (!order.products || order.products.length === 0) return "No products";

    const firstProduct = order.products[0]?.productId?.productName || "Unknown Product";
    if (order.products.length === 1) return firstProduct;

    return `${firstProduct} +${order.products.length - 1} more`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return `${currency} ${amount.toFixed(2)}`;
  };

  const getOrderDetailPath = (order: Order) => {
    if (role === "ADMIN") {
      return `/admin-dashboard/order-details/${order._id}`;
    } else if (role === "VENDOR") {
      return `/seller-dashboard/orders/order-status/${order._id}`;
    } else {
      return `/buyer-dashboard/order-details/${order.orderNumber}`;
    }
  };

  const renderDesktopTable = () => (
    <div className="hidden lg:block overflow-x-auto p-6">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-200 rounded-lg p-2">
            {[
              "Order ID",
              "Customer",
              "Products",
              "Quantity",
              "Date",
              "Status",
              "Amount",
              "Action",
            ].map((header) => (
              <th
                key={header}
                className="text-left py-3 px-4 font-medium text-gray-700 text-sm lg:text-md"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const productsQuantity = getProductsQuantity(order);
            const productNames = getProductNames(order);

            return (
              <tr
                key={order._id}
                className="border-t border-gray-200 hover:bg-gray-50"
              >
                <td className="py-4 px-4 text-sm lg:text-md text-gray-900 font-medium">
                  #{order.orderNumber}
                </td>
                <td className="py-4 px-4 text-sm lg:text-md text-gray-900">
                  <div>
                    <div className="font-medium">{order.userId?.name || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{order.userId?.email || ''}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm lg:text-md text-gray-900 max-w-xs truncate" title={productNames}>
                    {productNames}
                  </div>
                </td>
                <td className="py-4 px-4 text-sm lg:text-md text-gray-900 text-center">
                  {productsQuantity}
                </td>
                <td className="py-4 px-4 text-sm lg:text-md text-gray-900">
                  {formatDate(order.createdAt)}
                </td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm lg:text-md font-medium ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {formatStatus(order.status)}
                  </span>
                </td>
                <td className="py-4 px-4 text-sm lg:text-md text-gray-900 font-medium">
                  {formatCurrency(order.grandTotal)}
                </td>
                <td className="py-4 px-4">
                  <Link to={getOrderDetailPath(order)}>
                    <button className="text-sm lg:text-md text-blue-500 hover:text-blue-600 font-medium transition-colors cursor-pointer">
                      View Details
                    </button>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderTabletTable = () => (
    <div className="hidden md:block lg:hidden overflow-x-auto p-6">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-200">
            {[
              "Order ID",
              "Customer",
              "Products",
              "Date",
              "Status",
              "Amount",
              "Action",
            ].map((header) => (
              <th
                key={header}
                className="text-left py-3 px-3 font-medium text-gray-700 text-xs md:text-sm"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const productNames = getProductNames(order);

            return (
              <tr
                key={order._id}
                className="border-t border-gray-200 hover:bg-gray-50"
              >
                <td className="py-3 px-3 text-xs md:text-sm text-gray-900 font-medium">
                  #{order.orderNumber}
                </td>
                <td className="py-3 px-3 text-xs text-gray-900">
                  {order.userId?.name || 'N/A'}
                </td>
                <td className="py-3 px-3">
                  <div className="text-xs text-gray-900 max-w-[150px] truncate" title={productNames}>
                    {productNames}
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-gray-900">
                  {formatDate(order.createdAt)}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {formatStatus(order.status)}
                  </span>
                </td>
                <td className="py-3 px-3 text-xs text-gray-900 font-medium">
                  {formatCurrency(order.grandTotal)}
                </td>
                <td className="py-3 px-3">
                  <Link to={getOrderDetailPath(order)}>
                    <button className="text-xs text-blue-500 hover:text-blue-600 font-medium">
                      View
                    </button>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderMobileCards = () => (
    <div className="md:hidden p-6">
      <div className="bg-gray-200 py-3 px-4 font-medium text-gray-700 text-sm mb-2">
        Orders ({orders.length})
      </div>
      {orders.map((order) => {
        const productsQuantity = getProductsQuantity(order);
        const productNames = getProductNames(order);

        return (
          <div
            key={order._id}
            className="border-t border-gray-200 p-4 hover:bg-gray-50"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="text-sm font-medium text-gray-900 mb-1">
                  Order #{order.orderNumber}
                </div>
                <div className="text-xs text-gray-600">
                  {order.userId?.name || 'N/A'}
                </div>
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${getStatusClasses(
                  order.status
                )}`}
              >
                {formatStatus(order.status)}
              </span>
            </div>

            <div className="mb-3">
              <div className="text-sm text-gray-900 mb-1">{productNames}</div>
              <div className="text-xs text-gray-500">
                {productsQuantity} {productsQuantity === 1 ? 'item' : 'items'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div>
                <span className="text-gray-500">Date:</span>
                <span className="text-gray-900 ml-1">{formatDate(order.createdAt)}</span>
              </div>
              <div>
                <span className="text-gray-500">Total:</span>
                <span className="text-gray-900 ml-1 font-medium">
                  {formatCurrency(order.grandTotal)}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <Link to={getOrderDetailPath(order)}>
                <button className="text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors">
                  View Details →
                </button>
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (!orders || orders.length === 0) {
    return (
      <div className="w-full mt-5">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-300 p-8 text-center">
          <div className="text-gray-400 text-lg mb-2">No orders found</div>
          <div className="text-gray-500 text-sm">Orders will appear here once placed</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-5">
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-300">
        {renderDesktopTable()}
        {renderTabletTable()}
        {renderMobileCards()}
      </div>
    </div>
  );
}