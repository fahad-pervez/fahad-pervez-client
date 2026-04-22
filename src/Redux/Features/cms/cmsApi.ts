import { baseApi } from "@/Redux/BaseApi";

export const cmsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ========== TOPBAR ==========
    getTopbar: builder.query<any, void>({
      query: () => 'cms/topbar',
      providesTags: ['Topbar'],
    }),

    updateTopbar: builder.mutation<any, any>({
      query: (data) => ({
        url: 'cms/topbar',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Topbar'],
    }),

    // ========== HERO ==========
    getAllHeroes: builder.query<any, void>({
      query: () => 'cms/hero',
      providesTags: ['Hero'],
    }),

    getHeroById: builder.query<any, string>({
      query: (id) => `cms/hero/${id}`,
      providesTags: ['Hero'],
    }),

    createHero: builder.mutation<any, any>({
      query: (data) => ({
        url: 'cms/hero',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Hero'],
    }),

    updateHero: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `cms/hero/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Hero'],
    }),

    deleteHero: builder.mutation<any, string>({
      query: (id) => ({
        url: `cms/hero/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Hero'],
    }),

    // ========== FOOTER ==========
    getFooter: builder.query<any, void>({
      query: () => 'cms/footer',
      providesTags: ['Footer'],
    }),

    updateFooter: builder.mutation<any, any>({
      query: (data) => ({
        url: 'cms/footer',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Footer'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetTopbarQuery,
  useUpdateTopbarMutation,
  useGetAllHeroesQuery,
  useGetHeroByIdQuery,
  useCreateHeroMutation,
  useUpdateHeroMutation,
  useDeleteHeroMutation,
  useGetFooterQuery,
  useUpdateFooterMutation,
} = cmsApi;