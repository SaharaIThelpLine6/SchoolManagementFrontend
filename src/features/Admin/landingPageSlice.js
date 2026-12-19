// src/features/Admin/landingPageSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL = import.meta.env.VITE_SERVER_URL;

export const landingPageSlice = createApi({
  reducerPath: 'landingPage',
  baseQuery: fetchBaseQuery({
    // আপনার ব্যাকএন্ডে রাউট যেভাবে মাউন্ট করা হয়েছে সেই অনুযায়ী পাথটি ঠিক করে নিন
    baseUrl: `${API_URL}/api/admin/landing-page`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['LandingPage'],
  endpoints: (builder) => ({

    // GET all landing page entries
    getLandingPages: builder.query({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      providesTags: ['LandingPage'],
    }),

    // CREATE or UPDATE landing page (ID থাকলে update, না থাকলে create)
    saveLandingPage: builder.mutation({
      query: (formData) => ({
        url: '/',
        method: 'POST',
        body: formData, // FormData হলে Content-Type হেডার ম্যানুয়ালি সেট করা যাবে না
      }),
      invalidatesTags: ['LandingPage'],
    }),

    // DELETE landing page by ID
    deleteLandingPage: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['LandingPage'],
    }),

    // Public landing page list (no token required)
    getPublicLandingPages: builder.query({
      query: () => ({
        url: '/public',
        method: 'GET',
      }),
      providesTags: ['LandingPage'],
    }),

    // Uploads images that go inside the Content body
    uploadContentImages: builder.mutation({
      query: (formData) => ({
        url: '/content-image',
        method: 'POST',
        body: formData,
      }),
    }),

  }),
});

export const {
  useGetLandingPagesQuery,
  useGetPublicLandingPagesQuery,
  useSaveLandingPageMutation,
  useDeleteLandingPageMutation,
  useUploadContentImagesMutation,
} = landingPageSlice;
