import { Spinner } from '@/components/ui/spinner';
import { useGetOrderByIdQuery } from '@/Redux/Features/Order/Order.api';
import { CreditCard } from 'lucide-react';
import { useParams } from 'react-router-dom';

export default function PaymentInformation() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderByIdQuery(id!);

  if (isLoading)
    return (
      <div className="text-center min-h-20 grid place-content-center">
        <Spinner />
      </div>
    );

  const orderData = data?.data;
  const paymentHistory = orderData?.paymentHistory?.[0];
  const paymentStatus = orderData?.paymentStatus;
  const paymentMethod = orderData?.paymentMethodUsed;
  const baseCurrency = orderData?.baseCurrency || 'BHD';
  const currencyBreakdown = orderData?.currencyBreakdown || [];

  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Get payment status color
  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "text-green-600";
      case "PENDING":
        return "text-yellow-600";
      case "FAILED":
        return "text-red-600";
      case "REFUNDED":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border rounded-2xl mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Payment Information</h2>
      </div>

      {/* Payment Method with Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div className="flex items-center gap-3">
          {/* Payment Method Icon */}
          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-blue-600" />
          </div>
          
          {/* Payment Method */}
          <div className="flex flex-col">
            <div className="text-sm text-gray-600">Payment Method</div>
            <div className="font-medium text-gray-900">
              {formatStatus(paymentMethod || "GATEWAY")}
            </div>
          </div>
        </div>

        {/* Payment Status Badge */}
        <div className={`font-semibold text-lg ${getPaymentStatusColor(paymentStatus)}`}>
          {formatStatus(paymentStatus)}
        </div>
      </div>

      {/* Payment Details */}
      {paymentHistory && (
        <>
          {/* Payment Gateway */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-1 sm:gap-4">
            <div className="text-gray-600">Payment Gateway</div>
            <div className="text-gray-900 font-medium sm:text-right">
              {paymentHistory.paymentGateway || 'N/A'}
            </div>
          </div>

          {/* Payment Date */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-1 sm:gap-4">
            <div className="text-gray-600">Payment Date</div>
            <div className="text-gray-900 font-medium sm:text-right">
              {paymentHistory.paymentDate
                ? new Date(paymentHistory.paymentDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : 'N/A'}
            </div>
          </div>

          {/* Transaction ID */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-1 sm:gap-4">
            <div className="text-gray-600">Transaction ID</div>
            <div className="text-gray-900 font-medium sm:text-right break-all">
              {paymentHistory.gatewayTransactionId || orderData.transactionId || 'N/A'}
            </div>
          </div>

          {/* Card Details (if available) */}
          {paymentHistory.cardType && (
            <>
              <div className="border-t border-gray-200 my-4"></div>
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-1 sm:gap-4">
                <div className="text-gray-600">Card Type</div>
                <div className="text-gray-900 font-medium sm:text-right">
                  {paymentHistory.cardType}
                </div>
              </div>

              {paymentHistory.lastFourDigits && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                  <div className="text-gray-600">Card Number</div>
                  <div className="flex items-center gap-1 text-gray-900 font-medium">
                    <span>••••</span>
                    <span>••••</span>
                    <span>••••</span>
                    <span>{paymentHistory.lastFourDigits}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* If no payment history yet */}
      {!paymentHistory && paymentStatus === 'PENDING' && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            Payment is pending. Details will appear once payment is completed.
          </p>
        </div>
      )}

      {/* Multi-Currency Breakdown */}
      {currencyBreakdown && currencyBreakdown.length > 1 && (
        <>
          <div className="border-t border-gray-200 my-4"></div>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Payment by Currency</h3>
            <div className="space-y-2">
              {currencyBreakdown.map((breakdown: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">{breakdown.currency}</span>
                  <span className="font-medium text-gray-900">
                    {breakdown.currency} {breakdown.total.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Amount Paid */}
      <div className="border-t border-gray-200 my-4"></div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
        <div className="text-gray-600 font-medium">Total Amount Paid</div>
        <div className="text-xl font-bold text-gray-900">
          {baseCurrency} {orderData.grandTotal?.toFixed(3)}
        </div>
      </div>
    </div>
  );
}