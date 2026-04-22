import OrderTable from "@/common/OrderTable";
import OrderTabs from "../components/MyOrders/OrderTabs";
import Pagination from "../components/MyOrders/Pagination";
import { useGetMyOrdersQuery } from "@/Redux/Features/Order/Order.api";
import { Spinner } from "@/components/ui/spinner";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";

const MyOrders = () => {
  const [status, setStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  // Fetch all orders with status filter
  const { data, isLoading } = useGetMyOrdersQuery({ status });

  // Client-side filtering and pagination
  const { paginatedOrders, totalOrders, totalPages } = useMemo(() => {
    if (!data?.data) {
      return { paginatedOrders: [], totalOrders: 0, totalPages: 0 };
    }

    // Filter by search query (searches order ID, seller name, seller store, status)
    let filtered = data.data;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((order: any) => {
        const orderNumber = (order.orderNumber || order._id || "").toLowerCase();
        const sellerName = (order.products?.[0]?.productId?.userId?.name || order.seller?.name || "").toLowerCase();
        const sellerStore = (order.products?.[0]?.productId?.userId?.storeName || order.seller?.storeName || "").toLowerCase();
        const orderStatus = (order.status || "").toLowerCase();

        return (
          orderNumber.includes(query) ||
          sellerName.includes(query) ||
          sellerStore.includes(query) ||
          orderStatus.includes(query)
        );
      });
    }

    const total = filtered.length;
    const pages = Math.ceil(total / ordersPerPage);
    
    // Paginate
    const startIndex = (currentPage - 1) * ordersPerPage;
    const paginated = filtered.slice(startIndex, startIndex + ordersPerPage);

    return {
      paginatedOrders: paginated,
      totalOrders: total,
      totalPages: pages
    };
  }, [data, searchQuery, currentPage, ordersPerPage]);

  if (isLoading) {
    return (
      <div className="min-h-screen py-4 xs:py-5 sm:py-6 lg:py-8 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 xs:py-5 sm:py-6 lg:py-8">
      <div className="mx-auto px-3 xs:px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-6 xs:mb-7 sm:mb-8 lg:mb-10">
          <h1 className="text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            My Orders
          </h1>
          <p className="text-sm xs:text-base text-gray-600">
            Manage and track your orders
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-lg xs:rounded-xl shadow-xs xs:shadow-sm sm:shadow-md border border-gray-200 overflow-hidden">
          {/* Tabs Section */}
          <div className="border-b border-gray-200">
            <OrderTabs setStatus={setStatus} status={status} />
          </div>

          {/* Search Bar */}
          <div className="border-b border-gray-200 bg-white p-4 xs:p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row gap-3 xs:gap-4">
              <div className="flex-1 relative">
                <Search
                  size={20}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search by order ID, seller name, or status..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to first page on search
                  }}
                  className="w-full pl-10 pr-4 py-2.5 xs:py-3 border border-gray-300 rounded-lg xs:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm xs:text-base"
                />
              </div>
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  className="px-3 xs:px-4 py-2.5 xs:py-3 bg-gray-100 text-gray-700 rounded-lg xs:rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm xs:text-base whitespace-nowrap"
                >
                  Clear Search
                </button>
              )}
            </div>

            {/* Search Results Info */}
            {searchQuery && (
              <div className="mt-3 text-xs xs:text-sm text-gray-600">
                Found {totalOrders} order{totalOrders !== 1 ? "s" : ""} matching "{searchQuery}"
              </div>
            )}
          </div>

          {/* Table Section */}
          <div className="overflow-hidden px-5 py-5">
            {paginatedOrders.length > 0 ? (
              <OrderTable data={paginatedOrders} />
            ) : (
              <div className="p-6 xs:p-8 sm:p-12 text-center">
                <Search size={40} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-base xs:text-lg font-semibold text-gray-900 mb-2">
                  No orders found
                </h3>
                <p className="text-sm xs:text-base text-gray-500">
                  {searchQuery
                    ? `No orders match your search "${searchQuery}"`
                    : "You haven't placed any orders yet"}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm xs:text-base"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Pagination Section */}
          {totalOrders > 0 && (
            <div className="border-t border-gray-200 bg-white p-3 xs:p-4 sm:p-5 lg:p-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalOrders={totalOrders}
                ordersPerPage={ordersPerPage}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>

        {/* Mobile Action Buttons */}
        <div className="lg:hidden fixed bottom-4 left-0 right-0 px-3 xs:px-4 z-10">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 flex gap-2">
            <button className="flex-1 bg-blue-600 text-white py-2.5 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors active:scale-95">
              Filter Orders
            </button>
            <button className="flex-1 border border-gray-300 text-gray-700 py-2.5 px-4 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors active:scale-95">
              Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyOrders;