import { baseApi } from "@/Redux/BaseApi";

interface Partner {
  _id: string;
  logo: string;
  name: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const partnersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all partners
    getAllPartners: builder.query<ApiResponse<Partner[]>, void>({
      query: () => '/partners',
      providesTags: ['Partners'],
    }),

    // Get partner by ID_
    getPartnerById: builder.query<ApiResponse<Partner>, string>({
      query: (id) => `/partners/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Partners', id }],
    }),

    // Create partner
    createPartner: builder.mutation<ApiResponse<Partner>, FormData>({
      query: (formData) => ({
        url: '/partners',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Partners'],
    }),

    // Update partner
    updatePartner: builder.mutation<ApiResponse<Partner>, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/partners/${id}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Partners', id }, 'Partners'],
    }),

    // Delete partner
    deletePartner: builder.mutation<ApiResponse<void>, string>({
      query: (id) => ({
        url: `/partners/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Partners'],
    }),
  }),
});

export const {
  useGetAllPartnersQuery,
  useGetPartnerByIdQuery,
  useCreatePartnerMutation,
  useUpdatePartnerMutation,
  useDeletePartnerMutation,
} = partnersApi;