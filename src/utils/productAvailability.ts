import { Product } from '@/types/Product';

/**
 * Check if a product is available in a specific country
 */
export const isProductAvailableInCountry = (
    product: Product | any,
    userCountry: string
): boolean => {
    if (!product.countryPricing || product.countryPricing.length === 0) {
        return false;
    }

    return product.countryPricing.some(
        (cp: any) => cp.country === userCountry
    );
};

/**
 * Get list of countries where product is available
 */
export const getAvailableCountries = (product: Product | any): string[] => {
    if (!product.countryPricing || product.countryPricing.length === 0) {
        return [];
    }

    return product.countryPricing.map((cp: any) => cp.country);
};

/**
 * Get formatted availability message
 */
export const getAvailabilityMessage = (
    product: Product | any,
    userCountry: string
): { available: boolean; message: string; countries: string[] } => {
    const countries = getAvailableCountries(product);
    const isAvailable = isProductAvailableInCountry(product, userCountry);

    if (countries.length === 0) {
        return {
            available: false,
            message: 'Currently unavailable',
            countries: []
        };
    }

    if (isAvailable) {
        const otherCountries = countries.filter(c => c !== userCountry);
        return {
            available: true,
            message: otherCountries.length > 0
                ? `Available in your country and ${otherCountries.length} more`
                : 'Available in your country',
            countries
        };
    }

    return {
        available: false,
        message: `Not available in ${userCountry}`,
        countries
    };
};

/**
 * Format country list for display
 */
export const formatCountryList = (countries: string[]): string => {
    if (countries.length === 0) return 'No countries';
    if (countries.length === 1) return countries[0];
    if (countries.length === 2) return countries.join(' and ');

    const lastCountry = countries[countries.length - 1];
    const otherCountries = countries.slice(0, -1).join(', ');
    return `${otherCountries}, and ${lastCountry}`;
};
