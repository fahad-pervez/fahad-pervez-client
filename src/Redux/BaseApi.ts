import { ProjectConfig } from "@/Config/config";
import { logout, setUser } from "@/store/Slices/AuthSlice/authSlice";
import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: `${ProjectConfig.apiBaseUrl}/api/v1`,
  credentials: "include",
});

const baseQueryWithRefreshToken: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  if (result.error && result.error.status === 401) {
    const refreshResult = await fetch(`${ProjectConfig.apiBaseUrl}/api/v1/users/refresh-token`,{
      method: "POST",
      credentials: "include"}).then(res => res.json());
    if (refreshResult.success) {
      api.dispatch(setUser({token:refreshResult.data.accessToken}));
      result = await baseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
    }
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "BaseApi",
  baseQuery: baseQueryWithRefreshToken,
  endpoints: () => ({}),
  tagTypes: [
    "USER",
    "USER_ME",
    "PRODUCTS",
    "ORDERS",
    "MESSAGE",
    "ADMIN",
    "CATEGORY",
    "DELETED_PRODUCTS",
    "CATEGORY",
    "MY_ORDER",
    "ORDER_ADMIN",
    "REVIEWS",
    "Conversations",
    "Conversation",
    "UnreadCount",
    "WISHLIST",
    "SHIPMENTS",
    "Payment",
    "WALLET",
    "WALLET_TRANSACTIONS",
    "SupportStats",
    "SupportMessages",
    "PayoutRequests",
    "VendorWallet",
    "VendorEarnings",
    "MonthlySales",
    "VendorStats",
    "AdminPayoutRequests",
    "VendorWallets",
    "CommissionStats",
    "AllWallets",
    "Topbar",
    "Hero",
    "Footer",
    "BUYERS",
    "PENDING_SELLERS",
    "SELLERS",
    "VENDOR_ORDERS",
    "Policy",
    "Partners"
  ],
});
