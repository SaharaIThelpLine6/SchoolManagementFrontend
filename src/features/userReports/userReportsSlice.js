// src/features/userReports/userReportsSlice.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const userReportsSlice = createApi({
  reducerPath: 'userReports',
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
  tagTypes: ['AverageVReport', 'ResultSettingsDetails', 'AdmissionFormTemplate', 'AdmissionFormSetup'],
  endpoints: (builder) => ({
    getUserReport: builder.query({
      query: ({
        report_id,
        user_type,
        gender,
        is_active,
        start_id,
        end_id,
      }) => {
        const params = new URLSearchParams({ report_id });

        if (user_type !== undefined) params.append('user_type', user_type);
        if (gender !== undefined) params.append('gender', gender);
        if (is_active !== undefined) params.append('is_active', is_active);
        if (start_id !== undefined) params.append('start_id', start_id);
        if (end_id !== undefined) params.append('end_id', end_id);

        return `user_report?${params.toString()}`;
      },
    }),
    getFeeCollectionReport: builder.query({
      query: ({
        report_id,
        session_id,
        class_id,
        exam_id,
        gender,
        is_active,
        residential_id,
        start_date,
        end_date,
        start_id,
        end_id,
        user_id
      }) => {
        const params = new URLSearchParams({ report_id });

        if (session_id !== undefined) params.append('session_id', session_id);
        if (gender !== undefined) params.append('gender', gender);
        if (class_id !== undefined) params.append('class_id', class_id);
        if (exam_id !== undefined) params.append('exam_id', exam_id);
        if (residential_id !== undefined) params.append('residential_id', residential_id);
        if (is_active !== undefined) params.append('is_active', is_active);

        if (start_date !== undefined) params.append('startDate', start_date);
        if (end_date !== undefined) params.append('endDate', end_date);

        if (start_id !== undefined) params.append('start_id', start_id);
        if (end_id !== undefined) params.append('end_id', end_id);
        if (user_id !== undefined) params.append('user_id', user_id);

        return `user_fee_report?${params.toString()}`;
      },
    }),
    getStudentReport: builder.query({
      query: ({
        report_id,
        user_type,
        gender,
        is_active,
        start_id,
        SessionID,
        SubClassID,
        ResidentialStatusId,
        NewOldId,
        DivisionID,
        DistrictID,
        permanentPoliceStationID,
      }) => {
        const params = new URLSearchParams({ report_id });

        if (user_type !== undefined) params.append('user_type', user_type);
        if (gender !== undefined) params.append('gender', gender);
        if (is_active !== undefined) params.append('is_active', is_active);
        if (start_id !== undefined) params.append('start_id', start_id);
        if (SessionID !== undefined) params.append('SessionID', SessionID);
        if (SubClassID !== undefined) params.append('SubClassID', SubClassID);
        if (ResidentialStatusId !== undefined)
          params.append('ResidentialStatusId', ResidentialStatusId);
        if (NewOldId !== undefined) params.append('NewOldId', NewOldId);
        if (DivisionID !== undefined) params.append('DivisionID', DivisionID);
        if (DistrictID !== undefined) params.append('DistrictID', DistrictID);
        if (permanentPoliceStationID !== undefined) params.append('permanentPoliceStationID', permanentPoliceStationID);

        return `student_report?${params.toString()}`;
      },
    }),
    getPointVReport: builder.query({
      query: ({
        report_id,
        session_id,
        class_id,
        exam_id,
        start_id,
        end_id,
      }) => {
        const params = new URLSearchParams();

        if (report_id !== undefined) params.append('report_id', report_id);
        if (session_id !== undefined) params.append('session_id', session_id);
        if (class_id !== undefined) params.append('class_id', class_id);
        if (exam_id !== undefined) params.append('exam_id', exam_id);
        if (start_id !== undefined) params.append('start_id', start_id);
        if (end_id !== undefined) params.append('end_id', end_id);

        return `/pointV_report?${params.toString()}`;
      },
    }),
    getAverageVReport: builder.query({
      query: ({
        report_id,
        session_id,
        class_id,
        subclass_id,
        exam_id,
        start_id,
        end_id,
        residential_id,
        is_active,
        usercode,
      }) => {
        const params = new URLSearchParams();

        if (report_id !== undefined) params.append('report_id', report_id);
        if (session_id !== undefined) params.append('session_id', session_id);
        if (class_id !== undefined) params.append('class_id', class_id);
        if (subclass_id !== undefined) params.append('subclass_id', subclass_id);
        if (exam_id !== undefined) params.append('exam_id', exam_id);
        if (start_id !== undefined) params.append('start_id', start_id);
        if (end_id !== undefined) params.append('end_id', end_id);
        if (residential_id !== undefined) params.append('residential_id', residential_id);
        if (is_active !== undefined) params.append('is_active', is_active);
        if (usercode !== undefined) params.append('usercode', usercode);

        return `/avarageV_report?${params.toString()}`;
      },
      providesTags: ['AverageVReport'],
    }),

    getDepositCostReport: builder.query({
      query: ({
        report_id,
        FundID,
        start_date,
        end_date,
        CAID,
        start_vouture,
        end_vouture,
        report_base,
        GLID,
        SLID,
        UserID,
      }) => {
        const params = new URLSearchParams({ report_id });
        if (FundID !== undefined) params.append('FundID', FundID);
        if (start_date !== undefined) params.append('StartDate', start_date);
        if (end_date !== undefined) params.append('EndDate', end_date);
        // if (ResidentialStatusId !== undefined)
        //   params.append("ResidentialStatusId", ResidentialStatusId);
        // if (NewOldId !== undefined) params.append("NewOldId", NewOldId);

        if (CAID !== undefined) params.append('accCaid', CAID);
        if (GLID !== undefined) params.append('GLID', GLID);
        if (start_vouture !== undefined)
          params.append('startVoucherNumber', start_vouture);
        if (end_vouture !== undefined)
          params.append('endVoucherNumber', end_vouture);
        if (report_base !== undefined)
          params.append('report_base', report_base);
        if (SLID !== undefined) params.append('SLID', SLID);
        if (UserID !== undefined) params.append('UserID', UserID);

        console.log(params);
        return `depositcost_report?${params.toString()}`;
      },
    }),
    getExamReport: builder.query({
      query: ({
        report_id,
        SessionID,
        ExamID,
        SubClassID,
        RDID,
        ERIsActive,
        pdf_id,
        Language,
        sevenColor,
        SortBy,
        SortOrder,
        ListType,
      }) => ({
        url: '/exam_report',
        method: 'GET',
        params: {
          report_id,
          SessionID,
          ExamID,
          SubClassID,
          RDID,
          ERIsActive,
          pdf_id,
          Language,
          sevenColor,
          SortBy,
          SortOrder,
          ListType,
        },
      }),
    }),
    // In your API slice
    getEditDeleteRecords: builder.query({
      query: ({
        monthFilter,
        dataType,
        startDate,
        endDate,
      }) => {
        // Construct query string
        const params = new URLSearchParams();

        if (monthFilter) params.append('monthFilter', monthFilter);
        if (dataType) params.append('dataType', dataType);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        return `edit_delete_record?${params.toString()}`;
      },
    }),

    postResultReportSettings: builder.mutation({
      query: (body) => ({
        url: 'save_result_form',
        method: 'POST',
        body: body,
      }),
      invalidatesTags: ['AverageVReport', 'ResultSettingsDetails'],
    }),
    getResultSettingsDetails: builder.query({
      query: () => ({
        url: `get_result_form`,
      }),
     providesTags: ['ResultSettingsDetails']

    }),

    // ---- ভর্তি ফরমের নিজের ডিজাইন (প্রবেশপত্রের আপলোডের মতোই)
    getAdmissionFormTemplates: builder.query({
      query: () => 'admission_form_templates',
      providesTags: ['AdmissionFormTemplate'],
    }),
    getAdmissionFormSetup: builder.query({
      query: () => 'admission_form_setup',
      providesTags: ['AdmissionFormSetup'],
    }),
    saveAdmissionFormSetup: builder.mutation({
      query: (setup) => ({ url: 'admission_form_setup', method: 'PUT', body: { setup } }),
      invalidatesTags: ['AdmissionFormSetup'],
    }),
    // ⚠️ body টা FormData — Content-Type নিজে বসাবেন না
    uploadAdmissionFormTemplate: builder.mutation({
      query: (formData) => ({ url: 'admission_form_template', method: 'POST', body: formData }),
      invalidatesTags: ['AdmissionFormTemplate'],
    }),
    updateAdmissionFormTemplate: builder.mutation({
      query: ({ id, design, title }) => ({
        url: `admission_form_template/${id}`,
        method: 'PATCH',
        body: { design, title },
      }),
      invalidatesTags: ['AdmissionFormTemplate'],
    }),
    deleteAdmissionFormTemplate: builder.mutation({
      query: (id) => ({ url: `admission_form_template/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdmissionFormTemplate'],
    }),

  }),
});

export const {
  useGetUserReportQuery,
  useGetFeeCollectionReportQuery,
  useGetStudentReportQuery,
  useGetDepositCostReportQuery,
  useGetAverageVReportQuery,
  useGetExamReportQuery,
  useGetPointVReportQuery,
  useGetEditDeleteRecordsQuery,
  usePostResultReportSettingsMutation,
  useGetResultSettingsDetailsQuery,
  useGetAdmissionFormTemplatesQuery,
  useGetAdmissionFormSetupQuery,
  useSaveAdmissionFormSetupMutation,
  useUploadAdmissionFormTemplateMutation,
  useUpdateAdmissionFormTemplateMutation,
  useDeleteAdmissionFormTemplateMutation,
} = userReportsSlice;
