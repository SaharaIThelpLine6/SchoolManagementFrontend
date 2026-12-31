import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL = import.meta.env.VITE_SERVER_URL;

// কয়েকটি Report 1 একসাথে আনা; একটিও না এলে অসম্পূর্ণ রিপোর্ট না দেখিয়ে error
const fetchResultReports = async (baseQuery, list) => {
  const responses = await Promise.all(
    list.map(({ session_id, exam_id, subclass_id, residential_id }) => {
      const params = new URLSearchParams({
        reportid: 1,
        sessionid: session_id,
        examid: exam_id,
        subclassid: subclass_id,
      });
      if (residential_id) params.append("residentialID", residential_id);
      return baseQuery(`result_report?${params.toString()}`);
    })
  );
  const failed = responses.find((response) => response.error);
  return failed ? { error: failed.error } : { data: responses.map((response) => response.data) };
};

export const resultSilce = createApi({
  reducerPath: "result",
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/result`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["ExamList", "Result", "getResultReportData", "StudentMarksheetNote", "ExamDivisionNameResult", "ExamDivisionSetting", "MarkSheetSettings", "ResultAttendanceRange"],
  endpoints: (builder) => ({
    getExamList: builder.query({
      query: ({ session_id, exam_id, subclass_id } = {}) => {
        const params = new URLSearchParams();

        if (session_id) params.append("session_id", session_id);
        if (exam_id) params.append("exam_id", exam_id);
        if (subclass_id) params.append("subclass_id", subclass_id);

        const queryString = params.toString();
        return queryString ? `exam_list?${queryString}` : "exam_list";
      },
      providesTags: ["ExamList"],
    }),
    getUserResult: builder.query({
      query: ({ session_id, exam_id, subclass_id } = {}) => {
        const params = new URLSearchParams();

        if (session_id) params.append("session_id", session_id);
        if (exam_id) params.append("exam_id", exam_id);
        if (subclass_id) params.append("subclass_id", subclass_id);

        const queryString = params.toString();
        return queryString
          ? `get_user_result?${queryString}`
          : "get_user_result";
      },
      providesTags: ["Result"],
    }),

    updateExamListStatusUpdate: builder.mutation({
      query: ({ id, ...updatedData }) => ({
        url: `exam_list_status_update/${id}`,
        method: "PUT",
        body: updatedData,
      }),
      invalidatesTags: ["ExamList"],
    }),
    setJointResultExam: builder.mutation({
      query: (body) => ({
        url: "joint-result-selection",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["ExamList", "Result", "getResultReportData"],
    }),
    deleteJointResultSetup: builder.mutation({
      query: ({ SessionID, SubClassID, ExamID }) => ({
        url: `joint-result-selection/${SessionID}/${SubClassID}/${ExamID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ExamList", "Result", "getResultReportData"],
    }),
    updateAndPostResult: builder.mutation({
      query: (body) => ({
        url: `update_result`,
        method: "POST",
        body: body,
      }),
      invalidatesTags: ["Result", "getResultReportData"],
    }),
    // হাজিরা রেজিস্টার থেকে পুরো জামাতের কর্মদিবস ও উপস্থিতি
    fillResultAttendance: builder.mutation({
      query: (body) => ({
        url: "attendance_fill",
        method: "POST",
        body,
      }),
      invalidatesTags: (result) => (result ? ["Result", "getResultReportData", "ResultAttendanceRange"] : []),
    }),
    // মোট কর্মদিবস একবারে পুরো জামাতের সবার জন্য
    updateClassWorkDay: builder.mutation({
      query: (body) => ({
        url: "attendance_workday",
        method: "PUT",
        body,
      }),
      invalidatesTags: (result) => (result ? ["getResultReportData"] : []),
    }),
    // একজন শিক্ষার্থীর হাজিরা হাতে লেখা (প্রতি ঘরে পুরো তালিকা যেন আবার না আসে, তাই "Result" বাদ)
    updateStudentAttendance: builder.mutation({
      query: (body) => ({
        url: "attendance_student",
        method: "PUT",
        body,
      }),
      invalidatesTags: (result) => (result ? ["getResultReportData"] : []),
    }),
    // একজন শিক্ষার্থীর মেধাস্থান হাতে লেখা (ফাঁকা = আবার স্বয়ংক্রিয়)
    updateStudentPosition: builder.mutation({
      query: (body) => ({
        url: "position_student",
        method: "PUT",
        body,
      }),
      invalidatesTags: (result) => (result ? ["getResultReportData"] : []),
    }),
    // আগে যে তারিখের হাজিরা সেভ করা হয়েছে (না থাকলে null)
    getResultAttendanceRange: builder.query({
      query: (params) => ({ url: "attendance_range", params }),
      providesTags: ["ResultAttendanceRange"],
    }),
    getUserSingleResult: builder.query({
      query: ({ session_id, exam_id, class_id, user_id }) => {
        let url = `students/${session_id}/${exam_id}/${class_id}`;
        if (user_id) {
          url += `?user_id=${user_id}`;
        }
        return url;
      },
      providesTags: ["Result"],
    }),
    getResultReportData: builder.query({
      query: ({
        session_id,
        exam_id,
        subclass_id,
        teacher_id,
        residential_id,
        report_data,
        status,
        joint_exam_ids,
        joint_ranking_mode,
      }) => {
        const params = new URLSearchParams();

        if (report_data) params.append("reportid", report_data);
        if (session_id) params.append("sessionid", session_id);
        if (exam_id) params.append("examid", exam_id);
        if (subclass_id) params.append("subclassid", subclass_id);
        if (teacher_id) params.append("teacherid", teacher_id);
        if (residential_id) params.append("residentialID", residential_id);

        // Report 7: Student Active / Inactive Filter
        if (report_data == 7 && status) {
          params.append("status", status);
        }
        if (report_data == 8 && Array.isArray(joint_exam_ids) && joint_exam_ids.length > 0) {
          params.append("joint_exam_ids", joint_exam_ids.join(","));
        }
        if (report_data == 8 && joint_ranking_mode) {
          params.append("joint_ranking_mode", joint_ranking_mode);
        }

        const queryString = params.toString();

        return queryString
          ? `result_report?${queryString}`
          : "result_report";
      },
      providesTags: ["getResultReportData"],
    }),
    // মূল ক্লাস ভিত্তিক ফলাফল: প্রতিটি সাব ক্লাসের Report 1 এর ডেটা একসাথে
    getClassWiseResultReport: builder.query({
      queryFn: ({ subclass_ids, ...params }, _api, _extra, baseQuery) =>
        fetchResultReports(baseQuery, subclass_ids.map((subclass_id) => ({ ...params, subclass_id }))),
      providesTags: ["getResultReportData"],
    }),
    // শিক্ষার্থীর সব পরীক্ষার ফলাফল: এক সাব ক্লাসের সেশনের সব পরীক্ষার Report 1 একসাথে
    getSessionResultReport: builder.query({
      queryFn: ({ exam_ids, ...params }, _api, _extra, baseQuery) =>
        fetchResultReports(baseQuery, exam_ids.map((exam_id) => ({ ...params, exam_id }))),
      providesTags: ["getResultReportData"],
    }),
    getTeacherSubjectInfo: builder.query({
      query: ({
        session_id,
        exam_id,
        subclass_id,
        subject_id,
      }) => {
        const params = new URLSearchParams();

        if (session_id) params.append("sessionid", session_id);
        if (exam_id) params.append("examid", exam_id);
        if (subclass_id) params.append("subclassid", subclass_id);
        if (subject_id) params.append("subjectid", subject_id);

        const queryString = params.toString();

        return queryString
          ? `teacher-subject-info?${queryString}`
          : "teacher-subject-info";
      },
      providesTags: ["getTeacherSubjectInfo"],
    }),

    getExamRoutineSubjectList: builder.query({
      query: ({ session_id, exam_id, subclass_id }) => {
        const params = new URLSearchParams();

        if (session_id) params.append("sessionid", session_id);
        if (exam_id) params.append("examid", exam_id);
        if (subclass_id) params.append("subclassid", subclass_id);

        const queryString = params.toString();

        return queryString
          ? `exam-routine-subject-list?${queryString}`
          : "exam-routine-subject-list";
      },
      providesTags: ["getExamRoutineSubjectList"],
    }),

    getMarkSheet: builder.query({
      // withPhoto: সেটিং এ "ছবি" চালু থাকলে 1 — তখন backend প্রতিজনের Photo পাঠায়
      query: ({ sessionid, examid, classid, recordName, UserCode1, UserCode2, withPhoto }) => ({
        url: "/mark-sheet",
        method: "GET",
        params: {
          sessionid, examid, classid, recordName, UserCode1, UserCode2,
          ...(withPhoto ? { withPhoto: 1 } : {}),
        },
      }),
      providesTags: (result, error, arg) => [
        { type: "MarkSheet", id: `${arg.sessionid}-${arg.examid}-${arg.classid}` },
      ],
    }),
    getLabelNameLists: builder.query({
      query: () => `get_label_names`,
    }),

    // Mark sheet settings — stored in the Report_Template table,
    // the same way admit_card_settings are stored
    getMarkSheetSettings: builder.query({
      query: () => `mark_sheet_settings`,
      providesTags: ["MarkSheetSettings"],
    }),
    saveMarkSheetSettings: builder.mutation({
      query: (setup) => ({
        url: `mark_sheet_settings`,
        method: "POST",
        body: { setup },
      }),
      invalidatesTags: ["MarkSheetSettings"],
    }),


    getExamDivisionName: builder.query({
      query: ({ ExamType }) => ({
        url: '/get_exam_division_name',
        method: 'GET',
        params: {
          ExamType,
        },
      }),
    }),

    // GET: /get_exam_division_note/:ExamType/:ID
    getExamDivisionNote: builder.query({
      query: ({ ExamType, ID }) => ({
        url: `/get_exam_division_note/${ExamType}/${ID}`, // apnar baseUrl/prefix onujayi
        method: 'GET',
      }),
      providesTags: (result, error, { ExamType, ID }) => [
        { type: 'ExamDivisionNote', id: `${ExamType}-${ID}` },
      ],
    }),

    // PUT: /update_exam_division_note
    updateExamDivisionNote: builder.mutation({
      query: ({ DivisionID, ExamType, Note }) => ({
        url: `/update_exam_division_note`,
        method: 'PUT',
        body: { DivisionID, ExamType, Note },
      }),
      invalidatesTags: (result, error, { ExamType, DivisionID }) => [
        { type: 'ExamDivisionNote', id: `${ExamType}-${DivisionID}` },
      ],
    }),
    getSmsPublishedResult: builder.query({
      query: ({ sessionid, examid, classid, query }) => ({
        url: "/sms-published-result",
        method: "GET",
        params: { sessionid, examid, classid, query },
      }),
      providesTags: (result, error, arg) => [
        { type: "SmsPublishedResult", id: `${arg.sessionid}-${arg.examid}-${arg.classid}-${arg.query ?? ""}` },
      ],
    }),
    getExamDivisionNameResults: builder.query({
      query: () => `exam_division_result_setting`,
      providesTags: ["ExamDivisionNameResult"],

    }),
    createExamDivisionNameResult: builder.mutation({
      query: (data) => ({
        url: 'exam_division_result',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['ExamDivisionNameResult'],
    }),

    updateExamDivisionNameResult: builder.mutation({
      query: ({ id, ...updatedData }) => ({
        url: `exam_division_result/${id}`,
        method: 'PUT',
        body: updatedData,
      }),
      invalidatesTags: ['ExamDivisionNameResult'],
    }),


    deleteExamDivisionNameResult: builder.mutation({
      query: (id) => ({
        url: `exam_division_result/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamDivisionNameResult'],
    }),


    // GET ALL
    getExamDivisionSetting: builder.query({
      query: () => ({
        url: 'exam_division_setting',
        method: 'GET',
      }),
      providesTags: ['ExamDivisionSetting'],
    }),

    // CREATE
    createExamDivisionSetting: builder.mutation({
      query: (data) => ({
        url: 'exam_division_setting',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['ExamDivisionSetting'],
    }),

    // UPDATE
    updateExamDivisionSetting: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `exam_division_setting/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['ExamDivisionSetting'],
    }),

    // DELETE
    deleteExamDivisionSetting: builder.mutation({
      query: (id) => ({
        url: `exam_division_setting/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamDivisionSetting'],
    }),
    getExamType: builder.query({
      query: ({ examid }) =>
        `exam_type?examid=${examid}`,
      providesTags: ['ExamNames'],
    }),
  }),
});

export const {
  useGetExamListQuery,
  useGetUserResultQuery,
  useUpdateExamListStatusUpdateMutation,
  useSetJointResultExamMutation,
  useDeleteJointResultSetupMutation,
  useUpdateAndPostResultMutation,
  useFillResultAttendanceMutation,
  useUpdateClassWorkDayMutation,
  useUpdateStudentAttendanceMutation,
  useUpdateStudentPositionMutation,
  useGetResultAttendanceRangeQuery,
  useGetUserSingleResultQuery,
  useGetResultReportDataQuery,
  useGetClassWiseResultReportQuery,
  useGetSessionResultReportQuery,
  useGetMarkSheetQuery,
  useGetLabelNameListsQuery,
  useGetMarkSheetSettingsQuery,
  useSaveMarkSheetSettingsMutation,

  useGetExamDivisionNameQuery,
  useGetExamDivisionNoteQuery,
  useUpdateExamDivisionNoteMutation,
  useGetSmsPublishedResultQuery,
  useGetExamTypeQuery,
  useCreateExamDivisionNameResultMutation,
  useDeleteExamDivisionNameResultMutation,
  useUpdateExamDivisionNameResultMutation,
  useGetExamDivisionNameResultsQuery,
  useGetTeacherSubjectInfoQuery,
  useGetExamRoutineSubjectListQuery,
  useGetExamDivisionSettingQuery,
  useCreateExamDivisionSettingMutation,
  useUpdateExamDivisionSettingMutation,
  useDeleteExamDivisionSettingMutation,
} = resultSilce;
