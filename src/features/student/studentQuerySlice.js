import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { paymentSlice } from '../payment/paymentSlice';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const userStudentSlice = createApi({
  reducerPath: 'userStudent',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/students`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'Student',
    'StudentVacation',
    'StudentVacationType',
    'StudentReports',
    'ExamNames',
    'UsersOnlineRegInfo',
    'StudentAdmissions',
    'HomeWorks',
    'AdmissionTimeMessage',
    'HomeWorkGroups',
    'CertificateTemplate',
  ],
  endpoints: (builder) => ({
    getStudentBySearch: builder.query({
      query: ({
        search,
        ClassID,
        SessionID,
        NewOldId,
        GenderID,
        SubClassID,
        ResidentialStatusId,
        page,
        limit,
      }) => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (ClassID) params.append('ClassID', ClassID);
        if (GenderID) params.append('GenderID', GenderID);
        if (SessionID) params.append('SessionID', SessionID);
        if (NewOldId) params.append('NewOldId', NewOldId);
        if (SubClassID) params.append('SubClassID', SubClassID);
        if (ResidentialStatusId) params.append('ResidentialStatusId', ResidentialStatusId);
        if (page) params.append('page', page);
        if (limit) params.append('limit', limit);

        return `search_student?${params.toString()}`;
      },
      serializeQueryArgs: ({ queryArgs }) => {
        const { page, ...rest } = queryArgs;
        return rest;
      },

      merge: (currentCache, newItems) => {
        // page ছাড়া ডাকলে সরাসরি array আসে — নতুন তালিকাই বসে
        if (!newItems?.pagination) return newItems;
        if (newItems.pagination.currentPage === 1) {
          currentCache.data = newItems.data;
        } else {
          currentCache.data.push(...newItems.data);
        }
        currentCache.pagination = newItems.pagination;
      },

      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg?.page !== previousArg?.page;
      },

      providesTags: ['Student'],
    }),

    getFilteredAdmissionStudents: builder.query({
      query: ({
        FilterID,
        UserCode,
        UserName,
        Mobile1,
        SessionID,
        SubClassID,
        AdmissionSerial,
      }) => {
        const params = new URLSearchParams();

        if (FilterID) params.append('FilterID', FilterID);
        if (UserCode) params.append('UserCode', UserCode);
        if (UserName) params.append('UserName', UserName);
        if (Mobile1) params.append('Mobile1', Mobile1);
        if (SessionID) params.append('SessionID', SessionID);
        if (SubClassID) params.append('SubClassID', SubClassID);
        if (AdmissionSerial) params.append('AdmissionSerial', AdmissionSerial);

        return `/filter_admission_students?${params.toString()}`;
      },
      providesTags: ['Student'],
    }),

    changeStudentClass: builder.mutation({
      query: (studentData) => ({
        url: 'update_student_class',
        method: 'POST',
        body: studentData,
      }),
      invalidatesTags: ['Student'],
    }),

    getStudent: builder.query({
      query: () => 'view_students',
      providesTags: ['Student'],
    }),

    getStudentReportCets: builder.query({
      query: () => `get_studentreport_cet`,
      providesTags: ['StudentReportsCet'],
    }),
    postStudentInfo: builder.mutation({
      query: (data) => ({
        url: `insert_student_info`,
        method: 'POST',
        body: data,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            paymentSlice.util.invalidateTags(['MadrashaQuotaInfo'])
          );
        } catch (err) {
          console.error(err);
        }
      },
      invalidatesTags: ['Student', "MadrashaQuotaInfo"],
    }),
    postGuardianInfo: builder.mutation({
      query: (data) => ({
        url: `insert_guardian_info`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Student'],
    }),
    getUserById: builder.query({
      query: (userId) => `/user/${userId}`,
      providesTags: ['Student'],
    }),
    getFilteredStudents: builder.query({
      query: ({
        page = 1,
        limit = 10,
        userTypeID,
        filterTypeId,
        filterValue,
        UserAction,
        SessionID,    // ✅ NEW
        SubClassID,   // ✅ NEW
      }) => {
        const params = new URLSearchParams();

        params.append('page', page);
        params.append('limit', limit);

        if (userTypeID) params.append('userTypeID', userTypeID);
        if (filterTypeId) params.append('filterTypeId', filterTypeId);
        if (filterValue) params.append('filterValue', filterValue);

        // UserAction filter (0 বা 1 দুটোই পাঠাবে)
        if (UserAction !== undefined && UserAction !== null && UserAction !== '') {
          params.append('UserAction', UserAction);
        }

        // ✅ NEW: Session filter
        if (SessionID !== undefined && SessionID !== null && SessionID !== '') {
          params.append('SessionID', SessionID);
        }

        // ✅ NEW: SubClass filter
        if (SubClassID !== undefined && SubClassID !== null && SubClassID !== '') {
          params.append('SubClassID', SubClassID);
        }

        return `/student_filter?${params.toString()}`;
      },
      providesTags: ['Student'],
    }),
    postStudentReportCets: builder.mutation({
      query: (data) => ({
        url: `student_report_cet`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['StudentReportsCet'],
    }),

    updateStudentReportCets: builder.mutation({
      query: (data) => ({
        url: `student_report_cet/${data.catid}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['StudentReportsCet'],
    }),

    getStudentReportType: builder.query({
      query: () => `get_studentreport_type`,
      providesTags: ['StudentReportsType'],
    }),

    postStudentReportType: builder.mutation({
      query: (data) => ({
        url: `student_report_type`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['StudentReportsType'],
    }),

    updateStudentReportType: builder.mutation({
      query: (data) => ({
        url: `student_report_type/${data.catid}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['StudentReportsType'],
    }),

    getStudentReports: builder.query({
      query: ({ userCode, classID, SessionID }) => {
        const params = new URLSearchParams();
        if (userCode) params.append('StudentCode', userCode);
        if (classID) params.append('SubClassID', classID);
        if (SessionID) params.append('SessionID', SessionID);
        return `get_studentreports?${params.toString()}`;
      },

      providesTags: ['StudentReports'],
    }),

    postStudentCharacterReport: builder.mutation({
      query: (data) => ({
        url: `student_character_report`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['StudentReports'],
    }),

    updateStudentCharacterReport: builder.mutation({
      query: (data) => ({
        url: `student_character_report`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['StudentReports'],
    }),

    deleteStudentCharacterReport: builder.mutation({
      query: (id) => ({
        url: `student_character_report/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['StudentReports'],
    }),
    postEnglishAndArobicName: builder.mutation({
      query: (data) => ({
        url: `student_translate`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Student'],
    }),

    // Vacation List
    getStudentsVacationList: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/get_vacation_list?page=${page}&limit=${limit}`,
      providesTags: ['StudentVacation'],
    }),

    postStudentsVacation: builder.mutation({
      query: (body) => ({
        url: `student_vacation`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['StudentVacation'],
    }),

    updateStudentsVacation: builder.mutation({
      query: (body) => ({
        url: `student_vacation/${body.ID}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['StudentVacation'],
    }),
    deleteStudentsVacation: builder.mutation({
      query: (id) => ({
        url: `student_vacation/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['StudentVacation'],
    }),

    // Vacation Type List
    getStudentsVacationTypeList: builder.query({
      query: () => `get_studentvacation_type_list`,
      providesTags: ['StudentVacationType'],
    }),
    postStudentsVacationType: builder.mutation({
      query: (body) => ({
        url: `studentvacation_type`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['StudentVacationType'],
    }),
    updateStudentsVacationType: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `studentvacation_type/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['StudentVacationType'],
    }),
    deleteStudentsVacationType: builder.mutation({
      query: (id) => ({
        url: `studentvacation_type/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['StudentVacationType'], // Ensures the list is refreshed
    }),
    // Transfer Certificate
    getStudentsTransferCertificate: builder.query({
      query: () => `get_student_transfer_certificate`,
      providesTags: ['StudentTransferCertificate'],
    }),
    getExamNames: builder.query({
      query: () => `get_exam_names`,
      providesTags: ['ExamNames'],
    }),
    getLastAdmissionUserCode: builder.query({
      query: () => `next_user_code`,
      providesTags: ['Users'],
    }),
    postStudentsTransferCertificate: builder.mutation({
      query: (body) => ({
        url: `student_transfer_certificate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['StudentTransferCertificate'],
    }),
    updateStudentsTransferCertificate: builder.mutation({
      query: ({ id, body }) => ({
        url: `student_transfer_certificate/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'StudentTransferCertificate', id },
        'StudentTransferCertificate', // Invalidate both specific and all queries
      ],
    }),
    postChnageStudentGroup: builder.mutation({
      query: ({ id, body }) => ({
        url: `change_studentgroup/${id}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Student'], // Ensures the list is refreshed
    }),

    deleteStudentsTransferCertificate: builder.mutation({
      query: (id) => ({
        url: `student_transfer_certificate/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CertificateTemplate'], // Ensures the list is refreshed
    }),
    getUsersOnlineRegInfo: builder.query({
      query: ({ page = 1, limit = 20 }) =>
        `get_User_Onlice_RegInfo?page=${page}&limit=${limit}`,
      providesTags: ['UsersOnlineRegInfo'],
    }),
    postStudentAdmission: builder.mutation({
      query: (body) => ({
        url: `student_admission`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['UsersOnlineRegInfo', 'Student'], // Ensures the list is refreshed
    }),
    postStudentAdmissionInsert: builder.mutation({
      query: (body) => ({
        url: `insert_student`,
        method: 'POST',
        body: { data: body },
      }),
      invalidatesTags: ['StudentAdmissions', 'Student'],
    }),

    getStudentsAdmissionData: builder.query({
      query: () => `view_useronly_students`,
      providesTags: ['StudentAdmissions', 'Student'],
    }),

    getHomeWorks: builder.query({
      query: ({ SessionID, SubClassID }) => ({
        url: 'home_works',
        params: { SessionID, SubClassID },
      }),
      providesTags: ['HomeWorks'],
    }),

    getHomeWork: builder.query({
      query: (id) => `home_work/${id}`,
      providesTags: ['HomeWorks'],
    }),
    postHomeWorkSingle: builder.mutation({
      query: (body) => ({
        url: `home_work`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['HomeWorks'],
    }),
    postHomeWork: builder.mutation({
      query: (body) => ({
        url: `create_group_home_work`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['HomeWorks'],
    }),

    putHomeWork: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `home_work/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['HomeWorks'],
    }),
    deleteHomeWork: builder.mutation({
      query: (id) => ({
        url: `home_work/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['HomeWorks'],
    }),
    getStudentsBySubClassID: builder.query({
      query: ({ SessionID, SubClassID }) => ({
        url: 'get_students_by_subclassid',
        params: { SessionID, SubClassID },
      }),
      providesTags: ['HomeWorks'],
    }),
    getAdmissionStudents: builder.query({
      query: ({ sessionid, examid, classid }) => ({
        url: `get_online_admission_student/${sessionid}/${examid}/${classid}`,
      }),
      providesTags: ['NewClassStudentAdmissions'],
    }),
    postNewClassStudentamission: builder.mutation({
      query: (body) => ({
        url: `new_class_student_admission`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['NewClassStudentAdmissions'],
    }),

    deleteNewClassStudentAdmission: builder.mutation({
      query: ({ graid }) => ({
        url: `delete_class_student_admission/${graid}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['NewClassStudentAdmissions'],
    }),
    // Get admission time message
    getAdmissionTimeMessage: builder.query({
      query: () => ({
        url: 'admission_time_message',
      }),
      providesTags: ['AdmissionTimeMessage'],
    }),
    getStudentAttendanceToday: builder.query({
      query: ({ sessionId, classId, date } = {}) => ({
        url: "student_attendance/today",
        params: {
          ...(sessionId && { sessionId }),
          ...(classId && { classId }),
          ...(date && { date }),
        },
      }),
    }),
    // Post admission time message
    postAdmissionTimeMessage: builder.mutation({
      query: (body) => ({
        url: `admission_time_message`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdmissionTimeMessage'],
    }),
    // Update admission time message
    putAdmissionTimeMessage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `admission_time_message/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AdmissionTimeMessage'],
    }),
    // Delete admission time message
    deleteAdmissionTimeMessage: builder.mutation({
      query: (id) => ({
        url: `admission_time_message/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdmissionTimeMessage'],
    }),
    // Get admission time message by id
    getSingleAdmissionTimeMessage: builder.query({
      query: (id) => ({
        url: `admission_time_message/${id}`,
      }),
      providesTags: ['AdmissionTimeMessage'],
    }),

    // ==================== HomeWork Groups ====================

    getHomeWorkGroups: builder.query({
      query: (params = {}) => ({
        url: 'home_work_groups',
        method: 'GET',
        params,
      }),
      providesTags: ['HomeWorkGroups'],
    }),
    getHomeWorkGroupsTeacher: builder.query({
      query: (params = {}) => ({
        url: 'home_work_groups_for_teacher',
        method: 'GET',
        params,
      }),
      providesTags: ['HomeWorkGroups'],
    }),

    getHomeWorkGroupById: builder.query({
      query: (id) => ({
        url: `home_work_groups/${id}`,
        method: 'GET',
      }),
      providesTags: ['HomeWorkGroups'],
    }),

    postHomeWorkGroup: builder.mutation({
      query: (body) => ({
        url: 'home_work_groups',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['HomeWorkGroups'],
    }),

    updateHomeWorkGroup: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `home_work_groups/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['HomeWorkGroups'],
    }),

    deleteHomeWorkGroup: builder.mutation({
      query: (id) => ({
        url: `home_work_groups/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['HomeWorkGroups'],
    }),


    // ✅ UPDATE (PUT)
    updateUser: builder.mutation({
      query: ({ userId, body }) => ({
        url: `/user/${userId}`,
        method: "PUT",
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            paymentSlice.util.invalidateTags(['MadrashaQuotaInfo'])
          );
        } catch (err) {
          console.error(err);
        }
      },
      invalidatesTags: ['Student', "MadrashaQuotaInfo"],
    }),

    getStudentAttendanceTodayDashboard: builder.query({
      query: (params) => ({
        url: "/student_attendance/session_summary",
        params: {
          ...(params?.date && {
            date: params.date,
          }),
        },
      }),
    }),

    getStudentPromotions: builder.query({
      query: (params) => ({
        url: '/student_promotion',
        method: 'GET',
        params,
      }),
      providesTags: ['StudentPromotion'],
    }),

    createStudentPromotion: builder.mutation({
      query: (promotions) => ({
        url: '/student_promotion',
        method: 'POST',
        body: { promotions },
      }),
      invalidatesTags: ['StudentPromotion'],
    }),

    deleteStudentPromotion: builder.mutation({
      query: (id) => ({
        url: `/student_promotion/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['StudentPromotion'],
    }),
    // GET — সেশন + সাব-ক্লাসের শিক্ষার্থী তালিকা
    getMultipleAdmissionStudents: builder.query({
      query: ({ SessionID, SubClassID, ExcludeSessionID }) => ({
        url: '/multiple_students_admission/students',
        method: 'GET',
        params: {
          SessionID,
          SubClassID,
          ...(ExcludeSessionID ? { ExcludeSessionID } : {}),
        },
      }),
      transformResponse: (res) => res?.data ?? [],
    }),

    // POST — একসাথে একাধিক শিক্ষার্থী ভর্তি
    multipleStudentsAdmission: builder.mutation({
      query: (body) => ({
        url: '/multiple_students_admission',
        method: 'POST',
        body,
      }),
    }),
    // ===========================================================================
    // ------------------------------------- একজনের এক পরীক্ষার মোট নম্বর ও বিভাগ
    // GET /student_exam_result?UserCode=&SessionID=&ClassID=&ExamID=
    // ফাঁকা মানগুলো params এ যায় না (ClassID ঐচ্ছিক)
    getStudentExamResult: builder.query({
      query: ({ UserCode, SessionID, ClassID, ExamID }) => ({
        url: `/student_exam_result`,
        params: Object.fromEntries(
          Object.entries({ UserCode, SessionID, ClassID, ExamID }).filter(
            ([, v]) => v !== undefined && v !== null && v !== ''
          )
        ),
      }),
      // নতুন ফলাফল প্রকাশ হলে পুরোনো ক্যাশ যেন বেশিক্ষণ না থাকে
      keepUnusedDataFor: 30,
    }),
    // ------------------------------------------------ সার্টিফিকেট সেটিং
    getCertificateSettings: builder.query({
      query: () => `/certificate_settings`,
      providesTags: ['CertificateSettings'],
    }),

    saveCertificateSettings: builder.mutation({
      query: ({ setup }) => ({
        url: `/certificate_settings`,
        method: 'POST',
        body: { setup },
      }),
      invalidatesTags: ['CertificateSettings'],
    }),

    // ------------------------------------------- নিজের সার্টিফিকেট ডিজাইন
    getCertificateTemplates: builder.query({
      query: () => `/certificate_templates`,
      providesTags: ['CertificateTemplate'],
    }),

    uploadCertificateTemplate: builder.mutation({
      // ⚠️ body টা FormData — Content-Type নিজে বসাবেন না, RTK Query নিজেই
      // boundary সহ বসায়। হাতে লিখলে ফাইল সার্ভারে পৌঁছায় না।
      query: (formData) => ({
        url: `/certificate_template`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['CertificateTemplate'],
    }),

    deleteCertificateTemplate: builder.mutation({
      query: (id) => ({
        url: `/certificate_template/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CertificateTemplate'],
    }),

    // ছবি অক্ষত থাকে — শুধু চারটি ঘরের উপর-নিচ ও "ছাপা কাগজ", তাই JSON
    updateCertificateTemplate: builder.mutation({
      query: ({ id, design }) => ({
        url: `/certificate_template/${id}`,
        method: 'PATCH',
        body: { design },
      }),
      invalidatesTags: ['CertificateTemplate'],
    }),

  }),
});

export const {
  useGetStudentBySearchQuery,
  useGetStudentQuery,
  useGetFilteredAdmissionStudentsQuery,
  useGetStudentsAdmissionDataQuery,
  usePostStudentAdmissionInsertMutation,
  useGetStudentReportCetsQuery,
  usePostStudentReportCetsMutation,
  useUpdateStudentReportCetsMutation,
  usePostStudentReportTypeMutation,
  useUpdateStudentReportTypeMutation,
  useGetStudentReportTypeQuery,
  useGetStudentReportsQuery,
  usePostStudentCharacterReportMutation,
  useGetStudentsVacationListQuery,
  usePostStudentsVacationMutation,
  useUpdateStudentsVacationMutation,
  useGetStudentsVacationTypeListQuery,
  usePostStudentsVacationTypeMutation,
  useUpdateStudentsVacationTypeMutation,
  useDeleteStudentsVacationTypeMutation,
  usePostEnglishAndArobicNameMutation,
  useGetStudentsTransferCertificateQuery,
  usePostStudentsTransferCertificateMutation,
  useUpdateStudentsTransferCertificateMutation,
  useDeleteStudentsTransferCertificateMutation,
  useGetExamNamesQuery,
  usePostChnageStudentGroupMutation,
  useGetUsersOnlineRegInfoQuery,
  usePostStudentAdmissionMutation,
  useUpdateStudentCharacterReportMutation,
  useDeleteStudentCharacterReportMutation,
  useDeleteStudentsVacationMutation,
  useGetLastAdmissionUserCodeQuery,
  useChangeStudentClassMutation,

  useGetHomeWorksQuery,
  useGetHomeWorkQuery,
  usePostHomeWorkMutation,
  usePostHomeWorkSingleMutation,
  usePutHomeWorkMutation,
  useDeleteHomeWorkMutation,
  useGetStudentsBySubClassIDQuery,
  useGetAdmissionStudentsQuery,
  usePostNewClassStudentamissionMutation,
  useDeleteNewClassStudentAdmissionMutation,

  // Admission Time Message
  useGetAdmissionTimeMessageQuery,
  usePostAdmissionTimeMessageMutation,
  usePutAdmissionTimeMessageMutation,
  useDeleteAdmissionTimeMessageMutation,
  useGetSingleAdmissionTimeMessageQuery,
  useGetStudentAttendanceTodayQuery,


  useGetHomeWorkGroupsQuery,
  useGetHomeWorkGroupByIdQuery,
  usePostHomeWorkGroupMutation,
  useUpdateHomeWorkGroupMutation,
  useDeleteHomeWorkGroupMutation,
  useGetHomeWorkGroupsTeacherQuery,

  usePostStudentInfoMutation,
  useGetFilteredStudentsQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  usePostGuardianInfoMutation,
  useGetStudentAttendanceTodayDashboardQuery,

  useGetStudentPromotionsQuery,
  useCreateStudentPromotionMutation,
  useDeleteStudentPromotionMutation,
  useGetMultipleAdmissionStudentsQuery,
  useMultipleStudentsAdmissionMutation,

  useGetCertificateSettingsQuery,
  useSaveCertificateSettingsMutation,
  useGetCertificateTemplatesQuery,
  useUploadCertificateTemplateMutation,
  useDeleteCertificateTemplateMutation,
  useUpdateCertificateTemplateMutation,
  useGetStudentExamResultQuery,
} = userStudentSlice;
