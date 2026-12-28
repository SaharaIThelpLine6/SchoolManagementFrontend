import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const reportQuerySlice = createApi({
  reducerPath: 'reportQuery',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/reports`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['ReportTemplate', 'ReportSettings'],
  endpoints: (builder) => ({
    // ---------- Template CRUD ----------
    getReportTemplates: builder.query({
      query: (reportType = 'admission_register') => ({
        url: '/report_template',
        params: { report_type: reportType },
      }),
      providesTags: ['ReportTemplate'],
    }),

    addReportTemplate: builder.mutation({
      query: (body) => ({
        url: '/report_template',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ReportTemplate'],
    }),

    updateReportTemplate: builder.mutation({
      query: ({ TemplateID, ...body }) => ({
        url: `/report_template/${TemplateID}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ReportTemplate'],
    }),

    deleteReportTemplate: builder.mutation({
      query: (TemplateID) => ({
        url: `/report_template/${TemplateID}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ReportTemplate'],
    }),

    // ---------- টেমপ্লেটের ছবি (RustFS) ----------
    uploadCardImage: builder.mutation({
      query: (file) => {
        const body = new FormData();
        body.append('folder', 'idcards'); // image-এর আগে থাকতে হবে
        body.append('image', file);
        return { url: `${API_URL}/api/storage/upload`, method: 'POST', body };
      },
      transformResponse: (response) => response.data.key,
    }),

    /** [key] → { key: অস্থায়ী URL }; যে ছবি পাওয়া যায় না সেটা বাদ থাকে */
    getCardImageUrls: builder.query({
      queryFn: async (keys, api, extra, baseQuery) => {
        const results = await Promise.all(
          keys.map((key) => baseQuery({ url: `${API_URL}/api/storage/signed-url`, params: { key } }))
        );
        return { data: Object.fromEntries(keys.map((key, i) => [key, results[i].data?.data?.url]).filter(([, url]) => url)) };
      },
    }),

    // ---------- Filter dropdown options ----------
    getReportFilters: builder.query({
      query: () => '/student_report_filters',
    }),

    // ---------- Live student data for the builder preview ----------
    getStudentReportList: builder.query({
      query: (params = {}) => {
        // null, undefined বা empty string গুলো বাদ দিয়ে ক্লিন প্যারামিটার তৈরি করা
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
        );
        return {
          url: '/student_report_list',
          params: cleanParams,
        };
      },
    }),

    getExamRoutineReport: builder.query({
      query: (params) => ({
        url: '/exam_routine_report',
        params,
      }),
    }),

    // ⚙️ রিপোর্ট সেটিং পড়া
    getReportSettings: builder.query({
      query: (reportKey) =>
        `/report_settings?report_key=${encodeURIComponent(reportKey || 'student_report')}`,
      providesTags: (result, error, reportKey) => [
        { type: 'ReportSettings', id: reportKey || 'student_report' },
      ],
    }),

    // ⚙️ রিপোর্ট সেটিং সেভ (upsert)
    saveReportSettings: builder.mutation({
      query: (body) => ({
        url: '/report_settings',
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, body) => [
        { type: 'ReportSettings', id: body?.ReportKey || 'student_report' },
      ],
    }),
  }),
});

export const {
  useGetReportTemplatesQuery,
  useAddReportTemplateMutation,
  useUpdateReportTemplateMutation,
  useDeleteReportTemplateMutation,
  useUploadCardImageMutation,
  useGetCardImageUrlsQuery,
  useGetReportFiltersQuery,
  useGetStudentReportListQuery,
  useGetExamRoutineReportQuery,
  useGetReportSettingsQuery,
  useSaveReportSettingsMutation,
} = reportQuerySlice;