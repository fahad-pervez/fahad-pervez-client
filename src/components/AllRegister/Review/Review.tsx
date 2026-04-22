// Review.tsx - Final review and submission with Origin Address
import React from 'react';
import { VendorFormData } from '@/pages/Signup/Signup';
import { getCountryName } from '@/utils/countries';

interface ReviewProps {
  formData: VendorFormData;
  onPrevious: () => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const Review: React.FC<ReviewProps> = ({ formData, onPrevious, onSubmit, isLoading }) => {
  const getShippingLocationLabel = (id: string) => {
    const labels: Record<string, string> = {
      'local-city': 'Local within city only',
      'national': 'National within country',
      'international': 'International',
    };
    return labels[id] || id;
  };

  return (
    <div className="min-h-screen pt-30 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">REVIEW & CONFIRM</h1>
          <p className="text-gray-500 text-sm">
            Please review all information before submitting your application
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-lg shadow-sm p-6 mb-6">
          {/* Basic Information */}
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Name</span>
                <span className="text-gray-900 font-medium">{formData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email</span>
                <span className="text-gray-900 font-medium">{formData.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone</span>
                <span className="text-gray-900 font-medium">{formData.phone}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          {/* Business Information */}
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Business Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Business Name</span>
                <span className="text-gray-900 font-medium">{formData.businessName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">CR Number</span>
                <span className="text-gray-900 font-medium">{formData.businessCRNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Business Type</span>
                <span className="text-gray-900 font-medium">{formData.businessType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Country</span>
                <span className="text-gray-900 font-medium">{getCountryName(formData.country)}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">CR Document</span>
                <span className="text-gray-900 font-medium text-right">
                  {formData.CRDocuments ? formData.CRDocuments.name : 'Not uploaded'}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          {/* Origin Address */}
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Origin Address</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Address Line 1</span>
                <span className="text-gray-900 font-medium">{formData.originAddress.Line1}</span>
              </div>
              {formData.originAddress.Line2 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Address Line 2</span>
                  <span className="text-gray-900 font-medium">{formData.originAddress.Line2}</span>
                </div>
              )}
              {formData.originAddress.Line3 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Address Line 3</span>
                  <span className="text-gray-900 font-medium">{formData.originAddress.Line3}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">City</span>
                <span className="text-gray-900 font-medium">{formData.originAddress.City}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Post Code</span>
                <span className="text-gray-900 font-medium">{formData.originAddress.PostCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Country Code</span>
                <span className="text-gray-900 font-medium">{formData.originAddress.CountryCode}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          {/* Product & Shipping Information */}
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Product & Shipping</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Product Categories</span>
                <span className="text-gray-900 font-medium text-right">
                  {formData.productCategory.length} selected
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Shipping Locations</span>
                <span className="text-gray-900 font-medium text-right">
                  {formData.shippingLocation.map(getShippingLocationLabel).join(', ')}
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Store Description</span>
                <span className="text-gray-900 font-medium text-right max-w-md">
                  {formData.storeDescription}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          {/* Payment Information */}
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Payment Setup</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method</span>
                <span className="text-gray-900 font-medium">{formData.paymentMethod}</span>
              </div>
              {formData.paymentMethod === "Bank Account" && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Holder</span>
                    <span className="text-gray-900 font-medium">{formData.bankAccountHolderName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Number</span>
                    <span className="text-gray-900 font-medium">
                      ****{formData.bankAccountNumber.slice(-4)}
                    </span>
                  </div>
                </>
              )}
              {formData.taxId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax ID</span>
                  <span className="text-gray-900 font-medium">{formData.taxId}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          {/* Contract Information */}
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-4">Contract Documents</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Signature</span>
                <span className="text-gray-900 font-medium">
                  {formData.vendorSignature ? formData.vendorSignature.name : 'Not uploaded'}
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Signed Contract</span>
                <span className="text-gray-900 font-medium">
                  {formData.vendorContract ? formData.vendorContract.name : 'Not uploaded'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Policy Accepted</span>
                <span className="text-gray-900 font-medium">
                  {formData.isSellerPolicyAccepted ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-blue-500 mt-0.5 mr-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Application Review Process</p>
              <p className="text-sm text-blue-700">
                Your application will be reviewed by our admin team. You will receive an email notification 
                once your account has been approved. This process typically takes 2-3 business days.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onPrevious}
            disabled={isLoading}
            className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 font-medium py-3 rounded-md hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : (
              'Submit Application'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Review;