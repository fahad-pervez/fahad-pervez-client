import { baseApi } from "@/Redux/BaseApi";

export interface PolicyVersion {
  version: number;
  content: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

export interface Policy {
  _id: string;
  type: string;
  slug: string;
  title: string;
  content: string;
  contentFormat: 'plain' | 'html';
  isActive: boolean;
  versions: PolicyVersion[];
  lastUpdatedBy?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePolicyRequest {
  type: string;
  title: string;
  content: string;
  contentFormat?: 'plain' | 'html';
  metaDescription?: string;
  metaKeywords?: string[];
}

export interface UpdatePolicyRequest {
  title?: string;
  content?: string;
  contentFormat?: 'plain' | 'html';
  isActive?: boolean;
  metaDescription?: string;
  metaKeywords?: string[];
}

export interface PolicyFilters {
  type?: string;
  isActive?: string;
  searchTerm?: string;
}

export interface RestoreVersionRequest {
  versionNumber: number;
}

export const policyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Public endpoints
    getActivePolicies: builder.query<{ success: boolean; count: number; data: Policy[] }, void>({
      query: () => '/policy/active',
      providesTags: ['Policy'],
    }),

    getPolicyByType: builder.query<{ success: boolean; data: Policy }, string>({
      query: (type) => `/policy/type/${encodeURIComponent(type)}`,
      providesTags: (_result, _error, type) => [{ type: 'Policy', id: type }],
    }),

    getPolicyBySlug: builder.query<{ success: boolean; data: Policy }, string>({
      query: (slug) => `/policy/slug/${slug}`,
      providesTags: (_result, _error, slug) => [{ type: 'Policy', id: slug }],
    }),

    searchPolicies: builder.query<{ success: boolean; count: number; data: Policy[] }, string>({
      query: (searchTerm) => `/policy/search?q=${encodeURIComponent(searchTerm)}`,
      providesTags: ['Policy'],
    }),

    // Admin endpoints
    getAllPolicies: builder.query<{ success: boolean; count: number; data: Policy[] }, PolicyFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.type) params.append('type', filters.type);
        if (filters?.isActive) params.append('isActive', filters.isActive);
        if (filters?.searchTerm) params.append('searchTerm', filters.searchTerm);
        
        const queryString = params.toString();
        return `/policy/admin/all${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ['Policy'],
    }),

    getPolicyById: builder.query<{ success: boolean; data: Policy }, string>({
      query: (id) => `/policy/admin/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Policy', id }],
    }),

    createPolicy: builder.mutation<{ success: boolean; message: string; data: Policy }, CreatePolicyRequest>({
      query: (body) => ({
        url: '/policy/admin',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Policy'],
    }),

    updatePolicy: builder.mutation<{ success: boolean; message: string; data: Policy }, { id: string; data: UpdatePolicyRequest }>({
      query: ({ id, data }) => ({
        url: `/policy/admin/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Policy', id }, 'Policy'],
    }),

    deletePolicy: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/policy/admin/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Policy'],
    }),

    togglePolicyStatus: builder.mutation<{ success: boolean; message: string; data: Policy }, string>({
      query: (id) => ({
        url: `/policy/admin/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Policy', id }, 'Policy'],
    }),

    getPolicyVersionHistory: builder.query<{ success: boolean; count: number; data: PolicyVersion[] }, string>({
      query: (id) => `/policy/admin/${id}/versions`,
      providesTags: (_result, _error, id) => [{ type: 'Policy', id: `${id}-versions` }],
    }),

    restorePolicyVersion: builder.mutation<{ success: boolean; message: string; data: Policy }, { id: string; data: RestoreVersionRequest }>({
      query: ({ id, data }) => ({
        url: `/policy/admin/${id}/restore`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Policy', id },
        { type: 'Policy', id: `${id}-versions` },
        'Policy',
      ],
    }),

    initializeDefaultPolicies: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: '/policy/admin/initialize',
        method: 'POST',
      }),
      invalidatesTags: ['Policy'],
    }),
  }),
});

export const {
  // Public hooks
  useGetActivePoliciesQuery,
  useGetPolicyByTypeQuery,
  useGetPolicyBySlugQuery,
  useSearchPoliciesQuery,
  useLazySearchPoliciesQuery,
  
  // Admin hooks
  useGetAllPoliciesQuery,
  useGetPolicyByIdQuery,
  useCreatePolicyMutation,
  useUpdatePolicyMutation,
  useDeletePolicyMutation,
  useTogglePolicyStatusMutation,
  useGetPolicyVersionHistoryQuery,
  useRestorePolicyVersionMutation,
  useInitializeDefaultPoliciesMutation,
} = policyApi;