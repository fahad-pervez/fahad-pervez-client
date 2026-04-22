/* eslint-disable @typescript-eslint/no-explicit-any */
import { Spinner } from "@/components/ui/spinner";
import { useGetOrderByIdQuery } from "@/Redux/Features/Order/Order.api";
import { useParams } from "react-router-dom";

export default function RecentOrderStatus() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderByIdQuery(id!);

  if (isLoading)
    return (
      <p className="text-center min-h-20 grid place-content-center">
        <Spinner />
      </p>
    );

  const orderData = data?.data;
  const baseCurrency = orderData?.baseCurrency || 'BHD';
  const currencyBreakdown = orderData?.currencyBreakdown || [];

  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "CONFIRMED":
        return "bg-blue-100 text-blue-700";
      case "PREPARING_FOR_SHIPMENT":
        return "bg-purple-100 text-purple-700";
      case "OUT_FOR_DELIVERY":
        return "bg-orange-100 text-orange-700";
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border rounded-2xl">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div className="flex-1 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">Order Status</h2>
            <span
              className={`inline-block px-4 py-2 text-sm font-medium rounded-xl ${getStatusColor(
                orderData.status
              )}`}
            >
              {formatStatus(orderData.status)}
            </span>
          </div>

          <h3 className="text-lg font-medium text-gray-700">
            Order ID: <span className="text-gray-900">{orderData.orderNumber}</span>
          </h3>
        </div>
      </div>

      {/* Dates Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-6 text-md text-gray-700">
        <p className="text-base">
          Placed on{" "}
          <span className="font-medium text-gray-900">
            {new Date(orderData?.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </p>
        <p className="text-base">
          Estimate delivery:{" "}
          <span className="font-medium text-gray-900">
            {new Date(orderData?.estimatedDeliveryDate).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Vendor Total Card - Shows only vendor's product totals */}
        <div className="border border-gray-200 rounded-lg p-6 text-center">
          <div className="text-sm text-gray-600 mb-2">Your Products Total</div>
          <div className="text-2xl font-bold text-gray-900">
            {orderData.vendorTotal 
              ? `${baseCurrency} ${orderData.vendorTotal.toFixed(3)}` 
              : "N/A"}
          </div>
        </div>

        {/* Total Product Card */}
        <div className="border border-gray-200 rounded-lg p-6 text-center">
          <div className="text-sm text-gray-600 mb-2">Your Products</div>
          <div className="text-2xl font-bold text-gray-900">
            {orderData?.products?.length || 0}
          </div>
        </div>

        {/* Payment Status Card */}
        <div className="border border-gray-200 rounded-lg p-6 text-center sm:col-span-2 lg:col-span-1">
          <div className="text-sm text-gray-600 mb-2">Payment Status</div>
          <div
            className={`text-lg font-semibold ${
              orderData.paymentStatus === "COMPLETED"
                ? "text-green-600"
                : orderData.paymentStatus === "FAILED"
                ? "text-red-600"
                : "text-yellow-600"
            }`}
          >
            {formatStatus(orderData.paymentStatus)}
          </div>
        </div>
      </div>

      {/* Multi-Currency Breakdown (if applicable) */}
      {currencyBreakdown && currencyBreakdown.length > 1 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-900 mb-3">Multi-Currency Order</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {currencyBreakdown.map((breakdown: any, index: number) => (
              <div key={index} className="text-center">
                <div className="text-xs text-blue-700">{breakdown.currency}</div>
                <div className="text-sm font-bold text-blue-900">
                  {breakdown.currency} {breakdown.subtotal.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}