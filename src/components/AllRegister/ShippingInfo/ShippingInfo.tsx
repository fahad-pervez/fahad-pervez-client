// ShippingInfo.tsx - Updated with data passing
import React, { useState } from 'react';
import { useGetAllCategoriesQuery } from '@/Redux/Features/categories/categories.api';

interface ShippingInfoProps {
  onPrevious: () => void;
  onNext: (data: {
    productCategory: string[];
    shippingLocation: string[];
    storeDescription: string;
  }) => void;
  initialData?: {
    productCategory: string[];
    shippingLocation: string[];
    storeDescription: string;
  };
}

interface Category {
  _id: string;
  categoryName: string;
  imageUrl: string;
}

const shippingLocations = [
  { id: 'local-city', label: 'Local within city only' },
  { id: 'national', label: 'National within country' },
  { id: 'international', label: 'International' },
];

const ShippingInfo: React.FC<ShippingInfoProps> = ({ onPrevious, onNext, initialData }) => {
  const {
    data: categoriesResponse,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useGetAllCategoriesQuery(undefined);

  const categories: Category[] = categoriesResponse?.data || [];

  const [formData, setFormData] = useState({
    productCategory: initialData?.productCategory || [],
    shippingLocation: initialData?.shippingLocation || [],
    storeDescription: initialData?.storeDescription || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const allCategoryIds = categories.map((cat) => cat._id);
  const isAllSelected = allCategoryIds.length > 0 && allCategoryIds.every((id) => formData.productCategory.includes(id));
  const isIndeterminate = formData.productCategory.some((id) => allCategoryIds.includes(id)) && !isAllSelected;

  const handleCategoryChange = (categoryId: string) => {
    if (categoryId === 'all') {
      setFormData((prev) => ({
        ...prev,
        productCategory: isAllSelected ? [] : [...allCategoryIds],
      }));
    } else {
      setFormData((prev) => {
        const newCategories = prev.productCategory.includes(categoryId)
          ? prev.productCategory.filter((id) => id !== categoryId)
          : [...prev.productCategory, categoryId];

        return { ...prev, productCategory: newCategories };
      });
    }

    if (errors.productCategory) {
      setErrors((prev) => ({ ...prev, productCategory: '' }));
    }
  };

  const handleShippingChange = (locationId: string) => {
    setFormData((prev) => ({
      ...prev,
      shippingLocation: prev.shippingLocation.includes(locationId)
        ? prev.shippingLocation.filter((id) => id !== locationId)
        : [...prev.shippingLocation, locationId],
    }));

    if (errors.shippingLocation) {
      setErrors((prev) => ({ ...prev, shippingLocation: '' }));
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      storeDescription: e.target.value,
    }));

    if (errors.storeDescription) {
      setErrors((prev) => ({ ...prev, storeDescription: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.productCategory.length === 0) {
      newErrors.productCategory = 'Please select at least one product category';
    }

    if (formData.shippingLocation.length === 0) {
      newErrors.shippingLocation = 'Please select at least one shipping location';
    }

    if (!formData.storeDescription.trim()) {
      newErrors.storeDescription = 'Store description is required';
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
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
          LET'S SETUP YOUR PROFILE
        </h1>
        <p className="text-gray-500 text-sm mb-8 text-center">
          Select your product categories and shipping options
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
          currentStep={4}
        />

        <h2 className="text-lg font-bold text-gray-900 mb-6">PRODUCT & SHIPPING</h2>

        {/* Product Category */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Product Category <span className="text-red-500">*</span>
          </label>

          {categoriesLoading && (
            <p className="text-sm text-gray-500">Loading categories...</p>
          )}

          {categoriesError && (
            <p className="text-sm text-red-600">Failed to load categories. Please try again later.</p>
          )}

          {!categoriesLoading && !categoriesError && categories.length === 0 && (
            <p className="text-sm text-gray-500">No categories available.</p>
          )}

          {categories.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* All Categories Checkbox */}
              <label className="flex items-center space-x-3 cursor-pointer p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = isIndeterminate;
                  }}
                  onChange={() => handleCategoryChange('all')}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-gray-800">All Categories</span>
              </label>

              {/* Dynamic Categories with Images */}
              {categories.map((category) => (
                <label
                  key={category._id}
                  className="flex items-center space-x-3 cursor-pointer p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  <input
                    type="checkbox"
                    checked={formData.productCategory.includes(category._id)}
                    onChange={() => handleCategoryChange(category._id)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex items-center space-x-3 flex-1">
                    <img
                      src={category.imageUrl}
                      alt={category.categoryName}
                      className="w-10 h-10 object-cover rounded-md border border-gray-200"
                    />
                    <span className="text-sm text-gray-700 truncate">{category.categoryName}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          {errors.productCategory && (
            <p className="text-red-500 text-xs mt-2">{errors.productCategory}</p>
          )}
        </div>

        {/* Shipping Locations */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Shipping Locations <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {shippingLocations.map((location) => (
              <label
                key={location.id}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.shippingLocation.includes(location.id)}
                  onChange={() => handleShippingChange(location.id)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{location.label}</span>
              </label>
            ))}
          </div>
          {errors.shippingLocation && (
            <p className="text-red-500 text-xs mt-2">{errors.shippingLocation}</p>
          )}
        </div>

        {/* Store Description */}
        <div className="mb-8">
          <label htmlFor="storeDescription" className="block text-sm font-medium text-gray-700 mb-2">
            Store description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="storeDescription"
            value={formData.storeDescription}
            onChange={handleDescriptionChange}
            placeholder="Tell us about your store"
            rows={5}
            className={`w-full px-4 py-2.5 border ${
              errors.storeDescription ? 'border-red-500' : 'border-gray-300'
            } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
          />
          {errors.storeDescription && (
            <p className="text-red-500 text-xs mt-1">{errors.storeDescription}</p>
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

export default ShippingInfo;