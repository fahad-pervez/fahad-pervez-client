import React, { useState } from 'react';
import { countries, getCountryByCode } from '@/utils/countries';

interface OriginAddressProps {
  onPrevious: () => void;
  onNext: (data: {
    originAddress: {
      Line1: string;
      Line2?: string;
      Line3?: string;
      City: string;
      PostCode: string;
      CountryCode: string;
    };
  }) => void;
  initialData?: {
    originAddress: {
      Line1: string;
      Line2?: string;
      Line3?: string;
      City: string;
      PostCode: string;
      CountryCode: string;
    };
  };
}

const OriginAddress: React.FC<OriginAddressProps> = ({ onPrevious, onNext, initialData }) => {
  const [formData, setFormData] = useState({
    Line1: initialData?.originAddress?.Line1 || '',
    Line2: initialData?.originAddress?.Line2 || '',
    Line3: initialData?.originAddress?.Line3 || '',
    City: initialData?.originAddress?.City || '',
    PostCode: initialData?.originAddress?.PostCode || '',
    CountryCode: initialData?.originAddress?.CountryCode || 'BH',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCountrySelect = (countryCode: string) => {
    setFormData((prev) => ({ ...prev, CountryCode: countryCode }));
    setIsDropdownOpen(false);
    setSearchTerm('');
    if (errors.CountryCode) {
      setErrors((prev) => ({ ...prev, CountryCode: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.Line1.trim()) newErrors.Line1 = 'Address Line 1 is required';
    if (!formData.Line2.trim()) newErrors.Line2 = 'Address Line 2 is required';
    if (!formData.Line3.trim()) newErrors.Line3 = 'Address Line 3 is required';
    if (!formData.City.trim()) newErrors.City = 'City is required';
    if (!formData.PostCode.trim()) newErrors.PostCode = 'Post code is required';
    if (!formData.CountryCode) newErrors.CountryCode = 'Country is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext({
        originAddress: {
          Line1: formData.Line1,
          Line2: formData.Line2 || undefined,
          Line3: formData.Line3 || undefined,
          City: formData.City,
          PostCode: formData.PostCode,
          CountryCode: formData.CountryCode,
        }
      });
    }
  };

  const selectedCountry = getCountryByCode(formData.CountryCode);
  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex items-center justify-center pt-5 pb-5">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
          ORIGIN ADDRESS INFORMATION
        </h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Provide your business origin address for shipping purposes
        </p>

        <ProgressBar
          steps={[
            { number: 1, label: 'Basic Info' },
            { number: 2, label: 'Business Info' },
            { number: 3, label: 'Origin Address' },
            { number: 4, label: 'Product Info' },
            { number: 5, label: 'Shipping Info' },
            { number: 6, label: 'Payment Info' },
            { number: 7, label: 'Contract' },
          ]}
          currentStep={3}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">ORIGIN ADDRESS</h2>

        {/* Address Line 1 */}
        <div className="mb-4">
          <label htmlFor="Line1" className="block text-sm font-medium text-gray-700 mb-2">
            Address Line 1 (Building Number) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="Line1"
            name="Line1"
            value={formData.Line1}
            onChange={handleChange}
            placeholder="e.g., Building 100"
            className={`w-full px-4 py-2.5 border ${
              errors.Line1 ? 'border-red-500' : 'border-gray-300'
            } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
          {errors.Line1 && <p className="text-red-500 text-xs mt-1">{errors.Line1}</p>}
        </div>

        {/* Address Line 2 */}
        <div className="mb-4">
          <label htmlFor="Line2" className="block text-sm font-medium text-gray-700 mb-2">
            Address Line 2 (Road Number) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="Line2"
            name="Line2"
            value={formData.Line2}
            onChange={handleChange}
            placeholder="e.g., Road 200"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Address Line 3 */}
        <div className="mb-4">
          <label htmlFor="Line3" className="block text-sm font-medium text-gray-700 mb-2">
            Address Line 3 (Block Number) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="Line3"
            name="Line3"
            value={formData.Line3}
            onChange={handleChange}
            placeholder="e.g., Block 301"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* City and Post Code */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="City" className="block text-sm font-medium text-gray-700 mb-2">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="City"
              name="City"
              value={formData.City}
              onChange={handleChange}
              placeholder="e.g., Manama"
              className={`w-full px-4 py-2.5 border ${
                errors.City ? 'border-red-500' : 'border-gray-300'
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {errors.City && <p className="text-red-500 text-xs mt-1">{errors.City}</p>}
          </div>

          <div>
            <label htmlFor="PostCode" className="block text-sm font-medium text-gray-700 mb-2">
              Post Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="PostCode"
              name="PostCode"
              value={formData.PostCode}
              onChange={handleChange}
              placeholder="e.g., 123"
              className={`w-full px-4 py-2.5 border ${
                errors.PostCode ? 'border-red-500' : 'border-gray-300'
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {errors.PostCode && <p className="text-red-500 text-xs mt-1">{errors.PostCode}</p>}
          </div>
        </div>

        {/* Country */}
        <div className="mb-6">
          <label htmlFor="CountryCode" className="block text-sm font-medium text-gray-700 mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`w-full cursor-pointer px-4 py-2.5 border ${
                errors.CountryCode ? 'border-red-500' : 'border-gray-300'
              } rounded-md bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-blue-500`}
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          {errors.CountryCode && <p className="text-red-500 text-xs mt-1">{errors.CountryCode}</p>}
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

export default OriginAddress;