import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface VendorData {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessCRNumber: string;
  businessType: string;
  businessDescription: string;
  country: string;
}

interface ContractInfoProps {
  vendorData: VendorData;
  onPrevious: () => void;
  onNext: (data: {
    vendorSignature: File | null;
    vendorContract: File | null;
    isSellerPolicyAccepted: boolean;
  }) => void;
  initialData?: {
    vendorSignature: File | null;
    vendorContract: File | null;
    isSellerPolicyAccepted: boolean;
  };
}

const ContractInfo: React.FC<ContractInfoProps> = ({ vendorData, onPrevious, onNext, initialData }) => {
  const [formData, setFormData] = useState({
    vendorSignature: initialData?.vendorSignature || null,
    vendorContract: initialData?.vendorContract || null,
    isSellerPolicyAccepted: initialData?.isSellerPolicyAccepted || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragActiveSignature, setDragActiveSignature] = useState(false);
  const [dragActiveContract, setDragActiveContract] = useState(false);

  const viewContract = () => {
    window.open('/contract.pdf', '_blank');
    toast.success('Opening contract...');
  };

  const downloadContract = () => {
    const link = document.createElement('a');
    link.href = '/contract.pdf';
    link.download = `Seller_Agreement_${vendorData.businessName.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Contract downloaded successfully!');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'vendorSignature' | 'vendorContract') => {
    const file = e.target.files?.[0] || null;
    
    if (file) {
      const validTypes = type === 'vendorSignature' 
        ? ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf']
        : ['application/pdf'];
      
      if (!validTypes.includes(file.type)) {
        toast.error(type === 'vendorSignature' 
          ? 'Please upload an image (PNG, JPG) or PDF'
          : 'Please upload a PDF file');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
    }

    setFormData(prev => ({ ...prev, [type]: file }));
    if (errors[type]) {
      setErrors(prev => ({ ...prev, [type]: '' }));
    }
  };

  const handleDrag = (e: React.DragEvent, type: 'signature' | 'contract', active: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'signature') {
      setDragActiveSignature(active);
    } else {
      setDragActiveContract(active);
    }
  };

  const handleDrop = (e: React.DragEvent, type: 'vendorSignature' | 'vendorContract') => {
    e.preventDefault();
    e.stopPropagation();
    
    if (type === 'vendorSignature') {
      setDragActiveSignature(false);
    } else {
      setDragActiveContract(false);
    }

    const file = e.dataTransfer.files?.[0];
    if (file) {
      const fakeEvent = {
        target: { files: [file] }
      } as any;
      handleFileChange(fakeEvent, type);
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, isSellerPolicyAccepted: e.target.checked }));
    if (errors.isSellerPolicyAccepted) {
      setErrors(prev => ({ ...prev, isSellerPolicyAccepted: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.vendorSignature) newErrors.vendorSignature = 'Signature is required';
    if (!formData.vendorContract) newErrors.vendorContract = 'Signed contract is required';
    if (!formData.isSellerPolicyAccepted) newErrors.isSellerPolicyAccepted = 'You must accept the seller policy';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext(formData);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8 px-4">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">CONTRACT DOCUMENTS</h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Review, download, and upload your signed contract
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
          currentStep={6}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">SELLER AGREEMENT</h2>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-900">Seller Agreement Contract</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={viewContract}
                className="flex cursor-pointer items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded transition"
              >
                View Contract
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>
              <button
                type="button"
                onClick={downloadContract}
                className="p-2 cursor-pointer border border-gray-300 rounded hover:bg-gray-50 transition"
                title="Download as PDF"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start">
            <svg className="w-5 h-5 text-blue-500 mt-0.5 mr-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-blue-700">
              Download the contract, review it carefully, sign it, and upload the signed version below.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-900 mb-3">
            Upload your Signature<span className="text-red-500">*</span>
          </label>
          <div
            onDragEnter={(e) => handleDrag(e, 'signature', true)}
            onDragLeave={(e) => handleDrag(e, 'signature', false)}
            onDragOver={(e) => handleDrag(e, 'signature', true)}
            onDrop={(e) => handleDrop(e, 'vendorSignature')}
            className={`relative border-2 border-dashed ${
              dragActiveSignature ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            } ${errors.vendorSignature ? 'border-red-500' : ''} rounded-lg p-8 text-center transition`}
          >
            <input
              type="file"
              id="vendorSignature"
              accept="image/*,.pdf"
              onChange={(e) => handleFileChange(e, 'vendorSignature')}
              className="hidden"
            />
            <label htmlFor="vendorSignature" className="cursor-pointer">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              {formData.vendorSignature ? (
                <p className="text-sm text-gray-700 font-medium">{formData.vendorSignature.name}</p>
              ) : (
                <>
                  <p className="text-sm text-blue-600 mb-1">
                    <span className="font-medium underline">Upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                </>
              )}
            </label>
          </div>
          {errors.vendorSignature && <p className="text-red-500 text-xs mt-1">{errors.vendorSignature}</p>}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-900 mb-3">
            Upload signed contract<span className="text-red-500">*</span>
          </label>
          <div
            onDragEnter={(e) => handleDrag(e, 'contract', true)}
            onDragLeave={(e) => handleDrag(e, 'contract', false)}
            onDragOver={(e) => handleDrag(e, 'contract', true)}
            onDrop={(e) => handleDrop(e, 'vendorContract')}
            className={`relative border-2 border-dashed ${
              dragActiveContract ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            } ${errors.vendorContract ? 'border-red-500' : ''} rounded-lg p-8 text-center transition`}
          >
            <input
              type="file"
              id="vendorContract"
              accept=".pdf"
              onChange={(e) => handleFileChange(e, 'vendorContract')}
              className="hidden"
            />
            <label htmlFor="vendorContract" className="cursor-pointer">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {formData.vendorContract ? (
                <p className="text-sm text-gray-700 font-medium">{formData.vendorContract.name}</p>
              ) : (
                <>
                  <p className="text-sm text-blue-600 mb-1">
                    <span className="font-medium underline">Upload PDF</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PDF up to 10MB</p>
                </>
              )}
            </label>
          </div>
          {errors.vendorContract && <p className="text-red-500 text-xs mt-1">{errors.vendorContract}</p>}
        </div>

        <div className="mb-8">
          <label className="flex items-start cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isSellerPolicyAccepted}
              onChange={handleCheckboxChange}
              className={`w-4 h-4 mt-0.5 text-blue-600 border-gray-300 rounded ${
                errors.isSellerPolicyAccepted ? 'border-red-500' : ''
              }`}
            />
            <span className="ml-3 text-xs text-gray-600">
              I accept the terms and conditions. I understand this is a legally binding contract.
            </span>
          </label>
          {errors.isSellerPolicyAccepted && (
            <p className="text-red-500 text-xs mt-1 ml-7">{errors.isSellerPolicyAccepted}</p>
          )}
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 font-medium py-3 rounded-md hover:bg-gray-50"
            onClick={onPrevious}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-md"
          >
            Save & Continue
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

export default ContractInfo;