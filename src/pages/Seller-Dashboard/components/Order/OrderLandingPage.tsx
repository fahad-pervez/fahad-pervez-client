import OrderSearchBar from "@/common/OrderSearchBar";
import OrderTable from "@/common/OrderTable";
import OrderTabs from "@/common/OrderTabs";
import Statistics from "@/common/Statistics";
import { Spinner } from "@/components/ui/spinner";
import { useGetMyVendorOrdersQuery } from "@/Redux/Features/Order/Order.api";
import { Order } from "@/types/OrderTypes";
import OrderCardData from "@/utils/SellerDashboardData/OrderCardData.json";
import { useState, useMemo } from "react";

const OrderLandingPage = () => {
  const [status, setStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data, isLoading } = useGetMyVendorOrdersQuery({
    status,
  });

  // Filter orders based on search term
  const filteredOrders = useMemo(() => {
    if (!data?.data) return [];
    
    const orders: Order[] = data.data;
    
    if (!searchTerm.trim()) return orders;

    const searchLower = searchTerm.toLowerCase().trim();

    return orders.filter((order) => {
      // Search by order number
      if (order.orderNumber?.toLowerCase().includes(searchLower)) {
        return true;
      }

      // Search by customer name
      if (order.shippingAddress?.fullName?.toLowerCase().includes(searchLower)) {
        return true;
      }

      // Search by customer phone
      if (order.shippingAddress?.mobileNumber?.includes(searchLower)) {
        return true;
      }

      // Search by status
      if (order.status?.toLowerCase().includes(searchLower)) {
        return true;
      }

      // Search by payment status
      if (order.paymentStatus?.toLowerCase().includes(searchLower)) {
        return true;
      }

      // Search by product names
      if (order.products?.some((product: any) => 
        product.productId?.productName?.toLowerCase().includes(searchLower)
      )) {
        return true;
      }

      return false;
    });
  }, [data?.data, searchTerm]);

  if (isLoading) return <Spinner />;

  const allOrders: Order[] = data?.data || [];

  // --- Dynamic Order Counts (based on all orders, not filtered) ---
  const allCount = data?.count || 0;
  const pendingCount = allOrders.filter((order) => order.status === "PENDING").length;
  const completeCount = allOrders.filter((order) => order.status === "DELIVERED").length;
  const cancelCount = allOrders.filter((order) => order.status === "CANCELLED").length;

  // --- Merge Dynamic Values into Static Data ---
  const orderCardData = OrderCardData.map((item) => {
    switch (item.id) {
      case "allCount":
        return { ...item, value: allCount };
      case "pendingCount":
        return { ...item, value: pendingCount };
      case "completeCount":
        return { ...item, value: completeCount };
      case "cancelCount":
        return { ...item, value: cancelCount };
      default:
        return item;
    }
  });

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  return (
    <div className="space-y-10">
      <Statistics items={orderCardData} />
      <OrderTabs setStatus={setStatus} status={status} />
      <OrderSearchBar 
        tableType="filter" 
        onSearch={handleSearch}
      />
      <OrderTable data={filteredOrders} />
      
      {/* Show message if no results found */}
      {searchTerm && filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No orders found matching "{searchTerm}"
          </p>
          <button
            onClick={() => setSearchTerm("")}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderLandingPage;