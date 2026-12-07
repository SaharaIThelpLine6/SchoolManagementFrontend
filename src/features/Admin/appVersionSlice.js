// src/features/Admin/appVersionSlice.js
// Admin: parent / teacher mobile app version control (force & soft update)
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const appVersionSlice = createApi({
  reducerPath: 'appVersion',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/admin/app-version`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['AppVersion'],
  endpoints: (builder) => ({
    // সব অ্যাপের version config
    getAppVersions: builder.query({
      query: () => '/',
      providesTags: ['AppVersion'],
    }),

    // একটি অ্যাপের version আপডেট
    updateAppVersion: builder.mutation({
      query: ({ ID, ...body }) => ({
        url: `/${ID}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AppVersion'],
    }),
  }),
});

export const { useGetAppVersionsQuery, useUpdateAppVersionMutation } = appVersionSlice;
