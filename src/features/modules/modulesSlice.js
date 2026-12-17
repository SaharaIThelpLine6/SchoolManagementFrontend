// মডিউল: মাদ্রাসার নিজের তালিকা (/api/modules) ও অ্যাডমিনের ব্যবস্থাপনা (/api/admin/modules)
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const modulesSlice = createApi({
  reducerPath: 'modules',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['MyModules', 'AdminModules', 'SchoolModules', 'ModulePayments'],
  endpoints: (builder) => ({
    // ---------- মাদ্রাসা ----------
    getMyModules: builder.query({
      query: () => '/modules',
      providesTags: ['MyModules'],
    }),
    toggleMyModule: builder.mutation({
      query: ({ id, enabled }) => ({ url: `/modules/${id}`, method: 'PUT', body: { enabled } }),
      invalidatesTags: ['MyModules'],
    }),

    getModulePayments: builder.query({
      query: () => '/modules/payments',
      providesTags: ['ModulePayments'],
    }),
    // { moduleId, quantity, callbackURL } → { bkashURL }
    createModulePayment: builder.mutation({
      query: (body) => ({ url: '/modules/payments', method: 'POST', body }),
    }),
    executeModulePayment: builder.mutation({
      // { paymentID, invoiceNumber }
      query: (body) => ({ url: '/modules/payments/execute', method: 'POST', body }),
      invalidatesTags: ['ModulePayments', 'MyModules', 'SchoolModules'],
    }),

    // ---------- অ্যাডমিন ----------
    getAdminModulePayments: builder.query({
      query: () => '/admin/modules/payments',
      providesTags: ['ModulePayments'],
    }),
    getAdminModules: builder.query({
      query: () => '/admin/modules',
      providesTags: ['AdminModules'],
    }),
    createAdminModule: builder.mutation({
      query: (body) => ({ url: '/admin/modules', method: 'POST', body }),
      invalidatesTags: ['AdminModules', 'SchoolModules', 'MyModules'],
    }),
    updateAdminModule: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/modules/${id}`, method: 'PUT', body }),
      invalidatesTags: ['AdminModules', 'SchoolModules', 'MyModules'],
    }),
    deleteAdminModule: builder.mutation({
      query: (id) => ({ url: `/admin/modules/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminModules', 'SchoolModules', 'MyModules'],
    }),
    getSchoolModules: builder.query({
      query: (databaseName) => `/admin/modules/school/${encodeURIComponent(databaseName)}`,
      providesTags: ['SchoolModules'],
    }),
    saveSchoolModule: builder.mutation({
      query: ({ databaseName, id, allowed, disableDate }) => ({
        url: `/admin/modules/school/${encodeURIComponent(databaseName)}/${id}`,
        method: 'PUT',
        body: { allowed, disableDate },
      }),
      invalidatesTags: ['SchoolModules', 'MyModules'],
    }),
  }),
});

export const {
  useGetMyModulesQuery,
  useToggleMyModuleMutation,
  useGetModulePaymentsQuery,
  useCreateModulePaymentMutation,
  useExecuteModulePaymentMutation,
  useGetAdminModulePaymentsQuery,
  useGetAdminModulesQuery,
  useCreateAdminModuleMutation,
  useUpdateAdminModuleMutation,
  useDeleteAdminModuleMutation,
  useGetSchoolModulesQuery,
  useSaveSchoolModuleMutation,
} = modulesSlice;
