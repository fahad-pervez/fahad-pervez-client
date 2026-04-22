// PaymentInfo.tsx - Bank Account Only (Dynamic)
import React, { useState } from 'react';

interface PaymentInfoProps {
  onPrevious: () => void;
  onNext: (data: {
    paymentMethod: "Bank Account";
    bankAccountHolderName: string;
    bankAccountNumber: string;
    bankRoughingNumber: string;
    taxId: string;
    isPrivacyPolicyAccepted: boolean;
  }) => void;
  initialData?: {
    paymentMethod: "Bank Account";
    bankAccountHolderName: string;
    bankAccountNumber: string;
    bankRoughingNumber: string;
    taxId: string;
    isPrivacyPolicyAccepted: boolean;
  };
}

const PaymentInfo: React.FC<PaymentInfoProps> = ({ onPrevious, onNext, initialData }) => {
  const [formData, setFormData] = useState({
    paymentMethod: "Bank Account" as "Bank Account",
    bankAccountHolderName: initialData?.bankAccountHolderName || '',
    bankAccountNumber: initialData?.bankAccountNumber || '',
    bankRoughingNumber: initialData?.bankRoughingNumber || '',
    taxId: initialData?.taxId || '',
    isPrivacyPolicyAccepted: initialData?.isPrivacyPolicyAccepted || false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      isPrivacyPolicyAccepted: e.target.checked
    }));

    if (errors.isPrivacyPolicyAccepted) {
      setErrors(prev => ({
        ...prev,
        isPrivacyPolicyAccepted: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.paymentMethod === "Bank Account") {
      if (!formData.bankAccountHolderName.trim()) {
        newErrors.bankAccountHolderName = 'Account holder name is required';
      }

      if (!formData.bankAccountNumber.trim()) {
        newErrors.bankAccountNumber = 'Account number is required';
      }

      if (!formData.bankRoughingNumber.trim()) {
        newErrors.bankRoughingNumber = 'IBAN number is required';
      }
    }

    if (!formData.isPrivacyPolicyAccepted) {
      newErrors.isPrivacyPolicyAccepted = 'You must accept the privacy policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext(formData);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-5 pb-5">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">LET'S SETUP YOUR PROFILE</h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Set up your payment information to receive payments
        </p>

        <ProgressBar
          steps={[
            { number: 1, label: "Basic Info" },
            { number: 2, label: "Business Info" },
            { number: 3, label: "Product Info" },
            { number: 4, label: "Shipping Info" },
            { number: 5, label: "Payment Info" },
            { number: 6, label: "Contract" },
          ]}
          currentStep={5}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">PAYMENT SETUP</h2>

        {/* Payment Method */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-900 mb-4">
            Payment Method
          </label>
          
          {/* Bank Account Option */}
          <label className="flex items-center justify-between p-4 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50">
            <div className="flex items-center">
              <input
                type="radio"
                name="paymentMethod"
                checked={formData.paymentMethod === "Bank Account"}
                onChange={() => {}}
                className="w-4 h-4 text-blue-600 border-gray-300"
                readOnly
              />
              <span className="ml-3 text-sm text-gray-900">Bank account</span>
            </div>
            <div className="bg-gray-700 text-white text-xs px-3 py-1 rounded">
              <svg className="w-8 h-6" fill="currentColor" viewBox="0 0 32 24">
                <rect width="32" height="24" rx="2" fill="#374151"/>
                <rect x="2" y="8" width="28" height="3" fill="#9CA3AF"/>
                <rect x="2" y="14" width="10" height="2" fill="#9CA3AF"/>
              </svg>
            </div>
          </label>
        </div>

        {/* Bank Account Details - Only show if Bank is selected */}
        {formData.paymentMethod === "Bank Account" && (
          <div className="mb-8">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Bank account Details</h3>

            {/* Account Holder Name */}
            <div className="mb-4">
              <label htmlFor="bankAccountHolderName" className="block text-sm font-medium text-gray-700 mb-2">
                Account Holder Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="bankAccountHolderName"
                name="bankAccountHolderName"
                value={formData.bankAccountHolderName}
                onChange={handleInputChange}
                placeholder="Enter your name"
                className={`w-full px-4 py-2.5 border ${
                  errors.bankAccountHolderName ? 'border-red-500' : 'border-gray-300'
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              {errors.bankAccountHolderName && (
                <p className="text-red-500 text-xs mt-1">{errors.bankAccountHolderName}</p>
              )}
            </div>

            {/* Account Number */}
            <div className="mb-4">
              <label htmlFor="bankAccountNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Account Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="bankAccountNumber"
                name="bankAccountNumber"
                value={formData.bankAccountNumber}
                onChange={handleInputChange}
                placeholder="Enter your account number"
                className={`w-full px-4 py-2.5 border ${
                  errors.bankAccountNumber ? 'border-red-500' : 'border-gray-300'
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              {errors.bankAccountNumber && (
                <p className="text-red-500 text-xs mt-1">{errors.bankAccountNumber}</p>
              )}
            </div>

            {/* IBAN Number */}
            <div className="mb-4">
              <label htmlFor="bankRoughingNumber" className="block text-sm font-medium text-gray-700 mb-2">
                IBAN Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="bankRoughingNumber"
                name="bankRoughingNumber"
                value={formData.bankRoughingNumber}
                onChange={handleInputChange}
                placeholder="Enter your IBAN number"
                className={`w-full px-4 py-2.5 border ${
                  errors.bankRoughingNumber ? 'border-red-500' : 'border-gray-300'
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
              {errors.bankRoughingNumber && (
                <p className="text-red-500 text-xs mt-1">{errors.bankRoughingNumber}</p>
              )}
            </div>
          </div>
        )}

        {/* TAX ID (Optional) */}
        <div className="mb-6">
          <label htmlFor="taxId" className="block text-sm font-medium text-gray-900 mb-2">
            TAX ID (Optional)
          </label>
          <input
            type="text"
            id="taxId"
            name="taxId"
            value={formData.taxId}
            onChange={handleInputChange}
            placeholder="TAX ID or business registration number"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Privacy Policy Checkbox */}
        <div className="mb-8">
          <label className="flex items-start cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isPrivacyPolicyAccepted}
              onChange={handleCheckboxChange}
              className={`w-4 h-4 mt-0.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 ${
                errors.isPrivacyPolicyAccepted ? 'border-red-500' : ''
              }`}
            />
            <span className="ml-3 text-xs text-gray-600 leading-relaxed">
              I accept the privacy policy. We value your personal information and outline how we collect, use, and protect your data. By using our services, you agree to these terms.
            </span>
          </label>
          {errors.isPrivacyPolicyAccepted && (
            <p className="text-red-500 text-xs mt-1 ml-7">{errors.isPrivacyPolicyAccepted}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 font-medium py-3 rounded-md hover:bg-gray-50 transition-colors duration-200"
            onClick={onPrevious}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-md transition-colors duration-200"
          >
            Save & Next
          </button>
        </div>
      </div>
    </div>
  );
};

const ProgressBar: React.FC<{ steps: Array<{number: number, label: string}>, currentStep: number }> = ({ steps, currentStep }) => {
  return (
    <div className="w-full mb-10">
      <div className="relative flex items-center justify-between">
        {steps.map((step) => (
          <div key={step.number} className="flex flex-col items-center z-10 flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition ${
                currentStep > step.number
                  ? 'bg-blue-600 border-blue-600'
                  : currentStep === step.number
                  ? 'border-blue-600 bg-white'
                  : 'border-gray-300 bg-white'
              }`}
            >
              {currentStep > step.number ? (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className={`text-sm font-medium ${
                  currentStep === step.number ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  {step.number}
                </span>
              )}
            </div>
            <div className="mt-2 text-center">
              <div className="text-xs text-gray-500">Step {step.number}</div>
              <div className={`text-xs font-medium whitespace-nowrap ${
                currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'
              }`}>
                {step.label}
              </div>
            </div>
          </div>
        ))}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-300" style={{ zIndex: 0 }} />
        <div
          className="absolute top-5 left-0 h-0.5 bg-blue-600 transition-all duration-500"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            zIndex: 0,
          }}
        />
      </div>
    </div>
  );
};

export default PaymentInfo;