import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, ShoppingBag, Users, Package, XCircle } from "lucide-react";
import {
  useGetOrderStatsAdminQuery,
  useGetRecentOrdersAdminAndVendorQuery,
} from "@/Redux/Features/Order/Order.api";
import { getUserCountry } from "@/utils/currencyHelper";
import { COUNTRY_CURRENCY_MAP } from "@/utils/countryCurrencyMap";

// --- TYPESCRIPT INTERFACES ---

interface Stat {
  title: string;
  value: string;
  percentage: string;
  isPositive: boolean;
  icon: React.ReactNode;
}

interface Activity {
  type: "Order" | "User" | "Product";
  description: string;
  user: string;
  amount: string;
  status: "Pending" | "Active" | "Updated";
  time: string;
}

interface SalesTrend {
  name: string;
  sales: number;
}

// --- COMPONENTS ---

const StatCard: React.FC<Stat> = ({
  title,
  value,
  percentage,
  isPositive,
  icon,
}) => {
  const color = isPositive
    ? "text-green-600 bg-green-100"
    : "text-red-600 bg-red-100";
  const arrowIcon = isPositive ? (
    <TrendingUp className="w-4 h-4 mr-1" />
  ) : (
    <XCircle className="w-4 h-4 mr-1" />
  );

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg transition duration-300 hover:shadow-xl border border-gray-100 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <div className="text-sm font-medium text-gray-500">{title}</div>
        <div className="p-2 rounded-full bg-gray-100">{icon}</div>
      </div>
      <div className="text-3xl font-extrabold text-gray-900 mb-2">{value}</div>
      <div className="flex items-center">
        <div
          className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}
        >
          {arrowIcon}
          {percentage}
        </div>
        <span className="text-xs text-gray-400 ml-2">vs last month</span>
      </div>
    </div>
  );
};

const SalesTrendsChart: React.FC<{ data: SalesTrend[] }> = ({ data }) => {
  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || "BHD";

  const formatYAxis = (tick: number) => `${currency} ${tick}k`;

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-80">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Sales Trends (Last 7 Days)
      </h2>
      <div className="h-full -mt-4">
        <ResponsiveContainer width="100%" height="95%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: "#e2e8f0" }}
              style={{ fontSize: "12px" }}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tickLine={false}
              axisLine={false}
              style={{ fontSize: "12px" }}
            />
            <Tooltip
              formatter={(value) => [`${currency} ${value}k`, "Sales"]}
              labelFormatter={(label) => `Day: ${label}`}
              contentStyle={{
                backgroundColor: "#fff",
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                fontSize: "12px",
                padding: "8px",
              }}
            />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ stroke: "#3b82f6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const OrderStatusOverview: React.FC<{
  statusData: Array<{ name: string; value: number; color: string }>;
}> = ({ statusData }) => {
  const maxValue = Math.max(...statusData.map((item) => item.value), 1);

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-full flex flex-col">
      <h2 className="text-xl font-semibold text-gray-800 mb-8">
        Order Status Overview
      </h2>
      <div className="space-y-6 grow pt-2">
        {statusData.map((item, index) => (
          <div key={index} className="flex items-center">
            <div className="w-32 text-sm text-gray-600 font-medium shrink-0">
              {item.name}
            </div>
            <div className="grow ml-4 relative">
              <div className="h-5 rounded-full overflow-hidden bg-gray-200">
                <div
                  className={`h-full ${item.color} transition-all duration-700 ease-out`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                ></div>
              </div>
              <span className="absolute right-0 text-sm font-bold text-gray-700 min-w-8 text-right">
                {item.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RecentActivityTable: React.FC<{ activities: Activity[] }> = ({
  activities,
}) => {
  const getStatusClasses = (status: Activity["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Active":
        return "bg-green-100 text-green-800";
      case "Updated":
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getTypeClasses = (type: Activity["type"]) => {
    switch (type) {
      case "Order":
        return "bg-green-100 text-green-800";
      case "User":
        return "bg-blue-100 text-blue-800";
      case "Product":
      default:
        return "bg-purple-100 text-purple-800";
    }
  };

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-lg border border-gray-100 overflow-x-auto">
        <div className="p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Recent Activity
          </h2>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {["Type", "Description", "User", "Amount", "Status", "Time"].map(
                (header) => (
                  <th
                    key={header}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activities.map((activity, index) => (
              <tr
                key={index}
                className="hover:bg-gray-50 transition duration-150"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeClasses(activity.type)}`}
                  >
                    {activity.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {activity.description}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {activity.user}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">
                  {activity.amount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(activity.status)}`}
                  >
                    {activity.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {activity.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        <h2 className="text-2xl font-semibold text-gray-800 sm:col-span-2">
          Recent Activity
        </h2>
        {activities.map((activity, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 space-y-3"
          >
            <div className="flex justify-between items-start">
              <span
                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeClasses(activity.type)}`}
              >
                {activity.type}
              </span>
              <span className="text-xs text-gray-500">{activity.time}</span>
            </div>
            <p className="text-sm font-medium text-gray-900">
              {activity.description}
            </p>
            <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm">
              <span className="text-gray-500">{activity.user}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-700">
                  {activity.amount}
                </span>
                <span
                  className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(activity.status)}`}
                >
                  {activity.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

// --- MAIN DASHBOARD COMPONENT ---

const App: React.FC = () => {
  // API calls
  const {
    data: orderStatsData,
    isLoading: statsLoading,
    isError: statsError,
  } = useGetOrderStatsAdminQuery();
  console.log(orderStatsData);
  const {
    data: recentOrdersData,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useGetRecentOrdersAdminAndVendorQuery({});

  const isLoading = statsLoading || ordersLoading;
  const hasError = statsError || ordersError;

  // Transform API data
  const statsData: Stat[] = useMemo(() => {
    if (!orderStatsData?.data) return [];

    const stats = orderStatsData.data;
    const userCountry = getUserCountry();
    const currency = COUNTRY_CURRENCY_MAP[userCountry] || "BHD";

    const totalRevenuePercentage = stats?.percentage?.totalRevenue;
    const totalOrdersPercentage = stats?.percentage?.totalOrders;
    const averageOrderValuePercentage = stats?.percentage?.averageOrderValue;

    return [
      {
        title: "Total Sales",
        value: `${currency} ${(stats.totalRevenue || 0).toLocaleString()}`,
        percentage:
          totalRevenuePercentage === null ||
          totalRevenuePercentage === undefined
            ? "N/A"
            : `${totalRevenuePercentage}%`,
        isPositive: (totalRevenuePercentage ?? 0) >= 0,
        icon: <TrendingUp className="w-6 h-6 text-blue-500" />,
      },
      {
        title: "Total Orders",
        value: (stats.totalOrders || 0).toLocaleString(),
        percentage:
          totalOrdersPercentage === null || totalOrdersPercentage === undefined
            ? "N/A"
            : `${totalOrdersPercentage}%`,
        isPositive: (totalOrdersPercentage ?? 0) >= 0,
        icon: <ShoppingBag className="w-6 h-6 text-green-500" />,
      },
      {
        title: "Total Users",
        value: (stats.totalUsers || 0).toLocaleString(),
        percentage:
          stats?.percentage?.totalUsers === null ||
          stats?.percentage?.totalUsers === undefined
            ? "N/A"
            : `${stats.percentage.totalUsers}%`,
        isPositive: (stats?.percentage?.totalUsers ?? 0) >= 0,
        icon: <Users className="w-6 h-6 text-yellow-500" />,
      },
      {
        title: "Avg Order Value",
        value: `${currency} ${(stats.averageOrderValue || 0).toFixed(2)}`,
        percentage:
          averageOrderValuePercentage === null ||
          averageOrderValuePercentage === undefined
            ? "N/A"
            : `${averageOrderValuePercentage}%`,
        isPositive: (averageOrderValuePercentage ?? 0) >= 0,
        icon: <Package className="w-6 h-6 text-indigo-500" />,
      },
    ];
  }, [orderStatsData]);

  const salesTrendsData: SalesTrend[] = useMemo(() => {
    if (!recentOrdersData?.data) {
      return [
        { name: "Mon", sales: 0 },
        { name: "Tue", sales: 0 },
        { name: "Wed", sales: 0 },
        { name: "Thu", sales: 0 },
        { name: "Fri", sales: 0 },
        { name: "Sat", sales: 0 },
        { name: "Sun", sales: 0 },
      ];
    }

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return last7Days.map((date) => {
      const dayOrders = recentOrdersData.data.filter((order: any) => {
        const orderDate = new Date(order.createdAt || order.orderDate);
        return orderDate.toDateString() === date.toDateString();
      });

      const totalSales = dayOrders.reduce(
        (sum: number, order: any) =>
          sum + (order.totalPrice || order.totalAmount || 0),
        0,
      );

      return {
        name: dayNames[date.getDay()],
        sales: Math.round(totalSales / 1000),
      };
    });
  }, [recentOrdersData]);

  const orderStatusData = useMemo(() => {
    if (!orderStatsData?.data) return [];

    const stats = orderStatsData.data;

    return [
      { name: "Pending", value: stats.pending || 0, color: "bg-yellow-500" },
      {
        name: "Confirmed",
        value: stats.confirmed || 0,
        color: "bg-indigo-500",
      },
      {
        name: "Preparing",
        value: stats.preparingForShipment || 0,
        color: "bg-blue-500",
      },
      {
        name: "Out for Delivery",
        value: stats.outForDelivery || 0,
        color: "bg-cyan-500",
      },
      { name: "Delivered", value: stats.delivered || 0, color: "bg-green-500" },
      { name: "Cancelled", value: stats.cancelled || 0, color: "bg-gray-400" },
    ];
  }, [orderStatsData]);

  const recentActivities: Activity[] = useMemo(() => {
    if (!recentOrdersData?.data) return [];

    const userCountry = getUserCountry();
    const currency = COUNTRY_CURRENCY_MAP[userCountry] || "BHD";

    return recentOrdersData.data.slice(0, 5).map((order: any) => {
      const date = new Date(order.createdAt || order.orderDate);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      let timeAgo = "";
      if (diffDays > 0)
        timeAgo = `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
      else if (diffHours > 0)
        timeAgo = `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
      else timeAgo = `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;

      const getStatus = (orderStatus: string): Activity["status"] => {
        if (orderStatus === "PENDING") return "Pending";
        if (orderStatus === "DELIVERED") return "Active";
        return "Updated";
      };

      return {
        type: "Order" as const,
        description: `Order ${order.orderNumber || order._id}`,
        user:
          order.userId?.email ||
          order.userId?.fullName ||
          order.fullName ||
          "N/A",
        amount: `${currency} ${(order.totalPrice || order.totalAmount || 0).toFixed(2)}`,
        status: getStatus(order.status),
        time: timeAgo,
      };
    });
  }, [recentOrdersData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <p className="text-xl font-semibold text-gray-900 mb-2">
            Error Loading Dashboard
          </p>
          <p className="text-gray-600">
            Unable to fetch data. Please try again.
          </p>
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
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="text-base text-gray-500 mt-1">
          Key metrics and recent activity for your store.
        </p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-3">
          <SalesTrendsChart data={salesTrendsData} />
        </div>
      </div>

      {/* Order Status Overview */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        <div className="h-auto md:h-[400px]">
          <OrderStatusOverview statusData={orderStatusData} />
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="mt-8">
        <RecentActivityTable activities={recentActivities} />
      </div>
    </div>
  );
};

export default App;
