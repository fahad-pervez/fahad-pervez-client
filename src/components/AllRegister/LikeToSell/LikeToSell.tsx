// LikeToSell.tsx - Fixed version (doesn't add category strings)
import React, { useState } from "react";

interface LikeToSellProps {
  onPrevious: () => void;
  onNext: () => void;  // Changed: No data passing here
  initialData?: {
    productCategory: string[];
  };
}

const LikeToSell: React.FC<LikeToSellProps> = ({ onPrevious, onNext }) => {
  const [productType, setProductType] = useState("");
  const [isHighRisk, setIsHighRisk] = useState("");
  const [formData, setFormData] = useState<any>({
    medicalDeviceReg: null,
    arLicense: null,
    iso13485: null,
    freeSaleCert: null,
    importLicense: null,
    isoCert: null,
    importExportCert: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileChange = (field: string, file: File | null) => {
    setFormData((prev: any) => ({ ...prev, [field]: file }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!productType) newErrors.productType = "Please select a product category.";

    if (productType === "Consumables") {
      if (!isHighRisk) newErrors.isHighRisk = "Please confirm if the product is high-risk.";
      if (isHighRisk === "yes") {
        if (!formData.arLicense) newErrors.arLicense = "AR License/Registration is required.";
      }
    }

    if (productType === "Medical Devices" || productType === "Both") {
      if (!formData.medicalDeviceReg) newErrors.medicalDeviceReg = "Medical Device Registration is required.";
      if (!formData.arLicense) newErrors.arLicense = "AR License/Registration is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      // Just proceed to next step - don't pass any category data
      // The actual categories will be selected in ShippingInfo component
      onNext();
    }
  };

  const renderFileUpload = (label: string, field: string, required?: boolean) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative">
        <input
          type="file"
          id={field}
          onChange={(e) => handleFileChange(field, e.target.files?.[0] || null)}
          className="hidden"
        />
        <label
          htmlFor={field}
          className={`w-full px-4 py-2.5 border ${
            errors[field] ? "border-red-500" : "border-gray-300"
          } rounded-md bg-white cursor-pointer flex items-center justify-between hover:bg-gray-50`}
        >
          <span className="text-gray-500 text-sm">
            {formData[field] ? formData[field].name : "Upload Attachment"}
          </span>
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </label>
      </div>

      {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center pt-5 pb-5">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
          LET'S SETUP YOUR PROFILE
        </h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Please provide details about the products you want to sell
        </p>

        <Progressbar
          steps={[
            { number: 1, label: "Basic Info" },
            { number: 2, label: "Business Info" },
            { number: 3, label: "Origin Address" },
            { number: 4, label: "Product Info" },
            { number: 5, label: "Shipping Info" },
            { number: 6, label: "Payment Info" },
            { number: 7, label: "Contract" },
          ]}
          currentStep={4}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">PRODUCT CATEGORY INFORMATION</h2>

        {/* Question: What would you like to sell? */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What Would You Like to Sell? <span className="text-red-500">*</span>
          </label>

          <div className="space-y-2">
            {["Consumables", "Medical Devices", "Both"].map((option) => (
              <label key={option} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="productType"
                  value={option}
                  checked={productType === option}
                  onChange={(e) => setProductType(e.target.value)}
                />
                <span className="text-gray-900">{option}</span>
              </label>
            ))}
          </div>

          {errors.productType && (
            <p className="text-red-500 text-xs mt-1">{errors.productType}</p>
          )}
        </div>

        {/* If consumables, ask high-risk */}
        {productType === "Consumables" && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Is this product considered high-risk? <span className="text-red-500">*</span>
            </label>

            <div className="space-y-2">
              {["yes", "no"].map((opt) => (
                <label key={opt} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="isHighRisk"
                    value={opt}
                    checked={isHighRisk === opt}
                    onChange={(e) => setIsHighRisk(e.target.value)}
                  />
                  <span className="text-gray-900">{opt === "yes" ? "Yes" : "No"}</span>
                </label>
              ))}
            </div>

            {errors.isHighRisk && (
              <p className="text-red-500 text-xs mt-1">{errors.isHighRisk}</p>
            )}
          </div>
        )}

        {/* HIGH-RISK CONSUMABLES REQUIRE AR LICENSE */}
        {productType === "Consumables" && isHighRisk === "yes" && (
          <>
            {renderFileUpload("AR License / Registration Number", "arLicense", true)}
            {renderFileUpload("ISO Certifications (if applicable)", "isoCert")}
            {renderFileUpload("Import/Export Certificates (if applicable)", "importExportCert")}
          </>
        )}

        {/* NON HIGH-RISK CONSUMABLES → OPTIONAL ONLY */}
        {productType === "Consumables" && isHighRisk === "no" && (
          <>
            {renderFileUpload("Import/Export Certificates (optional)", "importExportCert")}
            {renderFileUpload("ISO Certifications (optional)", "isoCert")}
          </>
        )}

        {/* MEDICAL DEVICES */}
        {(productType === "Medical Devices" || productType === "Both") && (
          <>
            {renderFileUpload("Medical Device Registration Number", "medicalDeviceReg", true)}
            {renderFileUpload("Authorized Representative (AR) License/Registration", "arLicense", true)}
            {renderFileUpload("ISO 13485 Certification (if applicable)", "iso13485")}
            {renderFileUpload("Free Sale Certificate (if applicable)", "freeSaleCert")}
            {renderFileUpload("Import License (if required)", "importLicense")}
          </>
        )}

        {/* BOTH → Also show consumable optional docs */}
        {productType === "Both" && (
          <>
            {renderFileUpload("Import/Export Certificates (Consumables)", "importExportCert")}
            {renderFileUpload("ISO Certifications (Consumables)", "isoCert")}
          </>
        )}

        {/* Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 font-medium py-3 rounded-md hover:bg-gray-50"
            onClick={onPrevious}
          >
            Previous
          </button>

          <button
            type="button"
            className="flex-1 cursor-pointer bg-blue-600 text-white font-medium py-3 rounded-md hover:bg-blue-700"
            onClick={handleSubmit}
          >
            Save & Next
          </button>
        </div>
      </div>
    </div>
  );
};

const Progressbar: React.FC<{ steps: Array<{number: number, label: string}>, currentStep: number }> = ({ steps, currentStep }) => {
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

export default LikeToSell;