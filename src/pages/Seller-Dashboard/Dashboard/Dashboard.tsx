import React, { useMemo } from 'react';
import { useGetVendorWalletQuery, useGetVendorSalesStatsQuery, useGetVendorMonthlySalesQuery } from '@/Redux/Features/payout/payoutApi';
import {
  useGetMyVendorOrdersQuery,
  useGetMyVendorOrderStatsQuery
} from '@/Redux/Features/Order/Order.api';

import {
  TrendingUp,
  ShoppingCart,
  Package,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  ArrowUpRight,
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useGetMyProductsQuery } from '@/Redux/Features/products/products.api';
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';
import { formatHumanReadableDate } from '@/utils/dateHelpers';

// Stats Component
const Stats: React.FC = () => {
  const { data: walletData, isLoading: walletLoading } = useGetVendorWalletQuery();
  const { data: orderStatsData, isLoading: orderStatsLoading } = useGetMyVendorOrderStatsQuery();
  const { data: salesStatsData, isLoading: _salesStatsLoading } = useGetVendorSalesStatsQuery({});
  const { data: productsData, isLoading: productsLoading } = useGetMyProductsQuery({});

  const wallet = walletData?.data;
  const orderStats = orderStatsData?.data;
  const salesStats = salesStatsData?.data;
  const products = productsData?.data || [];

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Helper to format currency
  const formatCurrency = (amount: number) => `${amount.toFixed(2)} ${currency}`;

  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(orderStats?.totalRevenue || 0),
      change: '+12.5%',
      isPositive: true,
      bgColor: 'from-blue-500 to-blue-600',
      loading: orderStatsLoading
    },
    {
      title: 'Total Orders',
      value: orderStats?.totalOrders || 0,
      change: '+8.2%',
      isPositive: true,
      bgColor: 'from-green-500 to-green-600',
      loading: orderStatsLoading
    },
    {
      title: 'Available Balance',
      value: formatCurrency(wallet?.availableBalance || 0),
      change: salesStats?.pendingEarnings ? `${formatCurrency(salesStats?.pendingEarnings)} pending` : 'No pending',
      isPositive: true,
      bgColor: 'from-purple-500 to-purple-600',
      loading: walletLoading
    },
    {
      title: 'Total Products',
      value: products.length,
      change: `${products.filter((p: any) => p.stock < 10).length} low stock`,
      isPositive: false,
      bgColor: 'from-orange-500 to-orange-600',
      loading: productsLoading
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div key={index} className={`bg-linear-to-br ${stat.bgColor} p-6 rounded-lg shadow-lg text-white`}>
          {stat.loading ? (
            <div className="animate-pulse">
              <div className="h-4 bg-white bg-opacity-30 rounded w-24 mb-2"></div>
              <div className="h-8 bg-white bg-opacity-30 rounded w-32 mb-2"></div>
              <div className="h-3 bg-white bg-opacity-30 rounded w-20"></div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white text-opacity-90 text-sm font-medium">{stat.title}</p>
              </div>
              <h3 className="text-3xl font-bold mb-2">{stat.value}</h3>
              <div className="flex items-center text-sm">
                {stat.isPositive ? (
                  <ArrowUpRight className="w-4 h-4 mr-1" />
                ) : (
                  <AlertTriangle className="w-4 h-4 mr-1" />
                )}
                <span className="text-white text-opacity-90">{stat.change}</span>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

// Recent Orders Component
const RecentOrders: React.FC = () => {
  const { data: ordersData, isLoading } = useGetMyVendorOrdersQuery({ status: '' });
  const orders = ordersData?.data || [];
  const recentOrders = orders.slice(0, 5);

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Helper to format currency
  const formatCurrency = (amount: number) => `${amount.toFixed(2)} ${currency}`;

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { bg: string; text: string; icon: any }> = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-3 h-3" /> },
      CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <CheckCircle className="w-3 h-3" /> },
      PREPARING_FOR_SHIPMENT: { bg: 'bg-purple-100', text: 'text-purple-800', icon: <Package className="w-3 h-3" /> },
      OUT_FOR_DELIVERY: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: <TrendingUp className="w-3 h-3" /> },
      DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-3 h-3" /> },
      CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="w-3 h-3" /> }
    };

    const config = configs[status] || configs.PENDING;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} flex items-center gap-1`}>
        {config.icon}
        {status.replace(/_/g, ' ')}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const configs: Record<string, { bg: string; text: string }> = {
      PAID: { bg: 'bg-green-100', text: 'text-green-800' },
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      FAILED: { bg: 'bg-red-100', text: 'text-red-800' }
    };

    const config = configs[status] || configs.PENDING;
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.text}`}>
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Recent Orders</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {recentOrders.map((order: any) => (
              <tr key={order._id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-sm font-medium text-gray-900">#{order.orderNumber}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{order.userId.name}</td>
                <td className="px-4 py-4 text-sm text-gray-500">
                  {formatHumanReadableDate(order.createdAt)}
                </td>
                <td className="px-4 py-4 text-sm font-semibold text-gray-900">
                  {formatCurrency(order?.totalPrice || 0)}
                </td>
                <td className="px-4 py-4 text-sm">
                  {getPaymentStatusBadge(order.paymentStatus)}
                </td>
                <td className="px-4 py-4 text-sm w-[30px]">
                  {getStatusBadge(order.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {recentOrders.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p>No orders yet</p>
        </div>
      )}
    </div>
  );
};


// Revenue Overview Component
const RevenueOverview: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { data: monthlySalesData, isLoading } = useGetVendorMonthlySalesQuery({ year: currentYear });
  const monthlySales = monthlySalesData?.data || [];

  const chartData = useMemo(() => {
    return monthlySales.map((item: any) => ({
      month: item.month.substring(0, 3),
      revenue: item.vendorEarnings,
      sales: item.totalSales,
      orders: item.totalOrders
    }));
  }, [monthlySales]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Revenue Overview ({currentYear})</h2>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-gray-600">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">Total Sales</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Your Revenue" />
          <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} name="Total Sales" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Sales Analytics Component
const SalesAnalytics: React.FC = () => {
  const { data: orderStatsData } = useGetMyVendorOrderStatsQuery();
  const orderStats = orderStatsData?.data;

  const pieData = useMemo(() => {
    if (!orderStats) return [];
    return [
      { name: 'Delivered', value: orderStats.delivered, color: '#10b981' },
      { name: 'Out for Delivery', value: orderStats.outForDelivery, color: '#3b82f6' },
      { name: 'Preparing', value: orderStats.preparingForShipment, color: '#8b5cf6' },
      { name: 'Confirmed', value: orderStats.confirmed, color: '#06b6d4' },
      { name: 'Pending', value: orderStats.pending, color: '#eab308' },
      { name: 'Cancelled', value: orderStats.cancelled, color: '#ef4444' }
    ].filter(item => item.value > 0);
  }, [orderStats]);

  const barData = useMemo(() => {
    if (!orderStats) return [];
    return [
      { status: 'Pending', count: orderStats.pending },
      { status: 'Confirmed', count: orderStats.confirmed },
      { status: 'Preparing', count: orderStats.preparingForShipment },
      { status: 'Out for Delivery', count: orderStats.outForDelivery },
      { status: 'Delivered', count: orderStats.delivered },
      { status: 'Cancelled', count: orderStats.cancelled }
    ];
  }, [orderStats]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie Chart */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Order Status Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent! * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Orders by Status</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Inventory Alerts Component
const InventoryAlerts: React.FC = () => {
  const { data: productsData, isLoading } = useGetMyProductsQuery({});
  const products = productsData?.data || [];

  const lowStockProducts = useMemo(() => {
    return products.filter((p: any) => p.stock < 10);
  }, [products]);

  const outOfStockProducts = useMemo(() => {
    return products.filter((p: any) => p.stock === 0);
  }, [products]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <AlertTriangle className="w-6 h-6 text-orange-500" />
        <h2 className="text-xl font-bold text-gray-800">Inventory Alerts</h2>
      </div>

      {/* Out of Stock */}
      {outOfStockProducts.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-red-600 mb-3 flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            Out of Stock ({outOfStockProducts.length})
          </h3>
          <div className="space-y-2">
            {outOfStockProducts.map((product: any) => (
              <div key={product._id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p className="font-semibold text-gray-900">{product.title}</p>
                  <p className="text-sm text-gray-600">SKU: {product.sku || 'N/A'}</p>
                </div>
                <span className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-sm font-semibold">
                  0 units
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Low Stock */}
      {lowStockProducts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-orange-600 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Low Stock ({lowStockProducts.length})
          </h3>
          <div className="space-y-2">
            {lowStockProducts.map((product: any) => (
              <div key={product._id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div>
                  <p className="font-semibold text-gray-900">{product.title}</p>
                  <p className="text-sm text-gray-600">SKU: {product.sku || 'N/A'}</p>
                </div>
                <span className="px-3 py-1 bg-orange-200 text-orange-800 rounded-full text-sm font-semibold">
                  {product.stock} units left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {lowStockProducts.length === 0 && outOfStockProducts.length === 0 && (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
          <p className="text-gray-600">All products are well stocked!</p>
        </div>
      )}
    </div>
  );
};

// Main Dashboard Component
const VendorDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 md:p-10 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Vendor Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your business overview</p>
        </div>
      </div>

      <Stats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3">
          <RecentOrders />
        </div>
      </div>

      <RevenueOverview />

      <SalesAnalytics />

      <InventoryAlerts />
    </div>
  );
};

export default VendorDashboard;