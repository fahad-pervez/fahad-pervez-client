// src/pages/Checkout/components/ShippingMethodSelector.tsx
import React from 'react';
import { Truck, RefreshCw, Loader, Package, Store } from 'lucide-react';

interface VendorShipping {
  vendorId: string;
  vendorName: string;
  itemCount: number;
  price: number;
  deliveryDays: string;
  chargeableWeight: number;
  currency: string;
}

interface ShippingRate {
  provider: 'aramex';
  name: string;
  logo: string;
  price: number;
  currency: string;
  deliveryDays: string;
  description: string;
  serviceType: string;
  chargeableWeight?: number;
  providerId?: string;
  vendors?: VendorShipping[];
}

interface ShippingMethodSelectorProps {
  shippingRates: ShippingRate[];
  selectedShipping: ShippingRate | null;
  loadingRates: boolean;
  ratesError: string;
  formErrors: any;
  onSelectShipping: (rate: ShippingRate) => void;
  onRefreshRates: () => void;
}

const ShippingMethodSelector: React.FC<ShippingMethodSelectorProps> = ({
  shippingRates,
  selectedShipping,
  loadingRates,
  ratesError,
  formErrors,
  onSelectShipping,
  onRefreshRates
}) => {
  // Debug logging
  React.useEffect(() => {
    if (shippingRates.length > 0) {
      console.log('📦 Shipping Rates Data:', JSON.stringify(shippingRates, null, 2));
    }
  }, [shippingRates]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Truck className="w-6 h-6 text-indigo-600" />
          Shipping Method
        </h2>
        <button
          onClick={onRefreshRates}
          disabled={loadingRates}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loadingRates ? 'animate-spin' : ''}`} />
          Refresh Rates
        </button>
      </div>

      {loadingRates && (
        <div className="py-12 text-center">
          <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Fetching live rates from Aramex...</p>
        </div>
      )}

      {ratesError && !loadingRates && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">{ratesError}</p>
        </div>
      )}

      {!loadingRates && !ratesError && shippingRates.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>Enter shipping details to calculate rates</p>
        </div>
      )}

      {!loadingRates && shippingRates.length > 0 && (
        <div className="space-y-3">
          {shippingRates.map((rate, index) => {
            // Extract values with fallbacks
            const displayPrice = typeof rate.price === 'number' ? rate.price : 0;
            const displayCurrency = rate.currency || 'BHD';
            const displayDeliveryDays = rate.deliveryDays || 'N/A';
            const displayName = rate.name || 'Aramex';
            const displayDescription = rate.description || 'Express Shipping';
            const displayLogo = rate.logo || '📦';
            const displayWeight = typeof rate.chargeableWeight === 'number' ? rate.chargeableWeight : null;

            return (
              <div key={rate.providerId || `rate-${index}`}>
                <div
                  onClick={() => onSelectShipping(rate)}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                    selectedShipping?.providerId === rate.providerId
                      ? 'border-indigo-600 bg-indigo-50 shadow-md'
                      : 'border-gray-200 hover:border-indigo-300 hover:shadow'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
                          selectedShipping?.providerId === rate.providerId
                            ? 'bg-indigo-100'
                            : 'bg-gray-100'
                        }`}
                      >
                        {displayLogo}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-gray-900">{displayName}</p>
                          {index === 0 && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                              Best Value
                            </span>
                          )}
                          {rate.vendors && rate.vendors.length > 1 && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full flex items-center gap-1">
                              <Store className="w-3 h-3" />
                              {rate.vendors.length} Vendors
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{displayDescription}</p>
                        {displayWeight !== null && (
                          <p className="text-xs text-gray-500 mt-1">
                            Total Chargeable Weight: {displayWeight.toFixed(2)} kg
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-gray-900">
                        {displayPrice.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">{displayCurrency}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        {displayDeliveryDays} days
                      </div>
                    </div>
                  </div>
                </div>

                {/* Multi-Vendor Breakdown */}
                {rate.vendors && rate.vendors.length > 0 && selectedShipping?.providerId === rate.providerId && (
                  <div className="mt-3 ml-4 space-y-2 border-l-2 border-indigo-200 pl-4">
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      Shipping Breakdown by Vendor
                    </p>
                    {rate.vendors.map((vendor) => {
                      const vendorPrice = typeof vendor.price === 'number' ? vendor.price : 0;
                      const vendorWeight = typeof vendor.chargeableWeight === 'number' ? vendor.chargeableWeight : 0;
                      
                      return (
                        <div
                          key={vendor.vendorId}
                          className="bg-gray-50 rounded-lg p-3 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <Store className="w-4 h-4 text-indigo-600" />
                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {vendor.vendorName || 'Vendor'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {vendor.itemCount || 0} item{vendor.itemCount !== 1 ? 's' : ''} • {vendorWeight.toFixed(2)} kg
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">
                              {vendor.currency || 'BHD'} {vendorPrice.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {vendor.deliveryDays || 'N/A'} days
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {formErrors.shipping && (
        <p className="text-red-500 text-sm mt-2">{formErrors.shipping}</p>
      )}
    </div>
  );
};

export default ShippingMethodSelector;