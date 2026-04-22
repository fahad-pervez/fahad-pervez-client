// BusinessInfo.tsx - Updated with file upload handling
import React, { useState } from 'react';
import ProgressBar from '../Progressbar/ProgressBar';
import { countries, getCountryByCode } from '@/utils/countries';
import toast from 'react-hot-toast';

interface BusinessInfoProps {
  onPrevious: () => void;
  onNext: (data: {
    businessName: string;
    businessCRNumber: string;
    businessType: string;
    businessDescription: string;
    country: string;
    CRDocuments: File | null;
  }) => void;
  initialData?: {
    businessName: string;
    businessCRNumber: string;
    businessType: string;
    businessDescription: string;
    country: string;
    CRDocuments: File | null;
  };
}

const BusinessInfo: React.FC<BusinessInfoProps> = ({ onPrevious, onNext, initialData }) => {
  const [formData, setFormData] = useState({
    businessName: initialData?.businessName || '',
    businessCRNumber: initialData?.businessCRNumber || '',
    businessType: initialData?.businessType || '',
    businessDescription: initialData?.businessDescription || '',
    country: initialData?.country || 'BH',
    CRDocuments: initialData?.CRDocuments || null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload a PDF or image file (JPG, PNG)');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
    }
    
    setFormData((prev) => ({ ...prev, CRDocuments: file }));
    if (errors.CRDocuments) {
      setErrors((prev) => ({ ...prev, CRDocuments: '' }));
    }
  };

  const handleCountrySelect = (countryCode: string) => {
    setFormData((prev) => ({ ...prev, country: countryCode }));
    setIsDropdownOpen(false);
    setSearchTerm('');
    if (errors.country) {
      setErrors((prev) => ({ ...prev, country: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.businessName.trim()) newErrors.businessName = 'Business name is required';
    if (!formData.businessCRNumber.trim()) newErrors.businessCRNumber = 'Business CR number is required';
    if (!formData.businessType.trim()) newErrors.businessType = 'Business type is required';
    if (!formData.businessDescription.trim()) newErrors.businessDescription = 'Business description is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.CRDocuments) newErrors.CRDocuments = 'CR Document is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext(formData);
    }
  };

  const selectedCountry = getCountryByCode(formData.country);
  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex items-center justify-center pt-5 pb-5">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
          LET'S SETUP YOUR PROFILE
        </h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Provide your business information to continue
        </p>

        <ProgressBar
          steps={[
            { number: 1, label: 'Basic Info' },
            { number: 2, label: 'Business Info' },
            { number: 3, label: 'Product Info' },
            { number: 4, label: 'Shipping Info' },
            { number: 5, label: 'Payment Info' },
            { number: 6, label: 'Contract' },
          ]}
          currentStep={2}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">BUSINESS INFORMATION</h2>

        <div className="mb-4">
          <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-2">
            Business Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="businessName"
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            placeholder="Enter your business name"
            className={`w-full px-4 py-2.5 border ${
              errors.businessName ? 'border-red-500' : 'border-gray-300'
            } rounded-md focus:outline-none`}
          />
          {errors.businessName && <p className="text-red-500 text-xs mt-1">{errors.businessName}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="businessCRNumber" className="block text-sm font-medium text-gray-700 mb-2">
              Business CR Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="businessCRNumber"
              name="businessCRNumber"
              value={formData.businessCRNumber}
              onChange={handleChange}
              placeholder="Enter your business CR number"
              className={`w-full px-4 py-2.5 border ${
                errors.businessCRNumber ? 'border-red-500' : 'border-gray-300'
              } rounded-md focus:outline-none`}
            />
            {errors.businessCRNumber && (
              <p className="text-red-500 text-xs mt-1">{errors.businessCRNumber}</p>
            )}
          </div>

          <div>
            <label htmlFor="CRDocuments" className="block text-sm font-medium text-gray-700 mb-2">
              Upload CR Documents <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input 
                type="file" 
                id="CRDocuments" 
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden" 
              />
              <label
                htmlFor="CRDocuments"
                className={`w-full px-4 py-2.5 border ${
                  errors.CRDocuments ? 'border-red-500' : 'border-gray-300'
                } rounded-md bg-white cursor-pointer flex items-center justify-between hover:bg-gray-50`}
              >
                <span className="text-gray-500 text-sm truncate">
                  {formData.CRDocuments ? formData.CRDocuments.name : 'Upload PDF or Image'}
                </span>
                <svg className="w-5 h-5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </label>
            </div>
            {errors.CRDocuments && <p className="text-red-500 text-xs mt-1">{errors.CRDocuments}</p>}
            <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG (Max 10MB)</p>
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-2">
            Business Type <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="businessType"
            name="businessType"
            value={formData.businessType}
            onChange={handleChange}
            placeholder="e.g., Retail, Wholesale, Manufacturing"
            className={`w-full px-4 py-2.5 border ${
              errors.businessType ? 'border-red-500' : 'border-gray-300'
            } rounded-md focus:outline-none`}
          />
          {errors.businessType && <p className="text-red-500 text-xs mt-1">{errors.businessType}</p>}
        </div>

        <div className="mb-4">
          <label htmlFor="businessDescription" className="block text-sm font-medium text-gray-700 mb-2">
            Business Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="businessDescription"
            name="businessDescription"
            value={formData.businessDescription}
            onChange={handleChange}
            placeholder="Describe your business and what you sell"
            rows={4}
            className={`w-full px-4 py-2.5 border ${
              errors.businessDescription ? 'border-red-500' : 'border-gray-300'
            } rounded-md focus:outline-none resize-none`}
          />
          {errors.businessDescription && (
            <p className="text-red-500 text-xs mt-1">{errors.businessDescription}</p>
          )}
        </div>

        <div className="mb-6">
          <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`w-full cursor-pointer px-4 py-2.5 border ${
                errors.country ? 'border-red-500' : 'border-gray-300'
              } rounded-md bg-white text-left flex items-center justify-between focus:outline-none`}
            >
              <span className="flex items-center">
                {selectedCountry ? (
                  <>
                    <span className="text-xl mr-2">{selectedCountry.flag}</span>
                    <span className="text-gray-900">{selectedCountry.name}</span>
                  </>
                ) : (
                  <span className="text-gray-500">Select a country</span>
                )}
              </span>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${
                  isDropdownOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
                <div className="p-2 border-b border-gray-200">
                  <input
                    type="text"
                    placeholder="Search country..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none"
                  />
                </div>
                <div className="overflow-y-auto max-h-48">
                  {filteredCountries.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => handleCountrySelect(country.code)}
                      className="w-full cursor-pointer px-4 py-2 text-left hover:bg-gray-100 flex items-center"
                    >
                      <span className="text-xl mr-3">{country.flag}</span>
                      <span className="text-gray-900">{country.name}</span>
                    </button>
                  ))}
                  {filteredCountries.length === 0 && (
                    <div className="px-4 py-2 text-gray-500 text-sm">No countries found</div>
                  )}
                </div>
              </div>
            )}
          </div>
          {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country}</p>}
        </div>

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

export default BusinessInfo;