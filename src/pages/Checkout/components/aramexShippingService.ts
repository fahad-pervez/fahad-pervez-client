// // src/services/aramexShippingService.ts

// interface CartItem {
//   weight: number;
//   length: number;
//   width: number;
//   height: number;
//   currency?: string; // NEW: Add currency to cart items
// }

// interface ShippingCalculationParams {
//   cartItems: CartItem[];
//   destinationCity: string;
//   destinationCountry: string;
//   destinationAddress: string;
//   destinationPostCode: string; // NEW: Added postal code
// }

// interface ShippingRate {
//   provider: 'aramex';
//   name: string;
//   logo: string;
//   price: number;
//   currency: string;
//   deliveryDays: string;
//   description: string;
//   serviceType: string;
//   chargeableWeight: number;
//   providerId: string;
// }

// const ARAMEX_CONFIG = {
//   baseUrl: 'https://ws.aramex.net/shippingapi.v2',
//   username: 'fahad@mditems.com',
//   password: 'Mditems@12345$',
//   accountNumber: '72098791',
//   accountPin: '398604',
//   accountEntity: 'BAH',
//   accountCountryCode: 'BH'
// };

// const ARAMEX_PROVIDER_ID = '6902ded28dc8ab84fb8481ee';

// // Currency mapping based on country
// const getCurrencyForCountry = (country: string): string => {
//   const currencyMap: { [key: string]: string } = {
//     'Bahrain': 'BHD',
//     'Saudi Arabia': 'SAR',
//     'UAE': 'AED',
//     'United Arab Emirates': 'AED',
//     'Kuwait': 'KWD',
//     'Oman': 'OMR',
//     'Qatar': 'QAR',
//     'Bangladesh': 'BDT'
//   };
//   return currencyMap[country] || 'BHD';
// };

// // Calculate dimensional weight (Length × Width × Height ÷ 5000)
// const calculateDimWeight = (length: number, width: number, height: number): number => {
//   return (length * width * height) / 5000;
// };

// // Calculate total weight and dimensions from cart items
// const calculateTotalPackageDetails = (cartItems: CartItem[]) => {
//   let totalActualWeight = 0;
//   let totalVolume = 0;
  
//   cartItems.forEach(item => {
//     totalActualWeight += item.weight;
//     totalVolume += (item.length * item.width * item.height);
//   });
  
//   const avgLength = Math.max(...cartItems.map(i => i.length));
//   const avgWidth = Math.max(...cartItems.map(i => i.width));
//   const avgHeight = cartItems.reduce((sum, i) => sum + i.height, 0);
  
//   const totalDimWeight = calculateDimWeight(avgLength, avgWidth, avgHeight);
//   const chargeableWeight = Math.max(totalActualWeight, totalDimWeight);
  
//   return {
//     actualWeight: totalActualWeight,
//     chargeableWeight,
//     length: avgLength,
//     width: avgWidth,
//     height: avgHeight
//   };
// };

// // Determine country code
// const getCountryCode = (country: string): string => {
//   const countryMap: { [key: string]: string } = {
//     'Bahrain': 'BH',
//     'Saudi Arabia': 'SA',
//     'UAE': 'AE',
//     'United Arab Emirates': 'AE',
//     'Kuwait': 'KW',
//     'Oman': 'OM',
//     'Qatar': 'QA',
//     'Bangladesh': 'BD'
//   };
//   return countryMap[country] || 'BH';
// };

// // Determine product type based on destination
// const getProductType = (country: string): { productGroup: string; productType: string } => {
//   if (country === 'Bahrain') {
//     return {
//       productGroup: 'DOM',
//       productType: 'OND'
//     };
//   } else {
//     return {
//       productGroup: 'EXP',
//       productType: 'PDX'
//     };
//   }
// };

// // Fetch Aramex shipping rates
// export const fetchAramexShippingRates = async (
//   params: ShippingCalculationParams
// ): Promise<ShippingRate> => {
//   const { cartItems, destinationCity, destinationCountry, destinationAddress, destinationPostCode } = params;
  
//   if (!cartItems || cartItems.length === 0) {
//     throw new Error('No cart items provided');
//   }
  
//   const packageDetails = calculateTotalPackageDetails(cartItems);
//   const countryCode = getCountryCode(destinationCountry);
//   const { productGroup, productType } = getProductType(destinationCountry);
//   const currency = getCurrencyForCountry(destinationCountry); // NEW: Get currency based on country
  
//   try {
//     const requestBody = {
//       ClientInfo: {
//         UserName: ARAMEX_CONFIG.username,
//         Password: ARAMEX_CONFIG.password,
//         Version: 'v1.0',
//         AccountNumber: ARAMEX_CONFIG.accountNumber,
//         AccountPin: ARAMEX_CONFIG.accountPin,
//         AccountEntity: ARAMEX_CONFIG.accountEntity,
//         AccountCountryCode: ARAMEX_CONFIG.accountCountryCode
//       },
//       OriginAddress: {
//         Line1: 'Building 100',
//         Line2: 'Road 200',
//         Line3: 'Block 301',
//         City: 'Manama',
//         PostCode: '123',
//         CountryCode: 'BH'
//       },
//       DestinationAddress: {
//         Line1: destinationAddress.split(',')[0] || 'House 55',
//         Line2: destinationAddress.split(',')[1] || 'Road 340',
//         Line3: destinationAddress.split(',')[2] || 'Block 905',
//         City: destinationCity || 'Manama',
//         PostCode: destinationPostCode || '456',
//         CountryCode: countryCode
//       },
//       ShipmentDetails: {
//         DescriptionOfGoods: 'General Goods',
//         GoodsOriginCountry: 'BH',
//         PaymentOptions: '',
//         ActualWeight: {
//           Value: packageDetails.actualWeight.toString(),
//           Unit: 'KG'
//         },
//         ChargeableWeight: {
//           Value: packageDetails.chargeableWeight.toString(),
//           Unit: 'KG'
//         },
//         NumberOfPieces: cartItems.length,
//         PaymentType: 'P',
//         ProductGroup: productGroup,
//         ProductType: productType,
//         Dimensions: {
//           Length: packageDetails.length.toString(),
//           Width: packageDetails.width.toString(),
//           Height: packageDetails.height.toString(),
//           Unit: 'CM'
//         }
//       },
//       PreferredCurrencyCode: currency // NEW: Use dynamic currency
//     };

//     const response = await fetch(
//       `${ARAMEX_CONFIG.baseUrl}/RateCalculator/Service_1_0.svc/json/CalculateRate`,
//       {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json'
//         },
//         body: JSON.stringify(requestBody)
//       }
//     );

//     const data = await response.json();
    
//     if (data.HasErrors) {
//       console.error('Aramex API Error:', data.Notifications);
//       throw new Error('Aramex rate calculation failed');
//     }

//     const totalAmount = data.TotalAmount?.Value || (packageDetails.chargeableWeight * 3.5);

//     return {
//       provider: 'aramex',
//       name: 'Aramex',
//       logo: '📦',
//       price: parseFloat(totalAmount),
//       currency: currency, // NEW: Return dynamic currency
//       deliveryDays: destinationCountry === 'Bahrain' ? '2-3' : '4-6',
//       description: destinationCountry === 'Bahrain' 
//         ? 'Domestic express courier service' 
//         : 'International express courier service',
//       serviceType: destinationCountry === 'Bahrain' ? 'Domestic Express' : 'International Express',
//       chargeableWeight: packageDetails.chargeableWeight,
//       providerId: ARAMEX_PROVIDER_ID
//     };
//   } catch (error) {
//     console.error('Error fetching Aramex rates:', error);
    
//     // Fallback to estimated pricing with correct currency
//     const packageDetails = calculateTotalPackageDetails(cartItems);
//     const estimatedPrice = destinationCountry === 'Bahrain' 
//       ? 3.5 + (packageDetails.chargeableWeight * 0.8)
//       : 8 + (packageDetails.chargeableWeight * 2.5);
    
//     return {
//       provider: 'aramex',
//       name: 'Aramex',
//       logo: '📦',
//       price: estimatedPrice,
//       currency: currency, // NEW: Return dynamic currency
//       deliveryDays: destinationCountry === 'Bahrain' ? '2-3' : '4-6',
//       description: 'Express courier service (Estimated)',
//       serviceType: 'Express',
//       chargeableWeight: packageDetails.chargeableWeight,
//       providerId: ARAMEX_PROVIDER_ID
//     };
//   }
// };