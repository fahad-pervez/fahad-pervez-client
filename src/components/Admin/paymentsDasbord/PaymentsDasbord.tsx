import React, { useState } from 'react';
import { useGetAllPayoutRequestsQuery, useGetAdminCommissionStatsQuery, useGetAllVendorWalletsQuery, useProcessPayoutRequestMutation, PayoutStatus, IPayoutRequest } from '@/Redux/Features/payout/payoutApi';
import { DollarSign, TrendingUp, Users, Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';
import { formatHumanReadableDateShort } from '@/utils/dateHelpers';

const AdminPayoutDashboard: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'requests' | 'wallets'>('overview');
  const [statusFilter, setStatusFilter] = useState<PayoutStatus | ''>('');
  const [selectedRequest, setSelectedRequest] = useState<IPayoutRequest | null>(null);
  const [processModal, setProcessModal] = useState(false);

  // RTK Query hooks
  const { data: statsData, isLoading: statsLoading } = useGetAdminCommissionStatsQuery({});
  const { data: requestsData, isLoading: requestsLoading } = useGetAllPayoutRequestsQuery(
    statusFilter ? { status: statusFilter } : {}
  );
  const { data: walletsData, isLoading: walletsLoading } = useGetAllVendorWalletsQuery({
    limit: 50,
    offset: 0,
  });
  const [processPayoutRequest, { isLoading: processing }] = useProcessPayoutRequestMutation();

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  const stats = statsData?.data;
  const requests = requestsData?.data || [];
  const wallets = walletsData?.data || [];

  // Handle process payout
  const handleProcessPayout = async (status: PayoutStatus, rejectionReason?: string, transactionRef?: string) => {
    if (!selectedRequest) return;

    try {
      await processPayoutRequest({
        id: selectedRequest._id,
        data: {
          status,
          rejectionReason,
          transactionReference: transactionRef,
        },
      }).unwrap();
      setProcessModal(false);
      setSelectedRequest(null);
      toast.success(`Payout ${status.toLowerCase()} successfully!`);
    } catch (error: any) {
      toast.error(error.data?.error || 'Failed to process payout');
    }
  };

  // Get status color
  const getStatusColor = (status: PayoutStatus) => {
    switch (status) {
      case PayoutStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case PayoutStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case PayoutStatus.PROCESSING:
        return 'bg-blue-100 text-blue-800';
      case PayoutStatus.REJECTED:
      case PayoutStatus.FAILED:
        return 'bg-red-100 text-red-800';
      case PayoutStatus.APPROVED:
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return `${currency} ${amount.toFixed(2)}`;
  };

  const formatDate = (date: string) => {
    return formatHumanReadableDateShort(date);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Payout Management</h1>
          <p className="text-gray-600 mt-2">Manage vendor payouts and commission statistics</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b border-gray-300">
            <button
              onClick={() => setSelectedTab('overview')}
              className={`cursor-pointer px-6 py-4 font-medium transition-colors ${selectedTab === 'overview'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Overview
            </button>
            <button
              onClick={() => setSelectedTab('requests')}
              className={`cursor-pointer px-6 py-4 font-medium transition-colors ${selectedTab === 'requests'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Payout Requests
            </button>
            <button
              onClick={() => setSelectedTab('wallets')}
              className={`cursor-pointer px-6 py-4 font-medium transition-colors ${selectedTab === 'wallets'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Vendor Wallets
            </button>
          </div>
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <div>
            {statsLoading ? (
              <div className="text-center py-12">Loading statistics...</div>
            ) : (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Commission</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {formatCurrency(stats?.totalCommission || 0)}
                        </p>
                      </div>
                      <div className="bg-green-100 rounded-full p-3">
                        <DollarSign className="text-green-600" size={24} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Vendor Earnings</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {formatCurrency(stats?.totalVendorEarnings || 0)}
                        </p>
                      </div>
                      <div className="bg-blue-100 rounded-full p-3">
                        <TrendingUp className="text-blue-600" size={24} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Orders</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {stats?.totalOrders || 0}
                        </p>
                      </div>
                      <div className="bg-purple-100 rounded-full p-3">
                        <Users className="text-purple-600" size={24} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Avg Commission</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {formatCurrency(stats?.averageCommissionPerOrder || 0)}
                        </p>
                      </div>
                      <div className="bg-orange-100 rounded-full p-3">
                        <Clock className="text-orange-600" size={24} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Monthly Breakdown */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold mb-4">Monthly Breakdown</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4">Month</th>
                          <th className="text-right py-3 px-4">Commission</th>
                          <th className="text-right py-3 px-4">Vendor Earnings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats?.monthlyBreakdown?.map((month, index) => (
                          <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              {month.month} {month.year}
                            </td>
                            <td className="text-right py-3 px-4 font-medium">
                              {formatCurrency(month.commission)}
                            </td>
                            <td className="text-right py-3 px-4">
                              {formatCurrency(month.vendorEarnings)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Payout Requests Tab */}
        {selectedTab === 'requests' && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Filter by Status:</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as PayoutStatus | '')}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Statuses</option>
                  {Object.values(PayoutStatus).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {requestsLoading ? (
                <div className="text-center py-12">Loading requests...</div>
              ) : requests.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No payout requests found</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Vendor</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Amount</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Method</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Requested</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {requests.map((request) => (
                        <tr key={request._id} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium">{request.vendorId?.name || 'N/A'}</div>
                              <div className="text-sm text-gray-500">{request.vendorId?.email}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium">
                            {formatCurrency(request.requestedAmount)}
                          </td>
                          <td className="py-3 px-4">{request.payoutMethod}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                              {request.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatDate(request.requestedDate)}
                          </td>
                          <td className="py-3 px-4">
                            {request.status === PayoutStatus.PENDING && (
                              <button
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setProcessModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                              >
                                Process
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vendor Wallets Tab */}
        {selectedTab === 'wallets' && (
          <div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {walletsLoading ? (
                <div className="text-center py-12">Loading wallets...</div>
              ) : wallets.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No vendor wallets found</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Vendor</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-700">Available</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-700">Pending</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-700">Total Earned</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-700">Withdrawn</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Last Payout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y border-gray-200">
                      {wallets.map((wallet: any) => (
                        <tr key={wallet._id} className="hover:bg-gray-50 border-gray-200">
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium">{wallet.vendorId?.name || 'N/A'}</div>
                              <div className="text-sm text-gray-500">{wallet.vendorId?.email}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-green-600">
                            {formatCurrency(wallet.availableBalance)}
                          </td>
                          <td className="py-3 px-4 text-right text-yellow-600">
                            {formatCurrency(wallet.pendingBalance)}
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            {formatCurrency(wallet.totalEarned)}
                          </td>
                          <td className="py-3 px-4 text-right text-gray-600">
                            {formatCurrency(wallet.totalWithdrawn)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {wallet.lastPayoutDate ? formatDate(wallet.lastPayoutDate) : 'Never'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Process Payout Modal */}
      {processModal && selectedRequest && (
        <ProcessPayoutModal
          request={selectedRequest}
          processing={processing}
          onClose={() => {
            setProcessModal(false);
            setSelectedRequest(null);
          }}
          onProcess={handleProcessPayout}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
};

// Process Payout Modal Component
const ProcessPayoutModal: React.FC<{
  request: IPayoutRequest;
  processing: boolean;
  onClose: () => void;
  onProcess: (status: PayoutStatus, rejectionReason?: string, transactionRef?: string) => void;
  formatCurrency: (amount: number) => string;
}> = ({ request, processing, onClose, onProcess, formatCurrency }) => {
  const [action, setAction] = useState<'approve' | 'reject' | 'complete' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [transactionRef, setTransactionRef] = useState('');

  const handleSubmit = () => {
    if (action === 'reject' && !rejectionReason) {
      toast.error('Please provide a rejection reason');
      return;
    }
    if (action === 'complete' && !transactionRef) {
      toast.error('Please provide a transaction reference');
      return;
    }

    const statusMap = {
      approve: PayoutStatus.APPROVED,
      complete: PayoutStatus.COMPLETED,
      reject: PayoutStatus.REJECTED,
    };

    onProcess(
      statusMap[action!],
      action === 'reject' ? rejectionReason : undefined,
      action === 'complete' ? transactionRef : undefined
    );
  };

  return (
    <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Process Payout Request</h2>

          {/* Request Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Vendor</p>
                <p className="font-medium">{request.vendorId?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Amount</p>
                <p className="font-medium text-lg">{formatCurrency(request.requestedAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Method</p>
                <p className="font-medium">{request.payoutMethod}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Requested Date</p>
                <p className="font-medium">{formatHumanReadableDateShort(request.requestedDate)}</p>
              </div>
            </div>

            {/* Bank Details */}
            {request.bankDetails && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm font-medium text-gray-700 mb-2">Bank Details</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Account Holder:</span>{' '}
                    <span className="font-medium">{request.bankDetails.accountHolderName}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Account Number:</span>{' '}
                    <span className="font-medium">{request.bankDetails.accountNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Bank:</span>{' '}
                    <span className="font-medium">{request.bankDetails.bankName}</span>
                  </div>
                  {request.bankDetails.iban && (
                    <div>
                      <span className="text-gray-600">IBAN:</span>{' '}
                      <span className="font-medium">{request.bankDetails.iban}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Selection */}
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Select Action</p>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setAction('approve')}
                className={`p-4 border-2 rounded-lg transition-all ${action === 'approve'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-300'
                  }`}
              >
                <CheckCircle className={`mx-auto mb-2 ${action === 'approve' ? 'text-blue-600' : 'text-gray-400'}`} />
                <p className="font-medium text-sm">Approve</p>
              </button>
              <button
                onClick={() => setAction('complete')}
                className={`p-4 border-2 rounded-lg transition-all ${action === 'complete'
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-300 hover:border-green-300'
                  }`}
              >
                <CheckCircle className={`mx-auto mb-2 ${action === 'complete' ? 'text-green-600' : 'text-gray-400'}`} />
                <p className="font-medium text-sm">Complete</p>
              </button>
              <button
                onClick={() => setAction('reject')}
                className={`p-4 border-2 rounded-lg transition-all ${action === 'reject'
                  ? 'border-red-600 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
                  }`}
              >
                <XCircle className={`mx-auto mb-2 ${action === 'reject' ? 'text-red-600' : 'text-gray-400'}`} />
                <p className="font-medium text-sm">Reject</p>
              </button>
            </div>
          </div>

          {/* Conditional Fields */}
          {action === 'reject' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                rows={3}
                placeholder="Enter reason for rejection..."
              />
            </div>
          )}

          {action === 'complete' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transaction Reference *
              </label>
              <input
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Enter transaction reference..."
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={processing}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!action || processing}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPayoutDashboard;