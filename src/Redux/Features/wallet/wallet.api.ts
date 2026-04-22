import { baseApi } from "@/Redux/BaseApi";

export interface WalletBalance {
  balance: number;
  currency: string;
  userId: string;
}

export interface WalletTransaction {
  transactionId: string;
  type: 'Credit' | 'Debit' | 'Refund' | 'Withdrawal';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  status: 'Pending' | 'Completed' | 'Failed' | 'Cancelled';
  paymentMethod?: string;
  gatewayTransactionId?: string;
  createdAt: string;
}

export interface WalletStats {
  currentBalance: number;
  totalCredits: number;
  totalDebits: number;
  totalRefunds: number;
  totalTransactions: number;
  currency: string;
}

export interface InitiateCreditResponse {
  sessionId: string;
  successIndicator: string;
  orderId: string;
}

// Inject wallet endpoints into baseApi
export const walletApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get wallet balance
    getWalletBalance: builder.query<{ success: boolean; data: WalletBalance }, void>({
      query: () => '/wallet/balance',
      providesTags: ['WALLET'],
    }),

    // Get full wallet details
    getWallet: builder.query<{ success: boolean; data: any }, void>({
      query: () => '/wallet',
      providesTags: ['WALLET'],
    }),

    // Get wallet transactions
    getWalletTransactions: builder.query<
      { success: boolean; count: number; data: WalletTransaction[] },
      {
        type?: string;
        status?: string;
        startDate?: string;
        endDate?: string;
        minAmount?: number;
        maxAmount?: number;
      }
    >({
      query: (params) => ({
        url: '/wallet/transactions',
        params,
      }),
      providesTags: ['WALLET_TRANSACTIONS'],
    }),

    // Get wallet stats
    getWalletStats: builder.query<{ success: boolean; data: WalletStats }, void>({
      query: () => '/wallet/stats',
      providesTags: ['WALLET'],
    }),

    // Initiate wallet credit
    initiateWalletCredit: builder.mutation<
      { success: boolean; data: InitiateCreditResponse },
      { amount: number; currency?: string; description?: string }
    >({
      query: (data) => ({
        url: '/wallet/initiate-credit',
        method: 'POST',
        body: data,
      }),
    }),

    // Handle wallet credit callback
    handleWalletCreditCallback: builder.mutation<
      { success: boolean; data: any },
      {
        resultIndicator: string;
        successIndicator: string;
        sessionId: string;
        orderId: string;
      }
    >({
      query: (data) => ({
        url: '/wallet/credit-callback',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['WALLET', 'WALLET_TRANSACTIONS'],
    }),

    // Check wallet balance sufficiency
    checkBalanceSufficiency: builder.query<
      { success: boolean; data: { hasSufficientBalance: boolean } },
      number
    >({
      query: (amount) => `/wallet/check-balance?amount=${amount}`,
    }),
  }),

  overrideExisting: false,
});

// Export hooks
export const {
  useGetWalletBalanceQuery,
  useGetWalletQuery,
  useGetWalletTransactionsQuery,
  useGetWalletStatsQuery,
  useInitiateWalletCreditMutation,
  useHandleWalletCreditCallbackMutation,
  useCheckBalanceSufficiencyQuery,
  useLazyCheckBalanceSufficiencyQuery,
} = walletApi;
