import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { setPageName } from "../features/auth/authSlice";
import { useGetSessionsQuery } from "../features/session/sessionSlice";
import { useGetSubClassListQuery } from "../features/class/classQuerySlice";
import useTranslate from "../utils/Translate";
import DefaultSelect from "../components/Forms/DefaultSelect";
import Button from "../components/Button/Button";
import { useGetExamNamesQuery } from "../features/student/studentQuerySlice";
import TableInput from "../components/Input/TableInput";
import {
  resultSilce,
  useGetUserResultQuery,
  useUpdateAndPostResultMutation,
  useUpdateClassWorkDayMutation,
  useUpdateStudentAttendanceMutation,
  useUpdateStudentPositionMutation,
} from "../features/result/resultSilce";
import bnBijoy2Unicode, { convertOnLanguageChange } from "../utils/conveter";
import Loading from "../components/Loading/Loading";
import DefaultPagination from "../components/Pagination/DefaultPagination";
import DefaultInput from "../components/Forms/DefaultInput";
import { useGetTeacherSubjectsByFilterQuery } from "../features/teachers/teachersSlice";
import { updateResultCell, updateResultDivision } from "../helper/socket";
import { useGetExamConditionsQuery, useGetExamDivitionByTypeQuery } from "../features/exam/examQuerySlice";
import { usePermission } from '../hooks/usePermission';
import { permissionsDataList } from '../Data/permissions';

const PAGE_SIZE = 10;

// ResultEntryType: 1 = বিভাগ হাতে দেওয়া, 2 = মেধাস্থান হাতে দেওয়া, 3 = দুটোই
const isManualDivision = (type) => (Number(type) & 1) === 1;
const isManualPosition = (type) => (Number(type) & 2) === 2;

// স্থান না থাকলে ফাঁকা; হাতে ০ দিলে (কোনো স্থান নয়) ০ দেখাবে
const positionText = (result) =>
  Number(result.Positions) > 0 || isManualPosition(result.ResultEntryType)
    ? String(Number(result.Positions))
    : "";

const ResultEntryAndUpdate = ({ pageTitle }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.result_entry, 'insert');
  const canEdit = hasPermission(permissionsDataList.result_entry, 'edit');
  const canSaveResult = canAdd || canEdit;
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const translate = useTranslate();
  const { user } = useSelector((state) => state.auth);

  // ✅ permissionType === 6 মানে teacher
  const isTeacher = Number(user?.permissionType) === 6;

  const methods = useForm({
    defaultValues: {
      SessionID: searchParams.get("session_id") || "",
      ExamID: searchParams.get("exam_id") || "",
      SubClassID: searchParams.get("subclass_id") || "",
    },
  });

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;
  const { id } = useParams();
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [students, setStudents] = useState([]);
  const [cellSaveStatus, setCellSaveStatus] = useState({});
  const [savingDivisionId, setSavingDivisionId] = useState(null);
  // প্রতিটি ঘরের শেষ সেভ হওয়া মান (একই মান বারবার সেভ এড়াতে)
  const lastSavedValues = useRef({});

  // হাজিরা: শেষ সেভ হওয়া মান, শিক্ষার্থী প্রতি সেভের সারি, কিছু সেভ হয়েছে কি না, পেজ খোলা আছে কি না
  const savedAttendance = useRef({});
  const attendanceQueue = useRef({});
  const attendanceChanged = useRef(false);
  const isPageOpen = useRef(true);

  // মেধাস্থান: শেষ সেভ হওয়া মান ও শিক্ষার্থী প্রতি সেভের সারি
  const savedPositions = useRef({});
  const positionQueue = useRef({});

  const [updateStudentPosition] = useUpdateStudentPositionMutation();
  const [updateAndPostResult] = useUpdateAndPostResultMutation();
  const [updateStudentAttendance] = useUpdateStudentAttendanceMutation();
  const [updateClassWorkDay, { isLoading: isSavingWorkDay }] = useUpdateClassWorkDayMutation();
  // হেডারের কর্মদিবসের ঘরে লেখা মান; null = কিছু লেখা হয়নি
  const [workDayDraft, setWorkDayDraft] = useState(null);

  // পেজ ছাড়ার সময় পুরোনো তালিকা বাদ, যাতে আবার ঢুকলে নতুন হাজিরা দেখায়
  useEffect(() => {
    isPageOpen.current = true;
    return () => {
      isPageOpen.current = false;
      if (attendanceChanged.current) dispatch(resultSilce.util.invalidateTags(["Result"]));
    };
  }, [dispatch]);

  const { data: sessionData } = useGetSessionsQuery();
  const { data: subClassListData } = useGetSubClassListQuery();
  const { data: examNameData } = useGetExamNamesQuery();
  const session_id = watch("SessionID");
  const exam_id = watch("ExamID");
  const subclass_id = watch("SubClassID");
  const selectedSubject = watch("subjectSelect");
  const { currentData: examConditions } = useGetExamConditionsQuery(
    { SessionID: session_id, ExamID: exam_id, SubClassID: subclass_id },
    { skip: !session_id || !exam_id || !subclass_id }
  );
  const examType = examConditions?.[0]?.ExamType;
  // পরীক্ষার কনডিশনে "হাজিরা যুক্ত করুন" চালু থাকলে হাজিরার ঘর দেখাবে
  const showAttendance = Boolean(examConditions?.[0]?.ShowAttendance);
  const { currentData: examDivitions = [] } = useGetExamDivitionByTypeQuery(examType, {
    skip: !examType,
  });

  // =========================
  // TEACHER SUBJECTS (only for teacher: permissionType === 6)
  // =========================
  const { data: teacherSubjects = [] } = useGetTeacherSubjectsByFilterQuery(
    {
      SessionID: session_id,
      ExamID: exam_id,
      SubClassID: subclass_id,
    },
    {
      // ✅ শুধুমাত্র teacher হলে query চালাবে
      skip: !isTeacher || !session_id || !exam_id || !subclass_id,
    }
  );

  console.log(teacherSubjects, "teacherSubjects");

  // =========================
  // RAW TEACHER SUBJECT LIST
  // =========================
  const rawTeacherSubjects = useMemo(() => {
    if (Array.isArray(teacherSubjects?.data)) return teacherSubjects.data;
    if (Array.isArray(teacherSubjects)) return teacherSubjects;
    return [];
  }, [teacherSubjects]);

  // =========================
  // TEACHER SUBJECT NAMES
  // =========================
  const teacherSubjectNames = useMemo(() => {
    if (!isTeacher) return [];
    return rawTeacherSubjects.map((t) => t.SubjectName).filter(Boolean);
  }, [rawTeacherSubjects, isTeacher]);

  // =========================
  // ✅ KHATA SUBMITTED SUBJECT IDs
  // IsKhataSubmitted === true হলে ওই subject এর input disabled হবে
  // =========================
  const submittedSubjectIds = useMemo(() => {
    const ids = new Set();
    rawTeacherSubjects.forEach((t) => {
      if (t.IsKhataSubmitted === true && t.SubjectID != null) {
        ids.add(Number(t.SubjectID));
      }
    });
    return ids;
  }, [rawTeacherSubjects]);

  const isSubjectSubmitted = (subject) =>
    submittedSubjectIds.has(Number(subject?.SubjectID));

  // =========================
  // FILTERED STUDENT SUBJECTS (dropdown options)
  // ✅ teacher (6) -> শুধু teacher subjects
  // ✅ অন্যদের (1,2,3,4,5,7,8...) -> সব subjects
  // =========================
  const filteredStudentSubjects = useMemo(() => {
    if (!Array.isArray(students) || students.length === 0) return [];

    const allSubjects = students[0]?.allSubjects;
    if (!Array.isArray(allSubjects)) return [];

    // ✅ Non-teacher: সব subject দেখাবে
    if (!isTeacher) return allSubjects;

    // ✅ Teacher: teacher subjects এর সাথে match করতে হবে
    if (teacherSubjectNames.length === 0) return [];
    return allSubjects.filter((sub) =>
      teacherSubjectNames.includes(sub.SubjectName)
    );
  }, [students, teacherSubjectNames, isTeacher]);

  // =========================
  // ALLOWED SUBJECT NAMES
  // =========================
  const allowedSubjectNames = useMemo(() => {
    return filteredStudentSubjects.map((s) => s.SubjectName);
  }, [filteredStudentSubjects]);

  // =========================
  // AUTO-SELECT if only one subject
  // =========================
  useEffect(() => {
    if (filteredStudentSubjects.length === 1 && !selectedSubject) {
      setValue("subjectSelect", filteredStudentSubjects[0].SubjectName);
    }
  }, [filteredStudentSubjects, selectedSubject, setValue]);

  // =========================
  // EFFECTIVE SUBJECT for table filter
  // =========================
  const effectiveSubject =
    selectedSubject ||
    (filteredStudentSubjects.length === 1
      ? filteredStudentSubjects[0].SubjectName
      : null);

  // =========================
  // GET USER RESULT
  // =========================
  const {
    data: userResultData,
    isLoading,
    error,
  } = useGetUserResultQuery(
    { session_id, exam_id, subclass_id },
    {
      skip: !session_id || !exam_id || !subclass_id,
    }
  );

  useEffect(() => {
    if (isLoading) return;

    if (error || !userResultData || userResultData.length === 0) {
      Swal.fire({
        title: "Data Not Found",
        text: "The requested result data could not be found.",
        icon: "error",
        confirmButtonText: "OK",
      }).then(() => {
        navigate("/dashboard/result");
      });
    }
  }, [userResultData, isLoading, error, navigate]);

  // =========================
  // FORMAT STUDENTS
  // =========================
  useEffect(() => {
    if (userResultData && userResultData.length > 0) {
      console.log("First student raw data:", userResultData[0]);

      const formattedStudents = userResultData.map((student) => {
        const allSubjects = (student.Subjects || []).map((subject, index) => {
          const serial = Number(subject.Serial);
          const slot = Number.isInteger(serial) && serial >= 1 && serial <= 14
            ? serial
            : index + 1;
          const subValKey = `SubVal${slot}`;

          return {
            SubjectName: subject.SubjectName,
            SubjectID: subject.SubjectID,
            SubValKey: subValKey,
            Value: student[subValKey] ?? "",
          };
        });

        return {
          ID: student.ID,
          UserID: student.UserID,
          UserName: student.User?.UserName,
          UserCode: student.User?.UserCode,
          AdmissionSerial: student.User?.Admission?.AdmissionSerial,
          Subjects: allSubjects.map((s) => s.SubjectName),
          allSubjects,
          Total:
            student.Total ??
            student.total ??
            student.TotalMarks ??
            student.totalMarks ??
            student.GrandTotal ??
            student.grandTotal ??
            student.ObtainedMarks ??
            student.obtainedMarks ??
            null,
          Division:
            student?.Division?.DivisionNames ??
            student?.Division?.GPA ??
            student?.Division?.Grade ??
            student?.GPA ??
            student?.gpa ??
            student?.Grade ??
            student?.grade ??
            student?.Result ??
            student?.result ??
            null,
          DivisionID: student.DivisionID,
          ResultEntryType: Number(student.ResultEntryType) || 0,
          Position: positionText(student),
          DColor: Number(student.DColor) === 1 ? 1 : 0,
          DColorType: student.DColorType || null,
          WorkDay: student.WorkDay ?? "",
          Present: student.Present ?? "",
        };
      });

      console.log("Formatted students:", formattedStudents);
      setStudents(formattedStudents);

      // রিফ্রেশে স্থান বদলালে ঘরেও নতুন স্থান বসানো
      formattedStudents.forEach(({ ID, Position }) => {
        if (savedPositions.current[ID] === Position) return;
        savedPositions.current[ID] = Position;
        setValue(`position.${ID}`, Position);
      });
    }
  }, [userResultData, setValue]);

  // =========================
  // ID RANGE FILTER
  // =========================
  // সবার কর্মদিবস এক হলে সেটাই হেডারে দেখাবে
  const workDays = [...new Set(students.map((student) => String(student.WorkDay)))];
  const commonWorkDay = workDays.length === 1 ? workDays[0] : "";

  const startID = watch("StartID");
  const endID = watch("EndID");

  const filteredByID = students.filter((student) => {
    const code = Number(student.UserCode);

    if (!startID && !endID) return true;
    if (startID && !endID) return code >= Number(startID);
    if (!startID && endID) return code <= Number(endID);
    return code >= Number(startID) && code <= Number(endID);
  });

  const totalPages = Math.ceil(filteredByID.length / PAGE_SIZE) || 1;

  const paginatedData = filteredByID;

  useEffect(() => {
    setCurrentPage(1);
  }, [startID, endID]);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleResultCellBlur = async (student, subject, event) => {
    // ✅ Khata submitted হলে কোনো save হবে না
    if (isSubjectSubmitted(subject)) return;

    const cellKey = `students.${student.ID}.${subject.SubValKey}`;
    const rawValue = event.target.value.trim();

    // ✅ কিছু না বদলে শুধু ঘরের উপর দিয়ে গেলে (Tab/ক্লিক) সেভ হবে না
    const lastSaved = lastSavedValues.current[cellKey] ?? String(subject.Value ?? "");
    if (rawValue === lastSaved) return;

    const payload = {
      UserID: student.UserID,
      SessionID: Number(session_id),
      ExamID: Number(exam_id),
      SubClassID: Number(subclass_id),
      SubjectID: subject.SubjectID,
      SubValKey: subject.SubValKey,
      Value: rawValue === "" ? null : Number(rawValue),
    };
    setCellSaveStatus((previous) => ({ ...previous, [cellKey]: "saving" }));
    try {
      await updateResultCell(payload);
      lastSavedValues.current[cellKey] = rawValue;
      setCellSaveStatus((previous) => ({ ...previous, [cellKey]: "saved" }));
    } catch (error) {
      console.error("Result cell update error:", error.message);
      setCellSaveStatus((previous) => ({ ...previous, [cellKey]: "failed" }));
    }
  };

  // মোট কর্মদিবস একবার লিখলে জামাতের সবার জন্য সেভ হয় (Start/End ID ফিল্টার থাকলেও)
  const handleWorkDayBlur = async () => {
    if (workDayDraft === null || isSavingWorkDay) return;
    const value = workDayDraft.trim();
    if (value === commonWorkDay) {
      setWorkDayDraft(null);
      return;
    }

    // আগে থেকে অন্য সংখ্যা থাকলে (যেমন হাজিরা রেজিস্টার থেকে আনা) জিজ্ঞেস করে নেওয়া
    const overwriteCount = students.filter(({ WorkDay }) => String(WorkDay) !== "" && String(WorkDay) !== value).length;
    if (overwriteCount) {
      const confirmation = await Swal.fire({
        icon: "warning",
        title: value === "" ? "সবার কর্মদিবস মুছে ফেলবেন?" : `সবার কর্মদিবস ${value} করবেন?`,
        text: `${overwriteCount} জনের আগের কর্মদিবস বদলে যাবে।`,
        showCancelButton: true,
        confirmButtonText: translate("Yes"),
        cancelButtonText: translate("Cancel"),
      });
      if (!confirmation.isConfirmed) {
        setWorkDayDraft(null);
        return;
      }
    }

    try {
      // এইমাত্র লেখা উপস্থিতি সেভ হওয়ার পর, যাতে মিলিয়ে যাচাই ঠিক হয়
      await Promise.all(Object.values(attendanceQueue.current));
      const { WorkDay } = await updateClassWorkDay({
        SessionID: Number(session_id),
        ExamID: Number(exam_id),
        SubClassID: Number(subclass_id),
        WorkDay: value === "" ? null : Number(value),
      }).unwrap();
      attendanceChanged.current = true;
      dispatch(resultSilce.util.updateQueryData(
        "getUserResult",
        { session_id, exam_id, subclass_id },
        (draft) => {
          draft.forEach((result) => {
            result.WorkDay = WorkDay;
          });
        }
      ));
      if (!isPageOpen.current) dispatch(resultSilce.util.invalidateTags(["Result"]));
      setWorkDayDraft(null);
      toast.success("সবার মোট কর্মদিবস সেভ হয়েছে।", { toastId: "class-workday" });
    } catch (error) {
      toast.error(error?.data?.message || "কর্মদিবস সেভ হয়নি। আবার চেষ্টা করুন।", {
        toastId: "class-workday-error",
      });
    }
  };

  const handleAttendanceBlur = (student, event) => {
    const Present = event.target.value.trim();
    const setStatus = (status) =>
      setCellSaveStatus((previous) => ({ ...previous, [`attendance.${student.ID}`]: status }));

    const save = async () => {
      const lastSaved = savedAttendance.current[student.ID] ?? String(student.Present);
      if (Present === lastSaved) {
        setStatus("idle");
        return;
      }
      setStatus("saving");
      try {
        await updateStudentAttendance({
          SessionID: Number(session_id),
          ExamID: Number(exam_id),
          SubClassID: Number(subclass_id),
          UserID: student.UserID,
          Present: Present === "" ? null : Number(Present),
        }).unwrap();
        savedAttendance.current[student.ID] = Present;
        attendanceChanged.current = true;
        // সেভ শেষ হওয়ার আগেই পেজ ছেড়ে গেলে
        if (!isPageOpen.current) dispatch(resultSilce.util.invalidateTags(["Result"]));
        setStatus("saved");
      } catch (error) {
        setStatus("failed");
        toast.error(error?.data?.message || "হাজিরা সেভ হয়নি। আবার চেষ্টা করুন।", {
          toastId: `attendance-${student.ID}`,
        });
      }
    };

    // একই শিক্ষার্থীর আগের সেভ শেষ হলে পরেরটা, যাতে পুরোনো মান পরে গিয়ে না বসে
    attendanceQueue.current[student.ID] = (attendanceQueue.current[student.ID] ?? Promise.resolve()).then(save);
  };

  const handlePositionBlur = (student, event) => {
    const Position = event.target.value.trim();
    const setStatus = (status) =>
      setCellSaveStatus((previous) => ({ ...previous, [`position.${student.ID}`]: status }));

    const save = async () => {
      if (Position === savedPositions.current[student.ID]) {
        setStatus("idle");
        return;
      }
      setStatus("saving");
      try {
        const updated = await updateStudentPosition({
          SessionID: Number(session_id),
          ExamID: Number(exam_id),
          SubClassID: Number(subclass_id),
          UserID: student.UserID,
          Position,
        }).unwrap();
        savedPositions.current[student.ID] = positionText(updated);
        dispatch(resultSilce.util.updateQueryData(
          "getUserResult",
          { session_id, exam_id, subclass_id },
          (draft) => {
            const result = draft.find((item) => item.ID === updated.ID);
            if (!result) return;
            result.Positions = updated.Positions;
            result.ResultEntryType = updated.ResultEntryType;
          }
        ));
        setStatus("saved");
        if (Position === "") {
          toast.info("হাতে দেওয়া স্থান বাদ হয়েছে। Refresh Results চাপলে স্বয়ংক্রিয় স্থান বসবে।", {
            toastId: "position-auto",
          });
        }
      } catch (error) {
        setStatus("failed");
        toast.error(error?.data?.message || "মেধাস্থান সেভ হয়নি। আবার চেষ্টা করুন।", {
          toastId: `position-${student.ID}`,
        });
      }
    };

    positionQueue.current[student.ID] = (positionQueue.current[student.ID] ?? Promise.resolve()).then(save);
  };

  // Tab ও Enter মেধাস্থানের কলামেই নিচে নামে, যাতে নম্বর লেখার Tab এর ক্রম না বদলায়
  const handlePositionKeyDown = (event) => {
    if (event.key !== "Enter" && event.key !== "Tab") return;
    const step = event.key === "Tab" && event.shiftKey ? -1 : 1;
    const next = document.querySelector(
      `input[data-position-row="${Number(event.target.dataset.positionRow) + step}"]`
    );
    if (next || event.key === "Enter") event.preventDefault();
    next?.focus();
  };

  const handleDivisionChange = async (student, event) => {
    const currentValue = student.DivisionID == null ? "" : String(student.DivisionID);
    const selectedValue = event.target.value;
    event.target.value = currentValue;
    if (!selectedValue || selectedValue === currentValue) return;

    const division = examDivitions.find((item) => String(item.ID) === selectedValue);
    if (!division) return;

    // ✅ চেকবক্স সবসময় শুরুতে আনচেক থাকবে; বর্তমান রঙ থাকলে পিকারে সেটাই আগে থেকে বসানো থাকবে
    const hasCurrentColor = student.DColor === 1 && /^#[0-9a-fA-F]{6}$/.test(String(student.DColorType || ""));
    const initialColor = hasCurrentColor ? student.DColorType : "#fde68a";

    const confirmation = await Swal.fire({
      icon: "warning",
      title: translate("Change division manually?"),
      html: `
        <p style="margin:0 0 14px">${translate("This division will be saved as a manual result and will not change during automatic calculation.")}</p>
        <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:10px 12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc">
          <label for="manual-division-use-color" style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;color:#334155">
            <input id="manual-division-use-color" type="checkbox" style="width:18px;height:18px;cursor:pointer" />
            রঙ দিয়ে চিহ্নিত করুন
          </label>
          <input id="manual-division-color" type="color" value="${initialColor}" disabled
            aria-label="রঙ নির্বাচন করুন"
            style="width:44px;height:32px;padding:0;border:1px solid #cbd5e1;border-radius:6px;cursor:pointer;background:#fff" />
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: translate("Yes"),
      cancelButtonText: translate("Cancel"),
      didOpen: (popup) => {
        const toggle = popup.querySelector("#manual-division-use-color");
        const picker = popup.querySelector("#manual-division-color");
        const sync = () => {
          picker.disabled = !toggle.checked;
          picker.style.opacity = toggle.checked ? "1" : "0.4";
        };
        toggle.addEventListener("change", sync);
        sync();
      },
      preConfirm: () => {
        const popup = Swal.getPopup();
        const useColor = popup.querySelector("#manual-division-use-color").checked;
        const color = popup.querySelector("#manual-division-color").value;
        return { useColor, color };
      },
    });
    if (!confirmation.isConfirmed) return;
    const { useColor, color } = confirmation.value || {};

    setSavingDivisionId(student.ID);
    try {
      const updated = await updateResultDivision({
        SessionID: Number(session_id),
        ExamID: Number(exam_id),
        SubClassID: Number(subclass_id),
        UserID: student.UserID,
        DivisionID: Number(selectedValue),
        DColor: useColor ? 1 : 0,
        DColorType: useColor ? color : null,
      });
      dispatch(resultSilce.util.updateQueryData(
        "getUserResult",
        { session_id, exam_id, subclass_id },
        (draft) => {
          const result = draft.find((item) => item.ID === updated.ID);
          if (!result) return;
          result.DivisionID = updated.DivisionID;
          result.Division = { ...result.Division, ID: updated.DivisionID, DivisionNames: updated.DivisionNames };
          result.ResultEntryType = updated.ResultEntryType;
          result.DColor = updated.DColor;
          result.DColorType = updated.DColorType;
        }
      ));
      dispatch(resultSilce.util.invalidateTags(["getResultReportData"]));
    } catch (error) {
      Swal.fire({ icon: "error", title: translate("Could not save division"), text: error.message });
    } finally {
      setSavingDivisionId(null);
    }
  };

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  // =========================
  // SUBMIT
  // =========================
  const onSubmit = async (data) => {
    if (!data.SessionID || !data.SubClassID || !data.ExamID) {
      Swal.fire({
        icon: "warning",
        title: "ফর্ম অসম্পূর্ণ",
        text: "Session, SubClass এবং Exam নির্বাচন করুন।",
      });
      return;
    }
    const payload = {
      SessionID: Number(data.SessionID),
      ExamID: Number(data.ExamID),
      SubClassID: Number(data.SubClassID),
    };

    try {
      // এইমাত্র লেখা মেধাস্থান সেভ হওয়ার পরই হিসাব শুরু
      await Promise.all(Object.values(positionQueue.current));
      const response = await updateAndPostResult(payload).unwrap();

      Swal.fire({
        icon: "success",
        title: "সফলভাবে সংরক্ষণ হয়েছে",
        text: response?.message || "Exam Results সফলভাবে সংরক্ষিত হয়েছে।",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "ত্রুটি ঘটেছে!",
        text: error?.data?.message || "অজানা একটি ত্রুটি ঘটেছে।",
      });
    }
  };

  // =========================
  // KEYBOARD NAVIGATION
  // =========================
  const handleKeyboardNavigation = (e) => {
    const isEnter = e.key === "Enter";
    const isTab = e.key === "Tab";

    if (!isEnter && !isTab) return;

    const row = Number(e.target.dataset.row);
    const col = Number(e.target.dataset.col);

    const totalRows = paginatedData.length;

    const attendanceCount = showAttendance ? 1 : 0;
    const visibleSubjectCount = attendanceCount + (
      paginatedData[0]?.allSubjects?.filter((subject) => {
        if (effectiveSubject) return subject.SubjectName === effectiveSubject;
        return allowedSubjectNames.includes(subject.SubjectName);
      }).length ?? 0);

    if (isEnter) {
      e.preventDefault();
      const nextRow = row + 1;

      if (nextRow < totalRows) {
        const nextInput = document.querySelector(
          `input[data-row="${nextRow}"][data-col="${col}"]`
        );
        nextInput?.focus();
      }
    }

    if (isTab) {
      e.preventDefault();

      if (e.shiftKey) {
        const prevCol = col - 1;
        if (prevCol >= 0) {
          const prevInput = document.querySelector(
            `input[data-row="${row}"][data-col="${prevCol}"]`
          );
          prevInput?.focus();
        } else if (row > 0) {
          const prevInput = document.querySelector(
            `input[data-row="${row - 1}"][data-col="${visibleSubjectCount - 1
            }"]`
          );
          prevInput?.focus();
        }
      } else {
        const nextCol = col + 1;
        if (nextCol < visibleSubjectCount) {
          const nextInput = document.querySelector(
            `input[data-row="${row}"][data-col="${nextCol}"]`
          );
          nextInput?.focus();
        } else if (row + 1 < totalRows) {
          const nextInput = document.querySelector(
            `input[data-row="${row + 1}"][data-col="0"]`
          );
          nextInput?.focus();
        }
      }
    }
  };

  if (isLoading) return <div><Loading /></div>;
  if (error) return <div>Error: {error.message}</div>;

  // =========================
  // FILTERED SUBJECTS for header
  // =========================
  const filteredSubjects = (paginatedData[0]?.Subjects || []).filter(
    (subject) => {
      if (effectiveSubject) return subject === effectiveSubject;
      return allowedSubjectNames.includes(subject);
    }
  );

  const hasSubjectsToDisplay = filteredStudentSubjects.length > 0;

  return (
    <FormProvider {...methods}>
      <div className="font-SolaimanLipi bg-white p-6 rounded-xl shadow-lg">
        <div className="filter_header flex items-center justify-between pt-5">
          <h3 className="text-xl font-bold">
            {id ? "Result Update" : "Result Entry"}
          </h3>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
              e.preventDefault();
            }
          }}
        >
          <input type="hidden" {...methods.register("ID")} />

          <div className="flex gap-4">
            <DefaultInput label={"Start ID"} registerKey="StartID" />
            <DefaultInput label={"End ID"} registerKey="EndID" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <DefaultSelect
              label={translate("Session")}
              options={sessionData ?? []}
              valueField="SessionID"
              nameField="SessionName"
              registerKey="SessionID"

              require={true}
            />
            <DefaultSelect
              label={translate("Exam Name")}
              options={examNameData ?? []}
              valueField="ExamID"
              nameField="ExamName"
              registerKey="ExamID"
  
              require={true}
            />
            <DefaultSelect
              label={translate("Class/Jamaat")}
              options={subClassListData ?? []}
              valueField="SubClassID"
              nameField="SubClass"
              registerKey="SubClassID"

              require={true}
            />

            {hasSubjectsToDisplay && (
              <DefaultSelect
                label={translate("Subjects")}
                options={filteredStudentSubjects}
                valueField="SubjectName"
                nameField="SubjectName"
                registerKey="subjectSelect"
              />
            )}
          </div>

          {paginatedData.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="w-16 min-w-16 border p-2 break-words">
                      {translate("Serial")}
                    </th>
                    <th className="w-16 min-w-16 border p-2 break-words">
                      {translate("Admission Serial")}
                    </th>
                    <th className="w-16 min-w-16 border p-2 break-words">
                      {translate("UserCode")}
                    </th>
                    <th className="border p-2 whitespace-nowrap">
                      {translate("Student Name")}
                    </th>

                    {hasSubjectsToDisplay &&
                      filteredSubjects?.map((subject, index) => (
                        <th
                          key={`header-${index}`}
                          className="min-w-20 border p-2 break-words"
                          style={{ width: `${100 / filteredSubjects.length}%` }}
                        >
                          {subject}
                        </th>
                      ))}

                    {showAttendance && (
                      <>
                        <th className="w-28 min-w-28 border p-2 break-words">
                          <label htmlFor="class-workday">মোট কর্মদিবস</label>
                          <input
                            id="class-workday"
                            type="text"
                            inputMode="numeric"
                            maxLength={3}
                            value={workDayDraft ?? commonWorkDay}
                            placeholder="সবার জন্য"
                            title="একবার লিখলে জামাতের সবার জন্য বসবে"
                            disabled={isSavingWorkDay || !canSaveResult}
                            onChange={(event) => setWorkDayDraft(event.target.value.replace(/[^0-9]/g, ""))}
                            onFocus={(event) => event.target.select()}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") event.currentTarget.blur();
                            }}
                            onBlur={handleWorkDayBlur}
                            className="mt-1 h-[34px] w-full rounded border border-gray-300 bg-white px-2 text-center text-[14px] font-normal outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 disabled:bg-slate-200"
                          />
                        </th>
                        <th className="w-24 min-w-24 border p-2 break-words">উপস্থিত</th>
                      </>
                    )}

                    <th className={`min-w-20 border p-2 whitespace-nowrap ${filteredSubjects.length ? "w-20" : "w-full"}`}>
                      {translate("Total")}
                    </th>
                    <th className="w-[150px] min-w-[150px] max-w-[150px] border p-2 whitespace-nowrap">
                      {translate("Division")}
                    </th>
                    <th className="w-24 min-w-24 border p-2 whitespace-nowrap">মেধাস্থান</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedData.map((student, rowIndex) => {
                    const visibleSubjects = student.allSubjects.filter(
                      (subject) => {
                        if (effectiveSubject)
                          return subject.SubjectName === effectiveSubject;
                        return allowedSubjectNames.includes(subject.SubjectName);
                      }
                    );
                    return (
                      <tr key={`student-${student.ID}`} className="bg-transparent">
                        <td className="p-2 border text-center whitespace-nowrap bg-white">
                          {convertOnLanguageChange(rowIndex + 1)}
                        </td>
                        <td className="p-2 border text-center whitespace-nowrap bg-white">
                          {student?.AdmissionSerial ? convertOnLanguageChange(student?.AdmissionSerial) : ''}
                        </td>
                        <td className="p-2 border text-center whitespace-nowrap bg-white">
                          {convertOnLanguageChange(student?.UserCode)}
                        </td>
                        <td className="border bg-white p-2 text-center whitespace-nowrap">
                          {student.UserName}
                        </td>

                        {hasSubjectsToDisplay &&
                          visibleSubjects.map((subject, colIndex) => {
                            // ✅ IsKhataSubmitted true হলে disabled
                            const isDisabled = !canSaveResult || isSubjectSubmitted(subject);

                            return (
                              <td
                                key={`${student.ID}-subject-${subject.SubValKey}`}
                                className={`border ${isDisabled ? "bg-gray-100" : ""}`}
                              >
                                <TableInput
                                  type="number"
                                  min="0"
                                  max="100"
                                  defaultValue={subject.Value}
                                  disabled={isDisabled}
                                  data-row={rowIndex}
                                  data-col={colIndex}
                                  onKeyDown={handleKeyboardNavigation}
                                  onBlur={(event) =>
                                    handleResultCellBlur(student, subject, event)
                                  }
                                  saveStatus={
                                    cellSaveStatus[
                                      `students.${student.ID}.${subject.SubValKey}`
                                    ]
                                  }
                                  registerKey={`students.${student.ID}.${subject.SubValKey}`}
                                />
                              </td>
                            );
                          })}

                        {showAttendance && (
                          <>
                            <td className="p-2 border bg-white text-center whitespace-nowrap">
                              {student.WorkDay === "" ? "-" : convertOnLanguageChange(student.WorkDay)}
                            </td>
                            <td className="border bg-white text-center">
                              <TableInput
                                type="number"
                                min="0"
                                max="366"
                                aria-label={`উপস্থিত - ${student.UserName}`}
                                defaultValue={student.Present}
                                disabled={!canSaveResult}
                                data-row={rowIndex}
                                data-col={visibleSubjects.length}
                                onKeyDown={handleKeyboardNavigation}
                                onBlur={(event) => handleAttendanceBlur(student, event)}
                                saveStatus={cellSaveStatus[`attendance.${student.ID}`]}
                                registerKey={`attendance.${student.ID}.Present`}
                              />
                            </td>
                          </>
                        )}

                        <td className="p-2 border text-center whitespace-nowrap bg-white">
                          {student.Total ?? "-"}
                        </td>
                        <td className="w-[150px] min-w-[150px] max-w-[150px] overflow-hidden border bg-white p-2 text-center whitespace-nowrap">
                          {isTeacher ? (
                            <span className="block truncate">{student.Division ?? "-"}</span>
                          ) : (
                            <div className="flex w-full min-w-0 flex-col items-center gap-1">
                              <select
                                aria-label={`${translate("Division")} - ${student.UserName}`}
                                value={student.DivisionID ?? ""}
                                onChange={(event) => handleDivisionChange(student, event)}
                                disabled={!canSaveResult || !examType || isSubmitting || savingDivisionId === student.ID}
                                className={`w-[132px] min-w-0 max-w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none disabled:bg-gray-100 ${isManualDivision(student.ResultEntryType) ? "border-1 border-amber-700" : ""}`}
                              >
                                <option value="">{student.Division || translate("Select division")}</option>
                                {student.DivisionID != null && !examDivitions.some((item) => String(item.ID) === String(student.DivisionID)) && (
                                  <option value={student.DivisionID}>{student.Division || `Division ${student.DivisionID}`}</option>
                                )}
                                {examDivitions.map((division) => (
                                  <option key={division.ID} value={division.ID}>{division.DivisionNames}</option>
                                ))}
                              </select>
                       
                            </div>
                          )}
                        </td>
                        <td className="border bg-white p-1 text-center">
                          <div
                            className={`rounded ${isManualPosition(student.ResultEntryType) ? "ring-1 ring-amber-700" : ""}`}
                            title={isManualPosition(student.ResultEntryType) ? "হাতে দেওয়া স্থান" : undefined}
                          >
                            <TableInput
                              type="number"
                              min="0"
                              max="999"
                              aria-label={`মেধাস্থান - ${student.UserName}`}
                              defaultValue={student.Position}
                                disabled={!canSaveResult}
                              data-position-row={rowIndex}
                              onKeyDown={handlePositionKeyDown}
                              onBlur={(event) => handlePositionBlur(student, event)}
                              saveStatus={cellSaveStatus[`position.${student.ID}`]}
                              registerKey={`position.${student.ID}`}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-between items-center mt-4 sticky bottom-0 bg-white py-4">
            {canSaveResult && (
              <Button
                type="submit"
                loading={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {translate("Refresh Results")}
              </Button>
            )}

            {/* <DefaultPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            /> */}
          </div>
        </form>
      </div>
    </FormProvider>
  );
};

export default ResultEntryAndUpdate;
