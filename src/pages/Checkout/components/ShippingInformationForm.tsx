import React from 'react';
import { MapPin, Mail, Phone, User, Home, Building2, Map } from 'lucide-react';

interface ShippingInformationFormProps {
  formData: {
    fullName: string;
    email: string;
    countryCode: string;
    phone: string;
    country: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    remarks: string;
  };
  formErrors: any;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  savedAddresses?: any[];
  useSavedAddress?: boolean;
  onUseSavedAddress?: (address: any) => void;
}

const ShippingInformationForm: React.FC<ShippingInformationFormProps> = ({
  formData,
  formErrors,
  onInputChange,
  savedAddresses = [],
  // useSavedAddress = false,
  onUseSavedAddress
}) => {
  // Country codes map
  // const countryCodesMap: { [key: string]: string } = {
  //   'Bahrain': '+973',
  //   'Saudi Arabia': '+966',
  //   'UAE': '+971',
  //   'United Arab Emirates': '+971',
  //   'Kuwait': '+965',
  //   'Oman': '+968',
  //   'Qatar': '+974',
  //   'Bangladesh': '+880'
  // };

  const countryOptions = [
    { code: '+973', country: 'Bahrain', flag: '🇧🇭' },
    { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
    { code: '+971', country: 'UAE', flag: '🇦🇪' },
    { code: '+965', country: 'Kuwait', flag: '🇰🇼' },
    { code: '+968', country: 'Oman', flag: '🇴🇲' },
    { code: '+974', country: 'Qatar', flag: '🇶🇦' },
    { code: '+880', country: 'Bangladesh', flag: '🇧🇩' }
  ];
  // Country-specific data
  const countryData = {
    'Bahrain': {
      cities: ['Manama', 'Riffa', 'Muharraq', 'Hamad Town', 'Isa Town', 'Sitra', 'Budaiya', 'Jidhafs', 'Al-Malikiyah'],
      states: ['Capital', 'Muharraq', 'Northern', 'Southern']
    },
    'Saudi Arabia': {
      cities: ['Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Dhahran', 'Taif', 'Tabuk', 'Buraidah', 'Khamis Mushait', 'Hofuf', 'Jubail', 'Hafar Al-Batin', 'Yanbu', 'Abha', 'Najran', 'Al-Qatif'],
      states: ['Riyadh', 'Makkah', 'Madinah', 'Eastern Province', 'Asir', 'Tabuk', 'Qassim', 'Ha\'il', 'Northern Borders', 'Jizan', 'Najran', 'Al Bahah', 'Al Jawf']
    },
    'UAE': {
      cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain', 'Khor Fakkan'],
      states: ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']
    },
    'Kuwait': {
      cities: ['Kuwait City', 'Hawalli', 'Salmiya', 'Farwaniya', 'Fahaheel', 'Jahra', 'Ahmadi', 'Mangaf', 'Fintas', 'Mahboula'],
      states: ['Capital', 'Hawalli', 'Farwaniya', 'Mubarak Al-Kabeer', 'Ahmadi', 'Jahra']
    },
    'Oman': {
      cities: ['Muscat', 'Salalah', 'Sohar', 'Nizwa', 'Sur', 'Ibri', 'Barka', 'Rustaq', 'Buraimi', 'Khasab'],
      states: ['Muscat', 'Dhofar', 'Musandam', 'Al Buraimi', 'Ad Dakhiliyah', 'Al Batinah North', 'Al Batinah South', 'Ash Sharqiyah North', 'Ash Sharqiyah South', 'Ad Dhahirah', 'Al Wusta']
    },
    'Qatar': {
      cities: ['Doha', 'Al Rayyan', 'Al Wakrah', 'Al Khor', 'Umm Salal', 'Dukhan', 'Mesaieed', 'Al Shamal'],
      states: ['Doha', 'Al Rayyan', 'Al Wakrah', 'Al Khor', 'Umm Salal', 'Al Shamal', 'Al Daayen', 'Al Shahaniya']
    }
  };

  const currentCountryData = countryData[formData.country as keyof typeof countryData] || { cities: [], states: [] };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-6">
        <MapPin className="w-6 h-6 text-[#153A62]" />
        <h2 className="text-2xl font-bold text-gray-900">Shipping Information</h2>
      </div>

      {/* Saved Addresses Section */}
      {savedAddresses.length > 0 && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-sm font-semibold text-green-900 mb-3">Previous Addresses</h3>
          <div className="space-y-2">
            {savedAddresses.map((address, _index) => (
              <button
                key={address.id}
                type="button"
                onClick={() => onUseSavedAddress?.(address)}
                className="w-full text-left p-3 bg-white border border-green-200 rounded-lg hover:bg-green-50 transition-all group"
              >
                <p className="text-sm font-medium text-gray-900">
                  {address.fullName || 'Address'} • {address.city}, {address.country}
                </p>
                <p className="text-xs text-gray-600 mt-1 group-hover:text-gray-900">
                  {address.address}, {address.zipCode}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={onInputChange}
              className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all ${
                formErrors.fullName 
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              }`}
              placeholder="Enter your full name"
            />
          </div>
          {formErrors.fullName && (
            <p className="text-red-500 text-xs mt-1">{formErrors.fullName}</p>
          )}
        </div>

        {/* Email & Phone */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={onInputChange}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all ${
                  formErrors.email 
                    ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                    : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                }`}
                placeholder="your@email.com"
              />
            </div>
            {formErrors.email && (
              <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <select
                name="countryCode"
                value={formData.countryCode}
                onChange={onInputChange}
                className={`w-24 px-3 py-2.5 border rounded-lg outline-none transition-all appearance-none bg-white ${
                  formErrors.countryCode 
                    ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                    : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                }`}
              >
                {countryOptions.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.flag} {option.code}
                  </option>
                ))}
              </select>
              <div className="flex-1 relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={onInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all ${
                    formErrors.phone 
                      ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                      : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                  }`}
                  placeholder="XXXX XXXX"
                />
              </div>
            </div>
            {formErrors.phone && (
              <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Enter phone without the country code
            </p>
          </div>
        </div>

        {/* Country */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Map className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <select
              name="country"
              value={formData.country}
              onChange={onInputChange}
              className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all appearance-none bg-white ${
                formErrors.country 
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              }`}
            >
              <option value="Bahrain">Bahrain</option>
              <option value="Saudi Arabia">Saudi Arabia</option>
              <option value="UAE">United Arab Emirates</option>
              <option value="Kuwait">Kuwait</option>
              <option value="Oman">Oman</option>
              <option value="Qatar">Qatar</option>
            </select>
          </div>
          {formErrors.country && (
            <p className="text-red-500 text-xs mt-1">{formErrors.country}</p>
          )}
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Street Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Home className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={onInputChange}
              className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all ${
                formErrors.address 
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              }`}
              placeholder="Building 100, Road 200, Block 301"
            />
          </div>
          {formErrors.address && (
            <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>
          )}
        </div>

        {/* City, State, Postal Code */}
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              City <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <select
                name="city"
                value={formData.city}
                onChange={onInputChange}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none transition-all appearance-none bg-white ${
                  formErrors.city 
                    ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                    : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                }`}
              >
                <option value="">Select City</option>
                {currentCountryData.cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            {formErrors.city && (
              <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              State/Region <span className="text-red-500">*</span>
            </label>
            <select
              name="state"
              value={formData.state}
              onChange={onInputChange}
              className={`w-full px-4 py-2.5 border rounded-lg outline-none transition-all appearance-none bg-white ${
                formErrors.state 
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              }`}
            >
              <option value="">Select State/Region</option>
              {currentCountryData.states.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
            {formErrors.state && (
              <p className="text-red-500 text-xs mt-1">{formErrors.state}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Postal Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="zipCode"
              value={formData.zipCode}
              onChange={onInputChange}
              className={`w-full px-4 py-2.5 border rounded-lg outline-none transition-all ${
                formErrors.zipCode 
                  ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              }`}
              placeholder="123"
            />
            {formErrors.zipCode && (
              <p className="text-red-500 text-xs mt-1">{formErrors.zipCode}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Required for shipping rate calculation
            </p>
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Delivery Instructions (Optional)
          </label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={onInputChange}
            rows={3}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-none"
            placeholder="Any special delivery instructions..."
          />
        </div>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">Note:</span> Please fill in all required fields (marked with *) to calculate shipping rates automatically.
        </p>
      </div>
    </div>
  );
};

export default ShippingInformationForm;