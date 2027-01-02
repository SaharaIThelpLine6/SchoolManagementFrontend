import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { matchesExamConditionDestination } from '../../utils/examConditionPasteResult';

const API_URL = import.meta.env.VITE_SERVER_URL;

export const examSlice = createApi({
  reducerPath: 'exam',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/exam`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'ExamNames',
    'ExamFeeSettings',
    'ExamCondition',
    'ExamConditions',
    'ExamSession',
    'AverageExamConditionAll',
    'GetStudentList',
    'StudentAdmitCard',
    'ExamTalentCondition',
    'ReportSettings',
    'ExamRoutine',
    'ExamRoutineList',
    'ExamRules',
    'ExamStudentList',
    'ExamStudentListFilters',
    'StudentGroupFilters',
    'StudentGroup',
    'AdmitCardSettings',
    'AdmitTemplate',
  ],
  endpoints: (builder) => ({
    postNewExam: builder.mutation({
      query: (body) => ({
        url: `insert_exam`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ExamNames'],
    }),
    updateExamname: builder.mutation({
      query: (body) => ({
        url: `edit_exam/${body.ID}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ExamNames'],
    }),
    deleteExamName: builder.mutation({
      query: (body) => ({
        url: `delete_exam/${body.ID}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamNames'],
    }),
    getExamNames: builder.query({
      query: () => `get_exam_names`,
      providesTags: ['ExamNames'],
    }),
    getExamName: builder.query({
      query: (id) => `get_exam_name/${id}`,
      providesTags: ['ExamName'],
    }),
    getExamFeeSetting: builder.query({
      query: () => `get_exam_fee_setting`,
      providesTags: ['ExamFeeSettings'],
    }),
    getExamConditions: builder.query({
      query: ({ SessionID, ExamID, SubClassID } = {}) => {
        const params = new URLSearchParams();

        if (SessionID) params.append('SessionID', SessionID);
        if (ExamID) params.append('ExamID', ExamID);
        if (SubClassID) params.append('SubClassID', SubClassID);

        const queryString = params.toString();
        return queryString ? `exam_conditions?${queryString}` : 'exam_conditions';
      },
      providesTags: ['ExamConditions'],
    }),
    postExamFeeSetting: builder.mutation({
      query: (body) => ({
        url: `insert_exam_fee_setting`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ExamFeeSettings'],
    }),
    postNewExamCondition: builder.mutation({
      query: (body) => ({
        url: `new_exam_condition`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['NewExamCondition'],
    }),
    updateExamFeeSetting: builder.mutation({
      query: ({ id, body }) => ({
        url: `update_exam_fee_setting/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ExamFeeSettings'],
    }),
    deleteExamFeeSetting: builder.mutation({
      query: (id) => ({
        url: `delete_exam_fee_setting/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamFeeSettings'],
    }),
    postExamPointCondition: builder.mutation({
      query: (body) => ({
        url: `pointwise_exam_condition_setting`,
        method: 'POST',
        body,
      }),
      // invalidatesTags: ["ExamFeeSettings"],
    }),
    getAverageExamConditionAll: builder.query({
      query: ({ SessionID = 'all', ExamID = 'all', SubClassID = 'all' }) => ({
        url: `average_exam_condition_all/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        {
          type: 'AverageExamConditionAll',
          id: `${SessionID}-${ExamID}-${SubClassID}`,
        },
      ],
    }),

    postAverageExamConditionSetting: builder.mutation({
      query: (body) => ({
        url: `average_exam_condition_setting`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AverageExamConditionAll'],
    }),

    updateAverageExamConditionSetting: builder.mutation({
      query: (body) => ({
        url: `average_exam_condition_setting`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AverageExamConditionAll'],
    }),
    deleteAverageExamConditionSetting: builder.mutation({
      query: (id) => ({
        url: `average_exam_condition_setting/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AverageExamConditionAll'],
    }),

    getExamCondition: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `exam_condition/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamCondition', id: `${SessionID}-${ExamID}-${SubClassID}` },
      ],
    }),
    postExamCondition: builder.mutation({
      query: (body) => ({
        url: 'new_exam_condition',
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamCondition', id: `${SessionID}-${ExamID}-${SubClassID}` },
      ],
    }),
    updatePointWiseExamCondition: builder.mutation({
      query: (body) => ({
        url: `pointwise_exam_condition_setting`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ExamCondition'],
    }),
    getPointWiseExamCondition: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `pointwise_exam_condition/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamCondition', id: `${SessionID}-${ExamID}-${SubClassID}` },
      ],
    }),
    postAverageSubjectPassNumber: builder.mutation({
      query: (body) => ({
        url: `average_subject_and_passnumber`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AverageSubjectPassNumberAll'],
    }),

    updateAverageSubjectPassNumber: builder.mutation({
      query: (body) => ({
        url: `average_subject_and_passnumber`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['AverageSubjectPassNumberAll'],
    }),
    getAverageSubjectPassNumber: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `average_subject_and_passnumber/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        {
          type: 'AverageSubjectPassNumberAll',
          id: `${SessionID}-${ExamID}-${SubClassID}`,
        },
      ],
    }),
    getGetStudentList: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `get_student_list/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        {
          type: 'GetStudentList',
          id: `${SessionID}-${ExamID}-${SubClassID}`,
        },
      ],
    }),
    getStudentAdmitCards: builder.query({
      query: ({ SessionID, ExamID, SubClassID, RDID, UserCode }) => {
        const url = UserCode?.trim()
          ? `student_admit_card/${SessionID}/${ExamID}/${SubClassID}/${RDID}/${UserCode}`
          : `student_admit_card/${SessionID}/${ExamID}/${SubClassID}/${RDID}`;
        return {
          url,
          method: 'GET',
        };
      },
      providesTags: (
        result,
        error,
        { SessionID, ExamID, SubClassID, RDID, UserCode }
      ) => [
          {
            type: 'StudentAdmitCard',
            id: `${SessionID}-${ExamID}-${SubClassID}-${RDID}-${UserCode || 'all'
              }`,
          },
        ],
    }),
    postGetStudentList: builder.mutation({
      query: (body) => ({
        url: `addto_student_list`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['GetStudentList'],
    }),
    postExamTalentCondition: builder.mutation({
      query: (body) => ({
        url: `exam_talent_condition`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ExamTalentCondition'],
    }),
    getExamTalentCondition: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `exam_talent_condition/${SessionID}/${ExamID}/${SubClassID}`,
        method: 'GET',
      }),
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        {
          type: 'ExamTalentCondition',
          id: `${SessionID}-${ExamID}-${SubClassID}`,
        },
      ],
    }),
    getReportSetting: builder.query({
      query: () => `report_settings`,
      providesTags: ['ReportSettings'],
    }),

    getExamFeeSettingByExamID: builder.query({
      query: ({ examId, userCode, sessionId }) => {
        let url = `exam_fee_setting_by_examId/${examId}`;
        const params = new URLSearchParams();

        if (userCode) params.append('userCode', userCode);
        if (sessionId) params.append('sessionId', sessionId);

        if (params.toString()) url += `?${params.toString()}`;

        return url;
      },
      providesTags: ['StudentFee', 'SelectedStudentPerFee'],
    }),
    getExamFeeSlid: builder.query({
      query: ({ examId, sessionId, subClassId }) => {
        const params = new URLSearchParams();

        if (examId) params.append('examId', examId);
        if (sessionId) params.append('sessionId', sessionId);
        if (subClassId) params.append('subClassId', subClassId);

        return `exam_fee_slid?${params.toString()}`;
      },
      providesTags: ['ExamFeeSetting'],
    }),
    getExamRoutine: builder.query({
      query: ({ sessionID, examID, subclassID, printID }) =>
        `exam_routine?sessionID=${sessionID}&examID=${examID}&subclassID=${subclassID}&printID=${printID}`,
      providesTags: ['ExamRoutine'],
    }),
    getAllExamRoutine: builder.query({
      query: ({ sessionID, examID, subClassId }) =>
        `get_all_exam_routine/${sessionID}/${examID}/${subClassId}`,
      providesTags: ['ExamRoutine'],
    }),
    getCheckExamCondition: builder.query({
      query: ({ sessionID, examID, subClassId }) =>
        `check_exam_condition/${sessionID}/${examID}/${subClassId}`,
      providesTags: ['ExamRoutine'],
    }),
    getExamSubject: builder.query({
      query: ({ sessionID, examID, subClassId }) =>
        `get_exam_subject/${sessionID}/${examID}/${subClassId}`,
      providesTags: ['ExamRoutine'],
    }),
    getAllExamRoutineList: builder.query({
      query: () => `get_all_exam_routine_list`,
      providesTags: ['ExamRoutineList'],
    }),
    getSingleExamRoutine: builder.query({
      query: (eridl) => `get_single_exam_routine/${eridl}`,
      providesTags: ['ExamRoutine'],
    }),

    postExamRoutine: builder.mutation({
      query: (body) => ({
        url: `exam_routine_create`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ExamRoutine', 'ExamRoutineList'],
    }),
    putExamRoutine: builder.mutation({
      query: (body) => ({
        url: `exam_routine_update`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ExamRoutine', 'ExamRoutineList'],
    }),
    deleteExamRoutine: builder.mutation({
      query: ({ sessionID, examID, subClassID }) => ({
        url: `delete_exam_routine/${sessionID}/${examID}/${subClassID}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamRoutine', 'ExamRoutineList'],
    }),
    getExamRules: builder.query({
      query: () => `get_exam_rules`,
      providesTags: ['ExamRules'],
    }),
    getExamRule: builder.query({
      query: (id) => `get_exam_rule/${id}`,
      providesTags: ['ExamRules'],
    }),
    postExamRule: builder.mutation({
      query: (body) => ({
        url: `exam_rule`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ExamRules'],
    }),
    putExamRule: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `exam_rule/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ExamRules'],
    }),
    deleteExamRule: builder.mutation({
      query: (id) => ({
        url: `exam_rule/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamRules'],
    }),
    postReportSetting: builder.mutation({
      query: (body) => ({
        url: `report_settings`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["ReportSettings"],
    }),


    getExamDivitionByType: builder.query({
      query: (type) => type ? `exam_divitions_by_type?type=${type}` : `exam_divitions_by_type`,
      providesTags: ['ExamDivitions'],
    }),
    postExamDivition: builder.mutation({
      query: (body) => ({
        url: `exam_division`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["ExamDivitions"],
    }),
    updateExamDivition: builder.mutation({
      query: ({ id, body }) => ({
        url: `exam_division/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ["ExamDivitions"],
    }),
    postExamSettings: builder.mutation({
      query: (body) => ({
        url: `exam_condition_entry`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["ExamDivitions", "ExamConditions"],
    }),

    duplicateExamConditions: builder.mutation({
      query: ({ SessionID, ExamID, conditions }) => ({
        url: 'exam_condition_copy',
        method: 'POST',
        body: { SessionID, ExamID, conditions },
        validateStatus: (response, data) => response.status >= 200 && response.status < 300 &&
          matchesExamConditionDestination(data, SessionID, ExamID),
      }),
      transformErrorResponse: (response) => ({
        ...response,
        data: response.status === 200
          ? { error: 'The exam copy API did not confirm the selected destination. Update the backend before trying again.' }
          : response.data,
      }),
      invalidatesTags: (result) => result?.succeeded > 0
        ? ['ExamConditions', 'ExamNames', 'ExamSession', 'ExamRules', 'ExamCondition', 'AverageExamConditionAll']
        : [],
    }),

    getExamConditonEntry: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) => `exam_condition_entry/${SessionID}/${ExamID}/${SubClassID}`,
      providesTags: ['ExamRules'],
    }),

    updateExamSettings: builder.mutation({
      query: (body) => ({
        url: `exam_condition_entry`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["ExamDivitions", "ExamConditions"],
    }),

    deleteExamCondition: builder.mutation({
      query: ({ SessionID, ExamID, SubClassID }) => ({
        url: `exam_condition_entry`,
        method: "DELETE",
        body: { SessionID, ExamID, SubClassID },
      }),
      invalidatesTags: ["ExamDivitions", "ExamConditions"],
    }),

    // ==========================================
    // পরীক্ষার্থী তালিকা (ExamStudentList) — Student_Admission ⇄ Student_Result
    // ==========================================
    getExamStudentListFilters: builder.query({
      query: () => `exam_student_list_filters`,
      providesTags: ['ExamStudentListFilters'],
    }),

    getExamStudentList: builder.query({
      query: ({ SessionID, ExamID, SubClassID }) =>
        `exam_student_list/${SessionID}/${ExamID}/${SubClassID}`,
      providesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamStudentList', id: `${SessionID}-${ExamID}-${SubClassID}` },
      ],
    }),

    // বাম → ডান: Student_Result-এ যোগ
    addExamStudents: builder.mutation({
      query: (body) => ({
        url: `exam_student_list`,
        method: 'POST',
        body, // { SessionID, ExamID, SubClassID, AdmissionIDs }
      }),
      invalidatesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamStudentList', id: `${SessionID}-${ExamID}-${SubClassID}` },
        'StudentFee',
      ],
    }),

    // ডান → বাম: Student_Result থেকে মুছে ফেলা
    removeExamStudents: builder.mutation({
      query: (body) => ({
        url: `exam_student_list`,
        method: 'DELETE',
        body, // { SessionID, ExamID, SubClassID, ResultIDs }
      }),
      invalidatesTags: (result, error, { SessionID, ExamID, SubClassID }) => [
        { type: 'ExamStudentList', id: `${SessionID}-${ExamID}-${SubClassID}` },
        'StudentFee',
      ],
    }),

    // ==========================================
    // Student Group — From SubClass ⇄ To SubClass
    // ==========================================
    getStudentGroupFilters: builder.query({
      query: () => `student_group_filters`,
      providesTags: ['StudentGroupFilters'],
    }),

    getStudentGroupList: builder.query({
      query: ({ SessionID, ExamID, FromSubClassID, ToSubClassID }) => {
        const params = new URLSearchParams({
          SessionID: String(SessionID),
          ExamID: String(ExamID),
          FromSubClassID: String(FromSubClassID),
        });
        if (ToSubClassID) params.append('ToSubClassID', String(ToSubClassID));
        return `student_group_list?${params.toString()}`;
      },
      providesTags: (result, error, { SessionID, ExamID, FromSubClassID, ToSubClassID }) => [
        { type: 'StudentGroup', id: `${SessionID}-${ExamID}-${FromSubClassID}-${ToSubClassID || 'all'}` },
      ],
    }),

    addStudentGroup: builder.mutation({
      query: (body) => ({
        url: `student_group_list`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['StudentGroup'],
    }),

    removeStudentGroup: builder.mutation({
      query: (body) => ({
        url: `student_group_list`,
        method: 'DELETE',
        body,
      }),
      invalidatesTags: ['StudentGroup'],
    }),

    getExamSession: builder.query({
      query: () => `exam_filter_sessions`,
      providesTags: ['ExamSession'],
    }),

    getExamFilterExams: builder.query({
      query: ({ SessionID }) => `exam_filter_exams/${SessionID}`,
      providesTags: ['ExamNames'],
    }),

    getExamFilterSubclasses: builder.query({
      query: ({ SessionID, ExamID }) =>
        `exam_filter_subclasses/${SessionID}/${ExamID}`,
      providesTags: ['ExamConditions'],
    }),
    // সেশনের প্রতিটি পরীক্ষা ও তাতে থাকা সাব ক্লাস: [{ exam, subclasses }]
    getSessionExamSubclasses: builder.query({
      queryFn: async ({ SessionID }, _api, _extra, baseQuery) => {
        const exams = await baseQuery(`exam_filter_exams/${SessionID}`);
        if (exams.error) return { error: exams.error };
        const subclasses = await Promise.all(
          exams.data.map(({ ExamID }) => baseQuery(`exam_filter_subclasses/${SessionID}/${ExamID}`))
        );
        const failed = subclasses.find((response) => response.error);
        return failed
          ? { error: failed.error }
          : { data: exams.data.map((exam, i) => ({ exam, subclasses: subclasses[i].data })) };
      },
      providesTags: ['ExamNames', 'ExamConditions'],
    }),
    // ================== Admit Card Setting ==================
    getAdmitCardSettings: builder.query({
      query: () => '/admit_card_settings',
      providesTags: ['AdmitCardSettings'],
    }),
    saveAdmitCardSettings: builder.mutation({
      query: (body) => ({
        url: '/admit_card_settings',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdmitCardSettings'],   // 👈 ইন্ডেন্টেশন ঠিক করা
    }),
    getExamRoutineCard: builder.query({
      query: ({ SessionID, ExamID, SubClassID, HallID }) =>
        `/exam_routine_card/${SessionID}/${ExamID}/${SubClassID}${HallID ? `/${HallID}` : ''
        }`,
      providesTags: ['ExamRoutineCard'],
    }),

    getAdmitCardTemplates: builder.query({
      query: () => `/admit_card_templates`,
      providesTags: ['AdmitTemplate'],
    }),

    uploadAdmitCardTemplate: builder.mutation({
      // ⚠️ body টা FormData — Content-Type নিজে বসাবেন না।
      // হাতে 'multipart/form-data' লিখলে boundary অংশটা বাদ পড়ে,
      // সার্ভারে ফাইলটা কখনোই পৌঁছায় না। RTK Query নিজেই চিনে নেয়।
      query: (formData) => ({
        url: `/admit_card_template`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['AdmitTemplate'],
    }),

    deleteAdmitCardTemplate: builder.mutation({
      query: (id) => ({
        url: `/admit_card_template/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdmitTemplate'],
    }),

    // জমা থাকা ডিজাইনের চারটে ঘর সরানো — ছবিটা অক্ষত থাকে, তাই
    // FormData নয়, সাধারণ JSON ই যথেষ্ট
    updateAdmitCardTemplate: builder.mutation({
      query: ({ id, offsets }) => ({
        url: `/admit_card_template/${id}`,
        method: 'PATCH',
        body: { offsets },
      }),
      invalidatesTags: ['AdmitTemplate'],
    }),

  }),
});

export const {
  usePostExamRoutineMutation,
  useDeleteExamRoutineMutation,
  usePostNewExamMutation,
  useUpdateExamnameMutation,
  useDeleteExamNameMutation,
  useGetExamNamesQuery,
  useGetExamNameQuery,
  useGetExamFeeSettingQuery,
  useGetExamConditionsQuery,
  usePostExamFeeSettingMutation,
  useUpdateExamFeeSettingMutation,
  useDeleteExamFeeSettingMutation,
  usePostExamPointConditionMutation,
  useGetExamConditionQuery,
  usePostExamConditionMutation,
  useGetPointWiseExamConditionQuery,
  useUpdatePointWiseExamConditionMutation,
  useGetAverageExamConditionAllQuery,
  usePostAverageExamConditionSettingMutation,
  useUpdateAverageExamConditionSettingMutation,
  usePostAverageSubjectPassNumberMutation,
  useUpdateAverageSubjectPassNumberMutation,
  useGetAverageSubjectPassNumberQuery,
  useGetGetStudentListQuery,
  usePostGetStudentListMutation,
  useGetStudentAdmitCardsQuery,
  usePostNewExamConditionMutation,
  useGetExamTalentConditionQuery,
  usePostExamTalentConditionMutation,
  useGetReportSettingQuery,
  usePostReportSettingMutation,
  useGetExamFeeSettingByExamIDQuery,
  useDeleteAverageExamConditionSettingMutation,
  useGetExamRoutineQuery,
  useGetAllExamRoutineQuery,
  useGetCheckExamConditionQuery,
  usePutExamRoutineMutation,
  useGetSingleExamRoutineQuery,

  useGetExamRuleQuery,
  useGetExamRulesQuery,
  usePostExamRuleMutation,
  usePutExamRuleMutation,
  useDeleteExamRuleMutation,
  useGetExamFeeSlidQuery,
  useGetExamDivitionByTypeQuery,
  usePostExamDivitionMutation,
  useUpdateExamDivitionMutation,
  usePostExamSettingsMutation,
  useDuplicateExamConditionsMutation,
  useLazyGetExamConditonEntryQuery,
  useUpdateExamSettingsMutation,
  useDeleteExamConditionMutation,

  useGetExamStudentListFiltersQuery,
  useGetExamStudentListQuery,
  useAddExamStudentsMutation,
  useRemoveExamStudentsMutation,
  useGetStudentGroupFiltersQuery,
  useGetStudentGroupListQuery,
  useAddStudentGroupMutation,
  useRemoveStudentGroupMutation,

  useGetExamSessionQuery,
  useGetExamFilterExamsQuery,
  useGetExamFilterSubclassesQuery,
  useGetSessionExamSubclassesQuery,
  useGetAdmitCardSettingsQuery,
  useSaveAdmitCardSettingsMutation,
  useGetExamRoutineCardQuery,
  useGetAdmitCardTemplatesQuery,
  useUploadAdmitCardTemplateMutation,
  useDeleteAdmitCardTemplateMutation,
  useUpdateAdmitCardTemplateMutation,

  useGetAllExamRoutineListQuery,
  useGetExamSubjectQuery,
  useLazyGetAllExamRoutineQuery,
} = examSlice;
