import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Download } from 'lucide-react';
import { 
  useGetOrderStatsAdminQuery,
  useGetAllOrdersByAdminAndVendorQuery,
  useGetRecentOrdersAdminAndVendorQuery
} from '@/Redux/Features/Order/Order.api';

// Types
interface StatCardProps {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, change, isPositive }) => (
  <div className="bg-white rounded-lg p-6 border border-gray-200 min-w-[180px] shrink-0">
    <p className="text-sm text-gray-600 mb-2">{label}</p>
    <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
    <div className="flex items-center gap-1">
      {isPositive ? (
        <TrendingUp size={16} className="text-green-600" />
      ) : (
        <TrendingDown size={16} className="text-red-600" />
      )}
      <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {change}
      </span>
    </div>
  </div>
);

const StatsCards: React.FC<{ stats: StatCardProps[] }> = ({ stats }) => (
  <div className="py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
    {stats.map((stat, idx) => (
      <StatCard key={idx} {...stat} />
    ))}
  </div>
);


const OrderSummary = ({ data }: any) => (
  <div className="bg-white rounded-lg overflow-hidden">
    <h2 className="text-xl font-bold text-gray-900 px-6 py-4">Order Summary</h2>
    <div className="p-4 md:p-6 overflow-x-auto">
      <table className="w-full min-w-[400px]">
        <thead>
          <tr className="bg-gray-100">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Count</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Percentage</th>
          </tr>
        </thead>
        <tbody>
          {data.map((order: any, idx: any) => (
            <tr key={idx} className="border-t border-gray-100">
              <td className="py-4 px-4">
                <span className={`inline-block px-3 py-1 rounded-md text-sm font-medium ${order.color}`}>
                  {order.status}
                </span>
              </td>
              <td className="py-4 px-4 text-sm text-gray-900">{order.count}</td>
              <td className="py-4 px-4 text-sm text-gray-900">{order.percentage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const RevenueOverview = ({ data }: any) => (
  <div className="bg-white rounded-lg overflow-hidden">
    <h2 className="text-xl font-bold text-gray-900 px-6 py-4 border-b border-gray-200">
      Revenue Overview
    </h2>
    <div className="p-6 space-y-4">
      {data.map((item: any, idx: any) => (
        <div key={idx} className="flex justify-between items-center">
          <span className="text-sm text-gray-600">{item.label}</span>
          <span className="text-lg font-semibold text-gray-900">{item.value}</span>
        </div>
      ))}
    </div>
  </div>
);

const RecentOrdersTable = ({ data }: any) => (
  <div className="py-6">
    <div className="bg-white rounded-lg p-8 overflow-hidden">
      <h2 className="text-xl font-bold text-gray-700 px-4 md:px-6 py-4">
        Recent Orders
      </h2>
      <div className="p-4 md:p-6 overflow-x-auto">
        <table className="w-full min-w-[500px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Order Number</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.map((order: any, idx: any) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-4 px-4 text-sm text-gray-900 font-medium">{order.orderNumber}</td>
                <td className="py-4 px-4 text-sm text-gray-600">{order.customer}</td>
                <td className="py-4 px-4 text-sm text-gray-600">{order.date}</td>
                <td className="py-4 px-4">
                  <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${order.statusColor}`}>
                    {order.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-sm text-gray-900">{order.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const SalesReportsDashboard = () => {
  const [dateRange, _setDateRange] = useState('Last 7 Days');
  const [orderStatus, _setOrderStatus] = useState('');
  const [category, _setCategory] = useState('All Category');

  // API calls - using ADMIN endpoints
  const { data: orderStatsData, isLoading: statsLoading, isError: statsError } = useGetOrderStatsAdminQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  
  const { data: _allOrdersData, isLoading: ordersLoading, isError: ordersError } = useGetAllOrdersByAdminAndVendorQuery({ 
    status: orderStatus || undefined
  });
  
  const { data: recentOrdersData, isLoading: recentLoading, isError: recentError } = useGetRecentOrdersAdminAndVendorQuery({});

  const isLoading = statsLoading || ordersLoading || recentLoading;
  const hasError = statsError || ordersError || recentError;

  const formatPercentage = (value: number | null | undefined) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'N/A';
    }

    return `${value}%`;
  };

  // Transform API data to component format
  const statsCards = useMemo(() => {
    if (!orderStatsData?.data) return [];
    
    const stats = orderStatsData.data;
    const totalOrders = stats.totalOrders || 0;
    const pendingShare =
      totalOrders > 0 ? Number(((stats.pending || 0) / totalOrders * 100).toFixed(2)) : null;
    const deliveredShare =
      totalOrders > 0 ? Number(((stats.delivered || 0) / totalOrders * 100).toFixed(2)) : null;
    
    return [
      { 
        label: 'Total Sales', 
        value: `BHD ${(stats.totalRevenue || 0).toLocaleString()}`, 
        change: formatPercentage(stats.percentage?.totalRevenue),
        isPositive: (stats.percentage?.totalRevenue ?? 0) >= 0,
      },
      { 
        label: 'Total Orders', 
        value: (stats.totalOrders || 0).toLocaleString(), 
        change: formatPercentage(stats.percentage?.totalOrders),
        isPositive: (stats.percentage?.totalOrders ?? 0) >= 0,
      },
      { 
        label: 'Avg. Order Value', 
        value: `BHD ${(stats.averageOrderValue || 0).toFixed(2)}`, 
        change: formatPercentage(stats.percentage?.averageOrderValue),
        isPositive: (stats.percentage?.averageOrderValue ?? 0) >= 0,
      },
      { 
        label: 'Pending Orders', 
        value: (stats.pending || 0).toLocaleString(), 
        change: formatPercentage(pendingShare),
        isPositive: (pendingShare ?? 0) >= 0,
      },
      { 
        label: 'Delivered Orders', 
        value: (stats.delivered || 0).toLocaleString(), 
        change: formatPercentage(deliveredShare),
        isPositive: (deliveredShare ?? 0) >= 0,
      },
    ];
  }, [orderStatsData]);

  const orderSummary = useMemo(() => {
    if (!orderStatsData?.data) return [];
    
    const stats = orderStatsData.data;
    const total = stats.totalOrders || 1;
    
    const statusConfig = [
      { key: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
      { key: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
      { key: 'preparingForShipment', label: 'Preparing for Shipment', color: 'bg-orange-100 text-orange-700' },
      { key: 'outForDelivery', label: 'Out for Delivery', color: 'bg-cyan-100 text-cyan-700' },
      { key: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-700' },
      { key: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
    ];
    
    return statusConfig.map(config => ({
      status: config.label,
      count: (stats[config.key as keyof typeof stats] as number) || 0,
      percentage: `${Math.round((((stats[config.key as keyof typeof stats] as number) || 0) / total) * 100)}%`,
      color: config.color,
    }));
  }, [orderStatsData]);

  const revenueOverview = useMemo(() => {
    if (!orderStatsData?.data) return [];
    
    const stats = orderStatsData.data;
    
    return [
      { label: 'Total Revenue', value: `BHD ${(stats.totalRevenue || 0).toLocaleString()}` },
      { label: 'Pending Revenue', value: `BHD ${((stats.pending || 0) * (stats.averageOrderValue || 0)).toLocaleString()}` },
      { label: 'Completed Revenue', value: `BHD ${((stats.delivered || 0) * (stats.averageOrderValue || 0)).toLocaleString()}` },
      { label: 'Average Order Value', value: `BHD ${(stats.averageOrderValue || 0).toFixed(2)}` },
    ];
  }, [orderStatsData]);

  const recentOrders = useMemo(() => {
    if (!recentOrdersData?.data) return [];
    
    const getStatusColor = (status: string) => {
      const colors: Record<string, string> = {
        PENDING: 'bg-yellow-100 text-yellow-700',
        CONFIRMED: 'bg-blue-100 text-blue-700',
        PREPARING_FOR_SHIPMENT: 'bg-orange-100 text-orange-700',
        OUT_FOR_DELIVERY: 'bg-cyan-100 text-cyan-700',
        DELIVERED: 'bg-green-100 text-green-700',
        CANCELLED: 'bg-red-100 text-red-700',
      };
      return colors[status] || 'bg-gray-100 text-gray-700';
    };
    
    return recentOrdersData.data.slice(0, 10).map((order: any) => {
      const date = new Date(order.createdAt || order.orderDate);
      
      return {
        orderNumber: order.orderNumber || order._id,
        customer: order.userId?.fullName || order.fullName || 'N/A',
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: order.status?.replace(/_/g, ' ') || 'Unknown',
        statusColor: getStatusColor(order.status),
        amount: `BHD ${(order.totalPrice || order.totalAmount || 0).toLocaleString()}`,
      };
    });
  }, [recentOrdersData]);

  const handleExport = () => {
    const exportData = {
      stats: statsCards,
      orderSummary,
      revenue: revenueOverview,
      orders: recentOrders,
      exportDate: new Date().toISOString(),
      filters: { dateRange, orderStatus, category }
    };
    
    console.log('Exporting data:', exportData);
    
    // Create CSV content
    const csv = [
      'Sales Report Export',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'Statistics',
      'Label,Value,Change',
      ...statsCards.map(stat => `${stat.label},${stat.value},${stat.change}%`),
      '',
      'Order Summary',
      'Status,Count,Percentage',
      ...orderSummary.map(order => `${order.status},${order.count},${order.percentage}`),
      '',
      'Recent Orders',
      'Order Number,Customer,Date,Status,Amount',
      ...recentOrders.map((order : any) => `${order.orderNumber},${order.customer},${order.date},${order.status},${order.amount}`)
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };


  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 md:px-8 lg:px-12 py-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 md:px-8 lg:px-12 py-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <p className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</p>
          <p className="text-gray-600">Unable to fetch admin data. Please check your permissions.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 md:px-8 lg:px-12 py-6">
      {/* Header */}
      <div className="w-full py-3 px-4 md:px-0 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sales & Reports (Admin)</h2>
            <p className="mt-1 text-sm text-gray-600">Monitor sales performance and generate reports</p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 md:px-8 py-2 border border-gray-300 rounded-md text-sm font-medium transition-colors w-full md:w-auto"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={statsCards} />

      {/* Order Summary & Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <OrderSummary data={orderSummary} />
        <RevenueOverview data={revenueOverview} />
      </div>

      {/* Recent Orders */}
      <RecentOrdersTable data={recentOrders} />
    </div>
  );
};

export default SalesReportsDashboard;
