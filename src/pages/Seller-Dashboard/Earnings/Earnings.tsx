import React, { useState, useMemo } from 'react';
import { useGetVendorWalletQuery, useGetVendorSalesStatsQuery, useGetVendorMonthlySalesQuery, useGetVendorPayoutRequestsQuery, useCreatePayoutRequestMutation, PayoutMethod, PayoutStatus, ICreatePayoutRequest } from '@/Redux/Features/payout/payoutApi';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DollarSign, TrendingUp, Clock, CheckCircle, AlertCircle, ArrowUpRight, X } from 'lucide-react';
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';
import { formatHumanReadableDate } from '@/utils/dateHelpers';

// Payment Method Form Component
const PayoutRequestModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  currency: string;
}> = ({ isOpen, onClose, availableBalance, currency }) => {
  const [createPayout, { isLoading }] = useCreatePayoutRequestMutation();
  const [formData, setFormData] = useState<ICreatePayoutRequest>({
    requestedAmount: 0,
    payoutMethod: PayoutMethod.BANK_TRANSFER,
    bankDetails: {
      accountHolderName: '',
      accountNumber: '',
      bankName: '',
      bankCode: '',
      swiftCode: '',
      iban: ''
    },
    notes: ''
  });

  const handleSubmit = async () => {
    if (formData.requestedAmount <= 0 || formData.requestedAmount > availableBalance) {
      alert('Invalid amount');
      return;
    }

    try {
      await createPayout(formData).unwrap();
      alert('Payout request created successfully!');
      onClose();
      setFormData({
        requestedAmount: 0,
        payoutMethod: PayoutMethod.BANK_TRANSFER,
        bankDetails: {
          accountHolderName: '',
          accountNumber: '',
          bankName: '',
          bankCode: '',
          swiftCode: '',
          iban: ''
        },
        notes: ''
      });
    } catch (error: any) {
      alert(error?.data?.error || 'Failed to create payout request');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Request Payout</h2>
            <button onClick={onClose} className="text-gray-500 cursor-pointer hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Available Balance</p>
            <p className="text-3xl font-bold text-blue-600">{availableBalance?.toFixed(2)} {currency}</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount to Withdraw ({currency}) *
              </label>
              <input
                type="number"
                step="0.001"
                max={availableBalance}
                value={formData.requestedAmount || ''}
                onChange={(e) => setFormData({ ...formData, requestedAmount: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payout Method *
              </label>
              <select
                value={formData.payoutMethod}
                onChange={(e) => setFormData({ ...formData, payoutMethod: e.target.value as PayoutMethod })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={PayoutMethod.BANK_TRANSFER}>Bank Transfer</option>
                <option value={PayoutMethod.PAYPAL}>PayPal</option>
                <option value={PayoutMethod.STRIPE}>Stripe</option>
              </select>
            </div>

            {formData.payoutMethod === PayoutMethod.BANK_TRANSFER && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Holder Name *
                  </label>
                  <input
                    type="text"
                    value={formData.bankDetails?.accountHolderName || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      bankDetails: { ...formData.bankDetails!, accountHolderName: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Number *
                  </label>
                  <input
                    type="text"
                    value={formData.bankDetails?.accountNumber || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      bankDetails: { ...formData.bankDetails!, accountNumber: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    value={formData.bankDetails?.bankName || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      bankDetails: { ...formData.bankDetails!, bankName: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IBAN (optional)
                    </label>
                    <input
                      type="text"
                      value={formData.bankDetails?.iban || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankDetails: { ...formData.bankDetails!, iban: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SWIFT Code (optional)
                    </label>
                    <input
                      type="text"
                      value={formData.bankDetails?.swiftCode || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankDetails: { ...formData.bankDetails!, swiftCode: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </>
            )}

            {formData.payoutMethod === PayoutMethod.PAYPAL && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PayPal Email *
                </label>
                <input
                  type="email"
                  value={formData.paypalEmail || ''}
                  onChange={(e) => setFormData({ ...formData, paypalEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}

            {formData.payoutMethod === PayoutMethod.STRIPE && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stripe Account ID *
                </label>
                <input
                  type="text"
                  value={formData.stripeAccountId || ''}
                  onChange={(e) => setFormData({ ...formData, stripeAccountId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 cursor-pointer border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isLoading || formData.requestedAmount <= 0 || formData.requestedAmount > availableBalance}
                className="flex-1 cursor-pointer px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Processing...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Status Badge Component
const StatusBadge: React.FC<{ status: PayoutStatus }> = ({ status }) => {
  const configs = {
    [PayoutStatus.PENDING]: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
    [PayoutStatus.APPROVED]: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Approved' },
    [PayoutStatus.PROCESSING]: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Processing' },
    [PayoutStatus.COMPLETED]: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
    [PayoutStatus.REJECTED]: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
    [PayoutStatus.FAILED]: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
  };

  const config = configs[status];

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
};

// Main Earnings Component
const VendorEarnings: React.FC = () => {
  const [dateRange, _setDateRange] = useState({ startDate: '', endDate: '' });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Helper to format currency
  const formatCurrency = (amount: number) => `${amount?.toFixed(2)} ${currency}`;

  // API Queries
  const { data: walletData, isLoading: walletLoading } = useGetVendorWalletQuery();
  const { data: statsData, isLoading: statsLoading } = useGetVendorSalesStatsQuery(dateRange);
  const { data: monthlySalesData } = useGetVendorMonthlySalesQuery({ year: selectedYear });
  const { data: payoutRequestsData } = useGetVendorPayoutRequestsQuery();

  const wallet = walletData?.data;
  const stats = statsData?.data;
  const monthlySales = monthlySalesData?.data || [];
  const payoutRequests = payoutRequestsData?.data || [];

  // Chart Data
  const chartData = useMemo(() => {
    return monthlySales.map((item: any) => ({
      month: item.month.substring(0, 3),
      sales: item.totalSales,
      earnings: item.vendorEarnings,
      orders: item.totalOrders
    }));
  }, [monthlySales]);

  if (walletLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading earnings data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 md:p-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Vendor Earnings</h1>
        <button
          onClick={() => setShowPayoutModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer"
        >
          <DollarSign className="w-5 h-5" />
          <span>Request Payout</span>
        </button>
      </div>

      {/* Wallet Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <div className="bg-linear-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-blue-100 text-sm font-medium">Available Balance</p>
            <DollarSign className="w-6 h-6 text-blue-200" />
          </div>
          <h2 className="text-3xl font-bold text-white">{formatCurrency(wallet?.availableBalance || 0)}</h2>
          <p className="text-blue-100 text-sm mt-2">Ready to withdraw</p>
        </div>

        <div className="bg-linear-to-br from-yellow-500 to-yellow-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-yellow-100 text-sm font-medium">Pending Balance</p>
            <Clock className="w-6 h-6 text-yellow-200" />
          </div>
          <h2 className="text-3xl font-bold text-white">{formatCurrency(wallet?.pendingBalance || 0)}</h2>
          <p className="text-yellow-100 text-sm mt-2">In processing</p>
        </div>

        <div className="bg-linear-to-br from-green-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-green-100 text-sm font-medium">Total Earned</p>
            <TrendingUp className="w-6 h-6 text-green-200" />
          </div>
          <h2 className="text-3xl font-bold text-white">{formatCurrency(wallet?.totalEarned || 0)}</h2>
          <p className="text-green-100 text-sm mt-2">Lifetime earnings</p>
        </div>

        <div className="bg-linear-to-br from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-purple-100 text-sm font-medium">Total Withdrawn</p>
            <CheckCircle className="w-6 h-6 text-purple-200" />
          </div>
          <h2 className="text-3xl font-bold text-white">{formatCurrency(wallet?.totalWithdrawn || 0)}</h2>
          <p className="text-purple-100 text-sm mt-2">Successfully paid out</p>
        </div>
      </div>

      {/* Sales Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Total Sales</h3>
            <ArrowUpRight className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats?.totalSales || 0)}</p>
          <p className="text-sm text-gray-500 mt-2">{stats?.totalOrders} orders</p>
          <p className="text-sm text-gray-600 mt-1">Avg: {stats?.averageOrderValue?.toFixed(3)} {currency}/order</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Your Earnings (90%)</h3>
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(stats?.vendorEarnings || 0)}</p>
          <p className="text-sm text-gray-500 mt-2">Pending: {formatCurrency(stats?.pendingEarnings || 0)}</p>
          <p className="text-sm text-gray-600 mt-1">Paid: {formatCurrency(stats?.paidEarnings || 0)}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Platform Fee (10%)</h3>
            <AlertCircle className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-3xl font-bold text-orange-600">{formatCurrency(stats?.platformCommission || 0)}</p>
          <p className="text-sm text-gray-500 mt-2">Commission deducted</p>
        </div>
      </div>

      {/* Recent Earnings & Payout Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Sales Chart */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h2 className="text-xl font-semibold text-gray-800">Monthly Revenue Overview</h2>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {[2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <ResponsiveContainer height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="sales" fill="#3b82f6" name="Total Sales" />
              <Bar dataKey="earnings" fill="#10b981" name="Your Earnings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payout Requests */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payout Requests</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {payoutRequests.map((request: any) => (
              <div key={request._id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold text-gray-800">{formatCurrency(request.requestedAmount || 0)}</p>
                    <p className="text-sm text-gray-500">
                      {formatHumanReadableDate(request.requestedDate)}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Method: <span className="font-medium">{request.payoutMethod.replace('_', ' ')}</span>
                </p>
                {request.rejectionReason && (
                  <p className="text-sm text-red-600 mt-2">
                    Reason: {request.rejectionReason}
                  </p>
                )}
                {request.transactionReference && (
                  <p className="text-sm text-green-600 mt-2">
                    Ref: {request.transactionReference}
                  </p>
                )}
              </div>
            ))}
            {payoutRequests.length === 0 && (
              <p className="text-center text-gray-500 py-8">No payout requests yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Payout Request Modal */}
      <PayoutRequestModal
        isOpen={showPayoutModal}
        onClose={() => setShowPayoutModal(false)}
        availableBalance={wallet?.availableBalance || 0}
        currency={currency}
      />
    </div>
  );
};

export default VendorEarnings;