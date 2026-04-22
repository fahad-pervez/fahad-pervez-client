// ==================== OrderList.tsx ====================
import { useState, useMemo } from 'react';
import { Search, Package, Clock, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetAllOrdersByAdminAndVendorQuery } from '@/Redux/Features/Order/Order.api';
import OrderTable from '@/common/OrderTable';
import { Spinner } from '@/components/ui/spinner';
import React from 'react';

type TabType = 'all' | 'pending' | 'completed' | 'cancelled';

const OrderList = () => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch ALL orders without status filter
  const { data: allOrdersData, isLoading } = useGetAllOrdersByAdminAndVendorQuery({ status: "" });

  // Calculate dynamic stats from ALL orders
  const stats = useMemo(() => {
    const allOrders = allOrdersData?.data || [];
    
    return {
      all: allOrders.length,
      pending: allOrders.filter((o: any) => 
        ["CONFIRMED", "PENDING", "PREPARING_FOR_SHIPMENT"].includes(o.status?.toUpperCase())
      ).length,
      completed: allOrders.filter((o: any) => 
        o.status?.toUpperCase() === "DELIVERED"
      ).length,
      cancelled: allOrders.filter((o: any) => 
        o.status?.toUpperCase() === "CANCELLED"
      ).length,
    };
  }, [allOrdersData]);

  // Filter orders by active tab
  const tabFilteredOrders = useMemo(() => {
    const allOrders = allOrdersData?.data || [];
    
    switch (activeTab) {
      case 'pending':
        return allOrders.filter((o: any) => 
          ["CONFIRMED", "PENDING", "PREPARING_FOR_SHIPMENT"].includes(o.status?.toUpperCase())
        );
      case 'completed':
        return allOrders.filter((o: any) => 
          o.status?.toUpperCase() === "DELIVERED"
        );
      case 'cancelled':
        return allOrders.filter((o: any) => 
          o.status?.toUpperCase() === "CANCELLED"
        );
      default:
        return allOrders;
    }
  }, [allOrdersData, activeTab]);

  // Filter orders by search term
  const filteredOrders = useMemo(() => {
    if (!searchTerm.trim()) return tabFilteredOrders;
    
    const searchLower = searchTerm.toLowerCase();
    
    return tabFilteredOrders.filter((order: any) => {
      const orderId = (order.orderNumber || order._id || "").toLowerCase();
      const buyerName = (order.userId?.name || order.buyer?.name || "").toLowerCase();
      const sellerName = (order.products?.[0]?.productId?.userId?.name || order.seller?.name || "").toLowerCase();
      const orderStatus = (order.status || "").toLowerCase();
      
      return (
        orderId.includes(searchLower) ||
        buyerName.includes(searchLower) ||
        sellerName.includes(searchLower) ||
        orderStatus.includes(searchLower)
      );
    });
  }, [tabFilteredOrders, searchTerm]);

  // Pagination logic
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredOrders.slice(startIndex, endIndex);
  }, [filteredOrders, currentPage]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  // Reset to page 1 when filters change
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Orders', count: stats.all, icon: Package, color: 'blue' },
    { key: 'pending', label: 'Pending Orders', count: stats.pending, icon: Clock, color: 'orange' },
    { key: 'completed', label: 'Completed Orders', count: stats.completed, icon: CheckCircle, color: 'green' },
    { key: 'cancelled', label: 'Cancelled Orders', count: stats.cancelled, icon: XCircle, color: 'red' },
  ];

  const getColorClasses = (color: string, isActive: boolean) => {
    const colors: any = {
      blue: isActive ? 'bg-blue-50 text-blue-700 border-2 border-blue-600 shadow-md' : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50 hover:border-blue-300',
      orange: isActive ? 'bg-orange-50 text-orange-700 border-2 border-orange-600 shadow-md' : 'bg-white text-orange-600 border border-orange-200 hover:bg-orange-50 hover:border-orange-300',
      green: isActive ? 'bg-green-50 text-green-700 border-2 border-green-600 shadow-md' : 'bg-white text-green-600 border border-green-200 hover:bg-green-50 hover:border-green-300',
      red: isActive ? 'bg-red-50 text-red-700 border-2 border-red-600 shadow-md' : 'bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300',
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Orders</h1>
        <p className="text-gray-600 mb-8">Manage and track your orders efficiently</p>

        {/* Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            
            return (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key as TabType)}
                className={`bg-white rounded-xl shadow-sm border p-6 transition-all text-left cursor-pointer ${getColorClasses(
                  tab.color,
                  isActive
                )}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center border ${
                      isActive ? 'bg-white/20 border-white/30' : ''
                    }`}
                  >
                    <Icon size={24} />
                  </div>
                  <span className="text-2xl font-bold">{tab.count}</span>
                </div>
                <p className="text-sm font-medium">{tab.label}</p>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                size={20}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search by order ID, buyer, seller, or status..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => handleSearchChange('')}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Clear Search
              </button>
            )}
          </div>
          
          {/* Search Results Info */}
          {searchTerm && (
            <div className="mt-4 text-sm text-gray-600">
              Found {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''} matching "{searchTerm}"
            </div>
          )}
        </div>

        {/* Orders Table */}
        <OrderTable data={paginatedOrders} />

        {/* Pagination */}
        {filteredOrders.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Pagination Info */}
              <div className="text-sm text-gray-600">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of{' '}
                {filteredOrders.length} orders
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg border transition-colors ${
                    currentPage === 1
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <ChevronLeft size={20} />
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Show first page, last page, current page, and pages around current
                      return (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      );
                    })
                    .map((page, index, array) => {
                      // Add ellipsis if there's a gap
                      const prevPage = array[index - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && (
                            <span className="px-3 py-2 text-gray-400">...</span>
                          )}
                          <button
                            onClick={() => handlePageChange(page)}
                            className={`px-4 py-2 rounded-lg border transition-colors ${
                              currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg border transition-colors ${
                    currentPage === totalPages
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* No Results Message */}
        {filteredOrders.length === 0 && !isLoading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <Search size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No orders found
            </h3>
            <p className="text-gray-500">
              {searchTerm
                ? `No orders match your search "${searchTerm}"`
                : "There are no orders to display"}
            </p>
            {searchTerm && (
              <button
                onClick={() => handleSearchChange('')}
                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderList;