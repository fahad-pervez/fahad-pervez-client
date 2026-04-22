// utils/currencyHelper.ts
// Helper utility for handling multi-country pricing

export interface CountryPrice {
  country: string;
  currency: string;
  pricePerUnit: number;
  specialPrice?: number;
}

export interface Product {
  countryPricing?: CountryPrice[];
  [key: string]: any;
}

/**
 * Get user's country from localStorage
 * Falls back to 'Bangladesh' if not set
 */
export const getUserCountry = (): string => {
  return localStorage.getItem('userCountry') || 'Bangladesh';
};

/**
 * Set user's country in localStorage
 */
export const setUserCountry = (country: string): void => {
  localStorage.setItem('userCountry', country);
};

/**
 * Get pricing for user's country from product data
 * Returns the pricing object with country, currency, and prices
 */
export const getCountryPricing = (product: Product, userCountry?: string): CountryPrice | null => {
  if (!product?.countryPricing || product.countryPricing.length === 0) {
    return null;
  }

  const country = userCountry || getUserCountry();
  
  // Find pricing for user's country
  const countryPrice = product.countryPricing.find(
    (cp: CountryPrice) => cp.country === country
  );
  
  // Fallback to first available country if user's country not found
  return countryPrice || product.countryPricing[0];
};

/**
 * Transform product with country-specific pricing
 * Merges the country pricing into the main product object
 */
export const transformProductWithPricing = (product: Product, userCountry?: string): Product => {
  if (!product) return product;
  
  const pricing = getCountryPricing(product, userCountry);
  
  if (!pricing) return product;
  
  return {
    ...product,
    currency: pricing.currency,
    pricePerUnit: pricing.pricePerUnit,
    specialPrice: pricing.specialPrice,
    currentCountry: pricing.country,
  };
};

/**
 * Format price with currency symbol
 */
export const formatPrice = (price: number, currency: string): string => {
  return `${currency} ${price.toFixed(2)}`;
};

/**
 * Calculate discount percentage
 */
export const calculateDiscount = (originalPrice: number, specialPrice: number): number => {
  if (!specialPrice || specialPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - specialPrice) / originalPrice) * 100);
};

/**
 * Check if product is available in user's country
 */
export const isProductAvailable = (product: Product, userCountry?: string): boolean => {
  const country = userCountry || getUserCountry();
  return product?.availableCountries?.includes(country) || false;
};

/**
 * Get all available countries for a product
 */
export const getAvailableCountries = (product: Product): string[] => {
  return product?.availableCountries || [];
};

/**
 * Transform multiple products with country-specific pricing
 */
export const transformProductsWithPricing = (products: Product[], userCountry?: string): Product[] => {
  if (!products || !Array.isArray(products)) return [];
  return products.map(product => transformProductWithPricing(product, userCountry));
};