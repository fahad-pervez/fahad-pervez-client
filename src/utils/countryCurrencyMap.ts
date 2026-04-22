export const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  "United States": "USD",
  "United Kingdom": "GBP",
  "European Union": "EUR",
  "Saudi Arabia": "SAR",
  "United Arab Emirates": "AED",
  "Qatar": "QAR",
  "Kuwait": "KWD",
  "Oman": "OMR",
  "Pakistan": "PKR",
  "India": "INR",
  "Bahrain": "BHD",
  "Bangladesh": "BDT"
};
export const AVAILABLE_COUNTRIES = Object.keys(COUNTRY_CURRENCY_MAP);

export const getCurrencyForCountry = (country: string): string => {
  return COUNTRY_CURRENCY_MAP[country] || "USD";
};

export const getCountriesForCurrency = (currency: string): string[] => {
  return Object.entries(COUNTRY_CURRENCY_MAP)
    .filter(([_, curr]) => curr === currency)
    .map(([country]) => country);
};