import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Loading from '../components/Loading/Loading';
import useTranslate from '../utils/Translate';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import DefaultSelect from '../components/Forms/DefaultSelect';
import { resultReportLanguages, resultReports } from '../Data/userReportsData';
import { useGetClassListQuery } from '../features/class/classQuerySlice';
import {
  useGetExamFilterExamsQuery,
  useGetExamFilterSubclassesQuery,
  useGetExamSessionQuery,
  useGetSessionExamSubclassesQuery,
} from '../features/exam/examQuerySlice';
import {
  useGetClassWiseResultReportQuery,
  useGetLabelNameListsQuery,
  useGetResultReportDataQuery,
  useGetSessionResultReportQuery,
} from '../features/result/resultSilce';
import StudentResultSheet, { ClassWiseResultSheet } from '../view/result/Reports/StudentResultSheet';
import StudentSessionResultSheet from '../view/result/Reports/StudentSessionResultSheet';
import { buildSessionExams, buildSessionStudents } from '../view/result/Reports/sessionResult';
import { exportClassResultExcel } from '../view/result/Reports/exportClassResultExcel';
import AttendanceSheet from '../view/result/Reports/AttendanceSheet';
import ClassDivisionSummarySheet from '../view/result/Reports/ClassDivisionSummarySheet';
import SubjectWiseResultSheet from '../view/result/Reports/SubjectWiseResultSheet';
import SubjectAttendanceSheet from '../view/result/Reports/SubjectAttendanceSheet';
import TeacherResultSheet from '../view/result/Reports/TeacherResultSheet';
import StudentStatusSheet from '../view/result/Reports/StudentStatusSheet';
import { useGetResidentialQuery } from '../features/settings/settingsQuerySlice';
import { showModal } from '../utils/ModalControlar';
// ⚠️ path ঠিক করে নিন (authSlice যেখানে আছে)
import { setResultLanguageId } from '../features/auth/authSlice';
import { useGetSubclassesQuery } from '../features/session/sessionSlice';
import { usePermission } from '../hooks/usePermission';
import { permissionsDataList } from '../Data/permissions';

// ✅ Report-wise required filters — residential_id optional (required list theke baad)
const REPORT_REQUIRED = {
  1: ['session_id', 'exam_id', 'subclass_id'],
  2: ['session_id', 'exam_id', 'subclass_id'],
  3: ['session_id', 'exam_id'],
  4: ['session_id', 'exam_id', 'subclass_id'],
  5: ['session_id', 'exam_id'],
  6: ['session_id', 'exam_id', 'subclass_id'],
  7: ['session_id', 'exam_id', 'subclass_id'],
  8: ['session_id', 'exam_id', 'subclass_id'],
  9: ['session_id', 'exam_id'],
};

// ✅ Report 9 (শিক্ষকের কিতাব রিপোর্ট) API থেকে Report 5 এর ডেটাই নেয়, শুধু শিট ও ফিল্টার আলাদা
const API_REPORT_ID = { 9: 5 };

// ✅ Report 10 (মূল ক্লাস ভিত্তিক ফলাফল): মূল ক্লাসের সব সাব ক্লাসের Report 1 এর ডেটা একসাথে আনে
const CLASS_WISE_REPORT_ID = 10;

// ✅ Report 11 (সকল শিক্ষার্থীর সব পরীক্ষার ফলাফল): সাব ক্লাসের সেশনের সব পরীক্ষার Report 1 এর ডেটা একসাথে আনে
const SESSION_RESULT_REPORT_ID = 11;

// ✅ যেসব রিপোর্টে আবাসিক ফিল্টার চলবে
const RESIDENTIAL_REPORTS = [1, 2, 6, 7, 8];

// ✅ যেসব রিপোর্টে subclass_id পাঠানো হবে
const SUBCLASS_REPORTS = [1, 2, 4, 6, 7, 8];

// ✅ Report 7: Active / Inactive ফিল্টার (backend: status = all | 1 | 0)
const STATUS_OPTIONS = [
  { StatusID: 'all', StatusName: 'সকল' },
  { StatusID: '1', StatusName: 'সক্রিয়' },
  { StatusID: '0', StatusName: 'নিষ্ক্রিয়' },
];
const DEFAULT_STATUS = 'all';

// ✅ যেসব রিপোর্টে Active / Inactive ফিল্টার চলবে (2 = হাজিরা খাতা, 6 = বিষয়ভিত্তিক হাজিরা, 7 = স্ট্যাটাস)
const STATUS_REPORTS = [2, 6, 7];

// ✅ "উভয়" এর RDID — এটা সিলেক্ট করলে সবাই আসবে (ফিল্টার পাঠানো হবে না)
const RESIDENTIAL_ALL_ID = 5;

const RESULT_LANGUAGE_IDS = [1, 2, 3];

const isEmpty = (v) => v === undefined || v === null || v === '';

// RDID 1..4 হলেই specific ফিল্টার; খালি/0/5 হলে All
const isSpecificResidential = (v) => {
  if (isEmpty(v)) return false;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 && n !== RESIDENTIAL_ALL_ID;
};

// ✅ Report 9: ভাষা অনুযায়ী নাম (1 = বাংলা, 2 = العربية, 3 = English), না থাকলে অন্য ভাষার নাম
const pickName = (languageId, bn, en, ar) => {
  const order = { 2: [ar, bn, en], 3: [en, bn, ar] }[Number(languageId)] || [bn, en, ar];
  return order.find((v) => typeof v === 'string' && v.trim() !== '')?.trim() || '';
};

// ✅ Report 9: শতকরা হার দেখানো/লুকানো — পছন্দটা এই ব্রাউজারে মনে রাখা হয়
const LS_SHOW_PERCENT = 'teacherReportShowPercent';
const loadShowPercent = () => {
  try {
    return localStorage.getItem(LS_SHOW_PERCENT) !== '0';
  } catch {
    return true;
  }
};

const sameId = (a, b) => String(a) === String(b);

// ✅ ডুপ্লিকেট বাদ দিয়ে নাম অনুযায়ী সাজানো dropdown option
const toOptions = (list) => [...new Map(list.map((o) => [String(o.id), { ...o, name: o.name || `#${o.id}` }])).values()].sort((a, b) => a.name.localeCompare(b.name, 'bn'));

const ResultReport = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.result_report, 'insert');
  const canEdit = hasPermission(permissionsDataList.result_report, 'edit');
  const canDelete = hasPermission(permissionsDataList.result_report, 'delete');
  const translate = useTranslate();
  const dispatch = useDispatch();
  const [filtersOpen, setFiltersOpen] = useState(true);

  // ✅ রিপোর্টের ভাষা (Redux slice এ থাকে)
  const resultLanguageId = useSelector((state) => state.auth.resultLanguageId);

  const { data } = useGetLabelNameListsQuery();
  const labels = data?.[0] || {};

  const { data: sessionData } = useGetExamSessionQuery();
  const { data: classListData } = useGetClassListQuery();
  const methods = useForm({
    defaultValues: { LanguageID: resultLanguageId, StatusID: DEFAULT_STATUS },
  });
  const { control, setValue, getValues } = methods;

  const selectedReportID = useWatch({ control, name: 'ReportID' });
  const sessionID = useWatch({ control, name: 'SessionID' });
  const examID = useWatch({ control, name: 'ExamID' });
  const subClassID = useWatch({ control, name: 'SubClassID' });
  const classID = useWatch({ control, name: 'ClassID' });
  const RDID = useWatch({ control, name: 'RDID' });
  const languageFormValue = useWatch({ control, name: 'LanguageID' });
  const statusID = useWatch({ control, name: 'StatusID' });
  // ✅ Report 9 এর ফিল্টার (খালি = সকল)
  const teacherID = useWatch({ control, name: 'TeacherID' });
  const teacherSubClassID = useWatch({ control, name: 'TeacherSubClassID' });
  const [showPercent, setShowPercent] = useState(loadShowPercent);
  const handleShowPercent = (checked) => {
    setShowPercent(checked);
    try {
      localStorage.setItem(LS_SHOW_PERCENT, checked ? '1' : '0');
    } catch {
      // localStorage বন্ধ থাকলে শুধু মনে রাখা হবে না
    }
  };
  const [jointExamIDs, setJointExamIDs] = useState([]);
  const [jointRankingMode, setJointRankingMode] = useState('auto');

  // ✅ ফর্মের Language dropdown বদলালে -> Redux slice এ সেভ
  useEffect(() => {
    const id = Number(languageFormValue);
    if (RESULT_LANGUAGE_IDS.includes(id) && id !== resultLanguageId) {
      dispatch(setResultLanguageId(id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [languageFormValue]);

  // ✅ Redux এ ভাষা অন্য কোথাও থেকে বদলালে -> ফর্মের dropdown ও আপডেট
  useEffect(() => {
    if (Number(getValues('LanguageID')) !== resultLanguageId) {
      setValue('LanguageID', resultLanguageId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultLanguageId]);

  const { data: examNameData } = useGetExamFilterExamsQuery(
    { SessionID: sessionID },
    { skip: !sessionID }
  );
  const { data: residentialData } = useGetResidentialQuery();

  const { data: subclassAllData } = useGetSubclassesQuery(undefined, {
    skip: Number(selectedReportID) !== 7, // শুধু report 7 এ লোড হবে
  });

  const subclassListAllData = subclassAllData?.subClasses;
  console.log(subclassListAllData, "subclassListAllData")

  const { data: subclassListData } = useGetExamFilterSubclassesQuery(
    { SessionID: sessionID, ExamID: examID },
    { skip: !sessionID || !examID }
  );

  useEffect(() => {
    setValue('ExamID', '');
    setValue('SubClassID', '');
    setValue('ClassID', '');
    setValue('TeacherID', '');
    setValue('RDID', '');
    setJointExamIDs([]);
    setJointRankingMode('auto');
  }, [sessionID, setValue]);

  useEffect(() => {
    setValue('SubClassID', '');
    setValue('ClassID', '');
    setValue('TeacherID', '');
    setValue('RDID', '');
    setJointExamIDs([]);
    setJointRankingMode('auto');
  }, [examID, setValue]);

  useEffect(() => {
    setJointExamIDs([]);
    setJointRankingMode('auto');
  }, [subClassID]);

  // ✅ Report 9: রিপোর্ট/পরীক্ষা/শিক্ষক বদলালে তার নিচের ফিল্টারগুলো রিসেট
  useEffect(() => {
    setValue('TeacherID', '');
  }, [selectedReportID, setValue]);

  useEffect(() => {
    setValue('TeacherSubClassID', '');
  }, [selectedReportID, sessionID, examID, teacherID, setValue]);

  const queryParams = (() => {
    if (!selectedReportID) return null;

    const rid = Number(selectedReportID);
    const required = REPORT_REQUIRED[rid];
    if (!required) return null;

    const params = {
      report_data: API_REPORT_ID[rid] ?? selectedReportID,
      session_id: sessionID,
      exam_id: examID,
      ...(SUBCLASS_REPORTS.includes(rid) ? { subclass_id: subClassID } : {}),
      // ✅ শুধু RDID 1-4 হলে residential_id যাবে। খালি বা 5 (উভয়) হলে যাবে না = All
      ...(RESIDENTIAL_REPORTS.includes(rid) && isSpecificResidential(RDID)
        ? { residential_id: Number(RDID) }
        : {}),
      // ✅ Report 2, 6, 7: খালি থাকলে 'all' (backend default ও all)
      ...(STATUS_REPORTS.includes(rid) ? { status: isEmpty(statusID) ? DEFAULT_STATUS : String(statusID) } : {}),
      ...(rid === 8 ? { joint_exam_ids: jointExamIDs } : {}),
      ...(rid === 8 ? {
        joint_ranking_mode: jointRankingMode,
      } : {}),
    };

    if (required.some((key) => isEmpty(params[key]))) return null;

    Object.keys(params).forEach((key) => {
      if (isEmpty(params[key])) delete params[key];
    });

    return params;
  })();

  const {
    data: reportData,
    isLoading,
    isFetching,
    error,
  } = useGetResultReportDataQuery(queryParams, { skip: !queryParams });

  // ✅ Report 10: এই পরীক্ষায় যেসব মূল ক্লাসের সাব ক্লাস আছে শুধু সেগুলো dropdown এ
  const isClassWise = Number(selectedReportID) === CLASS_WISE_REPORT_ID;
  const examSubclasses = sessionID && examID && Array.isArray(subclassListData) ? subclassListData : [];
  const examClassOptions = (classListData ?? []).filter((cls) =>
    examSubclasses.some((sub) => sameId(sub.ClassID, cls.ClassID))
  );
  const classSubclassIDs = isEmpty(classID)
    ? []
    : examSubclasses.filter((sub) => sameId(sub.ClassID, classID)).map((sub) => sub.SubClassID);
  const classWiseParams =
    isClassWise && classSubclassIDs.length > 0
      ? {
        session_id: sessionID,
        exam_id: examID,
        subclass_ids: classSubclassIDs,
        ...(isSpecificResidential(RDID) ? { residential_id: Number(RDID) } : {}),
      }
      : null;

  const {
    currentData: classWiseData,
    isFetching: isClassWiseFetching,
    error: classWiseError,
  } = useGetClassWiseResultReportQuery(classWiseParams, { skip: !classWiseParams });

  // যে সাব ক্লাসে কোনো ফলাফল নেই সেটা বাদ
  const classWiseReports = useMemo(
    () => (classWiseData ?? []).filter((report) => report?.studentResults?.length > 0),
    [classWiseData]
  );
  // ✅ Report 11: সাব ক্লাসের সবাই এক তালিকায়; পরীক্ষা বাছাই টিক দিয়ে
  const isSessionResult = Number(selectedReportID) === SESSION_RESULT_REPORT_ID;
  const [hiddenExamIDs, setHiddenExamIDs] = useState([]);
  const {
    currentData: sessionExamData,
    isFetching: isSessionExamFetching,
    error: sessionExamError,
  } = useGetSessionExamSubclassesQuery({ SessionID: sessionID }, { skip: !isSessionResult || !sessionID });
  const sessionSubclasses = useMemo(
    () =>
      [...new Map((sessionExamData ?? []).flatMap((row) => row.subclasses).map((sub) => [sub.SubClassID, sub])).values()]
        .sort((a, b) => (Number(a.Serial) || 0) - (Number(b.Serial) || 0) || a.SubClassID - b.SubClassID),
    [sessionExamData]
  );
  const sessionExamIDs = (sessionExamData ?? [])
    .filter((row) => row.subclasses.some((sub) => sameId(sub.SubClassID, subClassID)))
    .map((row) => row.exam.ExamID);
  const sessionResultParams =
    isSessionResult && sessionExamIDs.length > 0
      ? {
        session_id: sessionID,
        subclass_id: subClassID,
        exam_ids: sessionExamIDs,
        ...(isSpecificResidential(RDID) ? { residential_id: Number(RDID) } : {}),
      }
      : null;
  const {
    currentData: sessionResultData,
    isFetching: isSessionResultFetching,
    error: sessionResultError,
  } = useGetSessionResultReportQuery(sessionResultParams, { skip: !sessionResultParams });

  const sessionExams = useMemo(() => buildSessionExams(sessionResultData), [sessionResultData]);
  const selectedExams = useMemo(
    () => sessionExams.filter((exam) => !hiddenExamIDs.includes(exam.id)),
    [sessionExams, hiddenExamIDs]
  );
  // নির্বাচিত পরীক্ষার অন্তত একটিতে ফলাফল আছে এমন শিক্ষার্থী
  const sessionStudents = useMemo(() => buildSessionStudents(selectedExams), [selectedExams]);
  const showSessionResult = !!sessionResultParams && selectedExams.length > 0 && sessionStudents.length > 0;
  const toggleExam = (id) =>
    setHiddenExamIDs((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  useEffect(() => {
    setHiddenExamIDs([]);
  }, [selectedReportID, sessionID, subClassID]);

  const showClassWise = !!classWiseParams && !classWiseError && classWiseReports.length > 0;
  const activeError = isClassWise
    ? classWiseParams && classWiseError
    : isSessionResult
      ? sessionExamError || (sessionResultParams && sessionResultError)
      : error;
  const busy = isFetching || isClassWiseFetching || isSessionExamFetching || isSessionResultFetching;

  const classExportRef = useRef(null);
  const handleClassExcel = async () => {
    const className = examClassOptions.find((cls) => sameId(cls.ClassID, classID))?.ClassName;
    try {
      await exportClassResultExcel(classExportRef.current?.() ?? [], className);
    } catch (err) {
      console.error(err);
      toast.error('Excel ফাইল তৈরি করা যায়নি');
    }
  };

  // ✅ Report 9: API সব শিক্ষকের ডেটা একসাথে দেয়, তাই ফিল্টার এখানেই হয় (নতুন request লাগে না)
  const teacherFilter = useMemo(() => {
    const all =
      Number(reportData?.reportid) === 5 && Array.isArray(reportData?.teachers)
        ? reportData.teachers
        : [];

    const byTeacher = isEmpty(teacherID)
      ? all
      : all.filter((tch) => sameId(tch.teacherID, teacherID));
    const teacherRows = byTeacher.flatMap((tch) => tch.rows || []);
    const matchClass = (row) =>
      isEmpty(teacherSubClassID) || sameId(row.subClassID, teacherSubClassID);

    return {
      teacherOptions: toOptions(
        all.map((tch) => ({
          id: tch.teacherID,
          name: pickName(resultLanguageId, tch.teacherName, tch.teacherNameEn, tch.teacherNameAr),
        }))
      ),
      classOptions: toOptions(
        teacherRows.map((row) => ({
          id: row.subClassID,
          name: pickName(resultLanguageId, row.subClassName, row.subClassNameEn, row.subClassNameAr),
        }))
      ),
      reportData: {
        ...reportData,
        teachers: byTeacher
          .map((tch) => ({
            ...tch,
            rows: (tch.rows || []).filter((row) => matchClass(row)),
          }))
          .filter((tch) => tch.rows.length > 0),
      },
    };
  }, [reportData, teacherID, teacherSubClassID, resultLanguageId]);

  const shouldShowFields = (fieldName) => {
    switch (Number(selectedReportID)) {
      case 1:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', 'RDID'].includes(fieldName);
      case 2:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', 'UserCode', 'RDID', 'Status'].includes(fieldName);
      case 3:
        return ['ReportID', 'SessionID', 'ExamID', "LAN"].includes(fieldName);
      case 4:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', "LAN"].includes(fieldName);
      case 5:
        return ['ReportID', 'SessionID', 'ExamID', "LAN"].includes(fieldName);
      case 6:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', 'RDID', 'Status'].includes(fieldName);
      case 7:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', 'RDID', 'Status'].includes(fieldName);
      case 8:
        return ['ReportID', 'SessionID', 'ExamID', 'SubClassID', 'RDID', 'JointExams'].includes(fieldName);
      case 9:
        return ['ReportID', 'SessionID', 'ExamID', 'TeacherFilters', "LAN"].includes(fieldName);
      case CLASS_WISE_REPORT_ID:
        return ['ReportID', 'SessionID', 'ExamID', 'ClassID', 'RDID'].includes(fieldName);
      case SESSION_RESULT_REPORT_ID:
        return ['ReportID', 'SessionID', 'SubClassID', 'RDID'].includes(fieldName);
      default:
        return false;
    }
  };

  const hasStudentResults =
    Array.isArray(reportData?.studentResults) && reportData.studentResults.length > 0;
  const hasStudentAdmissions =
    Array.isArray(reportData?.studentAdmissions) && reportData.studentAdmissions.length > 0;
  const hasDivisionStatistics =
    Array.isArray(reportData?.divisionStatistics) && reportData.divisionStatistics.length > 0;
  const hasAttendance = Array.isArray(reportData?.students) && reportData.students.length > 0;
  const hasSummaryRows = Array.isArray(reportData?.rows) && reportData.rows.length > 0;
  const isTeacherReport =
    Number(reportData?.reportid) === 5 && Array.isArray(reportData?.teachers);

  const isSubjectAttendanceReport =
    Number(reportData?.reportid) === 6 &&
    (
      Array.isArray(reportData?.subjects) ||
      Array.isArray(reportData?.students) ||
      Array.isArray(reportData?.attendance) ||
      hasStudentAdmissions
    );

  const hasReportContent =
    hasStudentResults ||
    hasStudentAdmissions ||
    hasDivisionStatistics ||
    hasAttendance ||
    hasSummaryRows ||
    isTeacherReport ||
    isSubjectAttendanceReport;

  const showReport = hasReportContent && !error && !!queryParams;

  const reportErrorInfo = (() => {
    if (activeError) {
      return {
        message: activeError?.data?.message || null,
        examName: activeError?.data?.examName || null,
      };
    }
    // Case 2: HTTP 200 kintu success: false
    if (data && data.success === false) {
      return {
        message: data.message || null,
        examName: data.examName || null,
      };
    }
    return null;
  })();

  // ✅ API array / { data: [] } / { result: [] } / { rows: [] } যেভাবেই দিক -> সবসময় array
  const toArray = (v) => {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.data)) return v.data;
    if (Array.isArray(v?.result)) return v.result;
    if (Array.isArray(v?.rows)) return v.rows;
    return [];
  };

  const handlePrintPDF = () => window.print();

  const renderReport = () => {
    if (!showReport) return null;
    const props = {
      reportData,
      query: queryParams,
      labels,
      ...(Number(selectedReportID) === 8
        ? {
          jointSettings: {
            eligibleExams: reportData?.eligibleJointExams || [],
            selectedExamIDs: jointExamIDs,
            onToggleExam: (id) => setJointExamIDs((current) =>
              current.includes(id)
                ? current.filter((value) => value !== id)
                : [...current, id]
            ),
            onClearExams: () => setJointExamIDs([]),
            rankingMode: jointRankingMode,
            onRankingModeChange: setJointRankingMode,
          },
        }
        : {}),
    };

    switch (Number(selectedReportID)) {
      case 1:
        return <StudentResultSheet {...props} />;
      case 2:
        return <AttendanceSheet {...props} />;
      case 3:
        // ClassDivisionSummarySheet ভাষা Redux slice থেকেই পড়ে নেয়
        return <ClassDivisionSummarySheet {...props} />;
      case 4:
        return <SubjectWiseResultSheet {...props} />;
      case 5:
        return <TeacherResultSheet {...props} />;
      case 9:
        return (
          <TeacherResultSheet
            {...props}
            reportData={teacherFilter.reportData}
            compact
            showPercent={showPercent}
          />
        );
      case 6:
        return <SubjectAttendanceSheet {...props} />;
      case 7:
        return <StudentStatusSheet {...props} />;
      case 8:
        return <StudentResultSheet {...props} />;
      default:
        return null;
    }
  };

  const handleDivisionSetting = () => {
    showModal(translate('Add Setting'), 'EXAM_DIVISION_SETTING');

  }

  return (
    <FormProvider {...methods}>
      <div className="min-h-[100dvh] bg-slate-50">
        {/* ═══════════════ HEADER ═══════════════ */}
        <header className="bg-white border-b border-slate-200 lg:sticky lg:top-0 z-30 print:hidden">
          <div className="mx-auto max-w-[1600px] px-3 sm:px-4 lg:px-6 py-3">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 w-full">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="font-bold text-sm sm:text-base text-slate-800">
                    ফলাফল রিপোর্ট
                  </h1>
                  <p className="text-[12px] text-slate-400 leading-tight truncate">
                    Result Report Generator
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  aria-label="Toggle filters"
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M6 12h12M10 20h4" />
                  </svg>
                  <span className="hidden xs:inline sm:inline">ফিল্টার</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform ${filtersOpen ? 'rotate-180' : ''}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              <div className="w-full flex items-end justify-end gap-2 lg:col-span-1">
                {showClassWise && !busy && (
                  <button
                    type="button"
                    onClick={handleClassExcel}
                    className="flex items-center justify-center rounded-lg shadow-sm transition-all duration-200 h-10 px-4 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95"
                  >
                    Excel
                  </button>
                )}
                {(showReport || showClassWise || showSessionResult) && (
                  <button
                    onClick={handlePrintPDF}
                    aria-label="Print"
                    className="group flex items-center justify-center border rounded-lg shadow-sm transition-all duration-200 w-10 h-10 bg-blue-600 border-blue-600 text-white hover:bg-blue-700 hover:border-blue-700 active:scale-95"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 6 2 18 2 18 9"></polyline>
                      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                      <rect x="6" y="14" width="12" height="8"></rect>
                    </svg>
                  </button>
                )}
                {
                  (canAdd || canEdit || canDelete) && selectedReportID === 3 &&
                  <button
                    onClick={handleDivisionSetting}
                    aria-label="Print"
                    className="group flex items-center justify-center border rounded-lg shadow-sm transition-all duration-200 w-10 h-10 bg-blue-600 border-blue-600 text-white hover:bg-blue-700 hover:border-blue-700 active:scale-95"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                }
              </div>
            </div>

            <div
              className={`${filtersOpen ? 'grid' : 'hidden'} lg:grid mt-3 gap-3 items-end
                grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${shouldShowFields('TeacherFilters') ? 'xl:grid-cols-7' : 'xl:grid-cols-6'}`}
            >
              <div className="min-w-0">
                <DefaultSelect
                  label={translate('Report')}
                  nameField="ReportName"
                  registerKey="ReportID"
                  valueField="ReportID"
                  options={resultReports}
                  type="number"
                  require="This Field is required"
                />
              </div>


              {shouldShowFields('SessionID') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Session')}
                    nameField="SessionName"
                    registerKey="SessionID"
                    valueField="SessionID"
                    options={sessionData ?? []}
                    require="This Field is required"
                    defaultSelect={false}

                  />
                </div>
              )}

              {shouldShowFields('ExamID') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Exam')}
                    nameField="ExamName"
                    registerKey="ExamID"
                    valueField="ExamID"
                    options={examNameData ?? []}
                    require="This Field is required"

                  />
                </div>
              )}

              {shouldShowFields('ClassID') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label="মূল ক্লাস"
                    nameField="ClassName"
                    registerKey="ClassID"
                    valueField="ClassID"
                    options={examClassOptions}
                    require="This Field is required"

                  />
                </div>
              )}

              {shouldShowFields('SubClassID') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Sub Class')}
                    nameField="SubClass"
                    registerKey="SubClassID"
                    valueField="SubClassID"
                    // ✅ Report 7: সব SubClass; বাকি report: পরীক্ষাভিত্তিক SubClass
                    // toArray: API object দিলেও .map crash করবে না
                    options={isSessionResult ? sessionSubclasses : subclassListData ?? []}
                    require="This Field is required"

                  />
                </div>
              )}


              {shouldShowFields('RDID') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Residential')}
                    nameField="ResidentialName"
                    registerKey="RDID"
                    valueField="RDID"
                    options={residentialData ?? []} // ১-৪ = নির্দিষ্ট, ৫ (উভয়) = সবাই
                    require={false} // খালি রাখলেও All

                  />
                </div>
              )}
              {shouldShowFields('Status') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Status')}
                    nameField="StatusName"
                    registerKey="StatusID"
                    valueField="StatusID"
                    options={STATUS_OPTIONS}
                    require={false} // খালি রাখলেও All
                    defaultSelect={false}
                  />
                </div>
              )}
              {/* ✅ Report 9: শিক্ষক ও সাব ক্লাস (রিপোর্ট লোড হলে চালু হয়) */}
              {shouldShowFields('TeacherFilters') && (
                <>
                  <div className="min-w-0">
                    <DefaultSelect
                      label={translate('Teacher')}
                      nameField="name"
                      registerKey="TeacherID"
                      valueField="id"
                      options={showReport ? teacherFilter.teacherOptions : []}
                      require={false} // খালি = সকল
                      defaultValue="সকল শিক্ষক"
                      disabled={!showReport}
                    />
                  </div>
                  <div className="min-w-0">
                    <DefaultSelect
                      label={translate('Sub Class')}
                      nameField="name"
                      registerKey="TeacherSubClassID"
                      valueField="id"
                      options={showReport ? teacherFilter.classOptions : []}
                      require={false} // খালি = সকল
                      defaultValue="সকল সাব ক্লাস"
                      disabled={!showReport}
                    />
                  </div>
                </>
              )}
              {shouldShowFields('LAN') && (
                <div className="min-w-0">
                  <DefaultSelect
                    label={translate('Language')}
                    nameField="name"
                    registerKey="LanguageID"
                    valueField="id"
                    options={resultReportLanguages}
                    type="number"
                  // require="This Field is required"
                  />
                </div>
              )}
              {shouldShowFields('TeacherFilters') && (
                <label className="min-w-0 h-11 flex items-center gap-2 px-3 rounded-lg border border-gray-300 bg-white hover:border-gray-400 cursor-pointer select-none font-SolaimanLipi text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={showPercent}
                    onChange={(e) => handleShowPercent(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer"
                  />
                  শতকরা হার (%)
                </label>
              )}

            </div>

            {/* ✅ Report 11: কোন কোন পরীক্ষা রিপোর্টে থাকবে */}
            {isSessionResult && sessionExams.length > 0 && (
              <div className={`${filtersOpen ? 'flex' : 'hidden'} lg:flex flex-wrap items-center gap-2 mt-3 font-SolaimanLipi text-sm`}>
                <span className="font-bold text-black">পরীক্ষা নির্বাচন :</span>
                {sessionExams.map((exam) => {
                  const checked = !hiddenExamIDs.includes(exam.id);
                  return (
                    <label
                      key={exam.id}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer select-none ${checked
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                        : 'bg-white border-slate-300 text-slate-500'}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExam(exam.id)}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                      {exam.report.conditionAverage?.Exam?.ExamName || `#${exam.id}`}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* ═══════════════ MAIN ═══════════════ */}
        <main className="mx-auto max-w-[1600px] print:max-w-none">
          {isLoading && <Loading />}

          {busy && (
            <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-40 flex items-center justify-center print:hidden">
              <div className="w-10 h-10 border-[3px] border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {reportErrorInfo && !busy && (
            <div className="m-3 sm:m-4 lg:m-6 print:hidden">
              <div className="mx-auto max-w-xl rounded-2xl border border-rose-100 bg-white shadow-sm overflow-hidden">
                {/* top accent */}
                <div className="h-1 bg-gradient-to-r from-rose-400 to-amber-400" />

                <div className="p-5 sm:p-6 text-center">
                  {/* icon */}
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v4m0 4h.01M10.29 3.86l-8.18 14.14A2 2 0 003.84 21h16.32a2 2 0 001.73-3l-8.18-14.14a2 2 0 00-3.42 0z"
                      />
                    </svg>
                  </div>

                  <p className="text-base font-semibold text-slate-800">
                    রিপোর্ট লোড করা যায়নি
                  </p>

                  {/* exam name chip */}
                  {reportErrorInfo.examName && (
                    <span className="mt-2 inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
                      {reportErrorInfo.examName}
                    </span>
                  )}

                  {/* actual message from API */}
                  <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">
                    {reportErrorInfo.message ||
                      "রিপোর্ট লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"}
                  </p>

                  {/* retry button */}
                  {typeof refetch === "function" && (
                    <button
                      type="button"
                      onClick={() => refetch()}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-medium text-white transition hover:bg-rose-600 active:scale-95"
                    >
                      আবার চেষ্টা করুন
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {!showReport && !showClassWise && !showSessionResult && !isLoading && !busy && !activeError && (
            <EmptyState noResult={!!classWiseParams || (!!sessionResultParams && sessionExams.length === 0)} />
          )}

          {showClassWise && (
            <div className="p-2 sm:p-4 lg:p-6 print:p-0">
              {/* key: ফিল্টার বদলালে নতুন করে বসে, যাতে প্রিন্টে সাব ক্লাসের ক্রম ঠিক থাকে */}
              <div className="overflow-x-auto overscroll-x-contain rounded-lg print:overflow-visible">
                <div className="min-w-fit">
                  <ClassWiseResultSheet
                    key={JSON.stringify([classWiseParams, classWiseReports.length])}
                    reports={classWiseReports}
                    labels={labels}
                    exportRef={classExportRef}
                  />
                </div>
              </div>
            </div>
          )}

          {showSessionResult && !activeError && (
            <div className="p-2 sm:p-4 lg:p-6 print:p-0">
              <div className="overflow-x-auto overscroll-x-contain rounded-lg print:overflow-visible">
                <div className="min-w-fit">
                  <StudentSessionResultSheet exams={selectedExams} students={sessionStudents} labels={labels} />
                </div>
              </div>
            </div>
          )}

          {showReport && (
            <div className="p-2 sm:p-4 lg:p-6 print:p-0">
              <div className="overflow-x-auto overscroll-x-contain rounded-lg print:overflow-visible">
                <div className="min-w-fit">{renderReport()}</div>
              </div>
            </div>
          )}
        </main>
      </div>
    </FormProvider>
  );
};

/* ═══════════════ SUB COMPONENTS ═══════════════ */

const EmptyState = ({ noResult = false }) => (
  <div className="flex flex-col items-center justify-center py-12 sm:py-16 lg:py-20 px-4 sm:px-6 text-center print:hidden">
    <div className="relative mb-5">
      <div className="absolute inset-0 bg-emerald-100 rounded-2xl blur-2xl opacity-60" />
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 flex items-center justify-center">
        <svg className="w-7 h-7 sm:w-9 sm:h-9 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
    </div>
    <h3 className="text-slate-700 font-semibold text-base mb-1">{noResult ? 'কোনো ফলাফল পাওয়া যায়নি' : 'কোনো রিপোর্ট তৈরি হয়নি'}</h3>
    <p className="text-slate-400 text-sm max-w-xs">
      {noResult ? 'এই ফিল্টারে কোনো শিক্ষার্থীর ফলাফল নেই' : 'ফিল্টার থেকে তথ্য নির্বাচন করুন'}
    </p>
  </div>
);

export default ResultReport;