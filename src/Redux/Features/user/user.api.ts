import { baseApi } from "@/Redux/BaseApi";
import { UserFormData } from "@/types/SellerDashboardTypes/SettingsTypes";

// Response interfaces matching backend
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: UserFormData;
    accessToken: string;
    refreshToken: string;
  };
}

export interface RegisterCustomerPayload {
  name: string;
  email: string;
  password: string;
  address?: string;
  phone?: string;
  country?: string;
  city?: string;
  state?: string;
  postalCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface RefreshTokenPayload {
  refreshToken?: string;
}

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Registration endpoints
    registerCustomer: builder.mutation<LoginResponse, RegisterCustomerPayload>({
      query: (data) => ({
        url: "/users/register/customer",
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    // Updated registerVendor to accept FormData
    registerVendor: builder.mutation<LoginResponse, FormData>({
      query: (formData) => ({
        url: "/users/register/vendor",
        method: "POST",
        body: formData,
        credentials: "include",
        // Don't set Content-Type header - browser will set it automatically with boundary
      }),
    }),

    // Authentication endpoints
    login: builder.mutation<LoginResponse, LoginPayload>({
      query: (data) => ({
        url: "/users/login",
        method: "POST",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["USER_ME"],
    }),

    refreshToken: builder.mutation<ApiResponse<{ accessToken: string }>, RefreshTokenPayload>({
      query: (data) => ({
        url: "/users/refresh-token",
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    logout: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: "/users/logout",
        method: "POST",
        credentials: "include",
      }),
      invalidatesTags: (result) => 
        result?.success 
          ? ["USER_ME", "BUYERS", "SELLERS", "PENDING_SELLERS", "WISHLIST", "WALLET"]
          : [],
    }),

    // Profile endpoints
    getProfile: builder.query<ApiResponse<UserFormData>, void>({
      query: () => ({
        url: "/users/profile",
        credentials: "include",
      }),
      providesTags: ["USER_ME"],
    }),

    updateProfile: builder.mutation<ApiResponse<UserFormData>, FormData>({
      query: (data) => ({
        url: "/users/profile",
        method: "PATCH",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["USER_ME"],
    }),

    changePassword: builder.mutation<ApiResponse, ChangePasswordPayload>({
      query: (data) => ({
        url: "/users/change-password",
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    // Admin - Buyer management
    getAllBuyers: builder.query<ApiResponse<UserFormData[]>, void>({
      query: () => ({
        url: "/users/customers",
        credentials: "include",
      }),
      providesTags: ["BUYERS"],
    }),

    // Admin - Seller management
    getAllSellers: builder.query<ApiResponse<UserFormData[]>, void>({
      query: () => ({
        url: "/users/vendors",
        credentials: "include",
      }),
      providesTags: ["SELLERS"],
    }),

    getPendingSellers: builder.query<ApiResponse<UserFormData[]>, void>({
      query: () => ({
        url: "/users/vendors/pending",
        credentials: "include",
      }),
      providesTags: ["PENDING_SELLERS"],
    }),

    getPendingSellerById: builder.query<ApiResponse<UserFormData>, string>({
      query: (id) => ({
        url: `/users/vendors/pending/${id}`,
        credentials: "include",
      }),
      providesTags: (_result, _error, id) => [{ type: "PENDING_SELLERS", id }],
    }),

    verifyVendor: builder.mutation<ApiResponse<UserFormData>, string>({
      query: (vendorId) => ({
        url: `/users/vendor/verify/${vendorId}`,
        method: "PATCH",
        credentials: "include",
      }),
      invalidatesTags: ["PENDING_SELLERS", "SELLERS"],
    }),

    // Admin - User management
    deactivateUser: builder.mutation<ApiResponse<UserFormData>, { userId: string; reason?: string }>({
      query: ({ userId, reason }) => ({
        url: `/users/deactivate/${userId}`,
        method: "PATCH",
        body: { reason },
        credentials: "include",
      }),
      invalidatesTags: ["BUYERS", "SELLERS", "PENDING_SELLERS"],
    }),

    deleteUser: builder.mutation<ApiResponse, string>({
      query: (userId) => ({
        url: `/users/${userId}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["BUYERS", "SELLERS", "PENDING_SELLERS"],
    }),
  }),
});

export const {
  // Registration
  useRegisterCustomerMutation,
  useRegisterVendorMutation,
  
  // Authentication
  useLoginMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  
  // Profile
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  
  // Admin - Buyers
  useGetAllBuyersQuery,
  
  // Admin - Sellers
  useGetAllSellersQuery,
  useGetPendingSellersQuery,
  useGetPendingSellerByIdQuery,
  useVerifyVendorMutation,
  
  // Admin - User Management
  useDeactivateUserMutation,
  useDeleteUserMutation,
} = userApi;

// Legacy exports for backward compatibility
export const useDeActivateAccountMutation = useDeactivateUserMutation;
export const useUserLogoutMutation = useLogoutMutation;