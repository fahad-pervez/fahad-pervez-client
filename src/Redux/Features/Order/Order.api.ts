import { baseApi } from "@/Redux/BaseApi";

export interface CreateOrderRequest {
  fullName: string;
  mobileNumber: string;
  country: string;
  addressSpecific: string;
  city: string;
  state: string;
  zipCode: string;
  products: Array<{
    productId: string;
    quantity: number;
    currency?: string;
  }>;
  shippingMethodId: string;
  totalPrice: number;
  shippingFee: number;
  discount?: number;
  tax?: number;
  baseCurrency?: string;
  promoCode?: string;
  estimatedDeliveryDate?: string;
  orderNotes?: string;
  paymentMethod?: "WALLET" | "GATEWAY" | "CASH_ON_DELIVERY";
  transactionId?: string;
}

export interface InitiatePaymentResponse {
  sessionId: string;
  successIndicator: string;
  orderId: string;
  amount: number;
  currency: string;
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Main User Order Endpoints ─────────────────────────────────
    createOrder: builder.mutation<
      { success: boolean; data: any },
      CreateOrderRequest
    >({
      query: (data) => ({
        url: "/orders",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ORDERS"],
    }),

    initiateOrderPayment: builder.mutation<
      { success: boolean; data: InitiatePaymentResponse },
      { orderId: string }
    >({
      query: (data) => ({
        url: "/orders/initiate-payment",
        method: "POST",
        body: data,
      }),
    }),

    handleOrderPaymentCallback: builder.mutation<
      { message: string; success: boolean; data: any },
      {
        resultIndicator: string;
        successIndicator: string;
        sessionId: string;
        orderId: string;
      }
    >({
      query: (data) => ({
        url: "/orders/payment-callback",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ORDERS"],
    }),

    getMyOrders: builder.query<
      { success: boolean; count: number; data: any[] },
      { status?: string } | undefined
    >({
      query: (params) => ({
        url: "/orders/my-orders",
        params,
      }),
      providesTags: ["ORDERS"],
    }),

    getOrderById: builder.query<{ success: boolean; data: any }, string>({
      query: (id) => `/orders/admin/${id}`,
      providesTags: ["ORDERS"],
    }),

    trackOrderByNumber: builder.query<{ success: boolean; data: any }, string>({
      query: (orderNumber) => `/orders/track/${orderNumber}`,
    }),

    cancelOrder: builder.mutation<
      { success: boolean; data: any },
      { orderId: string; reason?: string }
    >({
      query: ({ orderId, reason }) => ({
        url: `/orders/${orderId}/cancel`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["ORDERS"],
    }),

    // ─── Admin + Vendor Shared ─────────────────────────────────────
    getAllOrdersByAdminAndVendor: builder.query<
      { success: boolean; count: number; data: any[] },
      { status?: string } | undefined
    >({
      query: (params) => ({
        url: "/orders/admin",
        params,
      }),
      providesTags: ["ORDER_ADMIN"],
    }),

    getMyOrderStats: builder.query<{ success: boolean; data: any }, void>({
      query: () => "/orders/my-stats",
      providesTags: ["ORDERS"],
    }),

    // ─── Vendor Specific ───────────────────────────────────────────
    getMyVendorOrders: builder.query<
      { success: boolean; count: number; data: any[] },
      { status?: string; paymentStatus?: string } | undefined
    >({
      query: (params) => ({
        url: "/orders/vendor/my-orders",
        params,
      }),
      providesTags: ["VENDOR_ORDERS"],
    }),

    getMyVendorOrderStats: builder.query<
      {
        success: boolean;
        data: {
          totalOrders: number;
          pending: number;
          confirmed: number;
          preparingForShipment: number;
          outForDelivery: number;
          delivered: number;
          cancelled: number;
          totalRevenue: number;
          averageOrderValue: number;
          revenueByCurrency?: Record<string, number>;
        };
      },
      void
    >({
      query: () => "/orders/vendor/my-stats",
      providesTags: ["VENDOR_ORDERS"],
    }),

    // ─── Admin Statistics & Management ─────────────────────────────
    getOrderStatsAdmin: builder.query<
      {
        success: boolean;
        data: {
          totalOrders: number;
          totalUsers: number;
          pending: number;
          confirmed: number;
          preparingForShipment: number;
          outForDelivery: number;
          delivered: number;
          cancelled: number;
          totalRevenue: number;
          averageOrderValue: number;
          revenueByCurrency?: Record<string, number>;
          percentage: {
            totalOrders: number | null;
            totalRevenue: number | null;
            averageOrderValue: number | null;
            totalUsers: number | null;
          };
        };
      },
      void
    >({
      query: () => "/orders/admin/stats",
      providesTags: ["ORDER_ADMIN"],
    }),

    getRecentOrdersAdminAndVendor: builder.query<
      { success: boolean; count: number; data: any[] },
      { limit?: number } | undefined
    >({
      query: (params) => ({
        url: "/orders/admin/recent",
        params,
      }),
      providesTags: ["ORDER_ADMIN"],
    }),

    getOrderByIdAdmin: builder.query<{ success: boolean; data: any }, string>({
      query: (id) => `/orders/admin/${id}`,
      providesTags: ["ORDER_ADMIN"],
    }),

    deleteOrderByIdAdmin: builder.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (id) => ({
        url: `/orders/admin/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ORDERS", "ORDER_ADMIN", "VENDOR_ORDERS"],
    }),

    updateOrderStatusAdmin: builder.mutation<
      { success: boolean; data: any },
      {
        id: string;
        data: { status: string; note?: string; trackingNumber?: string };
      }
    >({
      query: ({ id, data }) => ({
        url: `/orders/admin/${id}/status`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["ORDER_ADMIN", "VENDOR_ORDERS", "ORDERS"],
    }),

    updatePaymentWithHistory: builder.mutation<
      { success: boolean; data: any },
      { id: string; data: any }
    >({
      query: ({ id, data }) => ({
        url: `/orders/admin/${id}/payment-history`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["ORDER_ADMIN", "ORDERS", "VENDOR_ORDERS"],
    }),

    updateOrderPaymentStatusAdmin: builder.mutation<
      { success: boolean; data: any },
      { orderId: string; paymentStatus: string }
    >({
      query: ({ orderId, paymentStatus }) => ({
        url: `/orders/admin/${orderId}/payment-status`,
        method: "PUT",
        body: { paymentStatus },
      }),
      invalidatesTags: ["ORDERS", "ORDER_ADMIN", "VENDOR_ORDERS"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useCreateOrderMutation,
  useInitiateOrderPaymentMutation,
  useHandleOrderPaymentCallbackMutation,
  useGetMyOrdersQuery,
  useGetAllOrdersByAdminAndVendorQuery,
  useGetRecentOrdersAdminAndVendorQuery,
  useGetOrderStatsAdminQuery,
  useDeleteOrderByIdAdminMutation,
  useUpdateOrderStatusAdminMutation,
  useGetOrderByIdQuery,
  useTrackOrderByNumberQuery,
  useCancelOrderMutation,
  useGetMyOrderStatsQuery,
  useUpdateOrderPaymentStatusAdminMutation,
  useUpdatePaymentWithHistoryMutation,
  useGetOrderByIdAdminQuery,
  // Vendor hooks
  useGetMyVendorOrdersQuery,
  useGetMyVendorOrderStatsQuery,
} = orderApi;
