// src/pages/Buyer-Dashboard/Wallet/WalletDashboard.tsx
import React, { useState, useRef } from 'react';
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, RefreshCw, TrendingUp, DollarSign, CreditCard, X, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import {
  useGetWalletBalanceQuery,
  useGetWalletStatsQuery,
  useGetWalletTransactionsQuery,
  useInitiateWalletCreditMutation,
  useHandleWalletCreditCallbackMutation
} from '@/Redux/Features/wallet/wallet.api';

declare global {
  interface Window {
    Checkout: any;
    walletAfsErrorCallback: (error: any) => void;
    walletAfsCancelCallback: () => void;
    walletAfsCompleteCallback: (resultIndicator: string) => void;
  }
}

const WalletDashboard = () => {
  // API hooks
  const { data: balanceData, isLoading: isLoadingBalance, refetch: refetchBalance } = useGetWalletBalanceQuery();
  const { data: statsData, isLoading: isLoadingStats } = useGetWalletStatsQuery();
  const { data: transactionsData, isLoading: isLoadingTransactions } = useGetWalletTransactionsQuery({});
  const [initiateCredit] = useInitiateWalletCreditMutation();
  const [handleCallback] = useHandleWalletCreditCallbackMutation();

  // State
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Refs
  const sessionRef = useRef<{
    sessionId: string;
    successIndicator: string;
    orderId: string;
    amount: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isProcessingRef = useRef(false);

  const balance = balanceData?.data?.balance || 0;
  const currency = balanceData?.data?.currency || 'BHD';
  const stats = statsData?.data;
  const transactions = transactionsData?.data || [];

  // Load Mastercard script
  React.useEffect(() => {
    const existingScript = document.querySelector('script[src*="checkout.min.js"]');
    if (existingScript) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://afs.gateway.mastercard.com/static/checkout/checkout.min.js';
    script.async = true;
    script.setAttribute('data-error', 'walletAfsErrorCallback');
    script.setAttribute('data-cancel', 'walletAfsCancelCallback');
    script.setAttribute('data-complete', 'walletAfsCompleteCallback');

    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setError('Failed to load payment gateway');

    document.body.appendChild(script);

    window.walletAfsErrorCallback = (error: any) => {
      console.error('Payment error:', error);
      setError('Payment failed. Please try again.');
      setLoading(false);
      isProcessingRef.current = false;
    };

    window.walletAfsCancelCallback = () => {
      setError('Payment was cancelled.');
      setLoading(false);
      isProcessingRef.current = false;
    };

    window.walletAfsCompleteCallback = (resultIndicator: string) => {
      const session = sessionRef.current;
      if (!session || isProcessingRef.current) return;

      if (resultIndicator === session.successIndicator) {
        processPaymentCallback(resultIndicator);
      } else {
        setError('Payment verification failed.');
        setLoading(false);
        isProcessingRef.current = false;
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleTopUpClick = () => {
    setShowTopUpModal(true);
    setTopUpAmount('');
    setError('');
    setSuccess(false);
  };

  const handleInitiateTopUp = async () => {
    const amount = parseFloat(topUpAmount);
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (amount < 1) {
      setError('Minimum top-up amount is $1');
      return;
    }

    setLoading(true);
    setError('');
    isProcessingRef.current = true;

    try {
      const result = await initiateCredit({
        amount,
        currency: 'USD',
        description: 'Wallet top-up'
      }).unwrap();

      if (result.success) {
        const { sessionId, successIndicator, orderId } = result.data;

        sessionRef.current = {
          sessionId,
          successIndicator,
          orderId,
          amount
        };

        setShowTopUpModal(false);
        setShowPaymentModal(true);

        setTimeout(() => {
          if (containerRef.current && window.Checkout) {
            containerRef.current.innerHTML = '';
            window.Checkout.configure({ session: { id: sessionId } });
            window.Checkout.showEmbeddedPage('#wallet-checkout-container');
            setLoading(false);
            isProcessingRef.current = false;
          }
        }, 100);
      }
    } catch (err: any) {
      console.error('Initiate credit error:', err);
      setError(err.data?.message || err.message || 'Failed to initiate payment');
      setLoading(false);
      isProcessingRef.current = false;
    }
  };

  const processPaymentCallback = async (resultIndicator: string) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    setLoading(true);

    try {
      const session = sessionRef.current;

      const result = await handleCallback({
        resultIndicator,
        successIndicator: session?.successIndicator || '',
        sessionId: session?.sessionId || '',
        orderId: session?.orderId || ''
      }).unwrap();

      if (result.success) {
        setSuccess(true);
        setError('');
        setLoading(false);

        // Refetch balance
        refetchBalance();

        setTimeout(() => {
          setShowPaymentModal(false);
          setSuccess(false);
          sessionRef.current = null;
        }, 3000);
      }
    } catch (error: any) {
      console.error('Callback error:', error);
      setError(error.message || 'Failed to process payment');
      setLoading(false);
      isProcessingRef.current = false;
    }
  };

  const closePaymentModal = () => {
    if (success) return;
    setShowPaymentModal(false);
    setError('');
    setLoading(false);
    isProcessingRef.current = false;
    sessionRef.current = null;
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'Credit':
      case 'Refund':
        return <ArrowDownRight className="w-5 h-5 text-green-600" />;
      case 'Debit':
      case 'Withdrawal':
        return <ArrowUpRight className="w-5 h-5 text-red-600" />;
      default:
        return <RefreshCw className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'Credit':
      case 'Refund':
        return 'text-green-600';
      case 'Debit':
      case 'Withdrawal':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Wallet className="w-8 h-8 text-indigo-600" />
            My Wallet
          </h1>
          <p className="text-gray-600 mt-2">Manage your wallet balance and transactions</p>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-indigo-100 text-sm font-medium mb-2">Available Balance</p>
              {isLoadingBalance ? (
                <div className="flex items-center gap-2">
                  <Loader className="w-6 h-6 animate-spin" />
                  <span>Loading...</span>
                </div>
              ) : (
                <h2 className="text-5xl font-bold">
                  {currency} {balance.toFixed(2)}
                  {/* <span className="text-2xl ml-2 text-indigo-200">{currency}</span> */}
                </h2>
              )}
            </div>
            <div className="bg-white bg-opacity-20 rounded-full p-4">
              <DollarSign className="w-12 h-12" />
            </div>
          </div>

          <button
            onClick={handleTopUpClick}
            disabled={!scriptLoaded}
            className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            {scriptLoaded ? 'Top Up Wallet' : 'Loading...'}
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 font-semibold">Total Credits</h3>
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            {isLoadingStats ? (
              <Loader className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{currency} {stats?.totalCredits.toFixed(2)}</p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 font-semibold">Total Spent</h3>
              <ArrowUpRight className="w-6 h-6 text-red-600" />
            </div>
            {isLoadingStats ? (
              <Loader className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{currency} {stats?.totalDebits.toFixed(2)}</p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-600 font-semibold">Transactions</h3>
              <RefreshCw className="w-6 h-6 text-indigo-600" />
            </div>
            {isLoadingStats ? (
              <Loader className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{stats?.totalTransactions}</p>
            )}
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h2>

          {isLoadingTransactions ? (
            <div className="flex justify-center py-12">
              <Loader className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Wallet className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction: any) => (
                <div
                  key={transaction.transactionId}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-white rounded-full p-3 shadow-sm">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${getTransactionColor(transaction.type)}`}>
                      {transaction.type === 'Debit' || transaction.type === 'Withdrawal' ? '-' : '+'}
                      {currency} {transaction.amount.toFixed(2)}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${transaction.status === 'Completed'
                        ? 'bg-green-100 text-green-800'
                        : transaction.status === 'Pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Up Modal */}
      {showTopUpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Top Up Wallet</h3>
              <button onClick={() => setShowTopUpModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Enter Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">{currency}</span>
                <input
                  type="number"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-lg"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Minimum amount: {currency} 1.00</p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {[10, 50, 100].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setTopUpAmount(amount.toString())}
                  className="px-4 py-2 border-2 border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-semibold"
                >
                  {currency} {amount}
                </button>
              ))}
            </div>

            <button
              onClick={handleInitiateTopUp}
              disabled={loading || !topUpAmount}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Continue to Payment
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-indigo-600" />
                  {success ? 'Top-up Successful!' : 'Complete Payment'}
                </h3>
                {!success && (
                  <button onClick={closePaymentModal} className="text-gray-400 hover:text-gray-600" disabled={loading}>
                    <X className="w-6 h-6" />
                  </button>
                )}
              </div>

              {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-green-900">Payment Successful!</p>
                    <p className="text-sm text-green-700 mt-1">Your wallet has been credited. Closing...</p>
                  </div>
                </div>
              )}

              {error && !success && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-900">Payment Error</p>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              {!success && (
                <>
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Amount to Pay:</span>
                      <span className="text-lg font-bold text-gray-900">{currency} {sessionRef.current?.amount.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Test Card:</strong> 5123456789012346 | Exp: 12/25 | CVV: 123
                    </p>
                  </div>

                  <div
                    ref={containerRef}
                    id="wallet-checkout-container"
                    className="min-h-[500px] border-2 border-gray-200 rounded-lg p-4 bg-white"
                  ></div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <span>256-bit SSL</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>PCI Compliant</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        <span>Mastercard Gateway</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletDashboard;