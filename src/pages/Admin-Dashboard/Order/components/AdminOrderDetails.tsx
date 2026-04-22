// ==================== AdminOrderDetails.tsx ====================
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Package, Clock, Truck, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import {
  useGetOrderByIdQuery,
  useCancelOrderMutation,
} from "@/Redux/Features/Order/Order.api";
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';
import { formatHumanReadableDate } from '@/utils/dateHelpers';

const AdminOrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [isCancelled, setIsCancelled] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Invalid order ID in URL</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const { data: orderData, isLoading, isError, refetch } = useGetOrderByIdQuery(id);
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

  // Extract order from API response
  const order = orderData?.data || orderData;

  // Extract user/buyer information
  const buyer = order?.userId || {};

  // Extract vendor/seller information from products


  // Extract shipping address
  const shipping = order?.shippingAddress || {};

  // Extract products
  const products = order?.products || [];

  // Extract status
  const orderStatus = (order?.status || "PENDING").toUpperCase().replace(/_/g, " ");
  const paymentStatus = (order?.paymentStatus || "PENDING").toUpperCase();

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Helper to format currency
  const formatCurrency = (amount: number) => {
    return `${currency} ${amount.toFixed(2)}`;
  };

  useEffect(() => {
    setIsCancelled(orderStatus === "CANCELLED");
  }, [orderStatus]);

  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setErrorMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      await cancelOrder({ orderId: id, reason: "Cancelled by admin" }).unwrap();
      setIsCancelled(true);
      setSuccessMessage("Order cancelled successfully!");
      refetch();
    } catch (err: any) {
      setErrorMessage(err?.data?.message || "Failed to cancel order");
      console.error("Cancel order failed:", err);
    }
  };

  // Calculate totals from API response
  const subtotal = order?.totalPrice || 0;
  const shippingCost = order?.shippingFee || 0;
  const discount = order?.discount || 0;
  const tax = order?.tax || 0;
  const total = order?.grandTotal || (subtotal + shippingCost - discount + tax);

  const getTimeline = () => {
    const statusHistory = order?.statusHistory || [];

    // Define all possible statuses
    const allStatuses = [
      { key: "PENDING", label: "Order Placed", icon: Package },
      { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle },
      { key: "PREPARING_FOR_SHIPMENT", label: "Preparing", icon: Clock },
      { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: Truck },
      { key: "DELIVERED", label: "Delivered", icon: CheckCircle },
    ];

    // Map status history to timeline
    return allStatuses.map((statusDef, index) => {
      const historyEntry = statusHistory.find((h: any) => h.status === statusDef.key);
      const currentStatusIndex = allStatuses.findIndex(
        (s) => s.key === order?.status?.toUpperCase()
      );

      let status: "completed" | "current" | "pending" = "pending";

      if (index < currentStatusIndex) {
        status = "completed";
      } else if (index === currentStatusIndex) {
        status = "current";
      }

      return {
        label: statusDef.label,
        date: historyEntry?.timestamp
          ? new Date(historyEntry.timestamp).toLocaleString()
          : "Pending",
        note: historyEntry?.note || "",
        status,
        icon: statusDef.icon,
      };
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Failed to load order details</p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto">
        {/* Alert Messages */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            {errorMessage}
          </div>
        )}

        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-700 font-medium mb-4 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Orders
          </button>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Order Details</h1>
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${orderStatus === "DELIVERED"
                ? "bg-green-100 text-green-700"
                : orderStatus === "CANCELLED"
                  ? "bg-red-100 text-red-700"
                  : "bg-orange-100 text-orange-700"
                }`}
            >
              {orderStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Buyer/Seller/Shipping */}
            <div className="bg-white rounded-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Buyer</h3>
                <div className="space-y-1 text-sm">
                  <div className="font-medium">{buyer?.name || "N/A"}</div>
                  <div className="text-gray-600">{buyer?.email || "N/A"}</div>
                  <div className="text-gray-600">{buyer?.phone || "N/A"}</div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Shipping Details</h3>
                <div className="space-y-1 text-sm">
                  <div className="font-medium">{shipping?.fullName || "N/A"}</div>
                  <div className="text-gray-600">{shipping?.mobileNumber || "N/A"}</div>
                  <div className="text-gray-600">{shipping?.addressSpecific || "N/A"}</div>
                  <div className="text-gray-600">
                    {shipping?.city || "N/A"}, {shipping?.state || "N/A"}
                  </div>
                  <div className="text-gray-600">
                    {shipping?.country || "N/A"} - {shipping?.zipCode || "N/A"}
                  </div>
                </div>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Product Summary</h3>
                {!isCancelled &&
                  orderStatus !== "CANCELLED" &&
                  orderStatus !== "DELIVERED" && (
                    <button
                      onClick={handleCancelOrder}
                      disabled={isCancelling}
                      className={`flex items-center gap-1 text-sm ${isCancelling
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-red-500 hover:text-red-600"
                        }`}
                    >
                      <AlertCircle className="w-4 h-4" />
                      {isCancelling ? "Cancelling..." : "Cancel Order"}
                    </button>
                  )}
                {(isCancelled || orderStatus === "CANCELLED") && (
                  <span className="flex items-center gap-1 text-sm text-gray-400">
                    <CheckCircle className="w-4 h-4" />
                    Cancelled
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr className="text-left text-gray-600">
                      <th className="pb-3 font-medium">#</th>
                      <th className="pb-3 font-medium">Product</th>
                      <th className="pb-3 font-medium text-center">Qty</th>
                      <th className="pb-3 font-medium text-right">Price</th>
                      <th className="pb-3 font-medium text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {products.length > 0 ? (
                      products.map((p: any, i: number) => {
                        const product = p.productId || p;
                        const productName = product?.productName || p?.name || "N/A";
                        const productSKU = product?.productSKU || p?.sku;
                        const quantity = p?.quantity || 0;
                        const price = p?.price || product?.pricePerUnit || 0;
                        const itemTotal = p?.total || (price * quantity);

                        return (
                          <tr key={product?._id || i}>
                            <td className="py-3">{String(i + 1).padStart(2, "0")}</td>
                            <td className="py-3">
                              <div>
                                <div className="font-medium">{productName}</div>
                                {productSKU && (
                                  <div className="text-xs text-gray-500">{productSKU}</div>
                                )}
                              </div>
                            </td>
                            <td className="py-3 text-center">{quantity}</td>
                            <td className="py-3 text-right">{formatCurrency(price)}</td>
                            <td className="py-3 text-right">{formatCurrency(itemTotal)}</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-500">
                          No products found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-lg p-6">
              <h3 className="font-semibold mb-6">
                Order Progress -{" "}
                <span
                  className={`${orderStatus === "DELIVERED"
                    ? "text-green-500"
                    : orderStatus === "CANCELLED"
                      ? "text-red-500"
                      : "text-orange-500"
                    }`}
                >
                  {orderStatus}
                </span>
              </h3>

              <div className="space-y-4">
                {getTimeline().map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${step.status === "completed"
                        ? "bg-blue-500"
                        : step.status === "current"
                          ? "bg-orange-500"
                          : "bg-gray-300"
                        }`}
                    >
                      <step.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{step.label}</div>
                      <div className="text-gray-500 text-sm">{step.date}</div>
                      {step.note && (
                        <div className="text-xs text-gray-400 mt-1">{step.note}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div>
            <div className="bg-white rounded-lg p-6 sticky top-6">
              <h3 className="font-semibold mb-4">
                Order ID: {order?.orderNumber || id}
              </h3>

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order date:</span>
                  <span>
                    {order?.createdAt
                      ? formatHumanReadableDate(order.createdAt)
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping:</span>
                  <span>{formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="text-green-600">-{formatCurrency(discount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-medium">
                    {order?.paymentMethodUsed || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment status:</span>
                  <span
                    className={`font-medium ${paymentStatus === "PAID" || paymentStatus === "COMPLETED"
                      ? "text-green-600"
                      : paymentStatus === "FAILED"
                        ? "text-red-600"
                        : "text-orange-600"
                      }`}
                  >
                    {paymentStatus}
                  </span>
                </div>
                {order?.trackingNumber && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tracking #:</span>
                    <span className="font-medium text-blue-600">
                      {order.trackingNumber}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold pt-2 border-t">
                  <span>Total:</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Estimated/Actual Delivery */}
              {order?.estimatedDeliveryDate && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs text-blue-700 font-medium mb-1">
                    {order?.actualDeliveryDate ? "Delivered On" : "Estimated Delivery"}
                  </div>
                  <div className="text-sm font-semibold text-blue-800">
                    {formatHumanReadableDate(
                      order?.actualDeliveryDate || order?.estimatedDeliveryDate
                    )}
                  </div>
                </div>
              )}

              {/* Order Notes */}
              {order?.orderNotes && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-700 font-medium mb-1">Order Notes</div>
                  <div className="text-sm text-gray-600">{order.orderNotes}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetails;