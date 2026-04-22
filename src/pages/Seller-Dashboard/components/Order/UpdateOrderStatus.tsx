/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Package } from "lucide-react";
import PrimaryButton from "@/common/PrimaryButton";
import { Spinner } from "@/components/ui/spinner";
import {
  useGetOrderByIdQuery,
  useUpdateOrderStatusAdminMutation,
} from "@/Redux/Features/Order/Order.api";

export default function UpdateOrderStatus() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderByIdQuery(id!);
  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusAdminMutation();

  const [selectedStatus, setSelectedStatus] = useState("");
  const [note, setNote] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  if (isLoading) {
    return (
      <div className="text-center min-h-20 grid place-content-center">
        <Spinner />
      </div>
    );
  }

  const orderData = data?.data;
  const currentStatus = orderData?.status;

  // Status options based on current status
  const getAvailableStatuses = () => {
    switch (currentStatus) {
      case "PENDING":
        return ["CONFIRMED", "CANCELLED"];
      case "CONFIRMED":
        return ["PREPARING_FOR_SHIPMENT", "CANCELLED"];
      case "PREPARING_FOR_SHIPMENT":
        return ["OUT_FOR_DELIVERY", "CANCELLED"];
      case "OUT_FOR_DELIVERY":
        return ["DELIVERED"];
      case "DELIVERED":
      case "CANCELLED":
        return [];
      default:
        return [];
    }
  };

  const availableStatuses = getAvailableStatuses();

  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus) {
      toast.error("Please select a status");
      return;
    }

    try {
      const updateData: any = {
        status: selectedStatus,
      };

      if (note) updateData.note = note;
      if (trackingNumber) updateData.trackingNumber = trackingNumber;

      await updateOrderStatus({
        id: orderData._id,
        data: updateData,
      }).unwrap();

      toast.success("Order status updated successfully");
      
      // Reset form
      setSelectedStatus("");
      setNote("");
      setTrackingNumber("");
    } catch (error: any) {
      toast.error(error?.data?.error || "Failed to update order status");
      console.error("Error updating order status:", error);
    }
  };

  // Don't show if order is already delivered or cancelled
  if (currentStatus === "DELIVERED" || currentStatus === "CANCELLED") {
    return null;
  }

  return (
    <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border rounded-2xl mt-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
          <Package className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Update Order Status</h2>
      </div>

      {/* Current Status */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600 mb-1">Current Status</p>
        <p className="text-lg font-semibold text-gray-900">{formatStatus(currentStatus)}</p>
      </div>

      {/* Status Selection */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            New Status <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-1 outline-gray-300"
            disabled={availableStatuses.length === 0}
          >
            <option value="">Select new status</option>
            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {/* Tracking Number (show when transitioning to OUT_FOR_DELIVERY) */}
        {selectedStatus === "OUT_FOR_DELIVERY" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tracking Number
            </label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        )}

        {/* Note */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Note (Optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add any additional notes about this status update"
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
          />
        </div>

        {/* Update Button */}
        <PrimaryButton
          type="Fill"
          title={isUpdating ? "Updating..." : "Update Status"}
          onClick={handleUpdateStatus}
          disabled={!selectedStatus || isUpdating || availableStatuses.length === 0}
          className="w-full cursor-pointer sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
        />
      </div>

      {/* No available statuses message */}
      {availableStatuses.length === 0 && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            No status updates available for this order at the moment.
          </p>
        </div>
      )}
    </div>
  );
}