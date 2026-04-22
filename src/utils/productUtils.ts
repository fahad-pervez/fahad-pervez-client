import { Product } from '@/types/Product';
import { getUserCountry } from './currencyHelper';
import { COUNTRY_CURRENCY_MAP } from './countryCurrencyMap';
import { isProductAvailableInCountry } from './productAvailability';

export const getProductPrice = (product: Product | any) => {
    const userCountry = getUserCountry();
    const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

    // Check if product is available in user's country
    const isAvailable = isProductAvailableInCountry(product, userCountry);

    // Default values
    let pricePerUnit = product.pricePerUnit || 0;
    let specialPrice = product.specialPrice || null;

    // Check for country-specific pricing
    if (product.countryPricing && product.countryPricing.length > 0) {
        const countryPrice = product.countryPricing.find(
            (cp: any) => cp.country === userCountry || cp.currency === currency
        );

        if (countryPrice) {
            pricePerUnit = countryPrice.price || countryPrice.pricePerUnit || 0;
            specialPrice = countryPrice.specialPrice || null;
        } else if (!isAvailable) {
            // Product not available in user's country, show first available price for reference
            const firstPrice = product.countryPricing[0];
            pricePerUnit = firstPrice.price || firstPrice.pricePerUnit || 0;
            specialPrice = firstPrice.specialPrice || null;
        }
    }

    // Handle case where product might use different field names
    if (!pricePerUnit && product.price) {
        pricePerUnit = product.price;
    }

    return {
        currency,
        pricePerUnit,
        specialPrice,
        displayPrice: specialPrice || pricePerUnit,
        isAvailable // Add availability flag
    };
};

export const formatPrice = (amount: number, currency: string) => {
    return `${currency} ${amount.toFixed(2)}`;
};
