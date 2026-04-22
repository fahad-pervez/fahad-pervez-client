import { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { AVAILABLE_COUNTRIES, getCurrencyForCountry } from "@/utils/countryCurrencyMap";

interface CountryPrice {
  country: string;
  currency: string;
  pricePerUnit: number;
  specialPrice?: number;
}

interface CountryPricingProps {
  value: CountryPrice[];
  onChange: (prices: CountryPrice[]) => void;
  specialPriceStartDate?: string;
  specialPriceEndDate?: string;
}

export default function CountryPricing({ 
  value = [], 
  onChange,
  specialPriceStartDate,
  specialPriceEndDate 
}: CountryPricingProps) {
  const [countryPrices, setCountryPrices] = useState<CountryPrice[]>(value);
  const [selectedCountry, setSelectedCountry] = useState<string>("");

  useEffect(() => {
    setCountryPrices(value);
  }, [value]);

  const availableCountriesForSelection = AVAILABLE_COUNTRIES.filter(
    (country) => !countryPrices.some((cp) => cp.country === country)
  );

  const handleAddCountry = () => {
    if (!selectedCountry) return;

    const currency = getCurrencyForCountry(selectedCountry);
    const newCountryPrice: CountryPrice = {
      country: selectedCountry,
      currency,
      pricePerUnit: 0,
      specialPrice: undefined,
    };

    const updated = [...countryPrices, newCountryPrice];
    setCountryPrices(updated);
    onChange(updated);
    setSelectedCountry("");
  };

  const handleRemoveCountry = (country: string) => {
    const updated = countryPrices.filter((cp) => cp.country !== country);
    setCountryPrices(updated);
    onChange(updated);
  };

  const handlePriceChange = (
    country: string,
    field: "pricePerUnit" | "specialPrice",
    value: string
  ) => {
    const updated = countryPrices.map((cp) =>
      cp.country === country
        ? { ...cp, [field]: value === "" ? undefined : parseFloat(value) }
        : cp
    );
    setCountryPrices(updated);
    onChange(updated);
  };

  const hasSpecialPriceDates = specialPriceStartDate && specialPriceEndDate;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-gray-300 pb-2">
        <h3 className="text-lg font-semibold">This item can be sell in: <span className="text-red-700">*</span></h3>
        <p className="text-sm text-gray-600">
          Add pricing for different countries
        </p>
      </div>

      {/* Add Country Selector */}
      <div className="flex gap-3">
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          disabled={availableCountriesForSelection.length === 0}
        >
          <option value="">Select a country to add</option>
          {availableCountriesForSelection.map((country) => (
            <option key={country} value={country}>
              {country} ({getCurrencyForCountry(country)})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAddCountry}
          disabled={!selectedCountry}
          className="px-4 py-2 bg-blue-600 cursor-pointer text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Country Prices List */}
      {countryPrices.length === 0 ? (
        <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          No countries added yet. Please add at least one country with pricing.
        </div>
      ) : (
        <div className="space-y-3">
          {countryPrices.map((cp) => (
            <div
              key={cp.country}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-gray-800">{cp.country}</h4>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                    {cp.currency}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCountry(cp.country)}
                  className="text-red-500 cursor-pointer hover:text-red-700 p-1 hover:bg-red-50 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Regular Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price Per Unit* ({cp.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={cp.pricePerUnit || ""}
                    onChange={(e) =>
                      handlePriceChange(cp.country, "pricePerUnit", e.target.value)
                    }
                    placeholder={`0.00`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Special Price */}
                {hasSpecialPriceDates && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Price ({cp.currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={cp.specialPrice || ""}
                      onChange={(e) =>
                        handlePriceChange(cp.country, "specialPrice", e.target.value)
                      }
                      placeholder={`0.00`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {countryPrices.length > 0 && (
        <p className="text-sm text-gray-600 italic">
          Total countries: {countryPrices.length} / {AVAILABLE_COUNTRIES.length}
        </p>
      )}
    </div>
  );
}