import { baseApi } from "@/Redux/BaseApi";

export enum PayoutStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED'
}

export enum PayoutMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  PAYPAL = 'PAYPAL',
  STRIPE = 'STRIPE'
}

export interface IBankDetails {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  bankCode?: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;
}

export interface IVendorWallet {
  _id: string;
  vendorId: string;
  availableBalance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  currency: string;
  lastPayoutDate?: string;
  createdAt: string;
  updatedAt: string;
  currencyBalances: any;
}

export interface IPayoutRequest {
  _id: string;
  vendorId: any;
  requestedAmount: number;
  currency: string;
  payoutMethod: PayoutMethod;
  bankDetails?: IBankDetails;
  paypalEmail?: string;
  stripeAccountId?: string;
  status: PayoutStatus;
  requestedDate: string;
  processedDate?: string;
  completedDate?: string;
  rejectionReason?: string;
  processedBy?: any;
  transactionReference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IVendorEarning {
  _id: string;
  vendorId: string;
  orderId: any;
  orderNumber: string;
  orderAmount: number;
  vendorShare: number;
  platformCommission: number;
  currency: string;
  earnedDate: string;
  payoutStatus: 'PENDING' | 'PAID';
  payoutId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IVendorSalesStats {
  totalSales: number;
  totalOrders: number;
  vendorEarnings: number;
  platformCommission: number;
  averageOrderValue: number;
  pendingEarnings: number;
  paidEarnings: number;
}

export interface IMonthlySales {
  month: string;
  year: number;
  totalSales: number;
  totalOrders: number;
  vendorEarnings: number;
  platformCommission: number;
  currency: any;
}

export interface IAdminCommissionStats {
  totalCommission: number;
  totalVendorEarnings: number;
  totalOrders: number;
  averageCommissionPerOrder: number;
  monthlyBreakdown: Array<{
    month: string;
    year: number;
    commission: number;
    vendorEarnings: number;
  }>;
}

export interface ICreatePayoutRequest {
  requestedAmount: number;
  payoutMethod: PayoutMethod;
  bankDetails?: IBankDetails;
  paypalEmail?: string;
  stripeAccountId?: string;
  notes?: string;
}

export interface IProcessPayoutRequest {
  status: PayoutStatus;
  rejectionReason?: string;
  transactionReference?: string;
  notes?: string;
}

export interface IPayoutFilters {
  vendorId?: string;
  status?: PayoutStatus;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
  pagination?: {
    limit: number;
    offset: number;
  };
}

// ============= RTK QUERY API =============
export const payoutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ========== VENDOR ENDPOINTS ==========

    getVendorWallet: builder.query<ApiResponse<IVendorWallet>, void>({
      query: () => ({
        url: "/payouts/vendor/wallet",
        method: "GET",
      }),
      providesTags: ["VendorWallet"],
    }),

    getVendorSalesStats: builder.query<
      ApiResponse<IVendorSalesStats>,
      { startDate?: string; endDate?: string }
    >({
      query: (params) => ({
        url: "/payouts/vendor/stats",
        method: "GET",
        params,
      }),
    }),

    getVendorMonthlySales: builder.query<
      ApiResponse<IMonthlySales[]>,
      { year?: number }
    >({
      query: (params) => ({
        url: "/payouts/vendor/monthly-sales",
        method: "GET",
        params,
      }),
    }),

    getVendorEarnings: builder.query<
      ApiResponse<IVendorEarning[]>,
      { startDate?: string; endDate?: string }
    >({
      query: (params) => ({
        url: "/payouts/vendor/earnings",
        method: "GET",
        params,
      }),
      providesTags: ["VendorEarnings"],
    }),

    createPayoutRequest: builder.mutation<
      ApiResponse<IPayoutRequest>,
      ICreatePayoutRequest
    >({
      query: (body) => ({
        url: "/payouts/vendor/requests",
        method: "POST",
        body,
      }),
      invalidatesTags: ["VendorWallet", "PayoutRequests"],
    }),

    getVendorPayoutRequests: builder.query<
      ApiResponse<IPayoutRequest[]>,
      void
    >({
      query: () => ({
        url: "/payouts/vendor/requests",
        method: "GET",
      }),
      providesTags: ["PayoutRequests"],
    }),

    // ========== ADMIN ENDPOINTS ==========

    getAllPayoutRequests: builder.query<
      ApiResponse<IPayoutRequest[]>,
      IPayoutFilters | void
    >({
      query: (params) => ({
        url: "/payouts/admin/requests",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["PayoutRequests"],
    }),

    getPayoutRequestById: builder.query<
      ApiResponse<IPayoutRequest>,
      string
    >({
      query: (id) => ({
        url: `/payouts/admin/requests/${id}`,
        method: "GET",
      }),
      providesTags: ["PayoutRequests"],
    }),

    processPayoutRequest: builder.mutation<
      ApiResponse<IPayoutRequest>,
      { id: string; data: IProcessPayoutRequest }
    >({
      query: ({ id, data }) => ({
        url: `/payouts/admin/requests/${id}/process`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["PayoutRequests", "VendorWallet", "AllWallets"],
    }),

    getAdminCommissionStats: builder.query<
      ApiResponse<IAdminCommissionStats>,
      { startDate?: string; endDate?: string }
    >({
      query: (params) => ({
        url: "/payouts/admin/commission-stats",
        method: "GET",
        params,
      }),
      providesTags: ["CommissionStats"],
    }),

    getAllVendorWallets: builder.query<
      ApiResponse<IVendorWallet[]>,
      { limit?: number; offset?: number }
    >({
      query: (params) => ({
        url: "/payouts/admin/vendor-wallets",
        method: "GET",
        params,
      }),
      providesTags: ["AllWallets"],
    }),

    getVendorWalletById: builder.query<
      ApiResponse<IVendorWallet>,
      string
    >({
      query: (vendorId) => ({
        url: `/payouts/admin/vendor-wallets/${vendorId}`,
        method: "GET",
      }),
      providesTags: ["AllWallets"],
    }),
  }),

  overrideExisting: false,
});

// Export hooks
export const {
  useGetVendorWalletQuery,
  useGetVendorSalesStatsQuery,
  useGetVendorMonthlySalesQuery,
  useGetVendorEarningsQuery,
  useCreatePayoutRequestMutation,
  useGetVendorPayoutRequestsQuery,

  useGetAllPayoutRequestsQuery,
  useGetPayoutRequestByIdQuery,
  useProcessPayoutRequestMutation,
  useGetAdminCommissionStatsQuery,
  useGetAllVendorWalletsQuery,
  useGetVendorWalletByIdQuery,
} = payoutApi;
