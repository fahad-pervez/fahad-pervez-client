import { baseApi } from "@/Redux/BaseApi";

interface CartItem {
  weight: number;
  length: number;
  width: number;
  height: number;
}

interface ShippingCalculationRequest {
  cartItems: CartItem[];
  destinationCity: string;
  destinationCountry: string;
  destinationAddress: string;
  destinationPostCode: string
}

interface ShippingRate {
  vendors: any;
  data: any;
  provider: 'aramex';
  name: string;
  logo: string;
  price: number;
  currency: string;
  deliveryDays: string;
  description: string;
  serviceType: string;
  chargeableWeight: number;
  providerId: string;
}

interface ApiResponse {
  success: boolean;
  data?: ShippingRate;
  error?: string;
}

export const shippingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    calculateShipping: builder.mutation<ShippingRate, ShippingCalculationRequest>({
      query: (body) => ({
        url: '/shipping/calculate',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse) => {
        if (!response.success || !response.data) {
          throw new Error(response.error || 'Failed to calculate shipping');
        }
        return response.data;
      },
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          message: response.data?.error || response.data?.message || 'Failed to calculate shipping rates'
        };
      },
    }),
  }),
  overrideExisting: false,
});

export const { useCalculateShippingMutation } = shippingApi;