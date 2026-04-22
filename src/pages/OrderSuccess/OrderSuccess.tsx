import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Loader, Home, Package } from "lucide-react";

const OrderSuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [orderData, setOrderData] = useState<any>(null);
  const url = import.meta.env.VITE_BASE_API

  useEffect(() => {
    const processPaymentCompletion = async () => {
      try {
        // Check if order data is passed from checkout page (for wallet payments)
        const stateOrderData = location.state?.orderData;
        
        if (stateOrderData) {
          // Wallet payment - already completed, just display success
          setOrderData(stateOrderData);
          setStatus('success');
          return;
        }

        // Gateway payment - need to complete payment via API
        const resultIndicator = searchParams.get("resultIndicator");
        const sessionId = localStorage.getItem("payment_sessionId");
        const successIndicator = localStorage.getItem("payment_successIndicator");
        const orderId = localStorage.getItem("order_id");

        console.log('Payment callback data:', {
          resultIndicator,
          sessionId,
          successIndicator,
          orderId
        });

        // Validate required parameters
        if (!resultIndicator || !orderId) {
          console.log("Not all data are available");
          return;
        }

        const response = await fetch(`${url}/api/v1/orders/complete-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: orderId,
            transactionId: `TXN-${Date.now()}`, 
            paymentGateway: "AFS Payment Gateway",
            currency: localStorage.getItem("payment_currency") || "BHD",
            gatewayResponse: {
              resultIndicator
            }
          })
        });

        const result = await response.json();

        console.log('Payment completion result:', result);

        if (result.success) {
          setOrderData(result.data);
          setStatus('success');
          localStorage.removeItem("payment_sessionId");
          localStorage.removeItem("payment_successIndicator");
          localStorage.removeItem("order_id");
          localStorage.removeItem("payment_amount");
          localStorage.removeItem("payment_currency");
        } 
      } catch (error: any) {
        console.error('Payment processing error:', error);
        setStatus('error');
      }
    };

    processPaymentCompletion();
  }, [searchParams, location.state]);

  // Processing State
  if (status === 'processing') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="max-w-md w-full text-center border border-gray-200 rounded-2xl shadow-lg p-8 bg-white">
          <div className="flex justify-center mb-6">
            <Loader className="w-16 h-16 text-indigo-600 animate-spin" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            Processing Payment...
          </h1>
          <p className="text-gray-600">
            Please wait while we confirm your payment.
          </p>
        </div>
      </div>
    );
  }
  // Success State
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="max-w-2xl w-full border border-green-200 rounded-2xl shadow-lg p-8 bg-white">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 rounded-full p-4">
            <CheckCircle className="w-16 h-16 text-green-500" />
          </div>
        </div>

        {/* Success Message */}
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Payment Successful!
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Your order has been successfully placed and payment confirmed.
        </p>

        {/* Order Details */}
        {orderData && (
          <div className="bg-gray-50 rounded-xl p-6 mb-8 space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Order Details</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Order Number</p>
                <p className="font-semibold text-gray-900">{orderData.orderNumber || 'N/A'}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Order Status</p>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  {orderData.status || 'Confirmed'}
                </span>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Payment Status</p>
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {orderData.paymentStatus || 'Completed'}
                </span>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="font-semibold text-gray-900">
                  ${orderData.grandTotal?.toFixed(2) || orderData.total?.toFixed(2) || '0.00'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Payment Method</p>
                <p className="font-semibold text-gray-900">{orderData.paymentMethod || 'Card'}</p>
              </div>
            </div>

            {/* Payment Details */}
            {orderData.paymentDetails && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-2">Transaction ID</p>
                <p className="font-mono text-sm text-gray-900 bg-white px-3 py-2 rounded border border-gray-200 break-all">
                  {orderData.paymentDetails.transactionId || orderData.transactionId}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Success Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <p className="text-sm text-blue-800">
            <strong>What's next?</strong>
            <br />
            We've sent a confirmation email to your registered email address. 
            You can track your order status in your dashboard.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate("/buyer-dashboard/my-orders")}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200"
          >
            <Package className="w-5 h-5" />
            View My Orders
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
          >
            <Home className="w-5 h-5" />
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;