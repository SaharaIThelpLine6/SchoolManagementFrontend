import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL = import.meta.env.VITE_SERVER_URL;

// বেতন সংক্রান্ত কোনো কিছু বদলালে যে সব ক্যাশ রিফ্রেশ হবে
// ✅ "SalaryReport" যোগ: রিপোর্ট পেজের নতুন query গুলোও রিফ্রেশ হবে
const SALARY_VIEW_TAGS = ["MonthStatus", "TeacherSummary", "ReportTeacherMonthly", "ReportMatrix", "SalaryReport"];

export const teachersSlice = createApi({
  reducerPath: 'teachers',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/teachers`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    "SalarySetting",
    "SalaryHoliday",
    "AbsenceCut",
    "PF",
    "Loan",
    "PartMonth",
    "Increment",
    "Teacher",
    "Teacher_Subject",
    "TeacherSubjectSubmission",
    "Designation",
    "Head",
    "Year",
    "Month",
    "Structure",
    "Sheet",
    "Payment",
    "MonthStatus",
    "TeacherSummary",
    "ReportTeacherMonthly",
    "ReportMatrix",
    "SalaryReport",          // ✅ নতুন: বেতন রিপোর্ট পেজ (১-৮ নং)
  ],
  endpoints: (builder) => ({
    getDesignation: builder.query({
      query: () => 'designation',
      providesTags: ['Designation'],
    }),
    getTeacherInfo: builder.query({
      query: () => 'teacher_info',
      providesTags: ['Teacher'],
    }),
    getTeacherInfoWhitUser: builder.query({
      query: () => 'teacher_info_with_user',
      providesTags: ['Teacher'],
    }),
    getTeachersInfo: builder.query({
      query: () => 'teachers_info',
      providesTags: ['Teacher'],
    }),
    getLoginTeacherInfo: builder.query({
      query: () => 'login_teacher_info',
      providesTags: ['Teacher'],
    }),
    getTeacherInfoNotRegistered: builder.query({
      query: () => 'teacher_info_not_registered',
      providesTags: ['Teacher'],
    }),
    getTeacherLastSerial: builder.query({
      query: () => 'teacher_last_serial',
      providesTags: ['Teacher'],
    }),
    // শিক্ষকের আইডি কার্ড: শুধু অ্যাডমিন (backend ১-৫ নং ধরন যাচাই করে)
    getTeacherIdCardList: builder.query({
      query: ({ DNID } = {}) => `id_card_list${DNID ? `?DNID=${DNID}` : ''}`,
      transformResponse: (res) => res?.data ?? [],
      providesTags: ['Teacher'],
    }),
    getTeacherInfoList: builder.query({
      query: ({ UserID, UserCode, Serial, DNID } = {}) => {
        const params = new URLSearchParams();
        if (UserID) params.append('UserID', String(UserID));
        if (UserCode) params.append('UserCode', String(UserCode));
        if (Serial) params.append('Serial', String(Serial));
        if (DNID) params.append('DNID', String(DNID));
        const queryString = params.toString();
        return `get_teacher_info${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: ['Teacher'],
    }),
    updateTeacher: builder.mutation({
      query: (data) => ({ url: "update_teacher_info", method: 'PUT', body: data }),
      invalidatesTags: ['Teacher', 'SalaryReport', 'Payment'],
    }),
    postTeacherInfoRegistered: builder.mutation({
      query: (body) => ({ url: 'insert_teacher', method: 'POST', body }),
      invalidatesTags: ['Teacher', 'SalaryReport', 'Payment'],
    }),
    createDesignation: builder.mutation({
      query: (body) => ({ url: 'designation', method: 'POST', body }),
      invalidatesTags: ['Designation'],
    }),
    updateDesignation: builder.mutation({
      query: (data) => ({ url: `/designation/${data.DNID}`, method: 'PUT', body: { Designation: data.Designation } }),
      invalidatesTags: ['Designation', 'Teacher', 'SalaryReport'],
    }),
    deleteDesignation: builder.mutation({
      query: (DNID) => ({ url: `/designation/${DNID}`, method: 'DELETE' }),
      invalidatesTags: ['Designation'],
    }),
    updateTeacherInfo: builder.mutation({
      query: (body) => ({ url: 'update_teacher', method: 'PUT', body }),
      invalidatesTags: ['Teacher', 'SalaryReport', 'Payment'],
    }),
    postSubjectToTeacher: builder.mutation({
      query: (body) => ({ url: 'teacher_subject', method: 'POST', body }),
      invalidatesTags: ['Teacher_Subject'],
    }),
    getTeacherSubjects: builder.query({
      query: () => 'teacher_subject',
      providesTags: ['Teacher_Subject'],
    }),
    getTeacherSubjectsByFilter: builder.query({
      query: ({ SessionID, ExamID, SubClassID } = {}) => {
        const params = new URLSearchParams();
        if (SessionID) params.append("SessionID", SessionID);
        if (ExamID) params.append("ExamID", ExamID);
        if (SubClassID) params.append("SubClassID", SubClassID);
        return `/teacher_subject/filter/list?${params.toString()}`;
      },
      providesTags: ["Teacher_Subject"],
    }),
    postInsertTeacherInfo: builder.mutation({
      query: (body) => ({ url: 'insert_teacher_info', method: 'POST', body }),
      invalidatesTags: ['Teacher', 'SalaryReport', 'Payment'],
    }),
    getFilteredTeachers: builder.query({
      query: ({ page = 1, limit = 10, userTypeID, filterTypeId, filterValue, DNID, UserAction }) => {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('limit', limit);
        if (userTypeID) params.append('userTypeID', userTypeID);
        if (filterTypeId) params.append('filterTypeId', filterTypeId);
        if (filterValue) params.append('filterValue', filterValue);
        if (DNID !== undefined && DNID !== null && DNID !== '') params.append('DNID', DNID);
        if (UserAction !== undefined && UserAction !== null && UserAction !== '') params.append('UserAction', UserAction);
        return `/teacher_filter?${params.toString()}`;
      },
      providesTags: ['Teacher'],
    }),
    deleteTeacherSubject: builder.mutation({
      query: (ids) => ({ url: "/teacher_subject", method: "DELETE", body: Array.isArray(ids) ? ids : [ids] }),
      invalidatesTags: ["Teacher_Subject"],
    }),
    getTeacherSubjectSubmissions: builder.query({
      query: ({ SessionID, ExamID, TeacherID }) => ({
        url: `/teacher_subject_submission`,
        params: { SessionID, ExamID, TeacherID },
      }),
      providesTags: ["Teacher_Subject"],
    }),
    submitTeacherKhata: builder.mutation({
      query: (body) => ({ url: `/teacher_subject_submission`, method: "PUT", body }),
      invalidatesTags: ["Teacher_Subject"],
    }),
    getTeacherAttendanceTodayDashboard: builder.query({
      query: ({ date }) => ({ url: "/teacher_attendance_today_count", method: "GET", params: { date } }),
    }),

    /* ============================================================
       A) TEACHERS
       ============================================================ */
    getTeachers: builder.query({
      query: () => "teachers",
      providesTags: ["Teacher"],
    }),

    /* ============================================================
       B) SALARY HEADS
       ============================================================ */
    getHeads: builder.query({
      query: ({ IsActive } = {}) => {
        const params = new URLSearchParams();
        if (IsActive !== undefined && IsActive !== null && IsActive !== "") params.append("IsActive", String(IsActive));
        const qs = params.toString();
        return `heads${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Head"],
    }),
    createHead: builder.mutation({
      query: (body) => ({ url: "heads", method: "POST", body }),
      invalidatesTags: ["Head", "Structure", "Sheet", "SalaryReport"],
    }),
    updateHead: builder.mutation({
      query: ({ headId, ...body }) => ({ url: `heads/${headId}`, method: "PUT", body }),
      invalidatesTags: ["Head", "Structure", "Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    toggleHeadActive: builder.mutation({
      query: (headId) => ({ url: `heads/${headId}/toggle`, method: "PATCH" }),
      invalidatesTags: ["Head", "Structure", "Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       SALARY YEARS & MONTHS
       ============================================================ */
    getYears: builder.query({
      query: ({ IsActive } = {}) => {
        const params = new URLSearchParams();
        if (IsActive !== undefined && IsActive !== null && IsActive !== "") params.append("IsActive", String(IsActive));
        const qs = params.toString();
        return `years${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Year"],
    }),
    createYear: builder.mutation({
      query: (body) => ({ url: "years", method: "POST", body }),
      invalidatesTags: ["Year", "Month", ...SALARY_VIEW_TAGS],
    }),
    updateYear: builder.mutation({
      query: ({ yearId, ...body }) => ({ url: `years/${yearId}`, method: "PUT", body }),
      invalidatesTags: ["Year", "Month", ...SALARY_VIEW_TAGS],
    }),
    updateYearStatus: builder.mutation({
      query: ({ yearId, ...body }) => ({ url: `years/${yearId}/status`, method: "PATCH", body }),
      invalidatesTags: ["Year", "Month", ...SALARY_VIEW_TAGS],
    }),
    getMonths: builder.query({
      query: ({ yearId } = {}) => {
        const params = new URLSearchParams();
        if (yearId) params.append("yearId", String(yearId));
        const qs = params.toString();
        return `months${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Month"],
    }),
    createMonth: builder.mutation({
      query: (body) => ({ url: "months", method: "POST", body }),
      invalidatesTags: ["Month", ...SALARY_VIEW_TAGS],
    }),
    updateMonth: builder.mutation({
      query: ({ monthId, ...body }) => ({ url: `months/${monthId}`, method: "PUT", body }),
      invalidatesTags: ["Month", ...SALARY_VIEW_TAGS],
    }),
    updateMonthStatus: builder.mutation({
      query: ({ monthId, ...body }) => ({ url: `months/${monthId}/status`, method: "PATCH", body }),
      invalidatesTags: ["Month", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       C) SALARY STRUCTURE
       ============================================================ */
    getStructures: builder.query({
      query: ({ UserID } = {}) => {
        const params = new URLSearchParams();
        if (UserID) params.append("UserID", String(UserID));
        const qs = params.toString();
        return `structures${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Structure"],
    }),
    saveTeacherStructure: builder.mutation({
      // body: { Amounts: { "<HeadID>": 5000, ... }, Percents?: { "<HeadID>": 2.5 } }
      // (0 দিলে ওই খাত মুছে যায়; Percents = মূল বেতনের শতাংশ, টাকা সার্ভারে হিসাব)
      query: ({ userId, Amounts, Percents }) => ({ url: `structures/teacher/${userId}`, method: "PUT", body: { Amounts, Percents } }),
      invalidatesTags: ["Structure", "SalaryReport"],
    }),
    applyStructureBulk: builder.mutation({
      // body: { UserIDs: [1,2,3], Amounts: {...} }
      query: (body) => ({ url: "structures/apply-bulk", method: "POST", body }),
      invalidatesTags: ["Structure", "SalaryReport"],
    }),

    /* ============================================================
       D) SALARY SHEETS  — YearID / MonthID
       ============================================================ */
    getSheets: builder.query({
      // ?YearID=&MonthID=&UserID=&Status=
      query: ({ YearID, MonthID, UserID, Status } = {}) => {
        const params = new URLSearchParams();
        if (YearID) params.append("YearID", String(YearID));
        if (MonthID) params.append("MonthID", String(MonthID));
        if (UserID) params.append("UserID", String(UserID));
        if (Status) params.append("Status", Status);
        const qs = params.toString();
        return `sheets${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Sheet"],
    }),
    generateSheets: builder.mutation({
      // body: { YearID, MonthID, UserIDs? }
      query: (body) => ({ url: "sheets/generate", method: "POST", body }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    // কাঠামো থেকে খসড়া শিট আপডেট
    syncSheets: builder.mutation({
      // body: { YearID, MonthID, UserIDs? }
      query: (body) => ({ url: "sheets/sync", method: "POST", body }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    updateSheet: builder.mutation({
      // body: { Details: [{ HeadID, Amount }], Remarks? }
      query: ({ sheetId, ...body }) => ({ url: `sheets/${sheetId}`, method: "PUT", body }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    setSheetHeadRemark: builder.mutation({
      // body: { YearID, MonthID, HeadID, Remarks, SheetIDs? }
      // SheetIDs না দিলে ওই মাসের সব খসড়া শিটে একই মন্তব্য বসে
      query: (body) => ({ url: "sheets/head-remark", method: "PATCH", body }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    finalizeSheet: builder.mutation({
      query: (sheetId) => ({ url: `sheets/${sheetId}/finalize`, method: "PATCH" }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    finalizeSheetsForMonth: builder.mutation({
      // body: { YearID, MonthID }
      query: (body) => ({ url: "sheets/finalize", method: "POST", body }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),
    revertSheet: builder.mutation({
      query: (sheetId) => ({ url: `sheets/${sheetId}/revert`, method: "PATCH" }),
      invalidatesTags: ["Sheet", "Payment", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       E) PAYMENTS
       ============================================================ */
    getPayments: builder.query({
      query: ({ UserID, From, To, SLID, GLID, IsReversed, Page, Limit, Status, Search } = {}) => {
        const params = new URLSearchParams();
        if (Status) params.append("Status", String(Status)); // PENDING | APPROVED | REVERSED
        if (Search) params.append("Search", String(Search)); // শিক্ষকের কোড/নাম
        if (UserID) params.append("UserID", String(UserID));
        if (From) params.append("From", From);
        if (To) params.append("To", To);
        if (SLID) params.append("SLID", String(SLID));
        if (GLID) params.append("GLID", String(GLID));
        if (IsReversed !== undefined && IsReversed !== null && IsReversed !== "")
          params.append("IsReversed", String(IsReversed));
        if (Page) params.append("Page", String(Page));
        if (Limit) params.append("Limit", String(Limit));
        const qs = params.toString();
        return `payments${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Payment"],
    }),
    getPaymentById: builder.query({
      query: (paymentId) => `payments/${paymentId}`,
      providesTags: ["Payment"],
    }),
    createPayment: builder.mutation({
      // body: { UserID, PaymentDate, Note, SLID, GLID, Details: [{ YearID, MonthID, Amount }] }
      query: (body) => ({ url: "payments", method: "POST", body }),
      // ✅ "SalaryReport" যোগ: নতুন পেমেন্ট দিলে দৈনিক/ব্যক্তি রিপোর্টে সাথে সাথে আসবে
      // অপেক্ষমাণ পেমেন্টও মাসের বাকি থেকে বাদ যায়, তাই মাসের স্ট্যাটাসও রিফ্রেশ
      invalidatesTags: ["Payment", "Sheet", ...SALARY_VIEW_TAGS],
    }),
    // শুধু PENDING: body { PaymentDate, GLID, SLID, Note, Details }
    updatePayment: builder.mutation({
      query: ({ paymentId, ...body }) => ({ url: `payments/${paymentId}`, method: "PUT", body }),
      invalidatesTags: ["Payment", "Sheet", ...SALARY_VIEW_TAGS],
    }),
    // শুধু PENDING
    deletePayment: builder.mutation({
      query: (paymentId) => ({ url: `payments/${paymentId}`, method: "DELETE" }),
      invalidatesTags: ["Payment", "Sheet", ...SALARY_VIEW_TAGS],
    }),
    // body: { PaymentIDs: [..] }
    approvePayments: builder.mutation({
      query: (body) => ({ url: "payments/approve", method: "POST", body }),
      invalidatesTags: ["Payment", "Sheet", ...SALARY_VIEW_TAGS],
    }),
    getPaymentBreakdown: builder.query({
      query: (paymentId) => `payments/${paymentId}/breakdown`,
      providesTags: ["Payment"],
    }),
    reversePayment: builder.mutation({
      query: ({ paymentId, ReverseReason }) => ({
        url: `payments/${paymentId}/reverse`,
        method: "PATCH",
        body: { ReverseReason },
      }),
      invalidatesTags: ["Payment", "Sheet", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       F) STATUS & REPORTS  — YearID
       ============================================================ */
    getMonthStatus: builder.query({
      // ?UserID=&YearID=
      query: ({ UserID, YearID }) => ({ url: "month-status", params: { UserID, YearID } }),
      providesTags: ["MonthStatus"],
    }),
    getTeacherSummary: builder.query({
      query: ({ UserID }) => ({ url: "teacher-summary", params: { UserID } }),
      providesTags: ["TeacherSummary"],
    }),
    getReportTeacherMonthly: builder.query({
      // ?UserID=&YearID=
      query: ({ UserID, YearID }) => ({ url: "reports/teacher-monthly", params: { UserID, YearID } }),
      providesTags: ["ReportTeacherMonthly"],
    }),
    getReportMatrix: builder.query({
      // ?YearID=
      query: ({ YearID }) => ({ url: "reports/matrix", params: { YearID } }),
      providesTags: ["ReportMatrix"],
    }),

    /* ============================================================
       G) বেতন রিপোর্ট পেজ (১-৮ নং)
       baseUrl আগে থেকেই /api/teachers, তাই আলাদা prefix লাগে না —
       উপরের reports/teacher-monthly এর মতোই relative path
       ============================================================ */
    // ৪, ৬, ৭ নং + সব রিপোর্টের নাম/কোড/পদবী (active/inactive সহ)
    getSalaryReportTeacherList: builder.query({
      query: () => "reports/teacher-list",
      providesTags: ["Teacher", "SalaryReport"],
    }),
    // ১ ও ৩ নং: এক মাসের সব শিক্ষকের শিট
    getSalaryReportMonthSheet: builder.query({
      query: ({ YearID, MonthID }) => ({ url: "reports/month-sheet", params: { YearID, MonthID } }),
      providesTags: ["Sheet", "SalaryReport"],
    }),
    // ২ নং: এক শিক্ষকের পুরো বছর
    getSalaryReportTeacherYear: builder.query({
      query: ({ UserID, YearID }) => ({ url: "reports/teacher-year", params: { UserID, YearID } }),
      providesTags: ["Sheet", "SalaryReport"],
    }),
    // ৫ নং: এক শিক্ষকের বছরের সব পেমেন্ট
    getSalaryReportTeacherPayments: builder.query({
      query: ({ UserID, YearID }) => ({ url: "reports/teacher-payments", params: { UserID, YearID } }),
      providesTags: ["Payment", "SalaryReport"],
    }),
    // ৮ নং: তারিখের মধ্যের সব পেমেন্ট (খালি তারিখ পাঠাই না)
    getSalaryReportDailyPayments: builder.query({
      query: ({ From, To } = {}) => {
        const params = {};
        if (From) params.From = From;
        if (To) params.To = To;
        return { url: "reports/daily-payments", params };
      },
      providesTags: ["Payment", "SalaryReport"],
    }),
    // ৯ নং: এক মাসের অনুপস্থিতি কর্তন
    getSalaryReportAbsenceCut: builder.query({
      query: ({ YearID, MonthID }) => ({ url: "reports/absence-cut", params: { YearID, MonthID } }),
      providesTags: ["Sheet", "SalaryReport"],
    }),

    /* ============================================================
       H) বেতন সেটিং, বন্ধের তালিকা, হাজিরা থেকে কর্তন
       ============================================================ */
    getSalarySettings: builder.query({
      query: () => "salary-settings",
      providesTags: ["SalarySetting"],
    }),
    saveSalarySettings: builder.mutation({
      query: (body) => ({ url: "salary-settings", method: "PUT", body }),
      invalidatesTags: ["SalarySetting", "AbsenceCut", "SalaryReport", "Structure"], // কাঠামোর টাকাও শূন্য হতে পারে
    }),
    // শিক্ষকভেদে ১ দিনের কর্তনের টাকা
    getAbsentRates: builder.query({
      query: () => "absent-rates",
      providesTags: ["SalarySetting", "Structure", "Teacher"],
    }),
    saveAbsentRates: builder.mutation({
      query: (body) => ({ url: "absent-rates", method: "PUT", body }),
      invalidatesTags: ["SalarySetting", "AbsenceCut"],
    }),
    getSalaryHolidays: builder.query({
      query: () => "salary-holidays",
      providesTags: ["SalaryHoliday"],
    }),
    createSalaryHoliday: builder.mutation({
      query: (body) => ({ url: "salary-holidays", method: "POST", body }),
      invalidatesTags: ["SalaryHoliday", "AbsenceCut"],
    }),
    updateSalaryHoliday: builder.mutation({
      query: ({ holidayId, ...body }) => ({ url: `salary-holidays/${holidayId}`, method: "PUT", body }),
      invalidatesTags: ["SalaryHoliday", "AbsenceCut"],
    }),
    deleteSalaryHoliday: builder.mutation({
      query: (holidayId) => ({ url: `salary-holidays/${holidayId}`, method: "DELETE" }),
      invalidatesTags: ["SalaryHoliday", "AbsenceCut"],
    }),
    saveSalaryMonthRange: builder.mutation({
      query: ({ monthId, ...body }) => ({ url: `salary-month-range/${monthId}`, method: "PUT", body }),
      invalidatesTags: ["AbsenceCut", "PartMonth"],
    }),
    getAbsenceCut: builder.query({
      query: ({ YearID, MonthID }) => ({ url: "sheets/absence-cut", params: { YearID, MonthID } }),
      providesTags: ["AbsenceCut", "Sheet"],
    }),
    applyAbsenceCut: builder.mutation({
      query: (body) => ({ url: "sheets/absence-cut", method: "POST", body }),
      invalidatesTags: ["Sheet", "AbsenceCut", ...SALARY_VIEW_TAGS],
    }),
    // হাজিরা দেখে খসড়া শিটে কর্তন নিজে থেকে বসে; কিছু না বদলালে তালিকা আবার আনে না
    autoAbsenceCut: builder.mutation({
      query: (body) => ({ url: "sheets/absence-cut/auto", method: "POST", body }),
      invalidatesTags: (res) => (res?.updated ? ["Sheet", "AbsenceCut", ...SALARY_VIEW_TAGS] : []),
    }),

    /* ============================================================
       I) ভবিষ্যৎ তহবিল (PF): জমা চূড়ান্ত শিট থেকে আসে, তাই "Sheet" ট্যাগও লাগে
       ============================================================ */
    getPfSummary: builder.query({
      query: () => "pf/summary",
      providesTags: ["PF", "Sheet", "Teacher"],
    }),
    getPfLedger: builder.query({
      query: ({ UserID }) => ({ url: "pf/ledger", params: { UserID } }),
      providesTags: ["PF", "Sheet"],
    }),
    savePfSetting: builder.mutation({
      query: (body) => ({ url: "pf-setting", method: "PUT", body }),
      invalidatesTags: ["PF"],
    }),
    createPfTransaction: builder.mutation({
      query: (body) => ({ url: "pf/transactions", method: "POST", body }),
      invalidatesTags: ["PF"],
    }),
    deletePfTransaction: builder.mutation({
      query: (pfId) => ({ url: `pf/transactions/${pfId}`, method: "DELETE" }),
      invalidatesTags: ["PF"],
    }),

    /* ============================================================
       J) শিক্ষকের ঋণ: কিস্তি চূড়ান্ত শিট থেকে গোনা হয়, তাই "Sheet" ট্যাগও লাগে
       ============================================================ */
    getLoanSummary: builder.query({
      query: () => "loan/summary",
      providesTags: ["Loan", "Sheet", "Teacher"],
    }),
    getLoanLedger: builder.query({
      query: ({ UserID }) => ({ url: "loan/ledger", params: { UserID } }),
      providesTags: ["Loan", "Sheet"],
    }),
    saveLoanSetting: builder.mutation({
      query: (body) => ({ url: "loan-setting", method: "PUT", body }),
      invalidatesTags: ["Loan"],
    }),
    createLoanTransaction: builder.mutation({
      query: (body) => ({ url: "loan/transactions", method: "POST", body }),
      invalidatesTags: ["Loan"],
    }),
    updateLoanTransaction: builder.mutation({
      query: ({ loanId, ...body }) => ({ url: `loan/transactions/${loanId}`, method: "PUT", body }),
      invalidatesTags: ["Loan"],
    }),
    deleteLoanTransaction: builder.mutation({
      query: (loanId) => ({ url: `loan/transactions/${loanId}`, method: "DELETE" }),
      invalidatesTags: ["Loan"],
    }),
    getLoanCut: builder.query({
      query: ({ YearID, MonthID }) => ({ url: "sheets/loan-cut", params: { YearID, MonthID } }),
      providesTags: ["Loan", "Sheet"],
    }),
    applyLoanCut: builder.mutation({
      query: (body) => ({ url: "sheets/loan-cut", method: "POST", body }),
      invalidatesTags: ["Sheet", "Loan", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       K) মাসের মাঝে যোগদান / বিদায়
       ============================================================ */
    savePartMonthSetting: builder.mutation({
      query: (body) => ({ url: "part-month-setting", method: "PUT", body }),
      invalidatesTags: ["PartMonth"],
    }),
    getServiceEnds: builder.query({
      query: () => "service-ends",
      providesTags: ["PartMonth", "Teacher"],
    }),
    saveServiceEnd: builder.mutation({
      // LeaveDate: null দিলে মুছে যায়
      query: ({ userId, LeaveDate }) => ({ url: `service-ends/${userId}`, method: "PUT", body: { LeaveDate } }),
      invalidatesTags: ["PartMonth", "AbsenceCut"],
    }),
    getPartMonth: builder.query({
      query: ({ YearID, MonthID }) => ({ url: "sheets/part-month", params: { YearID, MonthID } }),
      providesTags: ["PartMonth", "Sheet"],
    }),
    applyPartMonth: builder.mutation({
      query: (body) => ({ url: "sheets/part-month", method: "POST", body }),
      invalidatesTags: ["Sheet", "PartMonth", ...SALARY_VIEW_TAGS],
    }),

    /* ============================================================
       L) বেতন বৃদ্ধি: কাঠামো পাতার বদলও ইতিহাসে আসে, তাই "Structure" ট্যাগ লাগে
       ============================================================ */
    getIncrementSummary: builder.query({
      query: () => "increments/summary",
      providesTags: ["Increment", "Structure", "Head", "Teacher"],
    }),
    getIncrements: builder.query({
      query: (params) => ({ url: "increments", params }),
      providesTags: ["Increment", "Structure"],
    }),
    createIncrements: builder.mutation({
      query: (body) => ({ url: "increments", method: "POST", body }),
      invalidatesTags: ["Increment", "Structure", "SalaryReport"],
    }),
  }),
});

export const {
  useGetDesignationQuery,
  useGetTeacherInfoQuery,
  useGetTeacherInfoWhitUserQuery,
  useGetTeacherInfoNotRegisteredQuery,
  usePostTeacherInfoRegisteredMutation,
  useUpdateTeacherInfoMutation,
  useCreateDesignationMutation,
  useUpdateDesignationMutation,
  useDeleteDesignationMutation,
  useGetLoginTeacherInfoQuery,
  useGetTeachersInfoQuery,
  usePostSubjectToTeacherMutation,
  useGetTeacherSubjectsQuery,
  useGetTeacherSubjectsByFilterQuery,
  useGetTeacherLastSerialQuery,
  usePostInsertTeacherInfoMutation,
  useGetTeacherInfoListQuery,
  useGetTeacherIdCardListQuery,
  useUpdateTeacherMutation,
  useGetFilteredTeachersQuery,
  useDeleteTeacherSubjectMutation,
  useGetTeacherSubjectSubmissionsQuery,
  useSubmitTeacherKhataMutation,
  useGetTeacherAttendanceTodayDashboardQuery,

  // Teachers
  useGetTeachersQuery,

  // Heads
  useGetHeadsQuery,
  useCreateHeadMutation,
  useUpdateHeadMutation,
  useToggleHeadActiveMutation,

  // Years
  useGetYearsQuery,
  useCreateYearMutation,
  useUpdateYearMutation,
  useUpdateYearStatusMutation,

  // Months
  useGetMonthsQuery,
  useCreateMonthMutation,
  useUpdateMonthMutation,
  useUpdateMonthStatusMutation,

  // Structure
  useGetStructuresQuery,
  useSaveTeacherStructureMutation,
  useApplyStructureBulkMutation,

  // Sheets
  useGetSheetsQuery,
  useGenerateSheetsMutation,
  useSyncSheetsMutation,
  useUpdateSheetMutation,
  useSetSheetHeadRemarkMutation,
  useFinalizeSheetMutation,
  useFinalizeSheetsForMonthMutation,
  useRevertSheetMutation,

  // Payments
  useGetPaymentsQuery,
  useGetPaymentByIdQuery,
  useCreatePaymentMutation,
  useReversePaymentMutation,
  useUpdatePaymentMutation,
  useDeletePaymentMutation,
  useApprovePaymentsMutation,
  useGetPaymentBreakdownQuery,

  // Status & Reports
  useGetMonthStatusQuery,
  useGetTeacherSummaryQuery,
  useGetReportTeacherMonthlyQuery,
  useGetReportMatrixQuery,

  // বেতন রিপোর্ট পেজ (১-৮ নং)
  useGetSalaryReportTeacherListQuery,
  useGetSalaryReportMonthSheetQuery,
  useGetSalaryReportTeacherYearQuery,
  useGetSalaryReportTeacherPaymentsQuery,
  useGetSalaryReportDailyPaymentsQuery,
  useGetSalaryReportAbsenceCutQuery,

  // সেটিং, বন্ধের তালিকা, হাজিরা থেকে কর্তন
  useGetSalarySettingsQuery,
  useSaveSalarySettingsMutation,
  useGetSalaryHolidaysQuery,
  useCreateSalaryHolidayMutation,
  useUpdateSalaryHolidayMutation,
  useDeleteSalaryHolidayMutation,
  useGetAbsentRatesQuery,
  useSaveAbsentRatesMutation,
  useSaveSalaryMonthRangeMutation,
  useGetAbsenceCutQuery,
  useApplyAbsenceCutMutation,
  useAutoAbsenceCutMutation,

  // PF
  useGetPfSummaryQuery,
  useGetPfLedgerQuery,
  useSavePfSettingMutation,
  useCreatePfTransactionMutation,
  useDeletePfTransactionMutation,

  // ঋণ
  useGetLoanSummaryQuery,
  useGetLoanLedgerQuery,
  useSaveLoanSettingMutation,
  useCreateLoanTransactionMutation,
  useUpdateLoanTransactionMutation,
  useDeleteLoanTransactionMutation,
  useGetLoanCutQuery,
  useApplyLoanCutMutation,

  // আংশিক মাস ও বেতন বৃদ্ধি
  useSavePartMonthSettingMutation,
  useGetServiceEndsQuery,
  useSaveServiceEndMutation,
  useGetPartMonthQuery,
  useApplyPartMonthMutation,
  useGetIncrementSummaryQuery,
  useGetIncrementsQuery,
  useCreateIncrementsMutation,
} = teachersSlice;