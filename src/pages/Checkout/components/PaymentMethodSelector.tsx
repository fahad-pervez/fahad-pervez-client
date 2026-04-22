// src/pages/Checkout/components/PaymentMethodSelector.tsx
import React from 'react';
import { CreditCard, Wallet } from 'lucide-react';

interface PaymentMethodSelectorProps {
  paymentMethod: 'WALLET' | 'GATEWAY';
  walletBalance: number;
  walletCurrency: string;
  isLoadingWallet: boolean;
  hasSufficientBalance: boolean;
  onPaymentMethodChange: (method: 'WALLET' | 'GATEWAY') => void;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  paymentMethod,
  walletBalance,
  walletCurrency,
  isLoadingWallet,
  hasSufficientBalance,
  onPaymentMethodChange
}) => {

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <CreditCard className="w-6 h-6 text-indigo-600" />
        Payment Method
      </h2>

      <div className="space-y-3">
        <div
          onClick={() => onPaymentMethodChange('WALLET')}
          className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
            paymentMethod === 'WALLET'
              ? 'border-indigo-600 bg-indigo-50'
              : 'border-gray-200 hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="w-6 h-6 text-indigo-600" />
              <div>
                <p className="font-semibold text-gray-900">Pay with Wallet</p>
                <p className="text-sm text-gray-600">
                  {isLoadingWallet ? 'Loading...' : `Balance: ${walletBalance.toFixed(2)} ${walletCurrency}`}
                </p>
              </div>
            </div>
            {paymentMethod === 'WALLET' && !hasSufficientBalance && (
              <span className="text-xs text-red-600 font-semibold">Insufficient</span>
            )}
          </div>
        </div>

        <div
          onClick={() => onPaymentMethodChange('GATEWAY')}
          className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
            paymentMethod === 'GATEWAY'
              ? 'border-indigo-600 bg-indigo-50'
              : 'border-gray-200 hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-indigo-600" />
            <div>
              <p className="font-semibold text-gray-900">Credit/Debit Card</p>
              <p className="text-sm text-gray-600">Secure payment via Mastercard Gateway</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodSelector;