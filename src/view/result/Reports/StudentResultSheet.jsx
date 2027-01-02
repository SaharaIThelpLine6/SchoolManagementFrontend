// import { Fragment, useMemo, useState, useEffect, useId } from "react";
// import { createPortal } from "react-dom";
// import { useGetInstitutionInfoQuery } from "../../../features/settings/settingsQuerySlice";
// import bnBijoy2Unicode, { convertOnLanguageChange } from "../../../utils/conveter";
// import { Buffer } from "buffer";
// import ScaledPreview from "../../../components/ScaledPreview";

// /* ═══════════════════════════════════════════════════════════
//    LANGUAGE
//    ═══════════════════════════════════════════════════════════ */
// export const LANGUAGE_OPTIONS = [
//     { key: "bn", label: "বাংলা" },
//     { key: "en", label: "English" },
//     { key: "ar", label: "العربية" },
// ];
// export const DEFAULT_LANGUAGE = "bn";

// const TRANSLATIONS = {
//     bn: {
//         settings: "সেটিং",
//         settingsSub: "রিপোর্টের কলাম ও প্রিন্ট অপশন",
//         footer: "© Result Report Generator",
//         language: "ভাষা",
//         printLanguage: "প্রিন্টের ভাষা",
//         printLanguageNote: "শুধু প্রিভিউ ও প্রিন্টের ভাষা বদলাবে।",
//         columnSelect: "কলাম নির্বাচন",
//         selectedCount: (c, n) => `${c}/${n} টি নির্বাচিত`,
//         all: "সব",
//         none: "কিছুই না",
//         result: "ফলাফল",
//         resultSub: "ফলাফল প্রদর্শনের ধরন নির্বাচন করুন",
//         printSetting: "প্রিন্ট সেটিং",
//         paperSize: "পেপার সাইজ",
//         orientation: "ওরিয়েন্টেশন",
//         landscapeOpt: "ল্যান্ডস্কেপ",
//         portraitOpt: "পোর্ট্রেট",
//         printNote: "প্রিন্ট ডায়ালগে Margins = None এবং Scale = Default/১০০% রাখুন। প্রিন্টারের \"Fit to page\" বন্ধ রাখুন — চারপাশে নিরাপদ মার্জিন অটো থাকবে।",
//         color: "রঙ",
//         bwNote: "সাদা কালো মোডেও গ্রেড কলামের রঙ এবং স্থান কলামের রঙ থাকবে।",
//         colorOpt: "রঙিন",
//         bwOpt: "সাদা কালো",
//         idSerial: "আইডি সিরিয়ালে",
//         byDivision: "বিভাগ অনুসারে",
//         byNumber: "নাম্বার অনুসারে",
//         short: "সংক্ষিপ্ত",
//         headingTitle: "কলামের হেডিং",
//         headingNote: "ফাঁকা রাখলে ডিফল্ট নাম ব্যবহার হবে। লিখলে সব ভাষায় এই নামই দেখাবে। শুধু হেডিং বদলাবে, মান একই থাকবে।",
//         gpaLabelTitle: "গড়/জিপিএ কলাম",
//         gpaOpt: "জিপিএ",
//         avgOpt: "গড়",
//         gpaTextLabel: "গড়/জিপিএ কলামের নাম (নিজে লিখুন)",
//         gpaTextPlaceholder: "যেমন: গড় নম্বর",
//         gradeTextLabel: "গ্রেড কলামের নাম (নিজে লিখুন)",
//         gradeTextPlaceholder: "যেমন: গ্রেড / বিভাগ",
//         resetHeading: "ডিফল্টে ফিরুন",
//         nameSettings: "শিক্ষার্থীর নামের সেটিং",
//         nameWeightLabel: "লেখার ধরন",
//         nameBoldOpt: "বোল্ড",
//         nameNormalOpt: "নরমাল",
//         nameSizeLabel: "নামের ফন্ট সাইজ",
//         nameSettingsNote: "শুধু শিক্ষার্থীর নামের লেখা বদলাবে (প্রিভিউ ও প্রিন্টে)। পিতার নাম/ঠিকানা সহ দেখালে নামের সাইজ সর্বোচ্চ একটি সীমা পর্যন্ত বাড়বে, যাতে দুই লাইনে আঁটে।",
//         nameReset: "ডিফল্টে ফিরুন",
//         shortAddrTitle: "শর্ট ঠিকানা (নামের পরে)",
//         shortAddrShow: "নামের পরে শর্ট ঠিকানা দেখাও",
//         bnAddrTypeLabel: "বাংলায় কোন ঠিকানার থানা",
//         permanentOpt: "স্থায়ী",
//         transientOpt: "বর্তমান",
//         shortAddrNote: "প্রিন্টের ভাষা অনুযায়ী অটো বসবে — বাংলা: থানার নাম (স্থায়ী/বর্তমান), English: EnglishShortAdd, العربية: ArabicShortAdd।",
//         sl: "ক্রমিক",
//         admission: "সিট নং",
//         studentId: "আইডি",
//         name: "শিক্ষার্থীর নাম",
//         father: "পিতার নাম",
//         mother: "মাতার নাম",
//         address: "ঠিকানা",
//         total: "মোট",
//         gpa: "জিপিএ",
//         grade: "গ্রেড",
//         position: "স্থান",
//         average: "গড়",
//         totalExaminees: "মোট পরীক্ষার্থী",
//         subjectsTitle: (n, top, prod) => `মোট বিষয় ${n}টি পূর্ণমান ${top} × ${n} = ${prod}`,
//         resultTitle: "ফলাফল (নম্বরপত্র)",
//         classLabel: "শ্রেণি/জামাত",
//         page: (a, b) => `পৃষ্ঠা ${a} / ${b}`,
//         date: "তারিখ",
//         divisionFallback: "বিভাগ",
//         subjectFallback: "বিষয়",
//         jointMethods: { average: "সমন্বিত গড় পদ্ধতি", percentage: "শতকরা হার পদ্ধতি" },
//         jointLegend: (method, exams) => `যৌথ ফলাফল${method ? ` (${method})` : ""}: ${exams}`,
//         jointExamCol: "পরীক্ষা",
//         jointExamTotalCol: "পরীক্ষার মোট",
//         jointFinal: "চূড়ান্ত",
//         pageOptions: "পেজ অপশন",
//         everyPageHeader: "প্রতি পেজে হেডার দেখাও",
//         everyPageSignature: "প্রতি পেজে সিগনেচার দেখাও",
//         pageOptionsNote: "বন্ধ থাকলে শুধু প্রথম পেজে হেডার ও শেষ পেজে সিগনেচার থাকবে। ফাঁকা জায়গায় অটো বেশি সারি বসবে।",
//         fontSize: "ফন্ট সাইজ",
//         fontSizeNote: "প্রিভিউ ও প্রিন্টের সব লেখা একসাথে ছোট/বড় হবে।",
//         fontReset: "১০০%-এ ফিরুন",
//     },
//     en: {
//         totalExaminees: "Total Examinees",
//         sl: "SL",
//         admission: "Seat No",
//         studentId: "ID",
//         name: "Student Name",
//         father: "Father's Name",
//         mother: "Mother's Name",
//         address: "Address",
//         total: "Total",
//         gpa: "GPA",
//         grade: "Grade",
//         position: "Pos.",
//         average: "Avg.",
//         subjectsTitle: (n, top, prod) => `Total ${n} subjects, full marks ${top} × ${n} = ${prod}`,
//         resultTitle: "Result (Mark Sheet)",
//         classLabel: "Class",
//         page: (a, b) => `Page ${a} / ${b}`,
//         date: "Date",
//         divisionFallback: "Division",
//         subjectFallback: "Subject",
//         jointMethods: { average: "Combined average method", percentage: "Percentage method" },
//         jointLegend: (method, exams) => `Joint result${method ? ` (${method})` : ""}: ${exams}`,
//         jointExamCol: "Exam",
//         jointExamTotalCol: "Exam Total",
//         jointFinal: "Final",
//     },
//     ar: {
//         totalExaminees: "إجمالي الممتحنين",
//         sl: "م",
//         admission: "رقم الجلوس",
//         studentId: "الهوية",
//         name: "اسم الطالب",
//         father: "اسم الأب",
//         mother: "اسم الأم",
//         address: "العنوان",
//         total: "المجموع",
//         gpa: "المعدل",
//         grade: "التقدير",
//         position: "الترتيب",
//         average: "المتوسط",
//         subjectsTitle: (n, top, prod) => `إجمالي المواد ${n}، الدرجة الكاملة ${top} × ${n} = ${prod}`,
//         resultTitle: "النتيجة (كشف الدرجات)",
//         classLabel: "الصف",
//         page: (a, b) => `صفحة ${a} / ${b}`,
//         date: "التاريخ",
//         divisionFallback: "القسم",
//         subjectFallback: "المادة",
//         jointMethods: { average: "طريقة المتوسط المجمع", percentage: "طريقة النسبة المئوية" },
//         jointLegend: (method, exams) => `نتيجة مشتركة${method ? ` (${method})` : ""}: ${exams}`,
//         jointExamCol: "الامتحان",
//         jointExamTotalCol: "مجموع الامتحان",
//         jointFinal: "النهائي",
//     },
// };

// const ARABIC_INDIC = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

// const makeNum = (lang) => (v) => {
//     if (v === undefined || v === null) return "";
//     const s = String(v);
//     if (lang === "bn") return bnBijoy2Unicode(s);
//     if (lang === "ar") return s.replace(/\d/g, (d) => ARABIC_INDIC[Number(d)]);
//     return s;
// };

// /* ═══════════════════════════════════════════════════════════
//    HELPERS
//    ═══════════════════════════════════════════════════════════ */
// const getFirstValue = (...values) =>
//     values.find((value) => value !== undefined && value !== null && value !== "");

// const pickText = (...values) => {
//     const found = values.find((v) => typeof v === "string" && v.trim() !== "");
//     return found ? found.trim() : "";
// };

// const pickByLang = (lang, bnVal, enVal, arVal) => {
//     if (lang === "ar") return pickText(arVal, bnVal, enVal);
//     if (lang === "en") return pickText(enVal, bnVal, arVal);
//     return pickText(bnVal, enVal, arVal);
// };

// const getInstitutionName = (info, lang) => {
//     if (!info) return "";
//     return pickByLang(lang, info.InstitutionName, info.EngInstitutionName, info.AraInstitutionName);
// };

// const getInstitutionAddress = (info, lang) => {
//     if (!info) return "";
//     return pickByLang(lang, info.Address, info.EngAddress, info.AraAddress);
// };

// const getDivisionName = (division, lang) => {
//     if (!division) return "";
//     return pickByLang(lang, division.DivisionNames, division.DivisionEnglishs, division.DivisionArabics);
// };

// const getStudentName = (user, lang) => {
//     if (!user) return "";
//     // studentEnglishName backend থেকে object (Student_EnglishName) আসে; পুরনো ডাটায় string হলেও চলবে
//     const en = typeof user.studentEnglishName === "string"
//         ? user.studentEnglishName
//         : user.studentEnglishName?.EnglishName;
//     return pickByLang(lang, user.UserName, en, user.studentArabicName?.ArabicName);
// };

// // ✅ নামের পরে শর্ট ঠিকানা
// //    ar → Student_ArabicName.ArabicShortAdd
// //    en → Student_EnglishName.EnglishShortAdd
// //    bn → permanentPoliceStation / transientPoliceStation এর PoliceStationName (সেটিং অনুযায়ী)
// //    অন্য ভাষার ঠিকানায় fallback করা হয়নি — যাতে এক লাইনে দুই স্ক্রিপ্ট না মেশে
// const getShortAddress = (user, lang, bnType) => {
//     if (!user) return "";
//     if (lang === "ar") return pickText(user.studentArabicName?.ArabicShortAdd);
//     if (lang === "en") return pickText(user.studentEnglishName?.EnglishShortAdd);
//     const perm = user.permanentPoliceStation?.PoliceStationName;
//     const trans = user.transientPoliceStation?.PoliceStationName;
//     // নির্বাচিত ধরন ফাঁকা থাকলে অন্যটা দেখাবে
//     return bnType === "transient" ? pickText(trans, perm) : pickText(perm, trans);
// };

// const getSessionName = (session, lang) => {
//     if (!session) return "";
//     return pickByLang(lang, session.SessionName, session.SessionEngName, session.SessionAraName);
// };

// const getExamName = (exam, lang) => {
//     if (!exam) return "";
//     return pickByLang(lang, exam.ExamName, exam.ExamEngName, exam.ExamAraName);
// };

// const getClassName = (subClass, lang) => {
//     if (!subClass) return "";
//     return pickByLang(lang, subClass.SubClass, subClass.SubClassEng, subClass.SubClassAra);
// };

// const getSubjectLabel = (subject, lang, fallbackPrefix) => {
//     const bnName = getFirstValue(subject.SubjectName, subject.Subject?.SubjectName);
//     const enName = getFirstValue(subject.EngSubjectName, subject.Subject?.EngSubjectName);
//     const arName = getFirstValue(subject.ArabicSubject, subject.Subject?.ArabicSubject);

//     const picked = pickByLang(lang, bnName, enName, arName);
//     return picked || `${fallbackPrefix} ${subject.SubjectSL}`;
// };

// const getByPath = (obj, path) =>
//     path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

// const getExtraValue = (studentResult, option) => {
//     for (const path of option.paths) {
//         const v = getByPath(studentResult, path);
//         if ((typeof v === "string" || typeof v === "number") && String(v).trim() !== "") {
//             return String(v).trim();
//         }
//     }
//     return "";
// };

// const isFilled = (v) => v !== undefined && v !== null && v !== "";

// /* ═══════════════════════════════════════════════════════════
//    PASS NUMBER
//    ═══════════════════════════════════════════════════════════ */
// const PASS_FIELDS = [
//     "PassNumber", "SubjectPassNumber", "PassMark", "PassMarks",
//     "PassNo", "Pass", "SubjectPass", "MinNumber",
// ];

// const getPassMark = (subject) => {
//     for (const f of PASS_FIELDS) {
//         const v = getFirstValue(subject?.[f], subject?.Subject?.[f]);
//         if (v !== undefined) {
//             const n = Number(v);
//             if (Number.isFinite(n)) return n;
//         }
//     }
//     return null;
// };

// const isBelowPass = (val, passMark) => {
//     if (passMark === null || !isFilled(val) || String(val).trim() === "") return false;
//     const n = Number(val);
//     if (!Number.isFinite(n)) return false;
//     return n < passMark;
// };

// /* ═══════════════════════════════════════════════════════════
//    KERAT ACTION
//    ═══════════════════════════════════════════════════════════ */
// const isKerat = (subject) => {
//     const v = subject?.KeratAction;
//     return v === true || v === 1 || v === "1" || v === "true";
// };

// const calcTotal = (studentResult, subjects) => {
//     if (!Array.isArray(subjects) || subjects.length === 0) {
//         const n = Number(studentResult?.Total);
//         return Number.isFinite(n) ? n : 0;
//     }
//     let sum = 0;
//     subjects.forEach((s, i) => {
//         if (isKerat(s)) return;
//         const n = Number(studentResult?.[`SubVal${i + 1}`]);
//         if (Number.isFinite(n)) sum += n;
//     });
//     return sum;
// };

// // ✅ যৌথ ফলাফল: সব পরীক্ষার সারির নম্বর যোগ করে মোট (চূড়ান্ত সারি + যুক্ত পরীক্ষাগুলো)
// const calcJointTotal = (studentResult, subjects, jointResult) => {
//     const base = calcTotal(studentResult, subjects);
//     const userMarks = jointResult?.marks?.[studentResult?.UserID];
//     if (!Array.isArray(userMarks)) return base;
//     let sum = base;
//     userMarks.forEach((examMarks, i) => {
//         if (Array.isArray(subjects) && subjects[i] && isKerat(subjects[i])) return;
//         (examMarks || []).forEach((v) => {
//             const n = Number(v);
//             if (v !== null && v !== undefined && v !== "" && Number.isFinite(n)) sum += n;
//         });
//     });
//     return sum;
// };

// /* ═══════════════════════════════════════════════════════════
//    GPA (ExamType === 4) — GPA1, GPA2 ... এর গড়
//    কোনো বিষয়ে GPA 0 (ফেল) হলে জিপিএ 0.00
//    ═══════════════════════════════════════════════════════════ */
// const calcGpa = (studentResult, subjects, subjectCount) => {
//     const n = subjectCount > 0 ? subjectCount : (Array.isArray(subjects) ? subjects.length : 0);
//     if (!n) return 0;

//     let sum = 0;
//     let counted = 0;
//     let failed = false;

//     for (let i = 0; i < n; i++) {
//         if (Array.isArray(subjects) && subjects[i] && isKerat(subjects[i])) continue;
//         const g = Number(studentResult?.[`GPA${i + 1}`]);
//         const v = Number.isFinite(g) ? g : 0;
//         if (v <= 0) failed = true;
//         sum += v;
//         counted += 1;
//     }

//     if (!counted || failed) return 0;
//     return sum / counted;
// };

// /* ═══════════════════════════════════════════════════════════
//    DColorType — কাস্টম গ্রেড bg রঙ + readable টেক্সট রঙ
//    ═══════════════════════════════════════════════════════════ */
// const isUsableColor = (c) => typeof c === "string" && c.trim() !== "";

// const getContrastFg = (color) => {
//     const c = String(color || "").trim();
//     let hex = null;
//     if (/^#([0-9a-f]{3})$/i.test(c)) {
//         hex = c.slice(1).split("").map((ch) => ch + ch).join("");
//     } else if (/^#([0-9a-f]{6})$/i.test(c)) {
//         hex = c.slice(1);
//     }
//     if (!hex) return "#000000";
//     const r = parseInt(hex.slice(0, 2), 16);
//     const g = parseInt(hex.slice(2, 4), 16);
//     const b = parseInt(hex.slice(4, 6), 16);
//     const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
//     return luminance > 0.55 ? "#000000" : "#ffffff";
// };

// /* ═══════════════════════════════════════════════════════════
//    DIVISION SCALE
//    ═══════════════════════════════════════════════════════════ */
// const buildDivisionScale = (
//     conditionAverage,
//     subjectPassNumbers,
//     divisionList,
//     fallbackPrefix = "বিভাগ",
//     lang = "bn"
// ) => {
//     const examType = Number(conditionAverage?.ExamType);

//     const nameMap = {};
//     (divisionList || []).forEach((d) => {
//         nameMap[Number(d.ID)] = getDivisionName(d, lang);
//     });

//     let source = {};
//     let top = 100;

//     if (examType === 4) {
//         const subj = (subjectPassNumbers || []).find((s) =>
//             [1, 2, 3, 4, 5, 6, 7].some((i) => isFilled(s?.[`DivisionID${i}`]))
//         );
//         source = subj || {};
//         top = Number(getFirstValue(subj?.TopDivisionNumber, subj?.MaxNumber, 100));
//     } else {
//         source = conditionAverage || {};
//         top = Number(getFirstValue(conditionAverage?.DivisionTopNumber, 100));
//     }

//     const rows = [];
//     for (let i = 1; i <= 7; i++) {
//         const id = source?.[`DivisionID${i}`];
//         const num = source?.[`DivisionNumber${i}`];
//         if (!isFilled(id) || !isFilled(num)) continue;
//         rows.push({
//             id: Number(id),
//             name: nameMap[Number(id)] || `${fallbackPrefix} ${id}`,
//             num: Number(num),
//         });
//     }

//     return { rows, top };
// };

// /* ═══════════════════════════════════════════════════════════
//    EXPORTS
//    ═══════════════════════════════════════════════════════════ */
// export const RESULT_COLUMNS = [
//     { key: "sl", label: "ক্রমিক" },
//     { key: "admission", label: "সিট নং" },
//     { key: "id", label: "আইডি" },
//     { key: "name", label: "শিক্ষার্থীর নাম" },
//     { key: "total", label: "মোট" },
//     { key: "gpa", label: "গড়" },
//     { key: "grade", label: "গ্রেড" },
//     { key: "pos", label: "স্থান" },
// ];

// export const DEFAULT_VISIBLE_COLUMNS = Object.fromEntries(
//     RESULT_COLUMNS.map((c) => [c.key, true])
// );

// export const NAME_EXTRA_OPTIONS = [
//     {
//         key: "father", label: "পিতার নাম",
//         paths: [
//             "User.FatherName", "User.Father_Name", "User.Father",
//             "User.Admission.0.FatherName", "User.UserDetail.FatherName",
//             "User.UserDetails.FatherName", "User.Detail.FatherName", "FatherName",
//         ],
//     },
//     {
//         key: "mother", label: "মাতার নাম",
//         paths: [
//             "User.MotherName", "User.Mother_Name", "User.Mother",
//             "User.Admission.0.MotherName", "User.UserDetail.MotherName",
//             "User.UserDetails.MotherName", "User.Detail.MotherName", "MotherName",
//         ],
//     },
//     {
//         key: "address", label: "ঠিকানা",
//         paths: [
//             "User.Address", "User.PresentAddress", "User.PermanentAddress",
//             "User.Admission.0.Address", "User.UserDetail.Address",
//             "User.UserDetails.Address", "User.Detail.Address", "Address",
//         ],
//     },
// ];

// export const DEFAULT_NAME_EXTRAS = Object.fromEntries(
//     NAME_EXTRA_OPTIONS.map((o) => [o.key, false])
// );

// export const RESULT_OPTIONS = [
//     { key: "idSerial", label: "আইডি সিরিয়ালে" },
//     { key: "byDivision", label: "বিভাগ অনুসারে" },
//     { key: "byNumber", label: "নাম্বার অনুসারে" },
//     { key: "short", label: "সংক্ষিপ্ত" },
// ];

// export const DEFAULT_RESULT_OPTIONS = {
//     idSerial: true,
//     byDivision: false,
//     byNumber: false,
//     short: false,
// };

// export const COLOR_OPTIONS = [
//     { key: "color", label: "রঙিন" },
//     { key: "bw", label: "সাদা কালো" },
// ];

// export const DEFAULT_COLOR_MODE = "color";

// export const GPA_LABEL_OPTIONS = [
//     { key: "avg", label: "গড়" },
//     { key: "gpa", label: "জিপিএ" },
// ];

// export const DEFAULT_GPA_LABEL = "avg";

// /* ═══════════════════════════════════════════════════════════
//    STUDENT NAME SETTINGS (বোল্ড/নরমাল + ফন্ট সাইজ)
//    ═══════════════════════════════════════════════════════════ */
// export const NAME_WEIGHT_OPTIONS = [
//     { key: "bold", label: "বোল্ড" },
//     { key: "normal", label: "নরমাল" },
// ];
// export const DEFAULT_NAME_WEIGHT = "bold";

// // ✅ নামের ডিফল্ট ফন্ট সাইজ (px) — বদলাতে চাইলে এই মান বদলান
// export const NAME_SIZE_MIN = 10;
// export const NAME_SIZE_MAX = 24;
// export const NAME_SIZE_STEP = 1;
// export const DEFAULT_NAME_SIZE = 15;
// const clampNameSize = (v) => Math.min(NAME_SIZE_MAX, Math.max(NAME_SIZE_MIN, v));

// /* ═══════════════════════════════════════════════════════════
//    SHORT ADDRESS (নামের পরে)
//    ═══════════════════════════════════════════════════════════ */
// export const BN_ADDR_TYPE_OPTIONS = [
//     { key: "permanent", label: "স্থায়ী" },
//     { key: "transient", label: "বর্তমান" },
// ];
// export const DEFAULT_BN_ADDR_TYPE = "permanent";
// export const DEFAULT_SHOW_SHORT_ADDR = false;

// /* ═══════════════════════════════════════════════════════════
//    PAPER SIZE & ORIENTATION
//    ═══════════════════════════════════════════════════════════ */
// export const PAPER_OPTIONS = [
//     { key: "A4", label: "A4" },
//     { key: "A5", label: "A5" },
//     { key: "Legal", label: "Legal" },
// ];
// export const DEFAULT_PAPER = "A4";

// export const ORIENTATION_OPTIONS = [
//     { key: "landscape", label: "ল্যান্ডস্কেপ" },
//     { key: "portrait", label: "পোর্ট্রেট" },
// ];
// export const DEFAULT_ORIENTATION = "landscape";

// /* ═══════════════════════════════════════════════════════════
//    FONT SCALE
//    ═══════════════════════════════════════════════════════════ */
// export const FONT_SCALE_MIN = 60;
// export const FONT_SCALE_MAX = 160;
// export const FONT_SCALE_STEP = 5;
// export const DEFAULT_FONT_SCALE = 100;
// const clampFont = (v) => Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, v));

// /* ───────────────────────────────────────────────
//    ✅ প্রিন্ট মাপ — প্রিন্টার মেশিনের হার্ডওয়্যার মার্জিন ফিক্স

//    কাগজের চারপাশে PRINT_MARGIN_MM নিরাপদ মার্জিন রেখে,
//    ডিজাইনকে printable এলাকার ভেতরে স্কেল করে ঠিক মাঝখানে বসানো হয়।

//    ✅ পোর্ট্রেট ফন্ট ফিক্স:
//    পোর্ট্রেটের ডিজাইন চওড়া = printable এলাকার px মাপ, তাই স্কেল ≈ ১.০
//    এবং ফন্ট ল্যান্ডস্কেপের মতোই বড়।
//    ─────────────────────────────────────────────── */
// const PAPER_MM = {
//     A4: { w: 210, h: 297, css: "A4" },
//     A5: { w: 148, h: 210, css: "A5" },
//     Legal: { w: 215.9, h: 355.6, css: "legal" },
// };

// // ✅ কাগজের চারদিকে নিরাপদ মার্জিন (mm)
// const PRINT_MARGIN_MM = 6;

// const PX_PER_MM = 96 / 25.4;
// const DESIGN_W_LANDSCAPE = 1080;
// // ✅ পোর্ট্রেটে ডিজাইনের সর্বনিম্ন চওড়া (A5 এর মতো ছোট কাগজে টেবিল যেন ভেঙে না যায়)
// const DESIGN_W_PORTRAIT_MIN = 680;

// const getPageDims = (paper, orientation) => {
//     const p = PAPER_MM[paper] || PAPER_MM[DEFAULT_PAPER];
//     const isLandscape = orientation !== "portrait";

//     const sheetWmm = isLandscape ? p.h : p.w;
//     const sheetHmm = isLandscape ? p.w : p.h;

//     // printable এলাকা = পেপার − চারপাশের মার্জিন
//     const printWmm = sheetWmm - PRINT_MARGIN_MM * 2;
//     const printHmm = sheetHmm - PRINT_MARGIN_MM * 2;

//     // ✅ ল্যান্ডস্কেপ আগের মতোই; পোর্ট্রেটে ডিজাইন চওড়া = printable px (স্কেল ≈ ১)
//     const W = isLandscape
//         ? DESIGN_W_LANDSCAPE
//         : Math.max(DESIGN_W_PORTRAIT_MIN, Math.floor(printWmm * PX_PER_MM));
//     // ডিজাইনের উচ্চতা printable এলাকার অনুপাত অনুযায়ী
//     const H = Math.floor((W * printHmm) / printWmm);

//     // ডিজাইন px → printable mm স্কেল (0.995 = rounding এ যেন বাইরে না যায়)
//     const scale = ((printWmm * PX_PER_MM) / W) * 0.995;

//     return {
//         W,
//         H,
//         scale,
//         outW: Math.floor(W * scale),
//         outH: Math.floor(H * scale),
//         pageCss: `${p.css} ${isLandscape ? "landscape" : "portrait"}`,
//         isLandscape,
//         sheetWmm,
//         sheetHmm,
//         printWmm,
//         printHmm,
//     };
// };

// /* ═══════════════════════════════════════════════════════════
//    PAGE OPTIONS
//    ═══════════════════════════════════════════════════════════ */
// export const DEFAULT_PAGE_OPTIONS = {
//     everyPageHeader: true,
//     everyPageSignature: true,
// };

// /* ═══════════════════════════════════════════════════════════
//    THEME
//    ═══════════════════════════════════════════════════════════ */
// const FAIL_NAME_RE = /স্থগিত|ছগিত|রাসিব|fail|^F$/i;

// const isFailDivision = (studentResult) =>
//     FAIL_NAME_RE.test(String(studentResult?.Division?.DivisionNames ?? ""));

// const colorTint = (studentResult, avg) => {
//     if (isFailDivision(studentResult)) return { bg: "#fee2e2", fg: "#991b1b" };
//     if (avg >= 80) return { bg: "#dcfce7", fg: "#166534" };
//     if (avg >= 70) return { bg: "#cffafe", fg: "#155e75" };
//     if (avg >= 60) return { bg: "#fef9c3", fg: "#854d0e" };
//     if (avg >= 33) return { bg: "#ffedd5", fg: "#9a3412" };
//     return { bg: "#fee2e2", fg: "#991b1b" };
// };

// const GRADE_COLORS = [
//     { bg: "#bbf7d0", fg: "#14532d" },
//     { bg: "#99f6e4", fg: "#134e4a" },
//     { bg: "#bae6fd", fg: "#075985" },
//     { bg: "#fef08a", fg: "#854d0e" },
//     { bg: "#fed7aa", fg: "#9a3412" },
//     { bg: "#e9d5ff", fg: "#6b21a8" },
//     { bg: "#fbcfe8", fg: "#9d174d" },
// ];
// const GRADE_FAIL_COLOR = { bg: "#fecaca", fg: "#991b1b" };

// const FAIL_MARK = {
//     color: { bg: "#fecaca", fg: "#b91c1c", textDecoration: "none" },
//     bw: { bg: "#ffffff", fg: "#000", textDecoration: "underline" },
// };

// const DIVISION_PALETTE = [
//     "#15803d", "#16a34a", "#0d9488", "#2563eb",
//     "#d97706", "#ea580c", "#dc2626", "#6b7280",
// ];
// const BW_PALETTE = ["#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000"];

// const MEDALS = {
//     1: { bg: "#facc15", fg: "#422006", border: "1.5px solid #a16207" },
//     2: { bg: "#38bdf8", fg: "#ffffff", border: "1.5px solid #0369a1" },
//     3: { bg: "#ea580c", fg: "#ffffff", border: "1.5px solid #9a3412" },
// };

// const THEMES = {
//     color: {
//         C: {
//             primary: "#0f766e", primaryDark: "#134e4a", primaryMid: "#99f6e4",
//             primarySoft: "#ccfbf1", primaryFaint: "#f0fdfa", border: "#334155",
//             borderSoft: "#cbd5e1", text: "#0f172a", muted: "#64748b", danger: "#b91c1c",
//         },
//         side: {
//             headBg: "#0f766e", headFg: "#ffffff",
//             bodyBg: "#ffffff", altBg: "#f0fdfa",
//             border: "#334155", text: "#0f172a", divider: "#cbd5e1",
//         },
//         palette: DIVISION_PALETTE,
//         medals: MEDALS,
//     },
//     bw: {
//         C: {
//             primary: "#000", primaryDark: "#000", primaryMid: "#ffffff",
//             primarySoft: "#ffffff", primaryFaint: "#ffffff", border: "#000",
//             borderSoft: "#000", text: "#000", muted: "#000", danger: "#000",
//         },
//         side: {
//             headBg: "#ffffff", headFg: "#000000",
//             bodyBg: "#ffffff", altBg: "#ffffff",
//             border: "#000", text: "#000", divider: "#000",
//         },
//         palette: BW_PALETTE,
//         medals: MEDALS,
//     },
// };

// const SHEET_FONT = '"SolaimanLipiNormal", "SolaimanLipi", serif';

// // ✅ নাম + শর্ট ঠিকানা এক লাইনে আঁটবে কি না বুঝতে canvas দিয়ে টেক্সটের চওড়া মাপা
// //    (প্রিভিউ ও প্রিন্ট একই JS থেকে রেন্ডার হয়, তাই দুই জায়গায় একই ফল)
// let _measureCtx = null;
// const measureTextPx = (text, px, weight = 400) => {
//     if (!text) return 0;
//     try {
//         if (!_measureCtx) _measureCtx = document.createElement("canvas").getContext("2d");
//         if (_measureCtx) {
//             _measureCtx.font = `${weight} ${px}px ${SHEET_FONT}`;
//             return _measureCtx.measureText(text).width;
//         }
//     } catch (e) { }
//     return String(text).length * px * 0.55; // canvas না পেলে আনুমানিক
// };

// const bg = (color) => ({
//     backgroundColor: color,
//     boxShadow: `inset 0 0 0 1000px ${color}`,
// });

// /* ═══════════════════════════════════════════════════════════
//    LAYOUT CONSTANTS
//    ═══════════════════════════════════════════════════════════ */
// const THEAD_H = 100;
// const HEADER_H = 190;
// const HEADER_GAP = 8;
// const FOOTER_RESERVE = 20;
// const SAFETY = 8;
// const SIGNATURE_H = 130;
// const SIGNATURE_MARGIN = 14;
// const ROW_H_NORMAL = 24;
// const ROW_H_EXTRA = 32;
// const JOINT_SUB_ROW_H = 20; // যৌথ ফলাফলে প্রতিটি পরীক্ষার সারির উচ্চতা
// const JOINT_LABEL_W_LANDSCAPE = 115;
// const JOINT_LABEL_W_PORTRAIT = 80;
// const MAX_STRETCH = 1.5;

// // ✅ টেবিলের লেখার ফন্ট সাইজ (আগে ১২ ছিল, এখন একটু বড়)
// //    CELL_FONT = নম্বর/সারির সব ঘর, TH_FONT = হেডিং
// //    💡 আরও বড় চাইলে এখানে ১৪ → ১৫ করুন (সারির উচ্চতা ২৪px, তাই ১৫ এর বেশি না দেওয়াই ভালো)
// const CELL_FONT = 14;
// const TH_FONT = 13;

// // ল্যান্ডস্কেপ কলামের মাপ
// const COL_LANDSCAPE = { sl: 36, admission: 46, id: 84, total: 46, gpa: 52, grade: 96, pos: 38 };
// // ✅ পোর্ট্রেট কলামের মাপ — ফন্ট বড় থাকায় চওড়া কম, তাই কলাম একটু চাপা
// const COL_PORTRAIT = { sl: 30, admission: 40, id: 70, total: 42, gpa: 48, grade: 80, pos: 34 };

// // ✅ নামের ফন্ট বড় হওয়ায় ল্যান্ডস্কেপে নামের কলাম ১৯০ → ২১৫
// const NAME_W_NORMAL = 215;
// const NAME_W_EXTRA = 360;
// // ✅ পোর্ট্রেটে নামের কলামের সর্বনিম্ন মাপ (আসলে নাম কলাম অটো — বাকি জায়গা সবটাই পায়)
// const NAME_W_NORMAL_PORTRAIT = 150;
// const NAME_W_EXTRA_PORTRAIT = 230;

// // ✅ বিষয়ের নম্বর কলামের মাপ (পোর্ট্রেটে)
// //    সর্বোচ্চ ৪৪px — এর বেশি চওড়া হবে না, বাকি জায়গা নামের কলাম পাবে
// //    সর্বনিম্ন ২৪px — ৩ অঙ্কের নম্বরও যেন আঁটে
// //    ল্যান্ডস্কেপে null = সমান ভাগ
// //    💡 ল্যান্ডস্কেপেও কমপ্যাক্ট চাইলে SUBJECT_MAX_W.landscape = 60 করুন
// const SUBJECT_MAX_W = { landscape: null, portrait: 44 };
// const SUBJECT_MIN_W = 24;

// const SHORT_HEADER_H = 150;
// const SHORT_THEAD_H = 30;
// const SHORT_ROW_H = 28;
// const SHORT_COL_GAP = 14;
// const SHORT_COL_LANDSCAPE = { id: 54, avg: 58, division: 94 };
// const SHORT_COL_PORTRAIT = { id: 44, avg: 48, division: 78 };

// /* ═══════════════════════════════════════════════════════════
//    LOCAL STORAGE
//    ═══════════════════════════════════════════════════════════ */
// const LS_VISIBLE = "resultSheetVisibleColumns";
// const LS_COLOR = "resultSheetColorMode";
// const LS_NAME_EXTRAS = "resultSheetNameExtras";
// const LS_RESULT_OPTS = "resultSheetResultOptions";
// const LS_LANG = "resultSheetLanguage";
// const LS_GPA_LABEL = "resultSheetGpaLabel";
// const LS_GPA_TEXT = "resultSheetGpaText";
// const LS_GRADE_TEXT = "resultSheetGradeText";
// const LS_PAGE_OPTS = "resultSheetPageOptions";
// const LS_PAPER = "resultSheetPaperSize";
// const LS_ORIENTATION = "resultSheetOrientation";
// const LS_FONT_SCALE = "resultSheetFontScale";
// const LS_NAME_WEIGHT = "resultSheetNameWeight";
// const LS_NAME_SIZE = "resultSheetNameSize";
// const LS_SHORT_ADDR = "resultSheetShowShortAddress";
// const LS_BN_ADDR_TYPE = "resultSheetBnAddressType";

// const loadBool = (key, fallback) => {
//     try {
//         const v = localStorage.getItem(key);
//         if (v === "true") return true;
//         if (v === "false") return false;
//     } catch (e) { }
//     return fallback;
// };

// const loadText = (key) => {
//     try { return localStorage.getItem(key) || ""; } catch (e) { }
//     return "";
// };

// const loadObj = (key, fallback) => {
//     try {
//         const saved = JSON.parse(localStorage.getItem(key));
//         if (saved && typeof saved === "object") return { ...fallback, ...saved };
//     } catch (e) { }
//     return { ...fallback };
// };

// const loadFontScale = () => {
//     try {
//         const n = Number(localStorage.getItem(LS_FONT_SCALE));
//         if (Number.isFinite(n) && n > 0) return clampFont(n);
//     } catch (e) { }
//     return DEFAULT_FONT_SCALE;
// };

// const loadNameSize = () => {
//     try {
//         const n = Number(localStorage.getItem(LS_NAME_SIZE));
//         if (Number.isFinite(n) && n > 0) return clampNameSize(n);
//     } catch (e) { }
//     return DEFAULT_NAME_SIZE;
// };

// const ORDERED_RESULT_KEYS = ["idSerial", "byDivision", "byNumber", "short"];
// const normalizeResultOptions = (opts) => {
//     const active = ORDERED_RESULT_KEYS.find((k) => opts?.[k]) || "idSerial";
//     return Object.fromEntries(ORDERED_RESULT_KEYS.map((k) => [k, k === active]));
// };

// const loadStr = (key, options, fallback) => {
//     try {
//         const saved = localStorage.getItem(key);
//         if (saved && options.some((o) => o.key === saved)) return saved;
//     } catch (e) { }
//     return fallback;
// };

// /* ═══════════════════════════════════════════════════════════
//    SIGNATURE
//    ═══════════════════════════════════════════════════════════ */
// function SignatureSection({ C, fs, dateText, dateLabel, NajemName, PrincipalName, najem, principal }) {
//     const signatureBox = {
//         flex: 1, maxWidth: "280px", display: "flex",
//         flexDirection: "column", alignItems: "center", textAlign: "center",
//     };
//     const sigImgWrap = {
//         height: "52px", display: "flex", alignItems: "flex-end",
//         justifyContent: "center", marginBottom: "0px",
//     };
//     const sigImg = {
//         maxHeight: "52px", maxWidth: "150px", objectFit: "contain",
//         mixBlendMode: "multiply", userSelect: "none", pointerEvents: "none",
//     };
//     const dashedLine = {
//         width: "180px", borderTop: `1px dashed ${C.border}`,
//         marginTop: "2px", marginBottom: "3px",
//     };

//     return (
//         <div className="signature-section" style={{
//             marginTop: `${SIGNATURE_MARGIN}px`, paddingTop: "10px",
//             borderTop: `2px solid ${C.primary}`,
//             display: "flex", justifyContent: "space-between",
//             alignItems: "flex-end", gap: "24px",
//             height: `${SIGNATURE_H}px`, boxSizing: "border-box", overflow: "hidden",
//         }}>
//             <div style={signatureBox}>
//                 <div style={sigImgWrap}><img src={principal} alt="signature" style={sigImg} /></div>
//                 <div style={dashedLine} />
//                 <p style={{ margin: 0, fontSize: fs(13), fontWeight: 700, color: C.text, lineHeight: 1.4 }}>{PrincipalName}</p>
//                 <p style={{ margin: "2px 0 0", fontSize: fs(12), fontWeight: 600, color: C.text }}>{dateLabel} : {dateText}</p>
//             </div>
//             <div style={signatureBox}>
//                 <div style={sigImgWrap}><img src={najem} alt="signature" style={sigImg} /></div>
//                 <div style={dashedLine} />
//                 <p style={{ margin: 0, fontSize: fs(13), fontWeight: 700, color: C.text, lineHeight: 1.4 }}>{NajemName}</p>
//                 <p style={{ margin: "2px 0 0", fontSize: fs(12), fontWeight: 600, color: C.text }}>{dateLabel} : {dateText}</p>
//             </div>
//         </div>
//     );
// }

// /* ═══════════════════════════════════════════════════════════
//    MAIN
//    ═══════════════════════════════════════════════════════════ */
// export default function StudentResultSheet({ reportData, query, labels }) {



//     console.log(reportData, "reportData")

//     const { data: institutionInfo } = useGetInstitutionInfoQuery();

//     const [principal, setPrincipal] = useState(null);
//     const [najem, setNajem] = useState(null);

//     const [visibleColumns, setVisibleColumns] = useState(() => loadObj(LS_VISIBLE, DEFAULT_VISIBLE_COLUMNS));
//     const [nameExtras, setNameExtras] = useState(() => loadObj(LS_NAME_EXTRAS, DEFAULT_NAME_EXTRAS));
//     const [resultOptions, setResultOptions] = useState(() =>
//         normalizeResultOptions(loadObj(LS_RESULT_OPTS, DEFAULT_RESULT_OPTIONS))
//     );
//     const [colorMode, setColorMode] = useState(() => loadStr(LS_COLOR, COLOR_OPTIONS, DEFAULT_COLOR_MODE));
//     const [lang, setLang] = useState(() => loadStr(LS_LANG, LANGUAGE_OPTIONS, DEFAULT_LANGUAGE));
//     const [gpaLabelMode, setGpaLabelMode] = useState(() =>
//         loadStr(LS_GPA_LABEL, GPA_LABEL_OPTIONS, DEFAULT_GPA_LABEL)
//     );
//     const [gpaText, setGpaText] = useState(() => loadText(LS_GPA_TEXT));
//     const [gradeText, setGradeText] = useState(() => loadText(LS_GRADE_TEXT));
//     const [pageOptions, setPageOptions] = useState(() => loadObj(LS_PAGE_OPTS, DEFAULT_PAGE_OPTIONS));
//     const [paperSize, setPaperSize] = useState(() => loadStr(LS_PAPER, PAPER_OPTIONS, DEFAULT_PAPER));
//     const [orientation, setOrientation] = useState(() =>
//         loadStr(LS_ORIENTATION, ORIENTATION_OPTIONS, DEFAULT_ORIENTATION)
//     );
//     const [fontScale, setFontScale] = useState(loadFontScale);
//     // ✅ শিক্ষার্থীর নামের সেটিং
//     const [nameWeight, setNameWeight] = useState(() =>
//         loadStr(LS_NAME_WEIGHT, NAME_WEIGHT_OPTIONS, DEFAULT_NAME_WEIGHT)
//     );
//     const [nameSize, setNameSize] = useState(loadNameSize);
//     // ✅ শর্ট ঠিকানা সেটিং
//     const [showShortAddr, setShowShortAddr] = useState(() => loadBool(LS_SHORT_ADDR, DEFAULT_SHOW_SHORT_ADDR));
//     const [bnAddrType, setBnAddrType] = useState(() =>
//         loadStr(LS_BN_ADDR_TYPE, BN_ADDR_TYPE_OPTIONS, DEFAULT_BN_ADDR_TYPE)
//     );

//     useEffect(() => { localStorage.setItem(LS_VISIBLE, JSON.stringify(visibleColumns)); }, [visibleColumns]);
//     useEffect(() => { localStorage.setItem(LS_NAME_EXTRAS, JSON.stringify(nameExtras)); }, [nameExtras]);
//     useEffect(() => { localStorage.setItem(LS_RESULT_OPTS, JSON.stringify(resultOptions)); }, [resultOptions]);
//     useEffect(() => { localStorage.setItem(LS_COLOR, colorMode); }, [colorMode]);
//     useEffect(() => { localStorage.setItem(LS_LANG, lang); }, [lang]);
//     useEffect(() => { localStorage.setItem(LS_GPA_LABEL, gpaLabelMode); }, [gpaLabelMode]);
//     useEffect(() => { localStorage.setItem(LS_GPA_TEXT, gpaText); }, [gpaText]);
//     useEffect(() => { localStorage.setItem(LS_GRADE_TEXT, gradeText); }, [gradeText]);
//     useEffect(() => { localStorage.setItem(LS_PAGE_OPTS, JSON.stringify(pageOptions)); }, [pageOptions]);
//     useEffect(() => { localStorage.setItem(LS_PAPER, paperSize); }, [paperSize]);
//     useEffect(() => { localStorage.setItem(LS_ORIENTATION, orientation); }, [orientation]);
//     useEffect(() => { localStorage.setItem(LS_FONT_SCALE, String(fontScale)); }, [fontScale]);
//     useEffect(() => { localStorage.setItem(LS_NAME_WEIGHT, nameWeight); }, [nameWeight]);
//     useEffect(() => { localStorage.setItem(LS_NAME_SIZE, String(nameSize)); }, [nameSize]);
//     useEffect(() => { localStorage.setItem(LS_SHORT_ADDR, String(showShortAddr)); }, [showShortAddr]);

//     // SolaimanLipi লোড হওয়ার আগে মাপলে fallback ফন্টের মাপ আসে — লোড শেষে আবার রেন্ডার
//     const [fontsReadyTick, setFontsReadyTick] = useState(0);
//     useEffect(() => {
//         let alive = true;
//         document.fonts?.ready?.then(() => { if (alive) setFontsReadyTick((n) => n + 1); }).catch(() => { });
//         return () => { alive = false; };
//     }, []);
//     useEffect(() => { localStorage.setItem(LS_BN_ADDR_TYPE, bnAddrType); }, [bnAddrType]);

//     const fs = (px) => `${(px * fontScale) / 100}px`;

//     const nameFontWeight = nameWeight === "bold" ? 700 : 400;

//     const pageDims = useMemo(() => getPageDims(paperSize, orientation), [paperSize, orientation]);
//     const PAGE_W = pageDims.W;
//     const PAGE_H = pageDims.H;
//     const isLandscape = pageDims.isLandscape;

//     // ✅ অরিয়েন্টেশন অনুযায়ী কলাম মাপ
//     const COL = isLandscape ? COL_LANDSCAPE : COL_PORTRAIT;
//     const SHORT_COL = isLandscape ? SHORT_COL_LANDSCAPE : SHORT_COL_PORTRAIT;
//     const JOINT_LABEL_W = isLandscape ? JOINT_LABEL_W_LANDSCAPE : JOINT_LABEL_W_PORTRAIT;

//     const SHORT_TABLE_W = (PAGE_W - SHORT_COL_GAP) / 2;
//     const SHORT_NAME_W = Math.floor(
//         (SHORT_TABLE_W - SHORT_COL.id - SHORT_COL.avg - SHORT_COL.division) / 2
//     );

//     const tUI = TRANSLATIONS.bn;
//     const numUI = useMemo(() => makeNum("bn"), []);

//     const t = { ...TRANSLATIONS.bn, ...(TRANSLATIONS[lang] || {}) };
//     const dir = lang === "ar" ? "rtl" : "ltr";
//     const num = useMemo(() => makeNum(lang), [lang]);

//     const institutionName = getInstitutionName(institutionInfo, lang);
//     const institutionAddress = getInstitutionAddress(institutionInfo, lang);

//     const activeResultOption = useMemo(() => {
//         if (resultOptions.idSerial) return "idSerial";
//         if (resultOptions.byDivision) return "byDivision";
//         if (resultOptions.byNumber) return "byNumber";
//         if (resultOptions.short) return "short";
//         return "idSerial";
//     }, [resultOptions]);

//     const divisionOrder = useMemo(() => {
//         const scale = buildDivisionScale(
//             reportData?.conditionAverage,
//             reportData?.subjectPassNumbers,
//             reportData?.divitionList,
//             "বিভাগ",
//             "bn"
//         );
//         const map = {};
//         scale.rows.forEach((d, i) => { map[d.id] = i; });
//         return map;
//     }, [reportData]);

//     const transformedData = useMemo(() => {
//         if (!reportData) return null;
//         const base = {
//             reportid: reportData.reportid,
//             subjectPassNumbers: reportData.subjectPassNumbers,
//             conditionAverage: reportData.conditionAverage,
//             divitionList: reportData.divitionList,
//         };
//         const all = Array.isArray(reportData.studentResults) ? reportData.studentResults : [];
//         const serialOf = (s) => Number(s?.User?.Admission?.[0]?.AdmissionSerial) || 0;
//         const hasJointData = Array.isArray(reportData.jointResult?.exams) && reportData.jointResult.exams.length > 0;
//         const totalOf = (s) => {
//             const n = hasJointData
//                 ? calcJointTotal(s, reportData.subjectPassNumbers, reportData.jointResult)
//                 : calcTotal(s, reportData.subjectPassNumbers);
//             return Number.isNaN(n) ? -Infinity : n;
//         };

//         switch (activeResultOption) {
//             case "byDivision": {
//                 const rank = (s) => divisionOrder[Number(s?.DivisionID)] ?? 999;
//                 const list = [...all].sort(
//                     (a, b) =>
//                         rank(a) - rank(b) ||
//                         Number(a?.DivisionID) - Number(b?.DivisionID) ||
//                         totalOf(b) - totalOf(a) ||
//                         serialOf(a) - serialOf(b)
//                 );
//                 return { ...base, studentResults: list };
//             }
//             case "byNumber": {
//                 const list = [...all].sort(
//                     (a, b) => totalOf(b) - totalOf(a) || serialOf(a) - serialOf(b)
//                 );
//                 return { ...base, studentResults: list };
//             }
//             case "short":
//             case "idSerial":
//             default:
//                 return { ...base, studentResults: all };
//         }
//     }, [reportData, activeResultOption, divisionOrder]);

//     const conditionAverage = transformedData?.conditionAverage || {};
//     const subjectPassNumbers = transformedData?.subjectPassNumbers || [];
//     const divisionList = transformedData?.divitionList || [];

//     const theme = THEMES[colorMode] || THEMES.color;
//     const C = theme.C;
//     const S = theme.side;
//     const isBW = colorMode === "bw";
//     const paletteColor = (i) => theme.palette[Math.min(i, theme.palette.length - 1)];

//     const L = (backendKey, tKey) =>
//         lang === "bn" ? (labels?.[backendKey] ?? t[tKey]) : t[tKey];

//     const gpaHeading =
//         gpaText.trim() ||
//         (gpaLabelMode === "gpa"
//             ? L("GPALabel", "gpa")
//             : L("AverageLabel", "average"));
//     const gradeHeading = gradeText.trim() || L("GradeLabel", "grade");

//     const LABELS = {
//         sl: L("SerialLabel", "sl"),
//         studentId: L("StudentIDLabel", "studentId"),
//         admission: L("AdmissionIDLabel", "admission"),
//         name: L("StudentNameLabel", "name"),
//         father: L("FatherNameLabel", "father"),
//         mother: L("MotherNameLabel", "mother"),
//         address: L("AddressLabel", "address"),
//         total: L("TotalLabel", "total"),
//         gpa: gpaHeading,
//         grade: gradeHeading,
//         position: L("PositionLabel", "position"),
//         average: L("AverageLabel", "average"),
//     };

//     const examName = getExamName(conditionAverage?.Exam, lang);
//     const sessionNameRaw = getSessionName(conditionAverage?.Session, lang);
//     const sessionName = lang === "ar" ? num(sessionNameRaw) : sessionNameRaw;
//     const className = getClassName(conditionAverage?.SubClass, lang);

//     const show = { ...DEFAULT_VISIBLE_COLUMNS, ...(visibleColumns || {}) };
//     const extrasState = { ...DEFAULT_NAME_EXTRAS, ...(nameExtras || {}) };
//     const activeExtras = NAME_EXTRA_OPTIONS.filter((o) => extrasState[o.key]);
//     const hasExtras = show.name && activeExtras.length > 0;

//     const isShort = activeResultOption === "short";
//     const showCol = show;

//     // ✅ যৌথ ফলাফল: যুক্ত হওয়া অন্য পরীক্ষাগুলোর নম্বর (backend: reportData.jointResult)
//     const jointResult = reportData?.jointResult || null;
//     const jointExams = Array.isArray(jointResult?.exams) ? jointResult.exams : [];
//     const hasJoint = jointExams.length > 0 && !isShort;
//     // যৌথ ফলাফলে প্রতিটি পরীক্ষার নিজের মোট আলাদা কলামে (মোট কলামে সব পরীক্ষার সমন্বিত মোট)
//     const hasExamTotal = hasJoint && showCol.total;

//     // যৌথ average: শুধু টার্গেট (বর্তমান) পরীক্ষার AverageSubsonkha দিয়ে ভাগ
//     const jointAverageDivisor = Number(conditionAverage?.AverageSubsonkha) || 0;

//     // যৌথ ফলাফলে প্রতি শিক্ষার্থী = যুক্ত পরীক্ষার সারি + চূড়ান্ত সারি
//     const jointSpan = hasJoint ? jointExams.length + 1 : 1;
//     const ROW_H = hasJoint
//         ? Math.max(JOINT_SUB_ROW_H * jointSpan, hasExtras ? ROW_H_EXTRA : ROW_H_NORMAL)
//         : (hasExtras ? ROW_H_EXTRA : ROW_H_NORMAL);
//     const nameW = isLandscape
//         ? (hasExtras ? NAME_W_EXTRA : NAME_W_NORMAL)
//         : (hasExtras ? NAME_W_EXTRA_PORTRAIT : NAME_W_NORMAL_PORTRAIT);

//     // ✅ বিষয়ের নম্বর কলামের অটো মাপ
//     const subjectColW = useMemo(() => {
//         const maxW = isLandscape ? SUBJECT_MAX_W.landscape : SUBJECT_MAX_W.portrait;
//         if (!maxW) return null; // সমান ভাগ
//         const n = subjectPassNumbers.length;
//         if (!n) return null;

//         const fixed =
//             (showCol.sl ? COL.sl : 0) +
//             (showCol.admission ? COL.admission : 0) +
//             (showCol.id ? COL.id : 0) +
//             (hasJoint ? JOINT_LABEL_W : 0) +
//             (hasExamTotal ? COL.total : 0) +
//             (showCol.total ? COL.total : 0) +
//             (showCol.gpa ? COL.gpa : 0) +
//             (showCol.grade ? COL.grade : 0) +
//             (showCol.pos ? COL.pos : 0) +
//             (showCol.name ? nameW : 0);

//         const share = Math.floor((PAGE_W - 8 - fixed) / n);
//         return Math.max(SUBJECT_MIN_W, Math.min(maxW, share));
//     }, [
//         isLandscape, subjectPassNumbers.length, PAGE_W, COL, JOINT_LABEL_W, hasJoint, hasExamTotal, nameW,
//         showCol.sl, showCol.admission, showCol.id, showCol.name,
//         showCol.total, showCol.gpa, showCol.grade, showCol.pos,
//     ]);

//     const nameColW = useMemo(() => {
//         if (isLandscape) return nameW;
//         const fixedNoName =
//             (showCol.sl ? COL.sl : 0) +
//             (showCol.admission ? COL.admission : 0) +
//             (showCol.id ? COL.id : 0) +
//             (hasJoint ? JOINT_LABEL_W : 0) +
//             (hasExamTotal ? COL.total : 0) +
//             (showCol.total ? COL.total : 0) +
//             (showCol.gpa ? COL.gpa : 0) +
//             (showCol.grade ? COL.grade : 0) +
//             (showCol.pos ? COL.pos : 0);
//         // pageBox এর দুই পাশে ৩px প্যাডিং
//         const rest = PAGE_W - 6 - fixedNoName - (subjectColW || 0) * subjectPassNumbers.length;
//         return Math.max(nameW, rest);
//     }, [
//         isLandscape, nameW, PAGE_W, COL, JOINT_LABEL_W, hasJoint, hasExamTotal, subjectColW, subjectPassNumbers.length,
//         showCol.sl, showCol.admission, showCol.id, showCol.total, showCol.gpa, showCol.grade, showCol.pos,
//     ]);

//     const studentResultsDetails = Array.isArray(transformedData?.studentResults)
//         ? transformedData.studentResults
//         : [];

//     const subjectCount = useMemo(() => {
//         const n = Number(conditionAverage?.SubSonkha);
//         if (n > 0) return n;
//         return subjectPassNumbers.length;
//     }, [conditionAverage, subjectPassNumbers]);

//     const isPointBased = Number(conditionAverage?.ExamType) === 4;

//     const summarySubjectCount = useMemo(() => {
//         if (isPointBased) return subjectCount;
//         const n = Number(conditionAverage?.AverageSubsonkha);
//         return n > 0 ? n : subjectCount;
//     }, [isPointBased, conditionAverage, subjectCount]);

//     const passMarks = useMemo(
//         () => subjectPassNumbers.map((s) => getPassMark(s)),
//         [subjectPassNumbers]
//     );

//     const divisionScale = useMemo(
//         () => buildDivisionScale(conditionAverage, subjectPassNumbers, divisionList, t.divisionFallback, lang),
//         [conditionAverage, subjectPassNumbers, divisionList, t.divisionFallback, lang]
//     );

//     const gradeColorMap = useMemo(() => {
//         const map = {};
//         const used = new Set();
//         let idx = 0;
//         const ordered = [...(divisionList || [])];
//         const orderIds = divisionScale.rows.map((d) => d.id);
//         ordered.sort((a, b) => {
//             const ia = orderIds.indexOf(Number(a.ID));
//             const ib = orderIds.indexOf(Number(b.ID));
//             return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
//         });
//         ordered.forEach((d) => {
//             const id = Number(d.ID);
//             if (used.has(id)) return;
//             used.add(id);
//             if (FAIL_NAME_RE.test(String(d.DivisionNames ?? ""))) {
//                 map[id] = GRADE_FAIL_COLOR;
//             } else {
//                 map[id] = GRADE_COLORS[idx % GRADE_COLORS.length];
//                 idx += 1;
//             }
//         });
//         return map;
//     }, [divisionList, divisionScale]);

//     // ✅ গ্রেড কলামের bg সবসময় রঙিন — colorMode (রঙিন / সাদা কালো) যাই হোক না কেন
//     const getGradeColor = (studentResult, avg) => {
//         // ✅ DColor === 0 হলে কোনো রঙ না, ফাঁকা (স্বচ্ছ) ব্যাকগ্রাউন্ড
//         if (Number(studentResult?.DColor) === 0) {
//             return { bg: "transparent", fg: C.text };
//         }

//         // DColor === 1 হলে DColorType-এর রঙ
//         if (Number(studentResult?.DColor) === 1 && isUsableColor(studentResult?.DColorType)) {
//             const c = String(studentResult.DColorType).trim();
//             return { bg: c, fg: getContrastFg(c) };
//         }

//         if (isFailDivision(studentResult)) return GRADE_FAIL_COLOR;
//         const id = Number(getFirstValue(studentResult?.DivisionID, studentResult?.Division?.ID));
//         if (!Number.isNaN(id) && gradeColorMap[id]) return gradeColorMap[id];
//         if (!Number.isNaN(id)) return GRADE_COLORS[id % GRADE_COLORS.length];
//         return colorTint(studentResult, avg);
//     };

//     // ✅ ExamType === 4 হলে GPA1, GPA2... এর গড়; নাহলে আগের মতো গড়
//     const getGpaValue = (studentResult, avg) =>
//         isPointBased ? calcGpa(studentResult, subjectPassNumbers, subjectCount) : avg;

//     const divisionStats = useMemo(() => {
//         const allStudents =
//             Array.isArray(reportData?.studentResults) && reportData.studentResults.length
//                 ? reportData.studentResults
//                 : studentResultsDetails;

//         const counts = {};
//         const extraNames = {};
//         allStudents.forEach((s) => {
//             const id = Number(getFirstValue(s?.DivisionID, s?.Division?.ID));
//             if (Number.isNaN(id)) return;
//             counts[id] = (counts[id] || 0) + 1;
//             const nm = getDivisionName(s?.Division, lang);
//             if (nm) extraNames[id] = nm;
//         });

//         const rows = divisionScale.rows.map((d) => ({
//             id: d.id,
//             label: d.name,
//             count: counts[d.id] || 0,
//         }));

//         Object.keys(counts).forEach((k) => {
//             const id = Number(k);
//             if (!rows.some((r) => r.id === id)) {
//                 rows.push({ id, label: extraNames[id] ?? `${t.divisionFallback} ${id}`, count: counts[id] });
//             }
//         });

//         return { rows, total: allStudents.length };
//     }, [reportData, studentResultsDetails, divisionScale, t.divisionFallback, lang]);

//     useEffect(() => {
//         if (institutionInfo?.SignaturePrincipal?.data) {
//             const buf = Buffer.from(institutionInfo.SignaturePrincipal.data);
//             setPrincipal(`data:image/png;base64,${buf.toString("base64")}`);
//         }
//         if (institutionInfo?.SignatureNajem?.data) {
//             const buf = Buffer.from(institutionInfo.SignatureNajem.data);
//             setNajem(`data:image/png;base64,${buf.toString("base64")}`);
//         }
//     }, [institutionInfo]);

//     /* ═══════════════════════════════════════════════════════════
//        PAGE BREAK / ROW CAPACITY
//        ═══════════════════════════════════════════════════════════ */
//     // ✅ শর্ট ঠিকানা সহ নাম এক লাইনে না আঁটলে সেই শিক্ষার্থীর সারি উঁচু হবে (লেখা ছোট হবে না)
//     //    Map: student object → true (দুই লাইন)
//     const twoLineMap = useMemo(() => {
//         const map = new Map();
//         if (!showShortAddr || !showCol.name) return map;
//         if (!isShort && hasExtras) return map; // পিতার নাম সহ মোড আগে থেকেই ২ লাইনের
//         const scale = fontScale / 100;
//         const base = isShort ? Math.min(nameSize, 15) : nameSize;
//         // ঘরের ভেতরের জায়গা: নরমাল = ৮px+৩px প্যাডিং, সংক্ষিপ্ত = ৬px+৩px, সাথে বর্ডার
//         const availW = (isShort ? SHORT_NAME_W - 10 : nameColW - 12) * 0.97;
//         studentResultsDetails.forEach((s) => {
//             const addr = getShortAddress(s?.User, lang, bnAddrType);
//             if (!addr) return;
//             const w =
//                 measureTextPx(getStudentName(s?.User, lang), base * scale, nameFontWeight) +
//                 measureTextPx(` - ${addr}`, Math.max(10, base - 2) * scale, 400);
//             if (w > availW) map.set(s, true);
//         });
//         return map;
//         // fontsReadyTick: ফন্ট লোড হলে আবার মাপা
//     }, [
//         showShortAddr, showCol.name, isShort, hasExtras, fontScale, nameSize, nameFontWeight,
//         SHORT_NAME_W, nameColW, studentResultsDetails, lang, bnAddrType, fontsReadyTick,
//     ]);

//     // দুই লাইনের সারির উচ্চতা = নামের লাইন + ঠিকানার লাইন (line-height 1.3) + উপরে-নিচে ফাঁকা
//     const twoLineRowH = (base) =>
//         Math.ceil((base + Math.max(10, base - 2)) * (fontScale / 100) * 1.3) + 6;

//     /* ═══════════════════════════════════════════════════════════
//        PAGE BREAK / ROW CAPACITY (প্রতি সারির নিজস্ব উচ্চতা)
//        ═══════════════════════════════════════════════════════════ */
//     const pagesInfo = useMemo(() => {
//         const list = studentResultsDetails;
//         const baseRow = isShort ? SHORT_ROW_H : ROW_H;
//         const tallRow = Math.max(baseRow, twoLineRowH(isShort ? Math.min(nameSize, 15) : nameSize));
//         const heightOf = (s) => (twoLineMap.get(s) ? tallRow : baseRow);

//         if (!list.length) return [{ students: [], rowHs: [], perCol: 1 }];

//         const getAvail = (headerOn, sigOn) => {
//             const top = isShort
//                 ? (headerOn ? SHORT_HEADER_H + HEADER_GAP : 0) + SHORT_THEAD_H
//                 : (headerOn ? HEADER_H + HEADER_GAP : 0) + THEAD_H;
//             const sig = sigOn ? SIGNATURE_H + SIGNATURE_MARGIN : 0;
//             return PAGE_H - top - sig - FOOTER_RESERVE - SAFETY;
//         };

//         // একটা কলামে (avail উচ্চতায়) items[from..] থেকে কয়টা আঁটে
//         const fitCol = (items, from, avail) => {
//             let sum = 0;
//             let n = 0;
//             for (let i = from; i < items.length; i++) {
//                 const h = heightOf(items[i]);
//                 if (sum + h > avail) break;
//                 sum += h;
//                 n += 1;
//             }
//             return n;
//         };
//         // পুরো পেজে কয়টা আঁটে (সংক্ষিপ্তে বাম কলাম ভরে তারপর ডান কলাম)
//         const capOf = (items, avail) => {
//             const left = Math.max(1, fitCol(items, 0, avail));
//             if (!isShort) return left;
//             return left + fitCol(items, left, avail);
//         };

//         const infos = [];
//         let remaining = [...list];
//         let idx = 0;

//         while (remaining.length > 0) {
//             const headerOn = pageOptions.everyPageHeader || idx === 0;
//             const sigOn = pageOptions.everyPageSignature;

//             const availWith = getAvail(headerOn, true);
//             const capWith = capOf(remaining, availWith);

//             let take;
//             let availUsed;
//             let isLast = false;

//             if (remaining.length <= capWith) {
//                 take = remaining.length;
//                 availUsed = availWith;
//                 isLast = true;
//             } else if (sigOn) {
//                 take = capWith;
//                 availUsed = availWith;
//             } else {
//                 const availNo = getAvail(headerOn, false);
//                 const capNo = capOf(remaining, availNo);
//                 // বাকি সব এই পেজে আঁটলেও সিগনেচারের জায়গা রাখতে capWith নিই, যাতে শেষ পেজে সিগনেচার বসে
//                 take = remaining.length <= capNo ? capWith : capNo;
//                 availUsed = availNo;
//             }
//             take = Math.max(1, take);

//             const students = remaining.slice(0, take);
//             remaining = remaining.slice(take);

//             const baseHs = students.map(heightOf);
//             const full = !isLast || take === capWith;

//             let perCol = take;
//             let colSum = baseHs.reduce((a, b) => a + b, 0);
//             if (isShort) {
//                 perCol = Math.min(take, Math.max(1, fitCol(students, 0, availUsed)));
//                 const leftSum = baseHs.slice(0, perCol).reduce((a, b) => a + b, 0);
//                 const rightSum = baseHs.slice(perCol).reduce((a, b) => a + b, 0);
//                 colSum = Math.max(leftSum, rightSum);
//             }

//             // পেজ ভরা থাকলে ফাঁকা জায়গা ভরাতে সব সারি সমান অনুপাতে লম্বা (সর্বোচ্চ MAX_STRETCH)
//             const stretch = full && colSum > 0
//                 ? Math.max(1, Math.min(MAX_STRETCH, availUsed / colSum))
//                 : 1;
//             const rowHs = baseHs.map((h) => Math.floor(h * stretch));

//             infos.push({ students, rowHs, perCol });
//             idx += 1;
//         }

//         return infos;
//     }, [studentResultsDetails, ROW_H, isShort, pageOptions.everyPageHeader, pageOptions.everyPageSignature, PAGE_H, twoLineMap, fontScale, nameSize]);

//     const pages = useMemo(() => pagesInfo.map((p) => p.students), [pagesInfo]);

//     const totalExaminees = divisionStats.total;

//     const getToday = () => {
//         const d = new Date();
//         const dd = String(d.getDate()).padStart(2, "0");
//         const mm = String(d.getMonth() + 1).padStart(2, "0");
//         const yyyy = d.getFullYear();
//         return num(`${dd}/${mm}/${yyyy}`);
//     };

//     const styles = {
//         td: {
//             border: `1px solid ${C.border}`, padding: "0 3px", textAlign: "center",
//             verticalAlign: "middle", fontSize: fs(CELL_FONT),
//             overflow: "hidden", whiteSpace: "nowrap", color: C.text,
//         },
//         th: {
//             border: `1px solid ${C.border}`, padding: "2px", textAlign: "center",
//             verticalAlign: "middle", fontSize: fs(TH_FONT), fontWeight: 700,
//             color: C.primaryDark, overflow: "hidden", ...bg(C.primarySoft),
//         },
//     };
//     const thStrong = { ...styles.th, ...bg(C.primaryMid), color: C.primaryDark };

//     const sideTitle = {
//         ...bg(S.headBg), color: S.headFg, textAlign: "center",
//         fontSize: fs(isLandscape ? 13 : 12), fontWeight: 700, height: "26px", lineHeight: "26px",
//         flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden",
//         ...(isBW ? { borderBottom: `1px solid ${S.border}` } : {}),
//     };
//     const sideBox = {
//         border: `1px solid ${S.border}`, alignSelf: "stretch",
//         overflow: "hidden", ...bg(S.bodyBg),
//         display: "flex", flexDirection: "column", minHeight: 0,
//     };
//     const sideBody = {
//         flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
//         padding: "3px 0",
//     };
//     const sideRowBase = {
//         flex: 1, display: "grid", alignItems: "center",
//         fontSize: fs(isLandscape ? 13 : 12), minHeight: 0, color: S.text,
//     };
//     const cellCenter = { display: "flex", alignItems: "center", justifyContent: "center" };

//     const jointLegendText = hasJoint
//         ? t.jointLegend(
//             t.jointMethods?.[jointResult?.resultType] || "",
//             jointExams
//                 .map((exam) => {
//                     const name = getExamName(exam, lang) || num(exam.ExamID);
//                     const w = Number(exam.Weight);
//                     return jointResult?.resultType === "percentage" && Number.isFinite(w) && w > 0
//                         ? `${name} (${num(w)}%)`
//                         : name;
//                 })
//                 .join(" + ")
//         )
//         : "";

//     // প্রতিটি সারির লেবেল: যুক্ত পরীক্ষাগুলো, শেষে বর্তমান পরীক্ষার নাম (না থাকলে চূড়ান্ত)
//     const jointRowLabels = hasJoint
//         ? [
//             ...jointExams.map((exam) => getExamName(exam, lang) || num(exam.ExamID)),
//             examName || t.jointFinal,
//         ]
//         : [];

//     const renderCenterTitle = () => (
//         <div style={{ textAlign: "center", alignSelf: "center", minWidth: 0 }}>
//             <h1 style={{ fontSize: fs(isLandscape ? 22 : 19), fontWeight: 800, margin: 0, lineHeight: 1.25, color: C.primaryDark }}>
//                 {institutionName}
//             </h1>
//             <p style={{ fontSize: fs(isLandscape ? 13 : 12), fontWeight: 600, margin: "3px 0 0", color: C.muted }}>
//                 {institutionAddress}
//             </p>
//             <h2 style={{ fontSize: fs(14), margin: "6px 0 0", fontWeight: 600, color: C.text }}>
//                 {examName} — {sessionName}
//             </h2>
//             <div style={{
//                 display: "inline-block", ...bg(C.primaryMid), color: C.primaryDark,
//                 border: `1.5px solid ${C.primary}`, padding: "2px 22px",
//                 marginTop: "7px", fontWeight: 800, fontSize: fs(15),
//                 lineHeight: "22px", borderRadius: "999px",
//             }}>
//                 {t.resultTitle}
//             </div>
//             <p style={{ fontSize: fs(14), margin: "6px 0 0", fontWeight: 600, color: C.text }}>
//                 {t.classLabel} : <span style={{ color: C.primary }}>{className}</span>
//             </p>
//             {hasJoint && (
//                 <p style={{ fontSize: fs(11), margin: "4px 0 0", fontWeight: 600, color: C.muted, lineHeight: 1.3 }}>
//                     {jointLegendText}
//                 </p>
//             )}
//         </div>
//     );

//     const renderHeaderBlock = () => (
//         <div style={{
//             display: "grid",
//             // ✅ পোর্ট্রেটে সাইড বক্স একটু সরু, যাতে মাঝের টাইটেল জায়গা পায়
//             gridTemplateColumns: isLandscape ? "220px 1fr 290px" : "170px 1fr 250px",
//             gridTemplateRows: "1fr",
//             gap: isLandscape ? "16px" : "10px",
//             padding: "10px 0", borderBottom: `3px solid ${C.primary}`,
//             height: `${HEADER_H}px`, boxSizing: "border-box", overflow: "hidden",
//             marginBottom: `${HEADER_GAP}px`,
//         }}>
//             <div style={sideBox}>
//                 <div style={sideTitle}>{t.totalExaminees} = {num(totalExaminees)}</div>
//                 <div style={sideBody}>
//                     {divisionStats.rows.map((item, i) => (
//                         <div key={item.id ?? i} style={{
//                             ...sideRowBase,
//                             gridTemplateColumns: isLandscape ? "1fr 22px 52px" : "1fr 16px 40px",
//                             ...bg(i % 2 ? S.altBg : S.bodyBg),
//                         }}>
//                             <div style={{
//                                 paddingInlineStart: "8px", whiteSpace: "nowrap",
//                                 overflow: "hidden", textOverflow: "ellipsis",
//                                 color: paletteColor(i), fontWeight: 700,
//                             }}>{item.label}</div>
//                             <div style={cellCenter}>=</div>
//                             <div style={{
//                                 ...cellCenter, justifyContent: "flex-start", paddingInlineStart: "6px",
//                                 fontWeight: 700,
//                             }}>
//                                 {num(item.count)}
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>

//             {renderCenterTitle()}

//             <div style={sideBox}>
//                 <div style={sideTitle}>
//                     {t.subjectsTitle(
//                         num(summarySubjectCount),
//                         num(divisionScale.top),
//                         num(divisionScale.top * summarySubjectCount)
//                     )}
//                 </div>
//                 <div style={sideBody}>
//                     {divisionScale.rows.map((item, i) => (
//                         <div key={item.id ?? i} style={{
//                             ...sideRowBase,
//                             gridTemplateColumns: isLandscape
//                                 ? "1fr 14px 40px 20px 20px 16px 52px"
//                                 : "1fr 12px 34px 16px 16px 14px 44px",
//                             ...bg(i % 2 ? S.altBg : S.bodyBg),
//                         }}>
//                             <div style={{
//                                 paddingInlineStart: "8px", whiteSpace: "nowrap",
//                                 overflow: "hidden", textOverflow: "ellipsis",
//                                 color: paletteColor(i), fontWeight: 700,
//                             }}>{item.name}</div>
//                             <div style={cellCenter}>:</div>
//                             <div style={{ ...cellCenter, justifyContent: "flex-end" }}>{num(item.num)}</div>
//                             <div style={cellCenter}>×</div>
//                             <div style={cellCenter}>{num(summarySubjectCount)}</div>
//                             <div style={cellCenter}>=</div>
//                             <div style={{ ...cellCenter, justifyContent: "flex-start", paddingInlineStart: "2px" }}>
//                                 {num(item.num * summarySubjectCount)}
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );

//     const renderShortHeaderBlock = () => (
//         <div style={{
//             display: "flex", alignItems: "center", justifyContent: "center",
//             padding: "8px 0", borderBottom: `3px solid ${C.primary}`,
//             height: `${SHORT_HEADER_H}px`, boxSizing: "border-box",
//             overflow: "hidden", marginBottom: `${HEADER_GAP}px`,
//         }}>
//             {renderCenterTitle()}
//         </div>
//     );

//     // ✅ কলাম গ্রুপ:
//     //    - ল্যান্ডস্কেপ: নামের কলামে নির্দিষ্ট মাপ, বিষয়গুলো সমান ভাগ
//     //    - পোর্ট্রেট: বিষয়ের কলামে কমপ্যাক্ট নির্দিষ্ট মাপ, নামের কলাম অটো (বাকি সব জায়গা পায়)
//     const renderColGroup = () => (
//         <colgroup>
//             {showCol.sl && <col style={{ width: `${COL.sl}px` }} />}
//             {showCol.admission && <col style={{ width: `${COL.admission}px` }} />}
//             {showCol.id && <col style={{ width: `${COL.id}px` }} />}
//             {showCol.name && <col style={isLandscape ? { width: `${nameW}px` } : undefined} />}
//             {hasJoint && <col style={{ width: `${JOINT_LABEL_W}px` }} />}
//             {subjectPassNumbers.map((_, i) => (
//                 <col key={i} style={subjectColW ? { width: `${subjectColW}px` } : undefined} />
//             ))}
//             {hasExamTotal && <col style={{ width: `${COL.total}px` }} />}
//             {showCol.total && <col style={{ width: `${COL.total}px` }} />}
//             {showCol.gpa && <col style={{ width: `${COL.gpa}px` }} />}
//             {showCol.grade && <col style={{ width: `${COL.grade}px` }} />}
//             {showCol.pos && <col style={{ width: `${COL.pos}px` }} />}
//         </colgroup>
//     );

//     const nameHeaderLabel = [
//         LABELS.name,
//         ...activeExtras.map((o) => {
//             if (o.key === "father") return LABELS.father;
//             if (o.key === "mother") return LABELS.mother;
//             if (o.key === "address") return LABELS.address;
//             return o.label;
//         }),
//     ].join(" - ");

//     const renderColumnHeaderRow = () => (
//         <tr style={{ height: `${THEAD_H}px` }}>
//             {showCol.sl && <th style={styles.th}>{LABELS.sl}</th>}
//             {showCol.admission && <th style={styles.th}>{LABELS.admission}</th>}
//             {showCol.id && <th style={styles.th}>{LABELS.studentId}</th>}
//             {showCol.name && (
//                 <th style={{ ...styles.th, textAlign: "start", paddingInlineStart: "8px" }}>{nameHeaderLabel}</th>
//             )}
//             {hasJoint && <th style={styles.th}>{t.jointExamCol}</th>}
//             {subjectPassNumbers.map((subject, i) => (
//                 <th key={i} style={{ ...styles.th, padding: "4px 1px" }}>
//                     <span style={{
//                         display: "inline-block", writingMode: "vertical-rl", transform: "rotate(180deg)",
//                         height: `${THEAD_H - 12}px`, fontSize: fs(TH_FONT), fontWeight: 700,
//                         lineHeight: 1.2, textAlign: "center", overflow: "hidden",
//                     }}>{getSubjectLabel(subject, lang, t.subjectFallback)}</span>
//                 </th>
//             ))}
//             {hasExamTotal && <th style={{ ...thStrong, whiteSpace: "normal", lineHeight: 1.2 }}>{t.jointExamTotalCol}</th>}
//             {showCol.total && <th style={thStrong}>{LABELS.total}</th>}
//             {showCol.gpa && <th style={thStrong}>{LABELS.gpa}</th>}
//             {showCol.grade && <th style={thStrong}>{LABELS.grade}</th>}
//             {showCol.pos && <th style={thStrong}>{LABELS.position}</th>}
//         </tr>
//     );

//     // ✅ নামের পরে শর্ট ঠিকানা (নামের চেয়ে একটু ছোট ও হালকা)
//     const getShortAddrText = (studentResult) =>
//         showShortAddr ? getShortAddress(studentResult?.User, lang, bnAddrType) : "";
//     const renderShortAddr = (addr, baseSize) =>
//         addr ? (
//             <span style={{ fontWeight: 400, fontSize: fs(Math.max(10, baseSize - 2)), color: C.muted }}>
//                 {" - "}{addr}
//             </span>
//         ) : null;

//     // দুই লাইন: উপরে নাম, নিচে ঠিকানা — ফন্ট সাইজ এক লাইনের মতোই, সারি উঁচু হয়
//     const renderTwoLineName = (name, addr, baseSize) => {
//         const line = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.3 };
//         return (
//             <>
//                 <div style={{ ...line, fontSize: fs(baseSize), fontWeight: nameFontWeight }}>{name}</div>
//                 <div style={{ ...line, fontSize: fs(Math.max(10, baseSize - 2)), fontWeight: 400, color: C.muted }}>{addr}</div>
//             </>
//         );
//     };

//     const renderNameCell = (studentResult, rowBg, tdBase, rowSpan = 1) => {
//         const studentName = getStudentName(studentResult?.User, lang);
//         const shortAddr = getShortAddrText(studentResult);
//         // padding: শুরুতে ৮px + শেষে ৩px + বর্ডার
//         if (!hasExtras && twoLineMap.get(studentResult)) {
//             return (
//                 <td rowSpan={rowSpan} style={{
//                     ...tdBase, ...bg(rowBg), textAlign: "start",
//                     paddingInlineStart: "8px", whiteSpace: "normal", lineHeight: "normal",
//                 }}>{renderTwoLineName(studentName, shortAddr, nameSize)}</td>
//             );
//         }
//         if (!hasExtras) {
//             return (
//                 <td rowSpan={rowSpan} style={{
//                     ...tdBase, ...bg(rowBg), textAlign: "start",
//                     paddingInlineStart: "8px",
//                     // ✅ নামের সেটিং: ফন্ট সাইজ + বোল্ড/নরমাল
//                     fontSize: fs(nameSize),
//                     fontWeight: nameFontWeight,
//                     textOverflow: "ellipsis",
//                 }}>{studentName}{renderShortAddr(shortAddr, nameSize)}</td>
//             );
//         }
//         // পিতার নাম/ঠিকানা সহ দেখালে ২ লাইনে আঁটাতে নামের সাইজ সর্বোচ্চ ১৩px পর্যন্ত
//         const extraFont = Math.max(10, Math.min(13, nameSize - 2));
//         const extraLine = extraFont + 3;
//         const extras = activeExtras.map((o) => getExtraValue(studentResult, o)).filter((v) => v !== "");
//         return (
//             <td rowSpan={rowSpan} style={{ ...tdBase, ...bg(rowBg), textAlign: "start", padding: "0 6px", whiteSpace: "normal" }}>
//                 <div style={{
//                     display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2,
//                     overflow: "hidden", fontSize: fs(extraFont), lineHeight: `${extraLine}px`,
//                     maxHeight: `${extraLine * 2}px`, wordBreak: "break-word",
//                 }}>
//                     <span style={{ fontWeight: nameFontWeight }}>{studentName}</span>
//                     {shortAddr && <span>{" - "}{shortAddr}</span>}
//                     {extras.map((v, i) => (<span key={i}>{" - "}{v}</span>))}
//                 </div>
//             </td>
//         );
//     };

//     const getSerial = (globalIndex) => globalIndex + 1;

//     const renderAdmission = (serial) =>
//         lang === "bn" ? convertOnLanguageChange(serial) : num(serial);

//     const failMark = FAIL_MARK[colorMode] || FAIL_MARK.color;

//     const renderPosition = (studentResult) => {
//         const p = Number(studentResult.Positions);
//         if (!Number.isFinite(p) || p <= 0) return "";
//         const m = theme.medals[p];
//         return m ? (
//             <span style={{
//                 display: "inline-flex", alignItems: "center", justifyContent: "center",
//                 boxSizing: "border-box", width: "20px", height: "20px",
//                 borderRadius: "50%", border: m.border,
//                 ...bg(m.bg), color: m.fg,
//                 fontWeight: 800, fontSize: fs(12), lineHeight: 1,
//                 verticalAlign: "middle",
//             }}>{num(p)}</span>
//         ) : num(p);
//     };

//     // যৌথ ফলাফলে একজন শিক্ষার্থী = একাধিক সারি (প্রতিটি যুক্ত পরীক্ষা + চূড়ান্ত);
//     // ক্রমিক, আইডি, নাম, মোট, গড়, বিভাগ, স্থান rowSpan দিয়ে একত্রিত।
//     const renderRow = (studentResult, globalIndex, rowH) => {
//         const span = jointSpan;
//         const subH = rowH / span;
//         const zebra = globalIndex % 2 === 1;
//         const rowBg = zebra ? C.primaryFaint : "#fff";
//         const total = calcTotal(studentResult, subjectPassNumbers);
//         const avg = total / Number(conditionAverage?.AverageSubsonkha || 1);
//         const gpaValue = getGpaValue(studentResult, avg);
//         const gc = getGradeColor(studentResult, avg);
//         const gradeBg = gc.bg;
//         const gradeFg = gc.fg;
//         const subjectCount = conditionAverage?.SubSonkha || 0;
//         const userJointMarks = hasJoint ? jointResult?.marks?.[studentResult?.UserID] : null;
//         // মোট কলাম: যৌথ ফলাফলে সব পরীক্ষার সারি যোগ করে
//         const displayTotal = hasJoint
//             ? calcJointTotal(studentResult, subjectPassNumbers, jointResult)
//             : total;
//         // গড় কলাম: যৌথ average পদ্ধতিতে মোট ÷ টার্গেট পরীক্ষার AverageSubsonkha
//         // ✅ backend (result_report) এখন সঠিক যৌথ গড় পাঠায়: পূর্ণমান সমান হলে
//         // প্রতি বিষয়ে পরীক্ষার সংখ্যা দিয়ে ভাগ (আগে ১৮০৭ ÷ ৮ = ২২৫.৮৮ দেখাত)।
//         // পুরনো backend হলে averages থাকে না -> আগের হিসাব।
//         // ✅ সব পরীক্ষা মিলিয়ে: নম্বরভিত্তিক হলে backend এর যৌথ গড় (গড় বা শতকরা পদ্ধতি),
//         // পয়েন্টভিত্তিক হলে gpaValue — DB র GPA গুলো backend এ যৌথ নম্বর থেকেই হিসাব হয়।
//         // যৌথ গড় না এলে (পুরনো backend) বর্তমান পরীক্ষার নিজের গড়।
//         const backendJointAvg = hasJoint ? jointResult?.averages?.[studentResult?.UserID] : null;
//         const displayGpa = hasJoint && !isPointBased && backendJointAvg != null && Number.isFinite(Number(backendJointAvg))
//             ? Number(backendJointAvg)
//             : gpaValue;
//         // আগের যৌথ গড় (প্রয়োজনে ফিরিয়ে আনতে):
//         // const backendJointAvg = jointResult?.averages?.[studentResult?.UserID];
//         // const displayGpa = hasJoint && !isPointBased && jointResult?.resultType === "average"
//         //     ? (Number.isFinite(Number(backendJointAvg)) && backendJointAvg !== null
//         //         ? Number(backendJointAvg)
//         //         : displayTotal / (jointAverageDivisor || 1))
//         //     : gpaValue;

//         const spanTd = span > 1
//             ? { ...styles.td, lineHeight: 1.25 }
//             : { ...styles.td, height: `${rowH}px`, lineHeight: `${rowH - 2}px` };
//         const subTd = { ...styles.td, height: `${subH}px`, lineHeight: `${subH - 2}px` };
//         // একই শিক্ষার্থীর সারিগুলোর মাঝে হালকা ড্যাশ লাইন
//         const innerEdges = (r) => ({
//             ...(r > 0 ? { borderTop: `1px dashed ${C.borderSoft}` } : {}),
//             ...(r < span - 1 ? { borderBottom: `1px dashed ${C.borderSoft}` } : {}),
//         });

//         const renderFinalMark = (mi, edge) => {
//             const val = studentResult[`SubVal${mi + 1}`];
//             const failed = isBelowPass(val, passMarks[mi] ?? null);
//             const isZero = passMarks[mi] == null && isFilled(val) && Number(val) === 0;
//             const warn = failed || isZero;
//             return (
//                 <td key={mi} style={{
//                     ...subTd, ...edge,
//                     ...bg(failed ? failMark.bg : rowBg),
//                     color: failed ? failMark.fg : (isZero ? C.danger : C.text),
//                     fontWeight: span > 1 || warn ? 700 : 400,
//                     textDecoration: failed ? failMark.textDecoration : "none",
//                 }}>{num(val)}</td>
//             );
//         };

//         const renderSourceMark = (mi, k, edge) => {
//             const val = userJointMarks?.[mi]?.[k];
//             const filled = isFilled(val);
//             const failed = filled && isBelowPass(val, passMarks[mi] ?? null);
//             return (
//                 <td key={mi} style={{
//                     ...subTd, ...edge, ...bg(rowBg),
//                     fontSize: fs(12), fontWeight: 400,
//                     color: failed ? C.danger : (filled ? C.text : C.muted),
//                 }}>{filled ? num(val) : "–"}</td>
//             );
//         };

//         // প্রতি পরীক্ষার সারির নিজের মোট: যুক্ত পরীক্ষা = ওই সারির নম্বর যোগ, চূড়ান্ত সারি = বর্তমান পরীক্ষার মোট
//         const renderExamTotal = (r, edge) => {
//             const isFinal = r === span - 1;
//             let value = total;
//             if (!isFinal) {
//                 let sum = 0;
//                 let filledCount = 0;
//                 for (let mi = 0; mi < subjectCount; mi++) {
//                     if (subjectPassNumbers[mi] && isKerat(subjectPassNumbers[mi])) continue;
//                     const val = userJointMarks?.[mi]?.[r];
//                     if (!isFilled(val)) continue;
//                     const n = Number(val);
//                     if (!Number.isFinite(n)) continue;
//                     sum += n;
//                     filledCount++;
//                 }
//                 value = filledCount ? sum : null;
//             }
//             return (
//                 <td style={{
//                     ...subTd, ...edge, ...bg(isFinal ? C.primarySoft : rowBg),
//                     fontSize: fs(isFinal ? 13 : 12), fontWeight: isFinal ? 700 : 500,
//                     color: value == null ? C.muted : (isFinal ? C.primaryDark : C.text),
//                 }}>{value == null ? "–" : num(value)}</td>
//             );
//         };

//         const renderLabel = (r, edge) => {
//             const isFinal = r === span - 1;
//             return (
//                 <td title={jointRowLabels[r]} style={{
//                     ...subTd, ...edge, ...bg(isFinal ? C.primarySoft : rowBg),
//                     textAlign: "start", paddingInlineStart: "5px", textOverflow: "ellipsis",
//                     fontSize: fs(14), fontWeight: isFinal ? 700 : 500,
//                     color: isFinal ? C.primaryDark : C.muted,
//                 }}>{jointRowLabels[r]}</td>
//             );
//         };

//         const rowKey = studentResult.ID ?? globalIndex;

//         return <Fragment key={rowKey}>{Array.from({ length: span }).map((_, r) => {
//             const isFirst = r === 0;
//             const isFinal = r === span - 1;
//             const edge = span > 1 ? innerEdges(r) : {};
//             return (
//                 <tr key={`${rowKey}-${r}`} style={{ background: rowBg, height: `${subH}px` }}>
//                     {isFirst && showCol.sl && <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{num(getSerial(globalIndex))}</td>}
//                     {isFirst && showCol.admission && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>
//                             {renderAdmission(studentResult?.User?.Admission?.[0]?.AdmissionSerial)}
//                         </td>
//                     )}
//                     {isFirst && showCol.id && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>
//                             {num(studentResult?.User?.UserCode)}
//                         </td>
//                     )}
//                     {isFirst && showCol.name && renderNameCell(studentResult, rowBg, spanTd, span)}

//                     {hasJoint && renderLabel(r, edge)}

//                     {Array.from({ length: subjectCount }).map((__, mi) =>
//                         isFinal ? renderFinalMark(mi, edge) : renderSourceMark(mi, r, edge)
//                     )}

//                     {hasExamTotal && renderExamTotal(r, edge)}

//                     {isFirst && showCol.total && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(displayTotal)}</td>
//                     )}
//                     {isFirst && showCol.gpa && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(displayGpa.toFixed(2))}</td>
//                     )}
//                     {isFirst && showCol.grade && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(gradeBg), fontWeight: 700, fontSize: fs(13), color: gradeFg, whiteSpace: "normal" }}>
//                             {getDivisionName(studentResult.Division, lang)}
//                         </td>
//                     )}
//                     {isFirst && showCol.pos && (
//                         <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{renderPosition(studentResult)}</td>
//                     )}
//                 </tr>
//             );
//         })}</Fragment>;
//     };

//     const shortTh = { ...styles.th, height: `${SHORT_THEAD_H}px`, fontSize: fs(TH_FONT) };

//     const renderShortRow = (studentResult, globalIndex, rowH) => {
//         const shortTd = {
//             ...styles.td,
//             height: `${rowH}px`,
//             lineHeight: `${rowH - 2}px`,
//             fontSize: fs(CELL_FONT),
//         };
//         const zebra = globalIndex % 2 === 1;
//         const rowBg = zebra ? C.primaryFaint : "#fff";
//         const total = calcTotal(studentResult, subjectPassNumbers);
//         const avg = total / Number(conditionAverage?.AverageSubsonkha || 1);
//         const gpaValue = getGpaValue(studentResult, avg);
//         const gc = getGradeColor(studentResult, avg);
//         const divBg = gc.bg;
//         const divFg = gc.fg;
//         const fatherOpt = NAME_EXTRA_OPTIONS.find((o) => o.key === "father");
//         const fatherName = fatherOpt ? getExtraValue(studentResult, fatherOpt) : "";
//         const shortName = getStudentName(studentResult?.User, lang);
//         const shortAddr = getShortAddrText(studentResult);
//         const shortBase = Math.min(nameSize, 15);
//         // padding: শুরুতে ৬px + শেষে ৩px + বর্ডার
//         const shortTwoLine = !!twoLineMap.get(studentResult);

//         return (
//             <tr key={studentResult.ID ?? globalIndex} style={{ background: rowBg, height: `${rowH}px` }}>
//                 <td style={{ ...shortTd, ...bg(rowBg) }}>{num(studentResult?.User?.UserCode ?? "")}</td>
//                 <td style={{
//                     ...shortTd, ...bg(rowBg), textAlign: "start",
//                     paddingInlineStart: "6px", textOverflow: "ellipsis",
//                     // ✅ নামের সেটিং এখানেও প্রযোজ্য (সংক্ষিপ্ত মোডে সর্বোচ্চ ১৫px)
//                     fontSize: fs(Math.min(nameSize, 15)),
//                     fontWeight: nameFontWeight,
//                     ...(shortTwoLine ? { whiteSpace: "normal", lineHeight: "normal" } : {}),
//                 }}>
//                     {shortTwoLine
//                         ? renderTwoLineName(shortName, shortAddr, shortBase)
//                         : <>{shortName}{renderShortAddr(shortAddr, shortBase)}</>}
//                 </td>
//                 <td style={{
//                     ...shortTd, ...bg(rowBg), textAlign: "start",
//                     paddingInlineStart: "6px", textOverflow: "ellipsis",
//                 }}>{fatherName}</td>
//                 <td style={{ ...shortTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(gpaValue.toFixed(2))}</td>
//                 <td style={{ ...shortTd, ...bg(divBg), color: divFg, fontWeight: 700, textOverflow: "ellipsis" }}>
//                     {getDivisionName(studentResult.Division, lang)}
//                 </td>
//             </tr>
//         );
//     };

//     const renderShortTable = (rows, startIndex, rowHs) => (
//         <div style={{ width: `${SHORT_TABLE_W}px`, flexShrink: 0 }}>
//             <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
//                 <colgroup>
//                     <col style={{ width: `${SHORT_COL.id}px` }} />
//                     <col style={{ width: `${SHORT_NAME_W}px` }} />
//                     <col style={{ width: `${SHORT_NAME_W}px` }} />
//                     <col style={{ width: `${SHORT_COL.avg}px` }} />
//                     <col style={{ width: `${SHORT_COL.division}px` }} />
//                 </colgroup>
//                 <thead>
//                     <tr style={{ height: `${SHORT_THEAD_H}px` }}>
//                         <th style={shortTh}>{LABELS.studentId}</th>
//                         <th style={{ ...shortTh, textAlign: "start", paddingInlineStart: "6px" }}>{LABELS.name}</th>
//                         <th style={{ ...shortTh, textAlign: "start", paddingInlineStart: "6px" }}>{LABELS.father}</th>
//                         <th style={thStrong}>{LABELS.gpa}</th>
//                         <th style={thStrong}>{LABELS.grade}</th>
//                     </tr>
//                 </thead>
//                 <tbody>{rows.map((s, i) => renderShortRow(s, startIndex + i, rowHs[i] ?? SHORT_ROW_H))}</tbody>
//             </table>
//         </div>
//     );

//     const dateText = getToday();

//     const showHeaderOnPage = (pageIndex) => pageOptions.everyPageHeader || pageIndex === 0;
//     const showSignatureOnPage = (pageIndex) => pageOptions.everyPageSignature || pageIndex === pages.length - 1;

//     const renderPage = (pageIndex, students) => {
//         const offset = pages.slice(0, pageIndex).reduce((sum, chunk) => sum + chunk.length, 0);
//         const headerVisible = showHeaderOnPage(pageIndex);
//         const signatureVisible = showSignatureOnPage(pageIndex);
//         const info = pagesInfo[pageIndex] || { rowHs: [], perCol: 1 };

//         const signature = signatureVisible ? (
//             <SignatureSection
//                 C={C}
//                 fs={fs}
//                 dateText={dateText}
//                 dateLabel={t.date}
//                 PrincipalName={institutionInfo?.PrincipalName}
//                 principal={principal}
//                 najem={najem}
//                 NajemName={institutionInfo?.NajemName}
//             />
//         ) : null;

//         const pageFooter = (
//             <div style={{
//                 position: "absolute", left: 0, right: 0, bottom: "2px",
//                 textAlign: "center", fontSize: fs(10), color: C.muted,
//             }}>
//                 {t.page(num(pageIndex + 1), num(pages.length))}
//             </div>
//         );

//         if (isShort) {
//             const leftRows = students.slice(0, info.perCol);
//             const rightRows = students.slice(info.perCol);
//             return (
//                 <>
//                     {headerVisible && renderShortHeaderBlock()}
//                     <div style={{
//                         display: "flex", flexDirection: "row",
//                         alignItems: "flex-start", justifyContent: "space-between",
//                         gap: `${SHORT_COL_GAP}px`,
//                     }}>
//                         {renderShortTable(leftRows, offset, info.rowHs.slice(0, info.perCol))}
//                         {renderShortTable(rightRows, offset + leftRows.length, info.rowHs.slice(info.perCol))}
//                     </div>
//                     {signature}
//                     {pageFooter}
//                 </>
//             );
//         }

//         return (
//             <>
//                 {headerVisible && renderHeaderBlock()}
//                 <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
//                     {renderColGroup()}
//                     <thead>{renderColumnHeaderRow()}</thead>
//                     <tbody>{students.map((s, i) => renderRow(s, offset + i, info.rowHs[i] ?? ROW_H))}</tbody>
//                 </table>
//                 {signature}
//                 {pageFooter}
//             </>
//         );
//     };

//     const pageBox = {
//         position: "relative", width: `${PAGE_W}px`, height: `${PAGE_H}px`,
//         boxSizing: "border-box", overflow: "hidden", background: "#fff", margin: "0 auto",
//         fontFamily: SHEET_FONT,
//         // ভেতরে ৩px প্যাডিং — বাইরের বর্ডার অর্ধেক কেটে না যায়
//         padding: "3px",
//     };

//     const dynamicColumns = useMemo(
//         () => [
//             { key: "sl", label: labels?.SerialLabel ?? tUI.sl },
//             { key: "admission", label: labels?.AdmissionIDLabel ?? "সিট নং" },
//             { key: "id", label: labels?.StudentIDLabel ?? tUI.studentId },
//             { key: "name", label: labels?.StudentNameLabel ?? tUI.name },
//             { key: "total", label: labels?.TotalLabel ?? tUI.total },
//             {
//                 key: "gpa",
//                 label: gpaText.trim() || (gpaLabelMode === "gpa"
//                     ? (labels?.GPALabel ?? tUI.gpa)
//                     : (labels?.AverageLabel ?? tUI.average)),
//             },
//             { key: "grade", label: gradeText.trim() || (labels?.GradeLabel ?? tUI.grade) },
//             { key: "pos", label: labels?.PositionLabel ?? tUI.position },
//         ],
//         [labels, tUI, gpaLabelMode, gpaText, gradeText]
//     );

//     const toggleColumn = (key) => setVisibleColumns((p) => ({ ...p, [key]: !p[key] }));
//     const selectResultOption = (key) =>
//         setResultOptions(
//             Object.fromEntries(ORDERED_RESULT_KEYS.map((k) => [k, k === key]))
//         );
//     const setAllColumns = (value) =>
//         setVisibleColumns(Object.fromEntries(dynamicColumns.map((c) => [c.key, value])));

//     const togglePageOption = (key) =>
//         setPageOptions((p) => ({ ...p, [key]: !p[key] }));

//     const changeFontScale = (delta) => setFontScale((p) => clampFont(p + delta));
//     const resetFontScale = () => setFontScale(DEFAULT_FONT_SCALE);

//     const changeNameSize = (delta) => setNameSize((p) => clampNameSize(p + delta));
//     const resetNameSettings = () => {
//         setNameSize(DEFAULT_NAME_SIZE);
//         setNameWeight(DEFAULT_NAME_WEIGHT);
//     };

//     const renderSettingsPanels = () => (
//         <>
//             <LanguageSelector t={tUI} value={lang} onChange={setLang} />
//             <ColumnSelector
//                 t={tUI}
//                 num={numUI}
//                 value={visibleColumns}
//                 onToggle={toggleColumn}
//                 onSetAll={setAllColumns}
//                 columns={dynamicColumns}
//             />
//             <HeadingSettings
//                 t={tUI}
//                 mode={gpaLabelMode}
//                 onModeChange={setGpaLabelMode}
//                 gpaText={gpaText}
//                 onGpaText={setGpaText}
//                 gradeText={gradeText}
//                 onGradeText={setGradeText}
//             />
//             <NameSettings
//                 t={tUI}
//                 num={numUI}
//                 weight={nameWeight}
//                 onWeightChange={setNameWeight}
//                 size={nameSize}
//                 onSizeChange={changeNameSize}
//                 onReset={resetNameSettings}
//             />
//             <ShortAddressSettings
//                 t={tUI}
//                 show={showShortAddr}
//                 onToggle={() => setShowShortAddr((p) => !p)}
//                 bnType={bnAddrType}
//                 onBnTypeChange={setBnAddrType}
//             />
//             <ResultOptionsSelector t={tUI} value={resultOptions} onSelect={selectResultOption} />
//             <PageOptionsSettings
//                 t={tUI}
//                 value={pageOptions}
//                 onToggle={togglePageOption}
//             />
//             <FontSizeSettings
//                 t={tUI}
//                 num={numUI}
//                 value={fontScale}
//                 onChange={changeFontScale}
//                 onReset={resetFontScale}
//             />
//             <PrintSettings
//                 t={tUI}
//                 colorMode={colorMode}
//                 onColorChange={setColorMode}
//                 paperSize={paperSize}
//                 onPaperChange={setPaperSize}
//                 orientation={orientation}
//                 onOrientationChange={setOrientation}
//             />
//         </>
//     );

//     return (
//         <div className="flex items-start w-full">
//             <aside
//                 className="hidden lg:flex flex-col w-[300px] shrink-0 bg-white border-r border-slate-200 sticky top-0 print:hidden"
//                 style={{ height: "calc(100vh - 100px)", overflow: "hidden" }}
//             >
//                 <div className="p-5 border-b border-slate-100 shrink-0">
//                     <div className="flex items-center gap-2 mb-1">
//                         <div className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center">
//                             <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                             </svg>
//                         </div>
//                         <h2 className="text-sm font-bold text-slate-800">{tUI.settings}</h2>
//                     </div>
//                     <p className="text-xs text-slate-400">{tUI.settingsSub}</p>
//                 </div>

//                 <div className="flex-1 overflow-y-auto p-5 space-y-4">
//                     {renderSettingsPanels()}
//                 </div>

//                 <div className="p-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
//                     <p className="text-[10px] text-slate-400 text-center">{tUI.footer}</p>
//                 </div>
//             </aside>

//             <div className="flex-1 min-w-0 w-full">
//                 <div className="lg:hidden p-4 pb-0 print:hidden">
//                     <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
//                         {renderSettingsPanels()}
//                     </div>
//                 </div>

//                 <div
//                     className="result-sheet-wrapper w-full overflow-x-hidden"
//                     style={{ height: "700px", overflowY: "auto" }}
//                 >
//                     <div className="no-print p-4">
//                         <ScaledPreview designWidth={PAGE_W} key={`${paperSize}-${orientation}`}>
//                             {pages.map((students, pageIndex) => (
//                                 <div key={pageIndex} dir={dir} style={{
//                                     ...pageBox,
//                                     boxShadow: "0 1px 6px rgba(15,23,42,0.18)",
//                                     marginBottom: "24px",
//                                 }}>
//                                     {renderPage(pageIndex, students)}
//                                 </div>
//                             ))}
//                         </ScaledPreview>
//                     </div>
//                 </div>
//             </div>

//             {/* ── প্রিন্ট পোর্টাল ──
//                 print-sheet     = পুরো কাগজের মাপ (mm), ভেতরে PRINT_MARGIN_MM প্যাডিং
//                 print-page-outer = printable এলাকা (স্কেলড ডিজাইনের বক্স)
//                 ডিজাইন = printable এলাকার ভেতরে, কাগজের ঠিক মাঝখানে           */}
//             {createPortal(
//                 <div className="print-portal">
//                     {pages.map((students, pageIndex) => (
//                         <div
//                             key={pageIndex}
//                             className="print-sheet"
//                             style={{
//                                 width: `${pageDims.sheetWmm}mm`,
//                                 // ০.৬mm কম — rounding এ যেন বাড়তি ফাঁকা পেজ না আসে
//                                 height: `${pageDims.sheetHmm - 0.6}mm`,
//                                 padding: `${PRINT_MARGIN_MM}mm`,
//                                 margin: "0 auto",
//                                 boxSizing: "border-box",
//                                 overflow: "hidden",
//                                 display: "flex",
//                                 alignItems: "flex-start",
//                                 justifyContent: "center",
//                                 pageBreakAfter: pageIndex < pages.length - 1 ? "always" : "auto",
//                                 breakAfter: pageIndex < pages.length - 1 ? "page" : "auto",
//                                 pageBreakInside: "avoid",
//                                 breakInside: "avoid",
//                             }}
//                         >
//                             <div
//                                 className="print-page-outer"
//                                 style={{
//                                     width: `${pageDims.outW}px`,
//                                     height: `${pageDims.outH}px`,
//                                     flexShrink: 0,
//                                     overflow: "hidden",
//                                     padding: 0,
//                                     margin: 0,
//                                     boxSizing: "border-box",
//                                 }}
//                             >
//                                 <div dir={dir} style={{
//                                     ...pageBox,
//                                     margin: 0,
//                                     transform: `scale(${pageDims.scale})`,
//                                     transformOrigin: "top left",
//                                     width: `${PAGE_W}px`,
//                                     height: `${PAGE_H}px`,
//                                 }}>
//                                     {renderPage(pageIndex, students)}
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>,
//                 document.body
//             )}

//             <style>{`
//         .print-portal { display: none; }
//         .print-portal, .print-portal * { font-family: ${SHEET_FONT}; }

//         @media print {
//           /* @page মার্জিন ০ — নিরাপদ মার্জিন আমরা নিজেরাই .print-sheet এর padding দিয়ে দিয়েছি */
//           @page { size: ${pageDims.pageCss}; margin: 0 !important; }

//           html, body {
//             margin: 0 !important; padding: 0 !important;
//             width: auto !important;
//             height: auto !important; overflow: visible !important;
//             background: #fff !important;
//           }
//           * {
//             -webkit-print-color-adjust: exact !important;
//             print-color-adjust: exact !important;
//             box-sizing: border-box !important;
//           }
//           body > *:not(.print-portal) { display: none !important; }
//           .print-portal {
//             display: block !important;
//             width: 100% !important;
//             margin: 0 !important;
//             padding: 0 !important;
//           }
//           .print-sheet {
//             display: flex !important;
//             margin: 0 auto !important;
//             overflow: hidden !important;
//             page-break-after: always;
//             break-after: page;
//             page-break-inside: avoid;
//             break-inside: avoid;
//           }
//           .print-sheet:last-child {
//             page-break-after: auto;
//             break-after: auto;
//           }
//           .print-page-outer {
//             display: block !important;
//             margin: 0 !important;
//             padding: 0 !important;
//             overflow: hidden !important;
//           }
//           tr, td, th { page-break-inside: avoid !important; break-inside: avoid !important; }
//           .signature-section { page-break-inside: avoid !important; break-inside: avoid !important; }
//           table { border-collapse: collapse !important; }
//         }
//       `}</style>
//         </div>
//     );
// }

// /* ═══════════════════════════════════════════════════════════
//    SIDEBAR SUB-COMPONENTS
//    ═══════════════════════════════════════════════════════════ */
// const SegmentedControl = ({ label, options, value, onChange }) => (
//     <div>
//         <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{label}</p>
//         <div className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-lg bg-slate-100">
//             {options.map((opt) => {
//                 const active = value === opt.key;
//                 return (
//                     <button key={opt.key} type="button" onClick={() => onChange(opt.key)}
//                         className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-all ${active
//                             ? "bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-200"
//                             : "text-slate-500 hover:text-slate-700"
//                             }`}>{opt.label}</button>
//                 );
//             })}
//         </div>
//     </div>
// );

// const LanguageSelector = ({ t, value, onChange }) => (
//     <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
//         <SegmentedControl label={t.printLanguage} options={LANGUAGE_OPTIONS} value={value} onChange={onChange} />
//         <p className="text-[10px] text-slate-400 leading-snug">{t.printLanguageNote}</p>
//     </div>
// );

// const FontSizeSettings = ({ t, num, value, onChange, onReset }) => {
//     const btnCls =
//         "w-10 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold " +
//         "hover:bg-emerald-50 hover:border-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed " +
//         "transition-colors flex items-center justify-center select-none";
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
//             <div className="flex items-center justify-between">
//                 <p className="text-xs font-bold text-slate-700 leading-tight">{t.fontSize}</p>
//                 {value !== DEFAULT_FONT_SCALE && (
//                     <button type="button" onClick={onReset}
//                         className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
//                         {t.fontReset}
//                     </button>
//                 )}
//             </div>
//             <div className="flex items-center gap-2">
//                 <button type="button" className={btnCls}
//                     disabled={value <= FONT_SCALE_MIN}
//                     onClick={() => onChange(-FONT_SCALE_STEP)} title="A−">
//                     <span className="text-[11px]">A</span><span className="text-xs">−</span>
//                 </button>
//                 <div className="flex-1 text-center text-sm font-bold text-emerald-700 bg-white border border-slate-200 rounded-lg py-1">
//                     {num(value)}%
//                 </div>
//                 <button type="button" className={btnCls}
//                     disabled={value >= FONT_SCALE_MAX}
//                     onClick={() => onChange(FONT_SCALE_STEP)} title="A+">
//                     <span className="text-base">A</span><span className="text-xs">+</span>
//                 </button>
//             </div>
//             <p className="text-[10px] text-slate-400 leading-snug">{t.fontSizeNote}</p>
//         </div>
//     );
// };

// // ✅ শিক্ষার্থীর নামের সেটিং: বোল্ড/নরমাল + ফন্ট সাইজ
// const NameSettings = ({ t, num, weight, onWeightChange, size, onSizeChange, onReset }) => {
//     const btnCls =
//         "w-10 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold " +
//         "hover:bg-emerald-50 hover:border-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed " +
//         "transition-colors flex items-center justify-center select-none";
//     const options = [
//         { key: "bold", label: t.nameBoldOpt },
//         { key: "normal", label: t.nameNormalOpt },
//     ];
//     const isChanged = size !== DEFAULT_NAME_SIZE || weight !== DEFAULT_NAME_WEIGHT;
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
//             <div className="flex items-center justify-between">
//                 <p className="text-xs font-bold text-slate-700 leading-tight">{t.nameSettings}</p>
//                 {isChanged && (
//                     <button type="button" onClick={onReset}
//                         className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
//                         {t.nameReset}
//                     </button>
//                 )}
//             </div>

//             <SegmentedControl label={t.nameWeightLabel} options={options} value={weight} onChange={onWeightChange} />

//             <div>
//                 <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.nameSizeLabel}</p>
//                 <div className="flex items-center gap-2">
//                     <button type="button" className={btnCls}
//                         disabled={size <= NAME_SIZE_MIN}
//                         onClick={() => onSizeChange(-NAME_SIZE_STEP)} title="A−">
//                         <span className="text-[11px]">A</span><span className="text-xs">−</span>
//                     </button>
//                     <div className="flex-1 text-center text-sm font-bold text-emerald-700 bg-white border border-slate-200 rounded-lg py-1">
//                         {num(size)}px
//                     </div>
//                     <button type="button" className={btnCls}
//                         disabled={size >= NAME_SIZE_MAX}
//                         onClick={() => onSizeChange(NAME_SIZE_STEP)} title="A+">
//                         <span className="text-base">A</span><span className="text-xs">+</span>
//                     </button>
//                 </div>
//             </div>

//             <p className="text-[10px] text-slate-400 leading-snug">{t.nameSettingsNote}</p>
//         </div>
//     );
// };

// // ✅ শর্ট ঠিকানা: দেখাবে কি না + বাংলায় স্থায়ী/বর্তমান থানা
// const ShortAddressSettings = ({ t, show, onToggle, bnType, onBnTypeChange }) => {
//     const options = [
//         { key: "permanent", label: t.permanentOpt },
//         { key: "transient", label: t.transientOpt },
//     ];
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
//             <p className="text-xs font-bold text-slate-700 leading-tight">{t.shortAddrTitle}</p>

//             <label className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${show
//                 ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
//                 : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
//                 }`}>
//                 <input type="checkbox" checked={show} onChange={onToggle}
//                     className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
//                 <span>{t.shortAddrShow}</span>
//             </label>

//             {/* বাংলা ঠিকানার ধরন — শুধু চালু থাকলে দেখাবে; English/Arabic এ এর প্রভাব নেই */}
//             {show && (
//                 <SegmentedControl label={t.bnAddrTypeLabel} options={options} value={bnType} onChange={onBnTypeChange} />
//             )}

//             <p className="text-[10px] text-slate-400 leading-snug">{t.shortAddrNote}</p>
//         </div>
//     );
// };

// const HeadingSettings = ({ t, mode, onModeChange, gpaText, onGpaText, gradeText, onGradeText }) => {
//     const options = [
//         { key: "avg", label: t.avgOpt },
//         { key: "gpa", label: t.gpaOpt },
//     ];
//     const inputCls =
//         "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 " +
//         "placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300";
//     const hasCustom = gpaText.trim() !== "" || gradeText.trim() !== "";
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
//             <div className="flex items-center justify-between">
//                 <p className="text-xs font-bold text-slate-700 leading-tight">{t.headingTitle}</p>
//                 {hasCustom && (
//                     <button type="button" onClick={() => { onGpaText(""); onGradeText(""); }}
//                         className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
//                         {t.resetHeading}
//                     </button>
//                 )}
//             </div>

//             <SegmentedControl label={t.gpaLabelTitle} options={options} value={mode} onChange={onModeChange} />

//             <div>
//                 <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.gpaTextLabel}</p>
//                 <input type="text" value={gpaText} onChange={(e) => onGpaText(e.target.value)}
//                     placeholder={t.gpaTextPlaceholder} maxLength={30} className={inputCls} />
//             </div>

//             <div>
//                 <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.gradeTextLabel}</p>
//                 <input type="text" value={gradeText} onChange={(e) => onGradeText(e.target.value)}
//                     placeholder={t.gradeTextPlaceholder} maxLength={30} className={inputCls} />
//             </div>

//             <p className="text-[10px] text-slate-400 leading-snug">{t.headingNote}</p>
//         </div>
//     );
// };

// const PageOptionsSettings = ({ t, value, onToggle }) => {
//     const items = [
//         { key: "everyPageHeader", label: t.everyPageHeader },
//         { key: "everyPageSignature", label: t.everyPageSignature },
//     ];
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
//             <p className="text-xs font-bold text-slate-700 leading-tight">{t.pageOptions}</p>
//             <div className="grid grid-cols-1 gap-1.5">
//                 {items.map((item) => {
//                     const checked = !!value[item.key];
//                     return (
//                         <label key={item.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
//                             ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
//                             : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
//                             }`}>
//                             <input type="checkbox" checked={checked} onChange={() => onToggle(item.key)}
//                                 className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
//                             <span>{item.label}</span>
//                         </label>
//                     );
//                 })}
//             </div>
//             <p className="text-[10px] text-slate-400 leading-snug">{t.pageOptionsNote}</p>
//         </div>
//     );
// };

// const PrintSettings = ({
//     t, colorMode, onColorChange, paperSize, onPaperChange, orientation, onOrientationChange,
// }) => {
//     const orientationOptions = [
//         { key: "landscape", label: t.landscapeOpt },
//         { key: "portrait", label: t.portraitOpt },
//     ];
//     const colorOptions = [
//         { key: "color", label: t.colorOpt },
//         { key: "bw", label: t.bwOpt },
//     ];
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
//             <div className="flex items-center justify-between">
//                 <p className="text-xs font-bold text-slate-700 leading-tight">{t.printSetting}</p>
//                 <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-md px-1.5 py-0.5">
//                     {paperSize} {orientation === "portrait" ? t.portraitOpt : t.landscapeOpt}
//                 </span>
//             </div>

//             <SegmentedControl label={t.paperSize} options={PAPER_OPTIONS} value={paperSize} onChange={onPaperChange} />
//             <SegmentedControl label={t.orientation} options={orientationOptions} value={orientation} onChange={onOrientationChange} />

//             <p className="text-[10px] text-slate-400 leading-snug">{t.printNote}</p>

//             <SegmentedControl label={t.color} options={colorOptions} value={colorMode} onChange={onColorChange} />
//             <p className="text-[10px] text-slate-400 leading-snug">{t.bwNote}</p>
//         </div>
//     );
// };

// const ResultOptionsSelector = ({ t, value, onSelect }) => {
//     const groupName = useId();
//     const list = [
//         { key: "idSerial", label: t.idSerial },
//         { key: "byDivision", label: t.byDivision },
//         { key: "byNumber", label: t.byNumber },
//         { key: "short", label: t.short },
//     ];
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
//             <p className="text-xs font-bold text-slate-700 leading-tight">{t.result}</p>
//             <p className="text-[10px] text-slate-400 leading-tight mt-0.5 mb-2">{t.resultSub}</p>
//             <div role="radiogroup" className="grid grid-cols-1 gap-1.5">
//                 {list.map((opt) => {
//                     const checked = !!value[opt.key];
//                     return (
//                         <label key={opt.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
//                             ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
//                             : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
//                             }`}>
//                             <input type="radio" name={`resultOption-${groupName}`} value={opt.key}
//                                 checked={checked} onChange={() => onSelect(opt.key)}
//                                 className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
//                             <span>{opt.label}</span>
//                         </label>
//                     );
//                 })}
//             </div>
//         </div>
//     );
// };

// const ColumnSelector = ({ t, num, value, onToggle, onSetAll, columns = RESULT_COLUMNS }) => {
//     const checkedCount = columns.filter((c) => value[c.key]).length;
//     return (
//         <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
//             <div className="flex items-center justify-between mb-2">
//                 <div>
//                     <p className="text-xs font-bold text-slate-700 leading-tight">{t.columnSelect}</p>
//                     <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
//                         {t.selectedCount(num(checkedCount), num(columns.length))}
//                     </p>
//                 </div>
//                 <div className="flex items-center gap-1">
//                     <button type="button" onClick={() => onSetAll(true)}
//                         className="px-2 py-1 rounded-md text-[10px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100">
//                         {t.all}
//                     </button>
//                     <button type="button" onClick={() => onSetAll(false)}
//                         className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
//                         {t.none}
//                     </button>
//                 </div>
//             </div>
//             <div className="grid grid-cols-2 gap-1.5">
//                 {columns.map((col) => {
//                     const checked = !!value[col.key];
//                     return (
//                         <label key={col.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
//                             ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
//                             : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
//                             }`}>
//                             <input type="checkbox" checked={checked} onChange={() => onToggle(col.key)}
//                                 className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
//                             <span className="truncate">{col.label}</span>
//                         </label>
//                     );
//                 })}
//             </div>
//         </div>
//     );
// };

/* ======================================================================
   ⛔ পুরনো StudentResultSheet.jsx (ব্যাকআপ — কমেন্ট করা, চালু নেই)
   যৌথ "সমন্বিত গড়" এ গড় = সব পরীক্ষার মোট ÷ বিষয় সংখ্যা দেখাত (২২৫.৮৮)।
   ====================================================================== */
import { Fragment, useMemo, useState, useEffect, useId, useRef, useImperativeHandle } from "react";
import { createPortal } from "react-dom";
import { useGetInstitutionInfoQuery } from "../../../features/settings/settingsQuerySlice";
import bnBijoy2Unicode, { convertOnLanguageChange } from "../../../utils/conveter";
import { Buffer } from "buffer";
import ScaledPreview from "../../../components/ScaledPreview";
import useTrimmedImage from "../../../utils/useTrimmedImage";

/* ═══════════════════════════════════════════════════════════
   LANGUAGE
   ═══════════════════════════════════════════════════════════ */
export const LANGUAGE_OPTIONS = [
    { key: "bn", label: "বাংলা" },
    { key: "en", label: "English" },
    { key: "ar", label: "العربية" },
];
export const DEFAULT_LANGUAGE = "bn";

export const TRANSLATIONS = {
    bn: {
        settings: "সেটিং",
        settingsSub: "রিপোর্টের কলাম ও প্রিন্ট অপশন",
        footer: "© Result Report Generator",
        language: "ভাষা",
        printLanguage: "প্রিন্টের ভাষা",
        printLanguageNote: "শুধু প্রিভিউ ও প্রিন্টের ভাষা বদলাবে।",
        columnSelect: "কলাম নির্বাচন",
        selectedCount: (c, n) => `${c}/${n} টি নির্বাচিত`,
        all: "সব",
        none: "কিছুই না",
        result: "ফলাফল",
        resultSub: "ফলাফল প্রদর্শনের ধরন নির্বাচন করুন",
        printSetting: "প্রিন্ট সেটিং",
        paperSize: "পেপার সাইজ",
        orientation: "ওরিয়েন্টেশন",
        landscapeOpt: "ল্যান্ডস্কেপ",
        portraitOpt: "পোর্ট্রেট",
        printNote: "প্রিন্ট ডায়ালগে Margins = None এবং Scale = Default/১০০% রাখুন। প্রিন্টারের \"Fit to page\" বন্ধ রাখুন — চারপাশে নিরাপদ মার্জিন অটো থাকবে।",
        color: "রঙ",
        bwNote: "সাদা কালো মোডেও গ্রেড কলামের রঙ এবং স্থান কলামের রঙ থাকবে।",
        colorOpt: "রঙিন",
        bwOpt: "সাদা কালো",
        idSerial: "আইডি সিরিয়ালে",
        byDivision: "বিভাগ অনুসারে",
        byNumber: "নাম্বার অনুসারে",
        short: "সংক্ষিপ্ত",
        headingTitle: "কলামের হেডিং",
        headingNote: "ফাঁকা রাখলে ডিফল্ট নাম ব্যবহার হবে। লিখলে সব ভাষায় এই নামই দেখাবে। শুধু হেডিং বদলাবে, মান একই থাকবে।",
        gpaLabelTitle: "গড়/জিপিএ কলাম",
        gpaOpt: "জিপিএ",
        avgOpt: "গড়",
        gpaTextLabel: "গড়/জিপিএ কলামের নাম (নিজে লিখুন)",
        gpaTextPlaceholder: "যেমন: গড় নম্বর",
        gradeTextLabel: "গ্রেড কলামের নাম (নিজে লিখুন)",
        gradeTextPlaceholder: "যেমন: গ্রেড / বিভাগ",
        resetHeading: "ডিফল্টে ফিরুন",
        nameSettings: "শিক্ষার্থীর নামের সেটিং",
        nameWeightLabel: "লেখার ধরন",
        nameBoldOpt: "বোল্ড",
        nameNormalOpt: "নরমাল",
        nameSizeLabel: "নামের ফন্ট সাইজ",
        nameSettingsNote: "শুধু শিক্ষার্থীর নামের লেখা বদলাবে (প্রিভিউ ও প্রিন্টে)। পিতার নাম/ঠিকানা সহ দেখালে নামের সাইজ সর্বোচ্চ একটি সীমা পর্যন্ত বাড়বে, যাতে দুই লাইনে আঁটে।",
        nameReset: "ডিফল্টে ফিরুন",
        shortAddrTitle: "শর্ট ঠিকানা (নামের পরে)",
        shortAddrShow: "নামের পরে শর্ট ঠিকানা দেখাও",
        bnAddrTypeLabel: "বাংলায় কোন ঠিকানার থানা",
        permanentOpt: "স্থায়ী",
        transientOpt: "বর্তমান",
        shortAddrNote: "প্রিন্টের ভাষা অনুযায়ী অটো বসবে — বাংলা: থানার নাম (স্থায়ী/বর্তমান), English: EnglishShortAdd, العربية: ArabicShortAdd।",
        sl: "ক্রমিক",
        admission: "সিট নং",
        studentId: "আইডি",
        name: "শিক্ষার্থীর নাম",
        father: "পিতার নাম",
        mother: "মাতার নাম",
        address: "ঠিকানা",
        total: "মোট",
        gpa: "জিপিএ",
        grade: "গ্রেড",
        position: "স্থান",
        present: "উপস্থিত",
        absent: "অনুপস্থিত",
        workDays: "মোট কর্মদিবস",
        highestMark: "সর্বোচ্চ নম্বর",
        average: "গড়",
        totalExaminees: "মোট পরীক্ষার্থী",
        subjectsTitle: (n, top, prod) => `মোট বিষয় ${n}টি পূর্ণমান ${top} × ${n} = ${prod}`,
        resultTitle: "ফলাফল (নম্বরপত্র)",
        classLabel: "শ্রেণি/জামাত",
        page: (a, b) => `পৃষ্ঠা ${a} / ${b}`,
        date: "তারিখ",
        divisionFallback: "বিভাগ",
        subjectFallback: "বিষয়",
        jointMethods: { average: "সমন্বিত গড় পদ্ধতি", percentage: "শতকরা হার পদ্ধতি" },
        jointLegend: (method, exams) => `যৌথ ফলাফল${method ? ` (${method})` : ""}: ${exams}`,
        jointExamCol: "পরীক্ষা",
        jointExamTotalCol: "পরীক্ষার মোট",
        jointFinal: "চূড়ান্ত",
        pageOptions: "পেজ অপশন",
        everyPageHeader: "প্রতি পেজে হেডার দেখাও",
        everyPageSignature: "প্রতি পেজে সিগনেচার দেখাও",
        showHighestMark: "প্রতি বিষয়ের সর্বোচ্চ নম্বর দেখাও",
        pageOptionsNote: "বন্ধ থাকলে শুধু প্রথম পেজে হেডার ও শেষ পেজে সিগনেচার থাকবে। ফাঁকা জায়গায় অটো বেশি সারি বসবে।",
        fontSize: "ফন্ট সাইজ",
        fontSizeNote: "প্রিভিউ ও প্রিন্টের সব লেখা একসাথে ছোট/বড় হবে।",
        fontReset: "১০০%-এ ফিরুন",
        signSize: "স্বাক্ষরের মাপ",
        signSizeNote: "স্বাক্ষর ছোট/বড় হবে, দরকার হলে পেজে সারি কমে নতুন পেজ হবে।",
    },
    en: {
        totalExaminees: "Total Examinees",
        sl: "SL",
        admission: "Seat No",
        studentId: "ID",
        name: "Student Name",
        father: "Father's Name",
        mother: "Mother's Name",
        address: "Address",
        total: "Total",
        gpa: "GPA",
        grade: "Grade",
        position: "Pos.",
        present: "Present",
        absent: "Absent",
        workDays: "Working Days",
        highestMark: "Highest Marks",
        average: "Avg.",
        subjectsTitle: (n, top, prod) => `Total ${n} subjects, full marks ${top} × ${n} = ${prod}`,
        resultTitle: "Result (Mark Sheet)",
        classLabel: "Class",
        page: (a, b) => `Page ${a} / ${b}`,
        date: "Date",
        divisionFallback: "Division",
        subjectFallback: "Subject",
        jointMethods: { average: "Combined average method", percentage: "Percentage method" },
        jointLegend: (method, exams) => `Joint result${method ? ` (${method})` : ""}: ${exams}`,
        jointExamCol: "Exam",
        jointExamTotalCol: "Exam Total",
        jointFinal: "Final",
    },
    ar: {
        totalExaminees: "إجمالي الممتحنين",
        sl: "م",
        admission: "رقم الجلوس",
        studentId: "الهوية",
        name: "اسم الطالب",
        father: "اسم الأب",
        mother: "اسم الأم",
        address: "العنوان",
        total: "المجموع",
        gpa: "المعدل",
        grade: "التقدير",
        position: "الترتيب",
        present: "الحضور",
        absent: "الغياب",
        workDays: "أيام الدوام",
        highestMark: "أعلى درجة",
        average: "المتوسط",
        subjectsTitle: (n, top, prod) => `إجمالي المواد ${n}، الدرجة الكاملة ${top} × ${n} = ${prod}`,
        resultTitle: "النتيجة (كشف الدرجات)",
        classLabel: "الصف",
        page: (a, b) => `صفحة ${a} / ${b}`,
        date: "التاريخ",
        divisionFallback: "القسم",
        subjectFallback: "المادة",
        jointMethods: { average: "طريقة المتوسط المجمع", percentage: "طريقة النسبة المئوية" },
        jointLegend: (method, exams) => `نتيجة مشتركة${method ? ` (${method})` : ""}: ${exams}`,
        jointExamCol: "الامتحان",
        jointExamTotalCol: "مجموع الامتحان",
        jointFinal: "النهائي",
    },
};

const ARABIC_INDIC = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export const makeNum = (lang) => (v) => {
    if (v === undefined || v === null) return "";
    const s = String(v);
    if (lang === "bn") return bnBijoy2Unicode(s);
    if (lang === "ar") return s.replace(/\d/g, (d) => ARABIC_INDIC[Number(d)]);
    return s;
};

/* ═══════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════ */
const getFirstValue = (...values) =>
    values.find((value) => value !== undefined && value !== null && value !== "");

const pickText = (...values) => {
    const found = values.find((v) => typeof v === "string" && v.trim() !== "");
    return found ? found.trim() : "";
};

const pickByLang = (lang, bnVal, enVal, arVal) => {
    if (lang === "ar") return pickText(arVal, bnVal, enVal);
    if (lang === "en") return pickText(enVal, bnVal, arVal);
    return pickText(bnVal, enVal, arVal);
};

export const getInstitutionName = (info, lang) => {
    if (!info) return "";
    return pickByLang(lang, info.InstitutionName, info.EngInstitutionName, info.AraInstitutionName);
};

export const getInstitutionAddress = (info, lang) => {
    if (!info) return "";
    return pickByLang(lang, info.Address, info.EngAddress, info.AraAddress);
};

export const getDivisionName = (division, lang) => {
    if (!division) return "";
    return pickByLang(lang, division.DivisionNames, division.DivisionEnglishs, division.DivisionArabics);
};

export const getStudentName = (user, lang) => {
    if (!user) return "";
    // studentEnglishName backend থেকে object (Student_EnglishName) আসে; পুরনো ডাটায় string হলেও চলবে
    const en = typeof user.studentEnglishName === "string"
        ? user.studentEnglishName
        : user.studentEnglishName?.EnglishName;
    return pickByLang(lang, user.UserName, en, user.studentArabicName?.ArabicName);
};

// ✅ নামের পরে শর্ট ঠিকানা
//    ar → Student_ArabicName.ArabicShortAdd
//    en → Student_EnglishName.EnglishShortAdd
//    bn → permanentPoliceStation / transientPoliceStation এর PoliceStationName (সেটিং অনুযায়ী)
//    অন্য ভাষার ঠিকানায় fallback করা হয়নি — যাতে এক লাইনে দুই স্ক্রিপ্ট না মেশে
export const getShortAddress = (user, lang, bnType) => {
    if (!user) return "";
    if (lang === "ar") return pickText(user.studentArabicName?.ArabicShortAdd);
    if (lang === "en") return pickText(user.studentEnglishName?.EnglishShortAdd);
    const perm = user.permanentPoliceStation?.PoliceStationName;
    const trans = user.transientPoliceStation?.PoliceStationName;
    // নির্বাচিত ধরন ফাঁকা থাকলে অন্যটা দেখাবে
    return bnType === "transient" ? pickText(trans, perm) : pickText(perm, trans);
};

export const getSessionName = (session, lang) => {
    if (!session) return "";
    return pickByLang(lang, session.SessionName, session.SessionEngName, session.SessionAraName);
};

export const getExamName = (exam, lang) => {
    if (!exam) return "";
    return pickByLang(lang, exam.ExamName, exam.ExamEngName, exam.ExamAraName);
};

export const getClassName = (subClass, lang) => {
    if (!subClass) return "";
    return pickByLang(lang, subClass.SubClass, subClass.SubClassEng, subClass.SubClassAra);
};

export const getSubjectLabel = (subject, lang, fallbackPrefix) => {
    const bnName = getFirstValue(subject.SubjectName, subject.Subject?.SubjectName);
    const enName = getFirstValue(subject.EngSubjectName, subject.Subject?.EngSubjectName);
    const arName = getFirstValue(subject.ArabicSubject, subject.Subject?.ArabicSubject);

    const picked = pickByLang(lang, bnName, enName, arName);
    return picked || `${fallbackPrefix} ${subject.SubjectSL}`;
};

const getByPath = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

export const getExtraValue = (studentResult, option) => {
    for (const path of option.paths) {
        const v = getByPath(studentResult, path);
        if ((typeof v === "string" || typeof v === "number") && String(v).trim() !== "") {
            return String(v).trim();
        }
    }
    return "";
};

export const isFilled = (v) => v !== undefined && v !== null && v !== "";

/* ═══════════════════════════════════════════════════════════
   PASS NUMBER
   ═══════════════════════════════════════════════════════════ */
const PASS_FIELDS = [
    "PassNumber", "SubjectPassNumber", "PassMark", "PassMarks",
    "PassNo", "Pass", "SubjectPass", "MinNumber",
];

export const getPassMark = (subject) => {
    for (const f of PASS_FIELDS) {
        const v = getFirstValue(subject?.[f], subject?.Subject?.[f]);
        if (v !== undefined) {
            const n = Number(v);
            if (Number.isFinite(n)) return n;
        }
    }
    return null;
};

export const isBelowPass = (val, passMark) => {
    if (passMark === null || !isFilled(val) || String(val).trim() === "") return false;
    const n = Number(val);
    if (!Number.isFinite(n)) return false;
    return n < passMark;
};

/* ═══════════════════════════════════════════════════════════
   KERAT ACTION
   ═══════════════════════════════════════════════════════════ */
const isKerat = (subject) => {
    const v = subject?.KeratAction;
    return v === true || v === 1 || v === "1" || v === "true";
};

const calcTotal = (studentResult, subjects) => {
    if (!Array.isArray(subjects) || subjects.length === 0) {
        const n = Number(studentResult?.Total);
        return Number.isFinite(n) ? n : 0;
    }
    let sum = 0;
    subjects.forEach((s, i) => {
        if (isKerat(s)) return;
        const n = Number(studentResult?.[`SubVal${i + 1}`]);
        if (Number.isFinite(n)) sum += n;
    });
    return sum;
};

// ✅ যৌথ ফলাফল: সব পরীক্ষার সারির নম্বর যোগ করে মোট (চূড়ান্ত সারি + যুক্ত পরীক্ষাগুলো)
const calcJointTotal = (studentResult, subjects, jointResult) => {
    const base = calcTotal(studentResult, subjects);
    const userMarks = jointResult?.marks?.[studentResult?.UserID];
    if (!Array.isArray(userMarks)) return base;
    let sum = base;
    userMarks.forEach((examMarks, i) => {
        if (Array.isArray(subjects) && subjects[i] && isKerat(subjects[i])) return;
        (examMarks || []).forEach((v) => {
            const n = Number(v);
            if (v !== null && v !== undefined && v !== "" && Number.isFinite(n)) sum += n;
        });
    });
    return sum;
};

/* ═══════════════════════════════════════════════════════════
   GPA (ExamType === 4) — GPA1, GPA2 ... এর গড়
   কোনো মূল বিষয়ে GPA 0 বা TotalFailCount > 0 (ফেল) হলে জিপিএ 0.00
   ঐচ্ছিক বিষয় (MeariAction 4): backend এ GPA আগেই AboveGPA বাদ দিয়ে রাখা,
   তাই যোগফলে যোগ হবে কিন্তু বিষয় হিসেবে গোনা হবে না, আর 0 হলে ফেল না।
   ভাগ হবে AverageSubsonkha দিয়ে (backend এর averageGPA এর মতো)।
   ═══════════════════════════════════════════════════════════ */
const calcGpa = (studentResult, subjects, subjectCount, averageSubsonkha) => {
    const n = subjectCount > 0 ? subjectCount : (Array.isArray(subjects) ? subjects.length : 0);
    if (!n) return 0;

    let sum = 0;
    let counted = 0;
    // TotalFailCount > 0 (backend এ পাশ নম্বরের নিচে) হলেও ফেল → 0.00
    let failed = Number(studentResult?.TotalFailCount) > 0;

    for (let i = 0; i < n; i++) {
        const subject = Array.isArray(subjects) ? subjects[i] : null;
        if (subject && isKerat(subject)) continue;
        const g = Number(studentResult?.[`GPA${i + 1}`]);
        const v = Number.isFinite(g) ? g : 0;
        sum += v;
        if (Number(subject?.MeariAction) === 4) continue;
        if (v <= 0) failed = true;
        counted += 1;
    }

    if (!counted || failed) return 0;
    const divisor = Number(averageSubsonkha) > 0 ? Number(averageSubsonkha) : counted;
    // ঐচ্ছিক বিষয়ের GPA যোগ হয়ে গড় 5 এর বেশি হতে পারে — সর্বোচ্চ 5.00
    return Math.min(sum / divisor, 5);
};

/* ═══════════════════════════════════════════════════════════
   DColorType — কাস্টম গ্রেড bg রঙ + readable টেক্সট রঙ
   ═══════════════════════════════════════════════════════════ */
const isUsableColor = (c) => typeof c === "string" && c.trim() !== "";

const getContrastFg = (color) => {
    const c = String(color || "").trim();
    let hex = null;
    if (/^#([0-9a-f]{3})$/i.test(c)) {
        hex = c.slice(1).split("").map((ch) => ch + ch).join("");
    } else if (/^#([0-9a-f]{6})$/i.test(c)) {
        hex = c.slice(1);
    }
    if (!hex) return "#000000";
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55 ? "#000000" : "#ffffff";
};

/* ═══════════════════════════════════════════════════════════
   DIVISION SCALE
   ═══════════════════════════════════════════════════════════ */
export const buildDivisionScale = (
    conditionAverage,
    subjectPassNumbers,
    divisionList,
    fallbackPrefix = "বিভাগ",
    lang = "bn"
) => {
    const examType = Number(conditionAverage?.ExamType);

    const nameMap = {};
    (divisionList || []).forEach((d) => {
        nameMap[Number(d.ID)] = getDivisionName(d, lang);
    });

    let source = {};
    let top = 100;

    if (examType === 4) {
        const subj = (subjectPassNumbers || []).find((s) =>
            [1, 2, 3, 4, 5, 6, 7].some((i) => isFilled(s?.[`DivisionID${i}`]))
        );
        source = subj || {};
        top = Number(getFirstValue(subj?.TopDivisionNumber, subj?.MaxNumber, 100));
    } else {
        source = conditionAverage || {};
        top = Number(getFirstValue(conditionAverage?.DivisionTopNumber, 100));
    }

    const rows = [];
    const pointGpas = [5.0, 4.0, 3.5, 3.0, 2.0, 1.0, 0];
    for (let i = 1; i <= 7; i++) {
        const id = source?.[`DivisionID${i}`];
        const num = source?.[`DivisionNumber${i}`];
        if (!isFilled(id) || !isFilled(num)) continue;
        let upper = null;
        if (examType === 4) {
            upper = i === 1
                ? top
                : Number(source?.[`DivisionNumber${i - 1}`]) - 1;
            if (!Number.isFinite(upper)) upper = top;
        }
        rows.push({
            id: Number(id),
            name: nameMap[Number(id)] || `${fallbackPrefix} ${id}`,
            num: Number(num),
            upper,
            gpa: pointGpas[i - 1],
        });
    }

    return { rows, top };
};

/* ═══════════════════════════════════════════════════════════
   EXPORTS
   ═══════════════════════════════════════════════════════════ */
export const RESULT_COLUMNS = [
    { key: "sl", label: "ক্রমিক" },
    { key: "admission", label: "সিট নং" },
    { key: "id", label: "আইডি" },
    { key: "name", label: "শিক্ষার্থীর নাম" },
    { key: "total", label: "মোট" },
    { key: "gpa", label: "গড়" },
    { key: "grade", label: "গ্রেড" },
    { key: "pos", label: "স্থান" },
    { key: "present", label: "উপস্থিত" },
    { key: "absent", label: "অনুপস্থিত" },
];

export const DEFAULT_VISIBLE_COLUMNS = Object.fromEntries(
    // হাজিরার কলাম শুরুতে বন্ধ, দরকার হলে টিক দিয়ে চালু
    RESULT_COLUMNS.map((c) => [c.key, c.key !== "present" && c.key !== "absent"])
);

// ফলাফল তালিকার হাজিরা মোডাল থেকে সেভ করা; সংখ্যা না থাকলে ফাঁকা
export const getPresentDays = (result) => result?.Present ?? "";
export const getAbsentDays = (result) =>
    result?.WorkDay == null || result?.Present == null
        ? ""
        : Math.max(0, result.WorkDay - result.Present);

// পরীক্ষার কনডিশনে "হাজিরা যুক্ত করুন" চালু থাকলেই রিপোর্টে হাজিরা দেখাবে
export const isAttendanceOn = (reportData) => Boolean(reportData?.conditionAverage?.ShowAttendance);

// হেডারের মোট কর্মদিবস: বেশিরভাগ শিক্ষার্থীর যেটা (সমান হলে বড়টা); কারো না থাকলে null
const getClassWorkDays = (results) => {
    const counts = new Map();
    (results || []).forEach(({ WorkDay }) => {
        if (WorkDay != null) counts.set(Number(WorkDay), (counts.get(Number(WorkDay)) || 0) + 1);
    });
    const [top] = [...counts].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    return top ? top[0] : null;
};

export const NAME_EXTRA_OPTIONS = [
    {
        key: "father", label: "পিতার নাম",
        paths: [
            "User.FatherName", "User.Father_Name", "User.Father",
            "User.Admission.0.FatherName", "User.UserDetail.FatherName",
            "User.UserDetails.FatherName", "User.Detail.FatherName", "FatherName",
        ],
    },
    {
        key: "mother", label: "মাতার নাম",
        paths: [
            "User.MotherName", "User.Mother_Name", "User.Mother",
            "User.Admission.0.MotherName", "User.UserDetail.MotherName",
            "User.UserDetails.MotherName", "User.Detail.MotherName", "MotherName",
        ],
    },
    {
        key: "address", label: "ঠিকানা",
        paths: [
            "User.Address", "User.PresentAddress", "User.PermanentAddress",
            "User.Admission.0.Address", "User.UserDetail.Address",
            "User.UserDetails.Address", "User.Detail.Address", "Address",
        ],
    },
];

export const DEFAULT_NAME_EXTRAS = Object.fromEntries(
    NAME_EXTRA_OPTIONS.map((o) => [o.key, false])
);

export const RESULT_OPTIONS = [
    { key: "idSerial", label: "আইডি সিরিয়ালে" },
    { key: "byDivision", label: "বিভাগ অনুসারে" },
    { key: "byNumber", label: "নাম্বার অনুসারে" },
    { key: "short", label: "সংক্ষিপ্ত" },
];

export const DEFAULT_RESULT_OPTIONS = {
    idSerial: true,
    byDivision: false,
    byNumber: false,
    short: false,
};

export const COLOR_OPTIONS = [
    { key: "color", label: "রঙিন" },
    { key: "bw", label: "সাদা কালো" },
];

export const DEFAULT_COLOR_MODE = "color";

export const GPA_LABEL_OPTIONS = [
    { key: "avg", label: "গড়" },
    { key: "gpa", label: "জিপিএ" },
];

export const DEFAULT_GPA_LABEL = "avg";

/* ═══════════════════════════════════════════════════════════
   STUDENT NAME SETTINGS (বোল্ড/নরমাল + ফন্ট সাইজ)
   ═══════════════════════════════════════════════════════════ */
export const NAME_WEIGHT_OPTIONS = [
    { key: "bold", label: "বোল্ড" },
    { key: "normal", label: "নরমাল" },
];
export const DEFAULT_NAME_WEIGHT = "bold";

// ✅ নামের ডিফল্ট ফন্ট সাইজ (px) — বদলাতে চাইলে এই মান বদলান
export const NAME_SIZE_MIN = 10;
export const NAME_SIZE_MAX = 24;
export const NAME_SIZE_STEP = 1;
export const DEFAULT_NAME_SIZE = 15;
const clampNameSize = (v) => Math.min(NAME_SIZE_MAX, Math.max(NAME_SIZE_MIN, v));

/* ═══════════════════════════════════════════════════════════
   SHORT ADDRESS (নামের পরে)
   ═══════════════════════════════════════════════════════════ */
export const BN_ADDR_TYPE_OPTIONS = [
    { key: "permanent", label: "স্থায়ী" },
    { key: "transient", label: "বর্তমান" },
];
export const DEFAULT_BN_ADDR_TYPE = "permanent";
export const DEFAULT_SHOW_SHORT_ADDR = false;

/* ═══════════════════════════════════════════════════════════
   PAPER SIZE & ORIENTATION
   ═══════════════════════════════════════════════════════════ */
export const PAPER_OPTIONS = [
    { key: "A4", label: "A4" },
    { key: "A5", label: "A5" },
    { key: "Legal", label: "Legal" },
];
export const DEFAULT_PAPER = "A4";

export const ORIENTATION_OPTIONS = [
    { key: "landscape", label: "ল্যান্ডস্কেপ" },
    { key: "portrait", label: "পোর্ট্রেট" },
];
export const DEFAULT_ORIENTATION = "landscape";

/* ═══════════════════════════════════════════════════════════
   FONT SCALE
   ═══════════════════════════════════════════════════════════ */
export const FONT_SCALE_MIN = 60;
export const FONT_SCALE_MAX = 160;
export const FONT_SCALE_STEP = 5;
export const DEFAULT_FONT_SCALE = 100;
const clampFont = (v) => Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, v));

/* ───────────────────────────────────────────────
   ✅ প্রিন্ট মাপ — প্রিন্টার মেশিনের হার্ডওয়্যার মার্জিন ফিক্স

   কাগজের চারপাশে PRINT_MARGIN_MM নিরাপদ মার্জিন রেখে,
   ডিজাইনকে printable এলাকার ভেতরে স্কেল করে ঠিক মাঝখানে বসানো হয়।

   ✅ পোর্ট্রেট ফন্ট ফিক্স:
   পোর্ট্রেটের ডিজাইন চওড়া = printable এলাকার px মাপ, তাই স্কেল ≈ ১.০
   এবং ফন্ট ল্যান্ডস্কেপের মতোই বড়।
   ─────────────────────────────────────────────── */
const PAPER_MM = {
    A4: { w: 210, h: 297, css: "A4" },
    A5: { w: 148, h: 210, css: "A5" },
    Legal: { w: 215.9, h: 355.6, css: "legal" },
};

// ✅ কাগজের চারদিকে নিরাপদ মার্জিন (mm)
const PRINT_MARGIN_MM = 6;

const PX_PER_MM = 96 / 25.4;
const DESIGN_W_LANDSCAPE = 1080;
// ✅ পোর্ট্রেটে ডিজাইনের সর্বনিম্ন চওড়া (A5 এর মতো ছোট কাগজে টেবিল যেন ভেঙে না যায়)
const DESIGN_W_PORTRAIT_MIN = 680;

export const getPageDims = (paper, orientation) => {
    const p = PAPER_MM[paper] || PAPER_MM[DEFAULT_PAPER];
    const isLandscape = orientation !== "portrait";

    const sheetWmm = isLandscape ? p.h : p.w;
    const sheetHmm = isLandscape ? p.w : p.h;

    // printable এলাকা = পেপার − চারপাশের মার্জিন
    const printWmm = sheetWmm - PRINT_MARGIN_MM * 2;
    const printHmm = sheetHmm - PRINT_MARGIN_MM * 2;

    // ✅ ল্যান্ডস্কেপ আগের মতোই; পোর্ট্রেটে ডিজাইন চওড়া = printable px (স্কেল ≈ ১)
    const W = isLandscape
        ? DESIGN_W_LANDSCAPE
        : Math.max(DESIGN_W_PORTRAIT_MIN, Math.floor(printWmm * PX_PER_MM));
    // ডিজাইনের উচ্চতা printable এলাকার অনুপাত অনুযায়ী
    const H = Math.floor((W * printHmm) / printWmm);

    // ডিজাইন px → printable mm স্কেল (0.995 = rounding এ যেন বাইরে না যায়)
    const scale = ((printWmm * PX_PER_MM) / W) * 0.995;

    return {
        W,
        H,
        scale,
        outW: Math.floor(W * scale),
        outH: Math.floor(H * scale),
        pageCss: `${p.css} ${isLandscape ? "landscape" : "portrait"}`,
        isLandscape,
        sheetWmm,
        sheetHmm,
        printWmm,
        printHmm,
    };
};

/* ═══════════════════════════════════════════════════════════
   PAGE OPTIONS
   ═══════════════════════════════════════════════════════════ */
export const DEFAULT_PAGE_OPTIONS = {
    everyPageHeader: true,
    everyPageSignature: true,
    highestMark: false,
};

/* ═══════════════════════════════════════════════════════════
   THEME
   ═══════════════════════════════════════════════════════════ */
const FAIL_NAME_RE = /স্থগিত|ছগিত|রাসিব|fail|^F$/i;

const isFailDivision = (studentResult) =>
    FAIL_NAME_RE.test(String(studentResult?.Division?.DivisionNames ?? ""));

const colorTint = (studentResult, avg) => {
    if (isFailDivision(studentResult)) return { bg: "#fee2e2", fg: "#991b1b" };
    if (avg >= 80) return { bg: "#dcfce7", fg: "#166534" };
    if (avg >= 70) return { bg: "#cffafe", fg: "#155e75" };
    if (avg >= 60) return { bg: "#fef9c3", fg: "#854d0e" };
    if (avg >= 33) return { bg: "#ffedd5", fg: "#9a3412" };
    return { bg: "#fee2e2", fg: "#991b1b" };
};

const GRADE_COLORS = [
    { bg: "#bbf7d0", fg: "#14532d" },
    { bg: "#99f6e4", fg: "#134e4a" },
    { bg: "#bae6fd", fg: "#075985" },
    { bg: "#fef08a", fg: "#854d0e" },
    { bg: "#fed7aa", fg: "#9a3412" },
    { bg: "#e9d5ff", fg: "#6b21a8" },
    { bg: "#fbcfe8", fg: "#9d174d" },
];
const GRADE_FAIL_COLOR = { bg: "#fecaca", fg: "#991b1b" };

export const FAIL_MARK = {
    color: { bg: "#fecaca", fg: "#b91c1c", textDecoration: "none" },
    bw: { bg: "#ffffff", fg: "#000", textDecoration: "underline" },
};

const DIVISION_PALETTE = [
    "#15803d", "#16a34a", "#0d9488", "#2563eb",
    "#d97706", "#ea580c", "#dc2626", "#6b7280",
];
const BW_PALETTE = ["#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000"];

const MEDALS = {
    1: { bg: "#facc15", fg: "#422006", border: "1.5px solid #a16207" },
    2: { bg: "#38bdf8", fg: "#ffffff", border: "1.5px solid #0369a1" },
    3: { bg: "#ea580c", fg: "#ffffff", border: "1.5px solid #9a3412" },
};

export const THEMES = {
    color: {
        C: {
            primary: "#0f766e", primaryDark: "#134e4a", primaryMid: "#99f6e4",
            primarySoft: "#ccfbf1", primaryFaint: "#f0fdfa", border: "#334155",
            borderSoft: "#cbd5e1", text: "#0f172a", muted: "#64748b", danger: "#b91c1c",
        },
        side: {
            headBg: "#0f766e", headFg: "#ffffff",
            bodyBg: "#ffffff", altBg: "#f0fdfa",
            border: "#334155", text: "#0f172a", divider: "#cbd5e1",
        },
        palette: DIVISION_PALETTE,
        medals: MEDALS,
    },
    bw: {
        C: {
            primary: "#000", primaryDark: "#000", primaryMid: "#ffffff",
            primarySoft: "#ffffff", primaryFaint: "#ffffff", border: "#000",
            borderSoft: "#000", text: "#000", muted: "#000", danger: "#000",
        },
        side: {
            headBg: "#ffffff", headFg: "#000000",
            bodyBg: "#ffffff", altBg: "#ffffff",
            border: "#000", text: "#000", divider: "#000",
        },
        palette: BW_PALETTE,
        medals: MEDALS,
    },
};

export const SHEET_FONT = '"SolaimanLipiNormal", "SolaimanLipi", serif';

// ✅ নাম + শর্ট ঠিকানা এক লাইনে আঁটবে কি না বুঝতে canvas দিয়ে টেক্সটের চওড়া মাপা
//    (প্রিভিউ ও প্রিন্ট একই JS থেকে রেন্ডার হয়, তাই দুই জায়গায় একই ফল)
let _measureCtx = null;
const measureTextPx = (text, px, weight = 400) => {
    if (!text) return 0;
    try {
        if (!_measureCtx) _measureCtx = document.createElement("canvas").getContext("2d");
        if (_measureCtx) {
            _measureCtx.font = `${weight} ${px}px ${SHEET_FONT}`;
            return _measureCtx.measureText(text).width;
        }
    } catch (e) { }
    return String(text).length * px * 0.55; // canvas না পেলে আনুমানিক
};

export const bg = (color) => ({
    backgroundColor: color,
    boxShadow: `inset 0 0 0 1000px ${color}`,
});

/* ═══════════════════════════════════════════════════════════
   LAYOUT CONSTANTS
   ═══════════════════════════════════════════════════════════ */
const THEAD_H = 100;
const HEADER_H = 190;
const HEADER_GAP = 8;
const FOOTER_RESERVE = 20;
const SAFETY = 8;
const SIGNATURE_H = 130;
const SIGNATURE_IMG_W = 150; // ১০০% মাপে স্বাক্ষরের ছবির ঘর
const SIGNATURE_IMG_H = 52;
export const SIGN_SCALE_MIN = 50;
export const SIGN_SCALE_MAX = 180;
const SIGN_SCALE_STEP = 10;
const DEFAULT_SIGN_SCALE = 100;
const clampSign = (v) => Math.min(SIGN_SCALE_MAX, Math.max(SIGN_SCALE_MIN, v));
const getSignImgH = (scale) => Math.round((SIGNATURE_IMG_H * scale) / 100);
// আগে উপরের ফাঁকা জায়গা কাজে লাগে, তাতে না আঁটলে তবেই স্বাক্ষর অংশ লম্বা হয়
// ২০ = উপরের দাগ ও ফাঁকা + ড্যাশ দাগ, ৩৮ = নাম ও তারিখের দুই লাইন (১০০% ফন্টে)
export const getSignatureH = (scale, fontScale) =>
    Math.max(SIGNATURE_H, 20 + getSignImgH(scale) + Math.ceil((38 * fontScale) / 100));
export const SIGNATURE_MARGIN = 14;
const ROW_H_NORMAL = 24;
const ROW_H_EXTRA = 32;
const JOINT_SUB_ROW_H = 20; // যৌথ ফলাফলে প্রতিটি পরীক্ষার সারির উচ্চতা
const HIGHEST_ROW_H = 26; // শেষ পেজে তালিকার নিচে "সর্বোচ্চ নম্বর" সারি
const JOINT_LABEL_W_LANDSCAPE = 115;
const JOINT_LABEL_W_PORTRAIT = 80;
const MAX_STRETCH = 1.5;

// ✅ টেবিলের লেখার ফন্ট সাইজ (আগে ১২ ছিল, এখন একটু বড়)
//    CELL_FONT = নম্বর/সারির সব ঘর, TH_FONT = হেডিং
//    💡 আরও বড় চাইলে এখানে ১৪ → ১৫ করুন (সারির উচ্চতা ২৪px, তাই ১৫ এর বেশি না দেওয়াই ভালো)
const CELL_FONT = 14;
const TH_FONT = 13;

// ল্যান্ডস্কেপ কলামের মাপ
const COL_LANDSCAPE = { sl: 36, admission: 46, id: 84, total: 46, gpa: 52, grade: 96, pos: 38, present: 38, absent: 38 };
// ✅ পোর্ট্রেট কলামের মাপ — ফন্ট বড় থাকায় চওড়া কম, তাই কলাম একটু চাপা
const COL_PORTRAIT = { sl: 30, admission: 40, id: 70, total: 42, gpa: 48, grade: 80, pos: 34, present: 32, absent: 32 };

// ✅ নামের ফন্ট বড় হওয়ায় ল্যান্ডস্কেপে নামের কলাম ১৯০ → ২১৫
const NAME_W_NORMAL = 215;
const NAME_W_EXTRA = 360;
// ✅ পোর্ট্রেটে নামের কলামের সর্বনিম্ন মাপ (আসলে নাম কলাম অটো — বাকি জায়গা সবটাই পায়)
const NAME_W_NORMAL_PORTRAIT = 150;
const NAME_W_EXTRA_PORTRAIT = 230;

// ✅ বিষয়ের নম্বর কলামের মাপ (পোর্ট্রেটে)
//    সর্বোচ্চ ৪৪px — এর বেশি চওড়া হবে না, বাকি জায়গা নামের কলাম পাবে
//    সর্বনিম্ন ২৪px — ৩ অঙ্কের নম্বরও যেন আঁটে
//    ল্যান্ডস্কেপে null = সমান ভাগ
//    💡 ল্যান্ডস্কেপেও কমপ্যাক্ট চাইলে SUBJECT_MAX_W.landscape = 60 করুন
const SUBJECT_MAX_W = { landscape: null, portrait: 44 };
const SUBJECT_MIN_W = 24;

const SHORT_HEADER_H = 150;
const SHORT_THEAD_H = 30;
const SHORT_ROW_H = 28;
const SHORT_COL_GAP = 14;
const SHORT_COL_LANDSCAPE = { id: 54, avg: 58, division: 94 };
const SHORT_COL_PORTRAIT = { id: 44, avg: 48, division: 78 };

/* ═══════════════════════════════════════════════════════════
   LOCAL STORAGE
   ═══════════════════════════════════════════════════════════ */
const LS_VISIBLE = "resultSheetVisibleColumns";
const LS_COLOR = "resultSheetColorMode";
const LS_NAME_EXTRAS = "resultSheetNameExtras";
const LS_RESULT_OPTS = "resultSheetResultOptions";
const LS_LANG = "resultSheetLanguage";
const LS_GPA_LABEL = "resultSheetGpaLabel";
const LS_GPA_TEXT = "resultSheetGpaText";
const LS_GRADE_TEXT = "resultSheetGradeText";
const LS_PAGE_OPTS = "resultSheetPageOptions";
const LS_PAPER = "resultSheetPaperSize";
const LS_ORIENTATION = "resultSheetOrientation";
const LS_FONT_SCALE = "resultSheetFontScale";
const LS_SIGN_SCALE = "resultSheetSignScale";
const LS_NAME_WEIGHT = "resultSheetNameWeight";
const LS_NAME_SIZE = "resultSheetNameSize";
const LS_SHORT_ADDR = "resultSheetShowShortAddress";
const LS_BN_ADDR_TYPE = "resultSheetBnAddressType";

const loadBool = (key, fallback) => {
    try {
        const v = localStorage.getItem(key);
        if (v === "true") return true;
        if (v === "false") return false;
    } catch (e) { }
    return fallback;
};

const loadText = (key) => {
    try { return localStorage.getItem(key) || ""; } catch (e) { }
    return "";
};

const loadObj = (key, fallback) => {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved && typeof saved === "object") return { ...fallback, ...saved };
    } catch (e) { }
    return { ...fallback };
};

const loadFontScale = () => {
    try {
        const n = Number(localStorage.getItem(LS_FONT_SCALE));
        if (Number.isFinite(n) && n > 0) return clampFont(n);
    } catch (e) { }
    return DEFAULT_FONT_SCALE;
};

const loadSignScale = () => {
    try {
        const n = Number(localStorage.getItem(LS_SIGN_SCALE));
        if (Number.isFinite(n) && n > 0) return clampSign(n);
    } catch (e) { }
    return DEFAULT_SIGN_SCALE;
};

const loadNameSize = () => {
    try {
        const n = Number(localStorage.getItem(LS_NAME_SIZE));
        if (Number.isFinite(n) && n > 0) return clampNameSize(n);
    } catch (e) { }
    return DEFAULT_NAME_SIZE;
};

const ORDERED_RESULT_KEYS = ["idSerial", "byDivision", "byNumber", "short"];
const normalizeResultOptions = (opts) => {
    const active = ORDERED_RESULT_KEYS.find((k) => opts?.[k]) || "idSerial";
    return Object.fromEntries(ORDERED_RESULT_KEYS.map((k) => [k, k === active]));
};

const loadStr = (key, options, fallback) => {
    try {
        const saved = localStorage.getItem(key);
        if (saved && options.some((o) => o.key === saved)) return saved;
    } catch (e) { }
    return fallback;
};

/* ═══════════════════════════════════════════════════════════
   SIGNATURE
   ═══════════════════════════════════════════════════════════ */
// আপলোড করা স্বাক্ষরের চারপাশের ফাঁকা অংশ ছেঁটে দেখাই, নইলে ছাপায় খুব ছোট আসে
function SignatureImage({ src, style }) {
    const trimmed = useTrimmedImage(src);
    return trimmed ? <img src={trimmed} alt="signature" style={style} /> : null;
}

export function SignatureSection({ C, fs, scale, height, dateText, dateLabel, NajemName, PrincipalName, najem, principal }) {
    const signatureBox = {
        flex: 1, maxWidth: "280px", display: "flex",
        flexDirection: "column", alignItems: "center", textAlign: "center",
    };
    const imgW = Math.round((SIGNATURE_IMG_W * scale) / 100);
    const imgH = getSignImgH(scale);
    const sigImgWrap = {
        width: `${imgW}px`, height: `${imgH}px`, display: "flex", alignItems: "flex-end",
        justifyContent: "center", marginBottom: "0px",
    };
    const sigImg = {
        width: "100%", height: "100%", objectFit: "contain", objectPosition: "center bottom",
        mixBlendMode: "multiply", userSelect: "none", pointerEvents: "none",
    };
    const dashedLine = {
        width: `${Math.max(180, imgW)}px`, borderTop: `1px dashed ${C.border}`,
        marginTop: "2px", marginBottom: "3px",
    };

    return (
        <div className="signature-section" style={{
            marginTop: `${SIGNATURE_MARGIN}px`, paddingTop: "10px",
            borderTop: `2px solid ${C.primary}`,
            display: "flex", justifyContent: "space-between",
            alignItems: "flex-end", gap: "24px",
            height: `${height}px`, boxSizing: "border-box", overflow: "hidden",
        }}>
            <div style={signatureBox}>
                <div style={sigImgWrap}><SignatureImage src={principal} style={sigImg} /></div>
                <div style={dashedLine} />
                <p style={{ margin: 0, fontSize: fs(13), fontWeight: 700, color: C.text, lineHeight: 1.4 }}>{PrincipalName}</p>
                <p style={{ margin: "2px 0 0", fontSize: fs(12), fontWeight: 600, color: C.text }}>{dateLabel} : {dateText}</p>
            </div>
            <div style={signatureBox}>
                <div style={sigImgWrap}><SignatureImage src={najem} style={sigImg} /></div>
                <div style={dashedLine} />
                <p style={{ margin: 0, fontSize: fs(13), fontWeight: 700, color: C.text, lineHeight: 1.4 }}>{NajemName}</p>
                <p style={{ margin: "2px 0 0", fontSize: fs(12), fontWeight: 600, color: C.text }}>{dateLabel} : {dateText}</p>
            </div>
        </div>
    );
}

// ✅ শিটের সব সেটিং এক জায়গায় — Report 1 ও মূল ক্লাস ভিত্তিক রিপোর্ট দুটোই এটা ব্যবহার করে
export function useSheetSettings() {
    const [visibleColumns, setVisibleColumns] = useState(() => loadObj(LS_VISIBLE, DEFAULT_VISIBLE_COLUMNS));
    const [nameExtras, setNameExtras] = useState(() => loadObj(LS_NAME_EXTRAS, DEFAULT_NAME_EXTRAS));
    const [resultOptions, setResultOptions] = useState(() =>
        normalizeResultOptions(loadObj(LS_RESULT_OPTS, DEFAULT_RESULT_OPTIONS))
    );
    const [colorMode, setColorMode] = useState(() => loadStr(LS_COLOR, COLOR_OPTIONS, DEFAULT_COLOR_MODE));
    const [lang, setLang] = useState(() => loadStr(LS_LANG, LANGUAGE_OPTIONS, DEFAULT_LANGUAGE));
    const [gpaLabelMode, setGpaLabelMode] = useState(() => loadStr(LS_GPA_LABEL, GPA_LABEL_OPTIONS, DEFAULT_GPA_LABEL));
    const [gpaText, setGpaText] = useState(() => loadText(LS_GPA_TEXT));
    const [gradeText, setGradeText] = useState(() => loadText(LS_GRADE_TEXT));
    const [pageOptions, setPageOptions] = useState(() => loadObj(LS_PAGE_OPTS, DEFAULT_PAGE_OPTIONS));
    const [paperSize, setPaperSize] = useState(() => loadStr(LS_PAPER, PAPER_OPTIONS, DEFAULT_PAPER));
    const [orientation, setOrientation] = useState(() => loadStr(LS_ORIENTATION, ORIENTATION_OPTIONS, DEFAULT_ORIENTATION));
    const [fontScale, setFontScale] = useState(loadFontScale);
    const [signScale, setSignScale] = useState(loadSignScale);
    // ✅ শিক্ষার্থীর নামের সেটিং
    const [nameWeight, setNameWeight] = useState(() => loadStr(LS_NAME_WEIGHT, NAME_WEIGHT_OPTIONS, DEFAULT_NAME_WEIGHT) );
    const [nameSize, setNameSize] = useState(loadNameSize);
    // ✅ শর্ট ঠিকানা সেটিং
    const [showShortAddr, setShowShortAddr] = useState(() => loadBool(LS_SHORT_ADDR, DEFAULT_SHOW_SHORT_ADDR));
    const [bnAddrType, setBnAddrType] = useState(() =>
        loadStr(LS_BN_ADDR_TYPE, BN_ADDR_TYPE_OPTIONS, DEFAULT_BN_ADDR_TYPE)
    );

    useEffect(() => { localStorage.setItem(LS_VISIBLE, JSON.stringify(visibleColumns)); }, [visibleColumns]);
    useEffect(() => { localStorage.setItem(LS_NAME_EXTRAS, JSON.stringify(nameExtras)); }, [nameExtras]);
    useEffect(() => { localStorage.setItem(LS_RESULT_OPTS, JSON.stringify(resultOptions)); }, [resultOptions]);
    useEffect(() => { localStorage.setItem(LS_COLOR, colorMode); }, [colorMode]);
    useEffect(() => { localStorage.setItem(LS_LANG, lang); }, [lang]);
    useEffect(() => { localStorage.setItem(LS_GPA_LABEL, gpaLabelMode); }, [gpaLabelMode]);
    useEffect(() => { localStorage.setItem(LS_GPA_TEXT, gpaText); }, [gpaText]);
    useEffect(() => { localStorage.setItem(LS_GRADE_TEXT, gradeText); }, [gradeText]);
    useEffect(() => { localStorage.setItem(LS_PAGE_OPTS, JSON.stringify(pageOptions)); }, [pageOptions]);
    useEffect(() => { localStorage.setItem(LS_PAPER, paperSize); }, [paperSize]);
    useEffect(() => { localStorage.setItem(LS_ORIENTATION, orientation); }, [orientation]);
    useEffect(() => { localStorage.setItem(LS_FONT_SCALE, String(fontScale)); }, [fontScale]);
    useEffect(() => { localStorage.setItem(LS_SIGN_SCALE, String(signScale)); }, [signScale]);
    useEffect(() => { localStorage.setItem(LS_NAME_WEIGHT, nameWeight); }, [nameWeight]);
    useEffect(() => { localStorage.setItem(LS_NAME_SIZE, String(nameSize)); }, [nameSize]);
    useEffect(() => { localStorage.setItem(LS_SHORT_ADDR, String(showShortAddr)); }, [showShortAddr]);
    useEffect(() => { localStorage.setItem(LS_BN_ADDR_TYPE, bnAddrType); }, [bnAddrType]);

    return {
        visibleColumns, setVisibleColumns, nameExtras, setNameExtras, resultOptions, setResultOptions, colorMode, setColorMode,
        lang, setLang, gpaLabelMode, setGpaLabelMode, gpaText, setGpaText, gradeText, setGradeText, pageOptions, setPageOptions,
        paperSize, setPaperSize, orientation, setOrientation, fontScale, setFontScale, signScale, setSignScale,
        nameWeight, setNameWeight, nameSize, setNameSize, showShortAddr, setShowShortAddr, bnAddrType, setBnAddrType,
    };
}

// ✅ বাম পাশের সেটিং প্যানেল
export function SheetSettingsPanels({ settings, labels, jointSettings = null, hidePosition = false, showAttendance = false }) {
    const {
        visibleColumns, setVisibleColumns, resultOptions, setResultOptions, colorMode, setColorMode,
        lang, setLang, gpaLabelMode, setGpaLabelMode, gpaText, setGpaText, gradeText, setGradeText, pageOptions, setPageOptions,
        paperSize, setPaperSize, orientation, setOrientation, fontScale, setFontScale, signScale, setSignScale,
        nameWeight, setNameWeight, nameSize, setNameSize, showShortAddr, setShowShortAddr, bnAddrType, setBnAddrType,
    } = settings;
    const tUI = TRANSLATIONS.bn;
    const numUI = useMemo(() => makeNum("bn"), []);

    const dynamicColumns = useMemo(
        () => [
            { key: "sl", label: labels?.SerialLabel ?? tUI.sl },
            { key: "admission", label: labels?.AdmissionIDLabel ?? "সিট নং" },
            { key: "id", label: labels?.StudentIDLabel ?? tUI.studentId },
            { key: "name", label: labels?.StudentNameLabel ?? tUI.name },
            { key: "total", label: labels?.TotalLabel ?? tUI.total },
            {
                key: "gpa",
                label: gpaText.trim() || (gpaLabelMode === "gpa"
                    ? (labels?.GPALabel ?? tUI.gpa)
                    : (labels?.AverageLabel ?? tUI.average)),
            },
            { key: "grade", label: gradeText.trim() || (labels?.GradeLabel ?? tUI.grade) },
            { key: "pos", label: labels?.PositionLabel ?? tUI.position },
            { key: "present", label: tUI.present },
            { key: "absent", label: tUI.absent },
        ].filter((c) =>
            !(hidePosition && c.key === "pos") &&
            (showAttendance || (c.key !== "present" && c.key !== "absent"))
        ),
        [labels, tUI, gpaLabelMode, gpaText, gradeText, hidePosition, showAttendance]
    );

    const toggleColumn = (key) => setVisibleColumns((p) => ({ ...p, [key]: !p[key] }));
    const selectResultOption = (key) =>
        setResultOptions(
            Object.fromEntries(ORDERED_RESULT_KEYS.map((k) => [k, k === key]))
        );
    const setAllColumns = (value) =>
        setVisibleColumns((p) => ({ ...p, ...Object.fromEntries(dynamicColumns.map((c) => [c.key, value])) }));

    const togglePageOption = (key) =>
        setPageOptions((p) => ({ ...p, [key]: !p[key] }));

    const changeFontScale = (delta) => setFontScale((p) => clampFont(p + delta));
    const resetFontScale = () => setFontScale(DEFAULT_FONT_SCALE);

    const changeSignScale = (value) => setSignScale(clampSign(value));

    const changeNameSize = (delta) => setNameSize((p) => clampNameSize(p + delta));
    const resetNameSettings = () => {
        setNameSize(DEFAULT_NAME_SIZE);
        setNameWeight(DEFAULT_NAME_WEIGHT);
    };

    return (
        <>
            <LanguageSelector t={tUI} value={lang} onChange={setLang} />
            {jointSettings && (
                <JointReportSettings settings={jointSettings} />
            )}
            <ColumnSelector
                t={tUI}
                num={numUI}
                value={visibleColumns}
                onToggle={toggleColumn}
                onSetAll={setAllColumns}
                columns={dynamicColumns}
            />
            <HeadingSettings
                t={tUI}
                mode={gpaLabelMode}
                onModeChange={setGpaLabelMode}
                gpaText={gpaText}
                onGpaText={setGpaText}
                gradeText={gradeText}
                onGradeText={setGradeText}
            />
            <NameSettings
                t={tUI}
                num={numUI}
                weight={nameWeight}
                onWeightChange={setNameWeight}
                size={nameSize}
                onSizeChange={changeNameSize}
                onReset={resetNameSettings}
            />
            <ShortAddressSettings
                t={tUI}
                show={showShortAddr}
                onToggle={() => setShowShortAddr((p) => !p)}
                bnType={bnAddrType}
                onBnTypeChange={setBnAddrType}
            />
            <ResultOptionsSelector t={tUI} value={resultOptions} onSelect={selectResultOption} />
            <PageOptionsSettings
                t={tUI}
                value={pageOptions}
                onToggle={togglePageOption}
            />
            <FontSizeSettings
                t={tUI}
                num={numUI}
                value={fontScale}
                onChange={changeFontScale}
                onReset={resetFontScale}
            />
            <SignatureSizeSettings t={tUI} num={numUI} value={signScale} onChange={changeSignScale} />
            <PrintSettings
                t={tUI}
                colorMode={colorMode}
                onColorChange={setColorMode}
                paperSize={paperSize}
                onPaperChange={setPaperSize}
                orientation={orientation}
                onOrientationChange={setOrientation}
            />
        </>
    );
}

// ✅ বামে সেটিং, ডানে স্ক্রল করা যায় এমন প্রিভিউ
export function SheetLayout({ panels, children }) {
    return (
        <div className="flex items-start w-full">
            <aside
                className="hidden lg:flex flex-col w-[300px] shrink-0 bg-white border-r border-slate-200 sticky top-0 print:hidden"
                style={{ height: "calc(100vh - 100px)", overflow: "hidden" }}
            >
                <div className="p-5 border-b border-slate-100 shrink-0">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center">
                            <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <h2 className="text-sm font-bold text-slate-800">{TRANSLATIONS.bn.settings}</h2>
                    </div>
                    <p className="text-xs text-slate-400">{TRANSLATIONS.bn.settingsSub}</p>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {panels}
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <p className="text-[10px] text-slate-400 text-center">{TRANSLATIONS.bn.footer}</p>
                </div>
            </aside>

            <div className="flex-1 min-w-0 w-full">
                <div className="lg:hidden p-4 pb-0 print:hidden">
                    <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
                        {panels}
                    </div>
                </div>

                <div
                    className="result-sheet-wrapper w-full overflow-x-hidden"
                    style={{ height: "700px", overflowY: "auto" }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}

export const isPointBasedReport = (reportData) => Number(reportData?.conditionAverage?.ExamType) === 4;

export const buildGradeColorMap = (divisionList, divisionScale) => {
    const map = {};
    const used = new Set();
    let idx = 0;
    const ordered = [...(divisionList || [])];
    const orderIds = divisionScale.rows.map((d) => d.id);
    ordered.sort((a, b) => {
        const ia = orderIds.indexOf(Number(a.ID));
        const ib = orderIds.indexOf(Number(b.ID));
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    ordered.forEach((d) => {
        const id = Number(d.ID);
        if (used.has(id)) return;
        used.add(id);
        if (FAIL_NAME_RE.test(String(d.DivisionNames ?? ""))) {
            map[id] = GRADE_FAIL_COLOR;
        } else {
            map[id] = GRADE_COLORS[idx % GRADE_COLORS.length];
            idx += 1;
        }
    });
    return map;
};

// ✅ গ্রেড কলামের bg সবসময় রঙিন — colorMode (রঙিন / সাদা কালো) যাই হোক না কেন
export const pickGradeColor = (studentResult, avg, gradeColorMap, textColor) => {
    // ✅ DColor === 0 হলে কোনো রঙ না, ফাঁকা (স্বচ্ছ) ব্যাকগ্রাউন্ড
    if (Number(studentResult?.DColor) === 0) {
        return { bg: "transparent", fg: textColor };
    }

    // DColor === 1 হলে DColorType-এর রঙ
    if (Number(studentResult?.DColor) === 1 && isUsableColor(studentResult?.DColorType)) {
        const c = String(studentResult.DColorType).trim();
        return { bg: c, fg: getContrastFg(c) };
    }

    if (isFailDivision(studentResult)) return GRADE_FAIL_COLOR;
    const id = Number(getFirstValue(studentResult?.DivisionID, studentResult?.Division?.ID));
    if (!Number.isNaN(id) && gradeColorMap[id]) return gradeColorMap[id];
    if (!Number.isNaN(id)) return GRADE_COLORS[id % GRADE_COLORS.length];
    return colorTint(studentResult, avg);
};

// একজন শিক্ষার্থীর এক পরীক্ষার মোট, গড়/জিপিএ ও বিভাগ — সব রিপোর্টে একই হিসাব
export const summarizeResult = (studentResult, reportData, divisionScale, lang, hasJoint) => {
    const conditionAverage = reportData?.conditionAverage;
    const subjectPassNumbers = reportData?.subjectPassNumbers || [];
    const jointResult = reportData?.jointResult;
    const isPointBased = isPointBasedReport(reportData);
    // যৌথ average: শুধু টার্গেট (বর্তমান) পরীক্ষার AverageSubsonkha দিয়ে ভাগ
    const jointAverageDivisor = Number(conditionAverage?.AverageSubsonkha) || 0;
    const subjectCount = Number(conditionAverage?.SubSonkha) || subjectPassNumbers.length;
    const total = calcTotal(studentResult, subjectPassNumbers);
    const avg = total / Number(conditionAverage?.AverageSubsonkha || 1);
    const gpaValue = isPointBased
        ? calcGpa(studentResult, subjectPassNumbers, subjectCount, conditionAverage?.AverageSubsonkha)
        : avg;
    // মোট কলাম: percentage mode এ weighted subject total, অন্য mode এ পুরোনো যৌথ মোট
    const backendJointTotal = hasJoint ? jointResult?.totals?.[studentResult?.UserID] : null;
    const displayTotal = hasJoint &&
        jointResult?.resultType === "percentage" &&
        backendJointTotal != null && Number.isFinite(Number(backendJointTotal))
        ? Number(backendJointTotal)
        : hasJoint
            ? calcJointTotal(studentResult, subjectPassNumbers, jointResult)
            : total;
    // গড় কলাম: backend-এর যৌথ average/percentage গড়, না থাকলে পুরোনো হিসাব
    const backendJointAvg = hasJoint ? jointResult?.averages?.[studentResult?.UserID] : null;
    const displayGpa = hasJoint && !isPointBased &&
        backendJointAvg != null && Number.isFinite(Number(backendJointAvg))
        ? Number(backendJointAvg)
        : hasJoint && !isPointBased && jointResult?.resultType === "average"
        ? displayTotal / (jointAverageDivisor || 1)
        : gpaValue;
    const displayDivision = hasJoint && !isPointBased
        ? (divisionScale?.rows || []).find((row) => displayGpa >= Number(row.num))
        : null;
    const displayDivisionID = displayDivision?.id ?? null;
    const displayDivisionName = displayDivision?.name
        ?? getDivisionName(studentResult?.Division, lang);
    return { total, avg, gpaValue, displayTotal, displayGpa, displayDivisionID, displayDivisionName };
};

// গড়/জিপিএ কলামের হেডিং পরীক্ষার ধরন দেখে নিজে থেকেই বাছাই হয়:
// ExamType 4 → জিপিএ, বাকি সব → গড়। প্রতিবার নতুন পরীক্ষা লোড হলে
// একবার বসে; তারপর সেটিংস থেকে হাতে বদলালে সেটাই থাকে।
export const useAutoGpaLabel = (reportData, setGpaLabelMode) => {
    const condition = reportData?.conditionAverage;
    const isPointBased = isPointBasedReport(reportData);
    const examTypeKey = condition?.ExamType != null
        ? `${condition.SessionID}-${condition.ExamID}-${condition.SubClassID}-${condition.ExamType}`
        : null;
    useEffect(() => {
        if (!examTypeKey) return;
        setGpaLabelMode(isPointBased ? "gpa" : "avg");
    }, [examTypeKey, isPointBased, setGpaLabelMode]);
};

/* ═══════════════════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════════════════ */
export default function StudentResultSheet({ reportData, labels, jointSettings = null }) {
    const settings = useSheetSettings();
    useAutoGpaLabel(reportData, settings.setGpaLabelMode);

    return (
        <SheetLayout
            panels={
                <SheetSettingsPanels
                    settings={settings}
                    labels={labels}
                    jointSettings={Number(reportData?.reportid) === 8 ? jointSettings : null}
                    showAttendance={isAttendanceOn(reportData)}
                />
            }
        >
            <ResultSheetPages reportData={reportData} labels={labels} settings={settings} />
        </SheetLayout>
    );
}

/* ═══════════════════════════════════════════════════════════
   মূল ক্লাস ভিত্তিক ফলাফল — এক মূল ক্লাসের সব সাব ক্লাস পরপর
   reports = প্রতিটি সাব ক্লাসের Report 1 এর ডেটা। মেধা স্থান দেখানো হয় না।
   exportRef.current() → Excel এর জন্য প্রতিটি সাব ক্লাসের অংশ
   ═══════════════════════════════════════════════════════════ */
export function ClassWiseResultSheet({ reports, labels, exportRef }) {
    const settings = useSheetSettings();
    const first = reports[0];
    useAutoGpaLabel(first, settings.setGpaLabelMode);

    const sectionRefs = useRef([]);
    useImperativeHandle(exportRef, () => () =>
        reports.map((_, i) => sectionRefs.current[i]?.()).filter(Boolean),
        [reports]
    );

    return (
        <SheetLayout
            panels={
                <SheetSettingsPanels
                    settings={settings}
                    labels={labels}
                    hidePosition
                    showAttendance={reports.some(isAttendanceOn)}
                />
            }
        >
            {reports.map((report, i) => {
                const pointBased = isPointBasedReport(report);
                // সাব ক্লাসের পরীক্ষার ধরন আলাদা হলে তার নিজের হেডিং (গড়/জিপিএ)
                const sheetSettings = pointBased === isPointBasedReport(first)
                    ? settings
                    : { ...settings, gpaLabelMode: pointBased ? "gpa" : "avg" };
                return (
                    <ResultSheetPages
                        key={report.conditionAverage?.SubClassID ?? i}
                        reportData={report}
                        labels={labels}
                        settings={sheetSettings}
                        hidePosition
                        isLastSheet={i === reports.length - 1}
                        exportRef={(fn) => { sectionRefs.current[i] = fn; }}
                    />
                );
            })}
        </SheetLayout>
    );
}

export function PositionMark({ value, medals, num, fs }) {
    const p = Number(value);
    if (!Number.isFinite(p) || p <= 0) return "";
    const m = medals[p];
    return m ? (
        <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            boxSizing: "border-box", width: "20px", height: "20px",
            borderRadius: "50%", border: m.border,
            ...bg(m.bg), color: m.fg,
            fontWeight: 800, fontSize: fs(12), lineHeight: 1,
            verticalAlign: "middle",
        }}>{num(p)}</span>
    ) : num(p);
}

// ✅ একটি সাব ক্লাসের পেজগুলো (প্রিভিউ + প্রিন্ট)
function ResultSheetPages({ reportData, labels, settings, hidePosition = false, isLastSheet = true, exportRef = null }) {
    const {
        visibleColumns, nameExtras, resultOptions, colorMode, lang, gpaLabelMode, gpaText, gradeText,
        pageOptions, paperSize, orientation, fontScale, signScale, nameWeight, nameSize,
        showShortAddr, bnAddrType,
    } = settings;
    const { data: institutionInfo } = useGetInstitutionInfoQuery();
    const [principal, setPrincipal] = useState(null);
    const [najem, setNajem] = useState(null);
    // SolaimanLipi লোড হওয়ার আগে মাপলে fallback ফন্টের মাপ আসে — লোড শেষে আবার রেন্ডার
    const [fontsReadyTick, setFontsReadyTick] = useState(0);
    useEffect(() => {
        let alive = true;
        document.fonts?.ready?.then(() => { if (alive) setFontsReadyTick((n) => n + 1); }).catch(() => { });
        return () => { alive = false; };
    }, []);

    const fs = (px) => `${(px * fontScale) / 100}px`;

    const nameFontWeight = nameWeight === "bold" ? 700 : 400;

    const pageDims = useMemo(() => getPageDims(paperSize, orientation), [paperSize, orientation]);
    const PAGE_W = pageDims.W;
    const PAGE_H = pageDims.H;
    const isLandscape = pageDims.isLandscape;

    // ✅ অরিয়েন্টেশন অনুযায়ী কলাম মাপ
    const COL = isLandscape ? COL_LANDSCAPE : COL_PORTRAIT;
    const SHORT_COL = isLandscape ? SHORT_COL_LANDSCAPE : SHORT_COL_PORTRAIT;
    const JOINT_LABEL_W = isLandscape ? JOINT_LABEL_W_LANDSCAPE : JOINT_LABEL_W_PORTRAIT;

    const SHORT_TABLE_W = (PAGE_W - SHORT_COL_GAP) / 2;
    const SHORT_NAME_W = Math.floor(
        (SHORT_TABLE_W - SHORT_COL.id - SHORT_COL.avg - SHORT_COL.division) / 2
    );

    const t = { ...TRANSLATIONS.bn, ...(TRANSLATIONS[lang] || {}) };
    const dir = lang === "ar" ? "rtl" : "ltr";
    const num = useMemo(() => makeNum(lang), [lang]);

    const institutionName = getInstitutionName(institutionInfo, lang);
    const institutionAddress = getInstitutionAddress(institutionInfo, lang);

    const activeResultOption = useMemo(() => {
        if (resultOptions.idSerial) return "idSerial";
        if (resultOptions.byDivision) return "byDivision";
        if (resultOptions.byNumber) return "byNumber";
        if (resultOptions.short) return "short";
        return "idSerial";
    }, [resultOptions]);

    const divisionOrder = useMemo(() => {
        const scale = buildDivisionScale(
            reportData?.conditionAverage,
            reportData?.subjectPassNumbers,
            reportData?.divitionList,
            "বিভাগ",
            "bn"
        );
        const map = {};
        scale.rows.forEach((d, i) => { map[d.id] = i; });
        return map;
    }, [reportData]);

    const transformedData = useMemo(() => {
        if (!reportData) return null;
        const base = {
            reportid: reportData.reportid,
            subjectPassNumbers: reportData.subjectPassNumbers,
            conditionAverage: reportData.conditionAverage,
            divitionList: reportData.divitionList,
        };
        const all = Array.isArray(reportData.studentResults) ? reportData.studentResults : [];
        const serialOf = (s) => Number(s?.User?.Admission?.[0]?.AdmissionSerial) || 0;
        const hasJointData = Array.isArray(reportData.jointResult?.exams) && reportData.jointResult.exams.length > 0;
        const totalOf = (s) => {
            const n = hasJointData
                ? calcJointTotal(s, reportData.subjectPassNumbers, reportData.jointResult)
                : calcTotal(s, reportData.subjectPassNumbers);
            return Number.isNaN(n) ? -Infinity : n;
        };

        switch (activeResultOption) {
            case "byDivision": {
                const rank = (s) => divisionOrder[Number(s?.DivisionID)] ?? 999;
                const list = [...all].sort(
                    (a, b) =>
                        rank(a) - rank(b) ||
                        Number(a?.DivisionID) - Number(b?.DivisionID) ||
                        totalOf(b) - totalOf(a) ||
                        serialOf(a) - serialOf(b)
                );
                return { ...base, studentResults: list };
            }
            case "byNumber": {
                const list = [...all].sort(
                    (a, b) => totalOf(b) - totalOf(a) || serialOf(a) - serialOf(b)
                );
                return { ...base, studentResults: list };
            }
            case "short":
            case "idSerial":
            default:
                return { ...base, studentResults: all };
        }
    }, [reportData, activeResultOption, divisionOrder]);

    const conditionAverage = transformedData?.conditionAverage || {};
    const subjectPassNumbers = transformedData?.subjectPassNumbers || [];
    const divisionList = transformedData?.divitionList || [];

    const theme = THEMES[colorMode] || THEMES.color;
    const C = theme.C;
    const S = theme.side;
    const isBW = colorMode === "bw";
    const paletteColor = (i) => theme.palette[Math.min(i, theme.palette.length - 1)];

    const L = (backendKey, tKey) =>
        lang === "bn" ? (labels?.[backendKey] ?? t[tKey]) : t[tKey];

    const gpaHeading =
        gpaText.trim() ||
        (gpaLabelMode === "gpa"
            ? L("GPALabel", "gpa")
            : L("AverageLabel", "average"));
    const gradeHeading = gradeText.trim() || L("GradeLabel", "grade");

    const LABELS = {
        sl: L("SerialLabel", "sl"),
        studentId: L("StudentIDLabel", "studentId"),
        admission: L("AdmissionIDLabel", "admission"),
        name: L("StudentNameLabel", "name"),
        father: L("FatherNameLabel", "father"),
        mother: L("MotherNameLabel", "mother"),
        address: L("AddressLabel", "address"),
        total: L("TotalLabel", "total"),
        gpa: gpaHeading,
        grade: gradeHeading,
        position: L("PositionLabel", "position"),
        average: L("AverageLabel", "average"),
    };

    const examName = getExamName(conditionAverage?.Exam, lang);
    const sessionNameRaw = getSessionName(conditionAverage?.Session, lang);
    const sessionName = lang === "ar" ? num(sessionNameRaw) : sessionNameRaw;
    const className = getClassName(conditionAverage?.SubClass, lang);

    const show = { ...DEFAULT_VISIBLE_COLUMNS, ...(visibleColumns || {}) };
    if (hidePosition) show.pos = false;
    const attendanceOn = isAttendanceOn(reportData);
    if (!attendanceOn) {
        show.present = false;
        show.absent = false;
    }
    const classWorkDays = attendanceOn ? getClassWorkDays(reportData?.studentResults) : null;
    const extrasState = { ...DEFAULT_NAME_EXTRAS, ...(nameExtras || {}) };
    const activeExtras = NAME_EXTRA_OPTIONS.filter((o) => extrasState[o.key]);
    const hasExtras = show.name && activeExtras.length > 0;

    const isShort = activeResultOption === "short";
    const showCol = show;

    // ✅ যৌথ ফলাফল: যুক্ত হওয়া অন্য পরীক্ষাগুলোর নম্বর (backend: reportData.jointResult)
    const jointResult = reportData?.jointResult || null;
    const jointExams = Array.isArray(jointResult?.exams) ? jointResult.exams : [];
    const hasJoint = jointExams.length > 0 && !isShort;
    // হেডারে মোট কর্মদিবসের লাইনের জায়গা; সাধারণ মাপে HEADER_H এই এমনিতেই আঁটে
    const workDaysH = classWorkDays != null && (isShort || hasJoint || fontScale > 100)
        ? Math.ceil((14 * 1.3 * fontScale) / 100) + 2
        : 0;
    const headerH = (isShort ? SHORT_HEADER_H : HEADER_H) + workDaysH;
    // যৌথ ফলাফলে প্রতিটি পরীক্ষার নিজের মোট আলাদা কলামে (মোট কলামে সব পরীক্ষার সমন্বিত মোট)
    const hasExamTotal = hasJoint && showCol.total;

    // যৌথ ফলাফলে প্রতি শিক্ষার্থী = যুক্ত পরীক্ষার সারি + চূড়ান্ত সারি
    const jointSpan = hasJoint ? jointExams.length + 1 : 1;
    const ROW_H = hasJoint
        ? Math.max(JOINT_SUB_ROW_H * jointSpan, hasExtras ? ROW_H_EXTRA : ROW_H_NORMAL)
        : (hasExtras ? ROW_H_EXTRA : ROW_H_NORMAL);
    const nameW = isLandscape
        ? (hasExtras ? NAME_W_EXTRA : NAME_W_NORMAL)
        : (hasExtras ? NAME_W_EXTRA_PORTRAIT : NAME_W_NORMAL_PORTRAIT);

    // ✅ বিষয়ের নম্বর কলামের অটো মাপ
    const subjectColW = useMemo(() => {
        const maxW = isLandscape ? SUBJECT_MAX_W.landscape : SUBJECT_MAX_W.portrait;
        if (!maxW) return null; // সমান ভাগ
        const n = subjectPassNumbers.length;
        if (!n) return null;

        const fixed =
            (showCol.sl ? COL.sl : 0) +
            (showCol.admission ? COL.admission : 0) +
            (showCol.id ? COL.id : 0) +
            (hasJoint ? JOINT_LABEL_W : 0) +
            (hasExamTotal ? COL.total : 0) +
            (showCol.total ? COL.total : 0) +
            (showCol.gpa ? COL.gpa : 0) +
            (showCol.grade ? COL.grade : 0) +
            (showCol.pos ? COL.pos : 0) +
            (showCol.present ? COL.present : 0) +
            (showCol.absent ? COL.absent : 0) +
            (showCol.name ? nameW : 0);

        const share = Math.floor((PAGE_W - 8 - fixed) / n);
        return Math.max(SUBJECT_MIN_W, Math.min(maxW, share));
    }, [
        isLandscape, subjectPassNumbers.length, PAGE_W, COL, JOINT_LABEL_W, hasJoint, hasExamTotal, nameW,
        showCol.sl, showCol.admission, showCol.id, showCol.name,
        showCol.total, showCol.gpa, showCol.grade, showCol.pos,
        showCol.present, showCol.absent,
    ]);

    const nameColW = useMemo(() => {
        if (isLandscape) return nameW;
        const fixedNoName =
            (showCol.sl ? COL.sl : 0) +
            (showCol.admission ? COL.admission : 0) +
            (showCol.id ? COL.id : 0) +
            (hasJoint ? JOINT_LABEL_W : 0) +
            (hasExamTotal ? COL.total : 0) +
            (showCol.total ? COL.total : 0) +
            (showCol.gpa ? COL.gpa : 0) +
            (showCol.grade ? COL.grade : 0) +
            (showCol.pos ? COL.pos : 0) +
            (showCol.present ? COL.present : 0) +
            (showCol.absent ? COL.absent : 0);
        // pageBox এর দুই পাশে ৩px প্যাডিং
        const rest = PAGE_W - 6 - fixedNoName - (subjectColW || 0) * subjectPassNumbers.length;
        return Math.max(nameW, rest);
    }, [
        isLandscape, nameW, PAGE_W, COL, JOINT_LABEL_W, hasJoint, hasExamTotal, subjectColW, subjectPassNumbers.length,
        showCol.sl, showCol.admission, showCol.id, showCol.total, showCol.gpa, showCol.grade, showCol.pos,
        showCol.present, showCol.absent,
    ]);

    const studentResultsDetails = Array.isArray(transformedData?.studentResults)
        ? transformedData.studentResults
        : [];

    const subjectCount = useMemo(() => {
        const n = Number(conditionAverage?.SubSonkha);
        if (n > 0) return n;
        return subjectPassNumbers.length;
    }, [conditionAverage, subjectPassNumbers]);

    const isPointBased = Number(conditionAverage?.ExamType) === 4;

    const summarySubjectCount = useMemo(() => {
        if (isPointBased) return subjectCount;
        const n = Number(conditionAverage?.AverageSubsonkha);
        return n > 0 ? n : subjectCount;
    }, [isPointBased, conditionAverage, subjectCount]);

    const passMarks = useMemo(
        () => subjectPassNumbers.map((s) => getPassMark(s)),
        [subjectPassNumbers]
    );

    // প্রতি বিষয়ে সর্বোচ্চ নম্বর (সংক্ষিপ্ত ফলাফলে বিষয় নেই, তাই সেখানে লাগে না)
    const showHighest = !!pageOptions.highestMark && !isShort && studentResultsDetails.length > 0;
    const highestMarks = useMemo(() => {
        if (!showHighest) return [];
        return Array.from({ length: subjectCount }, (_, i) => {
            const marks = studentResultsDetails
                .map((s) => s[`SubVal${i + 1}`])
                .filter(isFilled)
                .map(Number)
                .filter(Number.isFinite);
            return marks.length ? Math.max(...marks) : null;
        });
    }, [showHighest, subjectCount, studentResultsDetails]);

    const divisionScale = useMemo(
        () => buildDivisionScale(conditionAverage, subjectPassNumbers, divisionList, t.divisionFallback, lang),
        [conditionAverage, subjectPassNumbers, divisionList, t.divisionFallback, lang]
    );

    const gradeColorMap = useMemo(
        () => buildGradeColorMap(divisionList, divisionScale),
        [divisionList, divisionScale]
    );

    const getGradeColor = (studentResult, avg) => pickGradeColor(studentResult, avg, gradeColorMap, C.text);

    // ✅ ExamType === 4 হলে GPA1, GPA2... এর গড়; নাহলে আগের মতো গড়
    const getGpaValue = (studentResult, avg) =>
        isPointBased
            ? calcGpa(studentResult, subjectPassNumbers, subjectCount, conditionAverage?.AverageSubsonkha)
            : avg;

    const divisionStats = useMemo(() => {
        const allStudents =
            Array.isArray(reportData?.studentResults) && reportData.studentResults.length
                ? reportData.studentResults
                : studentResultsDetails;

        const counts = {};
        const extraNames = {};
        allStudents.forEach((s) => {
            const id = Number(getFirstValue(s?.DivisionID, s?.Division?.ID));
            if (Number.isNaN(id)) return;
            counts[id] = (counts[id] || 0) + 1;
            const nm = getDivisionName(s?.Division, lang);
            if (nm) extraNames[id] = nm;
        });

        const rows = divisionScale.rows.map((d) => ({
            id: d.id,
            label: d.name,
            count: counts[d.id] || 0,
        }));

        Object.keys(counts).forEach((k) => {
            const id = Number(k);
            if (!rows.some((r) => r.id === id)) {
                rows.push({ id, label: extraNames[id] ?? `${t.divisionFallback} ${id}`, count: counts[id] });
            }
        });

        return { rows, total: allStudents.length };
    }, [reportData, studentResultsDetails, divisionScale, t.divisionFallback, lang]);

    useEffect(() => {
        if (institutionInfo?.SignaturePrincipal?.data) {
            const buf = Buffer.from(institutionInfo.SignaturePrincipal.data);
            setPrincipal(`data:image/png;base64,${buf.toString("base64")}`);
        }
        if (institutionInfo?.SignatureNajem?.data) {
            const buf = Buffer.from(institutionInfo.SignatureNajem.data);
            setNajem(`data:image/png;base64,${buf.toString("base64")}`);
        }
    }, [institutionInfo]);

    /* ═══════════════════════════════════════════════════════════
       PAGE BREAK / ROW CAPACITY
       ═══════════════════════════════════════════════════════════ */
    // ✅ শর্ট ঠিকানা সহ নাম এক লাইনে না আঁটলে সেই শিক্ষার্থীর সারি উঁচু হবে (লেখা ছোট হবে না)
    //    Map: student object → true (দুই লাইন)
    const twoLineMap = useMemo(() => {
        const map = new Map();
        if (!showShortAddr || !showCol.name) return map;
        if (!isShort && hasExtras) return map; // পিতার নাম সহ মোড আগে থেকেই ২ লাইনের
        const scale = fontScale / 100;
        const base = isShort ? Math.min(nameSize, 15) : nameSize;
        // ঘরের ভেতরের জায়গা: নরমাল = ৮px+৩px প্যাডিং, সংক্ষিপ্ত = ৬px+৩px, সাথে বর্ডার
        const availW = (isShort ? SHORT_NAME_W - 10 : nameColW - 12) * 0.97;
        studentResultsDetails.forEach((s) => {
            const addr = getShortAddress(s?.User, lang, bnAddrType);
            if (!addr) return;
            const w =
                measureTextPx(getStudentName(s?.User, lang), base * scale, nameFontWeight) +
                measureTextPx(` - ${addr}`, Math.max(10, base - 2) * scale, 400);
            if (w > availW) map.set(s, true);
        });
        return map;
        // fontsReadyTick: ফন্ট লোড হলে আবার মাপা
    }, [
        showShortAddr, showCol.name, isShort, hasExtras, fontScale, nameSize, nameFontWeight,
        SHORT_NAME_W, nameColW, studentResultsDetails, lang, bnAddrType, fontsReadyTick,
    ]);

    // দুই লাইনের সারির উচ্চতা = নামের লাইন + ঠিকানার লাইন (line-height 1.3) + উপরে-নিচে ফাঁকা
    const twoLineRowH = (base) =>
        Math.ceil((base + Math.max(10, base - 2)) * (fontScale / 100) * 1.3) + 6;

    /* ═══════════════════════════════════════════════════════════
       PAGE BREAK / ROW CAPACITY (প্রতি সারির নিজস্ব উচ্চতা)
       ═══════════════════════════════════════════════════════════ */
    const pagesInfo = useMemo(() => {
        const list = studentResultsDetails;
        const baseRow = isShort ? SHORT_ROW_H : ROW_H;
        const tallRow = Math.max(baseRow, twoLineRowH(isShort ? Math.min(nameSize, 15) : nameSize));
        const heightOf = (s) => (twoLineMap.get(s) ? tallRow : baseRow);

        if (!list.length) return [{ students: [], rowHs: [], perCol: 1 }];

        const getAvail = (headerOn, sigOn) => {
            const top = isShort
                ? (headerOn ? headerH + HEADER_GAP : 0) + SHORT_THEAD_H
                : (headerOn ? headerH + HEADER_GAP : 0) + THEAD_H;
            const sig = sigOn ? getSignatureH(signScale, fontScale) + SIGNATURE_MARGIN : 0;
            return PAGE_H - top - sig - FOOTER_RESERVE - SAFETY;
        };

        // একটা কলামে (avail উচ্চতায়) items[from..] থেকে কয়টা আঁটে
        const fitCol = (items, from, avail) => {
            let sum = 0;
            let n = 0;
            for (let i = from; i < items.length; i++) {
                const h = heightOf(items[i]);
                if (sum + h > avail) break;
                sum += h;
                n += 1;
            }
            return n;
        };
        // পুরো পেজে কয়টা আঁটে (সংক্ষিপ্তে বাম কলাম ভরে তারপর ডান কলাম)
        const capOf = (items, avail) => {
            const left = Math.max(1, fitCol(items, 0, avail));
            if (!isShort) return left;
            return left + fitCol(items, left, avail);
        };

        const infos = [];
        let remaining = [...list];
        let idx = 0;

        while (remaining.length > 0) {
            const headerOn = pageOptions.everyPageHeader || idx === 0;
            const sigOn = pageOptions.everyPageSignature;

            const availWith = getAvail(headerOn, true);
            const capWith = capOf(remaining, availWith);

            let take;
            let availUsed;
            let isLast = false;

            // শেষ পেজে "সর্বোচ্চ নম্বর" সারির জায়গা রাখা
            const availLast = availWith - (showHighest ? HIGHEST_ROW_H : 0);
            const capLast = showHighest ? capOf(remaining, availLast) : capWith;

            if (remaining.length <= capLast) {
                take = remaining.length;
                availUsed = availLast;
                isLast = true;
            } else if (sigOn) {
                take = capWith;
                availUsed = availWith;
            } else {
                const availNo = getAvail(headerOn, false);
                const capNo = capOf(remaining, availNo);
                // বাকি সব এই পেজে আঁটলেও সিগনেচারের জায়গা রাখতে capWith নিই, যাতে শেষ পেজে সিগনেচার বসে
                take = remaining.length <= capNo ? capWith : capNo;
                availUsed = availNo;
            }
            // সারিটির জায়গা না হলে অন্তত একজন পরের পেজে যাবে, যাতে সারিটি তালিকার সাথেই থাকে
            if (!isLast) take = Math.min(take, remaining.length - 1);
            take = Math.max(1, take);

            const students = remaining.slice(0, take);
            remaining = remaining.slice(take);

            const baseHs = students.map(heightOf);
            const full = !isLast || take === capLast;

            let perCol = take;
            let colSum = baseHs.reduce((a, b) => a + b, 0);
            if (isShort) {
                perCol = Math.min(take, Math.max(1, fitCol(students, 0, availUsed)));
                const leftSum = baseHs.slice(0, perCol).reduce((a, b) => a + b, 0);
                const rightSum = baseHs.slice(perCol).reduce((a, b) => a + b, 0);
                colSum = Math.max(leftSum, rightSum);
            }

            // পেজ ভরা থাকলে ফাঁকা জায়গা ভরাতে সব সারি সমান অনুপাতে লম্বা (সর্বোচ্চ MAX_STRETCH)
            const stretch = full && colSum > 0
                ? Math.max(1, Math.min(MAX_STRETCH, availUsed / colSum))
                : 1;
            const rowHs = baseHs.map((h) => Math.floor(h * stretch));

            infos.push({ students, rowHs, perCol });
            idx += 1;
        }

        return infos;
    }, [studentResultsDetails, ROW_H, isShort, pageOptions.everyPageHeader, pageOptions.everyPageSignature, PAGE_H, twoLineMap, fontScale, nameSize, signScale, showHighest, headerH,
    ]);

    const pages = useMemo(() => pagesInfo.map((p) => p.students), [pagesInfo]);

    const totalExaminees = divisionStats.total;

    const getToday = () => {
        const d = new Date();
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        return num(`${dd}/${mm}/${yyyy}`);
    };

    const styles = {
        td: {
            border: `1px solid ${C.border}`, padding: "0 3px", textAlign: "center",
            verticalAlign: "middle", fontSize: fs(CELL_FONT),
            overflow: "hidden", whiteSpace: "nowrap", color: C.text,
        },
        th: {
            border: `1px solid ${C.border}`, padding: "2px", textAlign: "center",
            verticalAlign: "middle", fontSize: fs(TH_FONT), fontWeight: 700,
            color: C.primaryDark, overflow: "hidden", ...bg(C.primarySoft),
        },
    };
    const thStrong = { ...styles.th, ...bg(C.primaryMid), color: C.primaryDark };

    const sideTitle = {
        ...bg(S.headBg), color: S.headFg, textAlign: "center",
        fontSize: fs(isLandscape ? 13 : 12), fontWeight: 700, height: "26px", lineHeight: "26px",
        flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden",
        ...(isBW ? { borderBottom: `1px solid ${S.border}` } : {}),
    };
    const sideBox = {
        border: `1px solid ${S.border}`, alignSelf: "stretch",
        overflow: "hidden", ...bg(S.bodyBg),
        display: "flex", flexDirection: "column", minHeight: 0,
    };
    const sideBody = {
        flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
        padding: "3px 0",
    };
    const sideRowBase = {
        flex: 1, display: "grid", alignItems: "center",
        fontSize: fs(isLandscape ? 13 : 12), minHeight: 0, color: S.text,
    };
    const cellCenter = { display: "flex", alignItems: "center", justifyContent: "center" };

    const jointLegendText = hasJoint
        ? t.jointLegend(
            t.jointMethods?.[jointResult?.resultType] || "",
            jointExams
                .map((exam) => {
                    const name = getExamName(exam, lang) || num(exam.ExamID);
                    const w = Number(exam.Weight);
                    return jointResult?.resultType === "percentage" && Number.isFinite(w) && w > 0
                        ? `${name} (${num(w)}%)`
                        : name;
                })
                .join(" + ")
        )
        : "";

    // প্রতিটি সারির লেবেল: যুক্ত পরীক্ষাগুলো, শেষে বর্তমান পরীক্ষার নাম (না থাকলে চূড়ান্ত)
    const jointRowLabels = hasJoint
        ? [
            ...jointExams.map((exam) => getExamName(exam, lang) || num(exam.ExamID)),
            examName || t.jointFinal,
        ]
        : [];

    const renderCenterTitle = () => (
        <div style={{ textAlign: "center", alignSelf: "center", minWidth: 0 }}>
            <h1 style={{ fontSize: fs(isLandscape ? 22 : 19), fontWeight: 800, margin: 0, lineHeight: 1.25, color: C.primaryDark }}>
                {institutionName}
            </h1>
            <p style={{ fontSize: fs(isLandscape ? 13 : 12), fontWeight: 600, margin: "3px 0 0", color: C.muted }}>
                {institutionAddress}
            </p>
            <h2 style={{ fontSize: fs(14), margin: "6px 0 0", fontWeight: 600, color: C.text }}>
                {examName} — {sessionName}
            </h2>
            <div style={{
                display: "inline-block", ...bg(C.primaryMid), color: C.primaryDark,
                border: `1.5px solid ${C.primary}`, padding: "2px 22px",
                marginTop: "7px", fontWeight: 800, fontSize: fs(15),
                lineHeight: "22px", borderRadius: "999px",
            }}>
                {t.resultTitle}
            </div>
            <p style={{ fontSize: fs(16), margin: "6px 0 0", fontWeight: 600, color: C.text }}>
                {t.classLabel} : <span style={{ color: C.primary }}>{className}</span>
            </p>
            {classWorkDays != null && (
                <p style={{ fontSize: fs(16), margin: "10px 0 0", fontWeight: 600, color: C.text, lineHeight: 1.3 }}>
                    {t.workDays} : <span style={{ color: C.primary }}>{num(classWorkDays)} দিন</span>
                </p>
            )}
            {hasJoint && (
                <p style={{ fontSize: fs(11), margin: "4px 0 0", fontWeight: 600, color: C.muted, lineHeight: 1.3 }}>
                    {jointLegendText}
                </p>
            )}
        </div>
    );

    const renderHeaderBlock = () => (
        <div style={{
            display: "grid",
            // ✅ পোর্ট্রেটে সাইড বক্স একটু সরু, যাতে মাঝের টাইটেল জায়গা পায়
            gridTemplateColumns: isLandscape ? "220px 1fr 290px" : "170px 1fr 250px",
            gridTemplateRows: "1fr",
            gap: isLandscape ? "16px" : "10px",
            padding: "10px 0", borderBottom: `3px solid ${C.primary}`,
            height: `${headerH}px`, boxSizing: "border-box", overflow: "hidden",
            marginBottom: `${HEADER_GAP}px`,
        }}>
            <div style={sideBox}>
                <div style={sideTitle}>{t.totalExaminees} = {num(totalExaminees)}</div>
                <div style={sideBody}>
                    {divisionStats.rows.map((item, i) => (
                        <div key={item.id ?? i} style={{
                            ...sideRowBase,
                            gridTemplateColumns: isLandscape ? "1fr 22px 52px" : "1fr 16px 40px",
                            ...bg(i % 2 ? S.altBg : S.bodyBg),
                        }}>
                            <div style={{
                                paddingInlineStart: "8px", whiteSpace: "nowrap",
                                overflow: "hidden", textOverflow: "ellipsis",
                                color: paletteColor(i), fontWeight: 700,
                            }}>{item.label}</div>
                            <div style={cellCenter}>=</div>
                            <div style={{
                                ...cellCenter, justifyContent: "flex-start", paddingInlineStart: "6px",
                                fontWeight: 700,
                            }}>
                                {num(item.count)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {renderCenterTitle()}

            <div style={sideBox}>
                <div style={sideTitle}>
                    {isPointBased
                        ? "গ্রেডিং স্কেল"
                        : t.subjectsTitle(
                            num(summarySubjectCount),
                            num(divisionScale.top),
                            num(divisionScale.top * summarySubjectCount)
                        )}
                </div>
                <div style={sideBody}>
                    {divisionScale.rows.map((item, i) => (
                        <div key={item.id ?? i} style={{
                            ...sideRowBase,
                            gridTemplateColumns: isPointBased
                                ? (isLandscape
                                    ? "1fr 14px 78px 14px 52px"
                                    : "1fr 12px 68px 12px 44px")
                                : (isLandscape
                                ? "1fr 14px 40px 20px 20px 16px 52px"
                                : "1fr 12px 34px 16px 16px 14px 44px"),
                            ...bg(i % 2 ? S.altBg : S.bodyBg),
                        }}>
                            <div style={{
                                paddingInlineStart: "8px", whiteSpace: "nowrap",
                                overflow: "hidden", textOverflow: "ellipsis",
                                color: paletteColor(i), fontWeight: 700,
                            }}>{item.name}</div>
                            {isPointBased ? (
                                <>
                                    <div style={cellCenter}>=</div>
                                    <div style={{ ...cellCenter, justifyContent: "center", whiteSpace: "nowrap" }}>
                                        {num(item.upper)}-{num(item.num)}
                                    </div>
                                    <div style={cellCenter}>=</div>
                                    <div style={{ ...cellCenter, justifyContent: "flex-end", paddingInlineEnd: "2px" }}>
                                        {Number(item.gpa).toFixed(2)}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div style={cellCenter}>:</div>
                                    <div style={{ ...cellCenter, justifyContent: "flex-end" }}>{num(item.num)}</div>
                                    <div style={cellCenter}>×</div>
                                    <div style={cellCenter}>{num(summarySubjectCount)}</div>
                                    <div style={cellCenter}>=</div>
                                    <div style={{ ...cellCenter, justifyContent: "flex-start", paddingInlineStart: "2px" }}>
                                        {num(item.num * summarySubjectCount)}
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderShortHeaderBlock = () => (
        <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "8px 0", borderBottom: `3px solid ${C.primary}`,
            height: `${headerH}px`, boxSizing: "border-box",
            overflow: "hidden", marginBottom: `${HEADER_GAP}px`,
        }}>
            {renderCenterTitle()}
        </div>
    );

    // ✅ কলাম গ্রুপ:
    //    - ল্যান্ডস্কেপ: নামের কলামে নির্দিষ্ট মাপ, বিষয়গুলো সমান ভাগ
    //    - পোর্ট্রেট: বিষয়ের কলামে কমপ্যাক্ট নির্দিষ্ট মাপ, নামের কলাম অটো (বাকি সব জায়গা পায়)
    const renderColGroup = () => (
        <colgroup>
            {showCol.sl && <col style={{ width: `${COL.sl}px` }} />}
            {showCol.admission && <col style={{ width: `${COL.admission}px` }} />}
            {showCol.id && <col style={{ width: `${COL.id}px` }} />}
            {showCol.name && <col style={isLandscape ? { width: `${nameW}px` } : undefined} />}
            {hasJoint && <col style={{ width: `${JOINT_LABEL_W}px` }} />}
            {subjectPassNumbers.map((_, i) => (
                <col key={i} style={subjectColW ? { width: `${subjectColW}px` } : undefined} />
            ))}
            {hasExamTotal && <col style={{ width: `${COL.total}px` }} />}
            {showCol.total && <col style={{ width: `${COL.total}px` }} />}
            {showCol.gpa && <col style={{ width: `${COL.gpa}px` }} />}
            {showCol.grade && <col style={{ width: `${COL.grade}px` }} />}
            {showCol.pos && <col style={{ width: `${COL.pos}px` }} />}
            {showCol.present && <col style={{ width: `${COL.present}px` }} />}
            {showCol.absent && <col style={{ width: `${COL.absent}px` }} />}
        </colgroup>
    );

    const nameHeaderLabel = [
        LABELS.name,
        ...activeExtras.map((o) => {
            if (o.key === "father") return LABELS.father;
            if (o.key === "mother") return LABELS.mother;
            if (o.key === "address") return LABELS.address;
            return o.label;
        }),
    ].join(" - ");

    const renderColumnHeaderRow = () => (
        <tr style={{ height: `${THEAD_H}px` }}>
            {showCol.sl && <th style={styles.th}>{LABELS.sl}</th>}
            {showCol.admission && <th style={styles.th}>{LABELS.admission}</th>}
            {showCol.id && <th style={styles.th}>{LABELS.studentId}</th>}
            {showCol.name && (
                <th style={{ ...styles.th, textAlign: "start", paddingInlineStart: "8px" }}>{nameHeaderLabel}</th>
            )}
            {hasJoint && <th style={styles.th}>{t.jointExamCol}</th>}
            {subjectPassNumbers.map((subject, i) => (
                <th key={i} style={{ ...styles.th, padding: "4px 1px" }}>
                    <span style={{
                        display: "inline-block", writingMode: "vertical-rl", transform: "rotate(180deg)",
                        height: `${THEAD_H - 12}px`, fontSize: fs(TH_FONT), fontWeight: 700,
                        lineHeight: 1.2, textAlign: "center", overflow: "hidden",
                    }}>{getSubjectLabel(subject, lang, t.subjectFallback)}</span>
                </th>
            ))}
            {hasExamTotal && <th style={{ ...thStrong, whiteSpace: "normal", lineHeight: 1.2 }}>{t.jointExamTotalCol}</th>}
            {showCol.total && <th style={thStrong}>{LABELS.total}</th>}
            {showCol.gpa && <th style={thStrong}>{LABELS.gpa}</th>}
            {showCol.grade && <th style={thStrong}>{LABELS.grade}</th>}
            {showCol.pos && <th style={thStrong}>{LABELS.position}</th>}
            {["present", "absent"].filter((key) => showCol[key]).map((key) => (
                <th key={key} style={{ ...thStrong, padding: "4px 1px" }}>
                    <span style={{
                        display: "inline-block", writingMode: "vertical-rl", transform: "rotate(180deg)",
                        height: `${THEAD_H - 12}px`, lineHeight: 1.2, textAlign: "center", overflow: "hidden",
                    }}>{t[key]}</span>
                </th>
            ))}
        </tr>
    );

    // ✅ নামের পরে শর্ট ঠিকানা (নামের চেয়ে একটু ছোট ও হালকা)
    const getShortAddrText = (studentResult) =>
        showShortAddr ? getShortAddress(studentResult?.User, lang, bnAddrType) : "";
    const renderShortAddr = (addr, baseSize) =>
        addr ? (
            <span style={{ fontWeight: 400, fontSize: fs(Math.max(10, baseSize - 2)), color: C.muted }}>
                {" - "}{addr}
            </span>
        ) : null;

    // দুই লাইন: উপরে নাম, নিচে ঠিকানা — ফন্ট সাইজ এক লাইনের মতোই, সারি উঁচু হয়
    const renderTwoLineName = (name, addr, baseSize) => {
        const line = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.3 };
        return (
            <>
                <div style={{ ...line, fontSize: fs(baseSize), fontWeight: nameFontWeight }}>{name}</div>
                <div style={{ ...line, fontSize: fs(Math.max(10, baseSize - 2)), fontWeight: 400, color: C.muted }}>{addr}</div>
            </>
        );
    };

    const renderNameCell = (studentResult, rowBg, tdBase, rowSpan = 1) => {
        const studentName = getStudentName(studentResult?.User, lang);
        const shortAddr = getShortAddrText(studentResult);
        // padding: শুরুতে ৮px + শেষে ৩px + বর্ডার
        if (!hasExtras && twoLineMap.get(studentResult)) {
            return (
                <td rowSpan={rowSpan} style={{
                    ...tdBase, ...bg(rowBg), textAlign: "start",
                    paddingInlineStart: "8px", whiteSpace: "normal", lineHeight: "normal",
                }}>{renderTwoLineName(studentName, shortAddr, nameSize)}</td>
            );
        }
        if (!hasExtras) {
            return (
                <td rowSpan={rowSpan} style={{
                    ...tdBase, ...bg(rowBg), textAlign: "start",
                    paddingInlineStart: "8px",
                    // ✅ নামের সেটিং: ফন্ট সাইজ + বোল্ড/নরমাল
                    fontSize: fs(nameSize),
                    fontWeight: nameFontWeight,
                    textOverflow: "ellipsis",
                }}>{studentName}{renderShortAddr(shortAddr, nameSize)}</td>
            );
        }
        // পিতার নাম/ঠিকানা সহ দেখালে ২ লাইনে আঁটাতে নামের সাইজ সর্বোচ্চ ১৩px পর্যন্ত
        const extraFont = Math.max(10, Math.min(13, nameSize - 2));
        const extraLine = extraFont + 3;
        const extras = activeExtras.map((o) => getExtraValue(studentResult, o)).filter((v) => v !== "");
        return (
            <td rowSpan={rowSpan} style={{ ...tdBase, ...bg(rowBg), textAlign: "start", padding: "0 6px", whiteSpace: "normal" }}>
                <div style={{
                    display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2,
                    overflow: "hidden", fontSize: fs(extraFont), lineHeight: `${extraLine}px`,
                    maxHeight: `${extraLine * 2}px`, wordBreak: "break-word",
                }}>
                    <span style={{ fontWeight: nameFontWeight }}>{studentName}</span>
                    {shortAddr && <span>{" - "}{shortAddr}</span>}
                    {extras.map((v, i) => (<span key={i}>{" - "}{v}</span>))}
                </div>
            </td>
        );
    };

    const getSerial = (globalIndex) => globalIndex + 1;

    const renderAdmission = (serial) =>
        lang === "bn" ? convertOnLanguageChange(serial) : num(serial);

    const failMark = FAIL_MARK[colorMode] || FAIL_MARK.color;

    const renderPosition = (studentResult) => (
        <PositionMark value={studentResult.Positions} medals={theme.medals} num={num} fs={fs} />
    );

    // যৌথ ফলাফলে একজন শিক্ষার্থী = একাধিক সারি (প্রতিটি যুক্ত পরীক্ষা + চূড়ান্ত);
    // ক্রমিক, আইডি, নাম, মোট, গড়, বিভাগ, স্থান rowSpan দিয়ে একত্রিত।
    // একজন শিক্ষার্থীর মোট, গড়/জিপিএ ও বিভাগ (প্রিভিউ, প্রিন্ট ও Excel একই হিসাব ব্যবহার করে)
    const getStudentSummary = (studentResult) =>
        summarizeResult(studentResult, reportData, divisionScale, lang, hasJoint);

    // ✅ Excel এর একটি অংশ: স্ক্রিনে যে কলাম, ক্রম ও ভাষা আছে সেটাই; সংখ্যা সংখ্যা হিসেবেই যায়
    const buildExportSection = () => {
        const cell = (v) => {
            if (!isFilled(v)) return "";
            const text = String(v).trim();
            // 0012 এর মতো আইডির সামনের শূন্য যেন না হারায়
            return text !== "" && !/^0\d/.test(text) && Number.isFinite(Number(text)) ? Number(text) : v;
        };
        const round2 = (v) => Math.round(v * 100) / 100;
        const nameWithAddr = (s) =>
            [getStudentName(s?.User, lang), getShortAddrText(s)].filter(Boolean).join(" - ");
        const nameWidth = hasExtras || showShortAddr ? 40 : 28;
        const fatherOpt = NAME_EXTRA_OPTIONS.find((o) => o.key === "father");

        const columns = isShort
            ? [
                { label: LABELS.studentId, width: 12, value: (s) => cell(s?.User?.UserCode) },
                { label: LABELS.name, width: nameWidth, value: nameWithAddr },
                { label: LABELS.father, width: 28, value: (s) => getExtraValue(s, fatherOpt) },
                { label: LABELS.gpa, width: 10, value: (s, i, sum) => round2(sum.gpaValue) },
                { label: LABELS.grade, width: 16, value: (s) => getDivisionName(s?.Division, lang) },
            ]
            : [
                showCol.sl && { label: LABELS.sl, width: 8, value: (s, i) => i + 1 },
                showCol.admission && {
                    label: LABELS.admission, width: 10,
                    value: (s) => cell(s?.User?.Admission?.[0]?.AdmissionSerial),
                },
                showCol.id && { label: LABELS.studentId, width: 12, value: (s) => cell(s?.User?.UserCode) },
                showCol.name && {
                    label: nameHeaderLabel, width: nameWidth,
                    value: (s) => [nameWithAddr(s), ...activeExtras.map((o) => getExtraValue(s, o))]
                        .filter(Boolean).join(" - "),
                },
                ...subjectPassNumbers.flatMap((subject, mi) => {
                    const label = getSubjectLabel(subject, lang, t.subjectFallback);
                    return [
                        // যৌথ ফলাফল: যুক্ত পরীক্ষাগুলোর নম্বর আলাদা কলামে
                        ...(hasJoint ? jointExams : []).map((_, k) => ({
                            label: `${label} (${jointRowLabels[k]})`, width: 14,
                            value: (s) => cell(jointResult?.marks?.[s?.UserID]?.[mi]?.[k]),
                        })),
                        {
                            label: hasJoint ? `${label} (${jointRowLabels[jointExams.length]})` : label,
                            width: hasJoint ? 14 : 11,
                            highest: showHighest ? highestMarks[mi] : null,
                            value: (s) => cell(s[`SubVal${mi + 1}`]),
                        },
                    ];
                }),
                showCol.total && { label: LABELS.total, width: 9, value: (s, i, sum) => round2(sum.displayTotal) },
                showCol.gpa && { label: LABELS.gpa, width: 9, value: (s, i, sum) => round2(sum.displayGpa) },
                showCol.grade && { label: LABELS.grade, width: 16, value: (s, i, sum) => sum.displayDivisionName },
                showCol.present && { label: t.present, width: 9, value: (s) => cell(getPresentDays(s)) },
                showCol.absent && { label: t.absent, width: 9, value: (s) => cell(getAbsentDays(s)) },
            ].filter(Boolean);

        const rows = studentResultsDetails.map((s, i) => {
            const sum = getStudentSummary(s);
            return columns.map((c) => c.value(s, i, sum));
        });
        if (showHighest) {
            const firstMark = columns.findIndex((c) => c.highest !== undefined);
            rows.push(columns.map((c, i) =>
                i === 0 && firstMark > 0 ? t.highestMark : (c.highest ?? "")
            ));
        }

        return {
            institutionName,
            institutionAddress,
            title: `${t.resultTitle} — ${[examName, sessionName].filter(Boolean).join(" — ")}`,
            heading: [
                `${t.classLabel} : ${className}`,
                `${t.totalExaminees} : ${num(totalExaminees)}`,
                classWorkDays != null && `${t.workDays} : ${num(classWorkDays)}`,
            ].filter(Boolean).join("   |   "),
            stats: divisionStats.rows.map((d) => `${d.label} = ${num(d.count)}`).join("   |   "),
            rtl: lang === "ar",
            header: columns.map((c) => c.label),
            widths: columns.map((c) => c.width),
            rows,
        };
    };
    useImperativeHandle(exportRef, () => buildExportSection);

    const renderRow = (studentResult, globalIndex, rowH) => {
        const span = jointSpan;
        const subH = rowH / span;
        const zebra = globalIndex % 2 === 1;
        const rowBg = zebra ? C.primaryFaint : "#fff";
        const {
            total, avg, displayTotal, displayGpa, displayDivisionID, displayDivisionName,
        } = getStudentSummary(studentResult);
        const gc = getGradeColor(studentResult, avg);
        const gradeBg = gc.bg;
        const gradeFg = gc.fg;
        const subjectCount = conditionAverage?.SubSonkha || 0;
        const userJointMarks = hasJoint ? jointResult?.marks?.[studentResult?.UserID] : null;
        const displayGradeColor = displayDivisionID != null
            ? (gradeColorMap[displayDivisionID] || getGradeColor(studentResult, displayGpa))
            : gc;

        const spanTd = span > 1
            ? { ...styles.td, lineHeight: 1.25 }
            : { ...styles.td, height: `${rowH}px`, lineHeight: `${rowH - 2}px` };
        const subTd = { ...styles.td, height: `${subH}px`, lineHeight: `${subH - 2}px` };
        // একই শিক্ষার্থীর সারিগুলোর মাঝে হালকা ড্যাশ লাইন
        const innerEdges = (r) => ({
            ...(r > 0 ? { borderTop: `1px dashed ${C.borderSoft}` } : {}),
            ...(r < span - 1 ? { borderBottom: `1px dashed ${C.borderSoft}` } : {}),
        });

        const renderFinalMark = (mi, edge) => {
            const val = studentResult[`SubVal${mi + 1}`];
            const failed = isBelowPass(val, passMarks[mi] ?? null);
            const isZero = passMarks[mi] == null && isFilled(val) && Number(val) === 0;
            const warn = failed || isZero;
            return (
                <td key={mi} style={{
                    ...subTd, ...edge,
                    ...bg(failed ? failMark.bg : rowBg),
                    color: failed ? failMark.fg : (isZero ? C.danger : C.text),
                    fontWeight: span > 1 || warn ? 700 : 400,
                    textDecoration: failed ? failMark.textDecoration : "none",
                }}>{num(val)}</td>
            );
        };

        const renderSourceMark = (mi, k, edge) => {
            const val = userJointMarks?.[mi]?.[k];
            const filled = isFilled(val);
            const failed = filled && isBelowPass(val, passMarks[mi] ?? null);
            return (
                <td key={mi} style={{
                    ...subTd, ...edge, ...bg(rowBg),
                    fontSize: fs(12), fontWeight: 400,
                    color: failed ? C.danger : (filled ? C.text : C.muted),
                }}>{filled ? num(val) : "–"}</td>
            );
        };

        // প্রতি পরীক্ষার সারির নিজের মোট: যুক্ত পরীক্ষা = ওই সারির নম্বর যোগ, চূড়ান্ত সারি = বর্তমান পরীক্ষার মোট
        const renderExamTotal = (r, edge) => {
            const isFinal = r === span - 1;
            let value = total;
            if (!isFinal) {
                let sum = 0;
                let filledCount = 0;
                for (let mi = 0; mi < subjectCount; mi++) {
                    if (subjectPassNumbers[mi] && isKerat(subjectPassNumbers[mi])) continue;
                    const val = userJointMarks?.[mi]?.[r];
                    if (!isFilled(val)) continue;
                    const n = Number(val);
                    if (!Number.isFinite(n)) continue;
                    sum += n;
                    filledCount++;
                }
                value = filledCount ? sum : null;
            }
            return (
                <td style={{
                    ...subTd, ...edge, ...bg(isFinal ? C.primarySoft : rowBg),
                    fontSize: fs(isFinal ? 13 : 12), fontWeight: isFinal ? 700 : 500,
                    color: value == null ? C.muted : (isFinal ? C.primaryDark : C.text),
                }}>{value == null ? "–" : num(value)}</td>
            );
        };

        const renderLabel = (r, edge) => {
            const isFinal = r === span - 1;
            return (
                <td title={jointRowLabels[r]} style={{
                    ...subTd, ...edge, ...bg(isFinal ? C.primarySoft : rowBg),
                    textAlign: "start", paddingInlineStart: "5px", textOverflow: "ellipsis",
                    fontSize: fs(14), fontWeight: isFinal ? 700 : 500,
                    color: isFinal ? C.primaryDark : C.muted,
                }}>{jointRowLabels[r]}</td>
            );
        };

        const rowKey = studentResult.ID ?? globalIndex;

        return <Fragment key={rowKey}>{Array.from({ length: span }).map((_, r) => {
            const isFirst = r === 0;
            const isFinal = r === span - 1;
            const edge = span > 1 ? innerEdges(r) : {};
            return (
                <tr key={`${rowKey}-${r}`} style={{ background: rowBg, height: `${subH}px` }}>
                    {isFirst && showCol.sl && <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{num(getSerial(globalIndex))}</td>}
                    {isFirst && showCol.admission && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>
                            {renderAdmission(studentResult?.User?.Admission?.[0]?.AdmissionSerial)}
                        </td>
                    )}
                    {isFirst && showCol.id && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>
                            {num(studentResult?.User?.UserCode)}
                        </td>
                    )}
                    {isFirst && showCol.name && renderNameCell(studentResult, rowBg, spanTd, span)}

                    {hasJoint && renderLabel(r, edge)}

                    {Array.from({ length: subjectCount }).map((__, mi) =>
                        isFinal ? renderFinalMark(mi, edge) : renderSourceMark(mi, r, edge)
                    )}

                    {hasExamTotal && renderExamTotal(r, edge)}

                    {isFirst && showCol.total && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(displayTotal)}</td>
                    )}
                    {isFirst && showCol.gpa && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(displayGpa.toFixed(2))}</td>
                    )}
                    {isFirst && showCol.grade && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(displayGradeColor.bg || gradeBg), fontWeight: 700, fontSize: fs(13), color: displayGradeColor.fg || gradeFg, whiteSpace: "normal" }}>
                            {displayDivisionName}
                        </td>
                    )}
                    {isFirst && showCol.pos && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{renderPosition(studentResult)}</td>
                    )}
                    {isFirst && showCol.present && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{num(getPresentDays(studentResult))}</td>
                    )}
                    {isFirst && showCol.absent && (
                        <td rowSpan={span} style={{ ...spanTd, ...bg(rowBg) }}>{num(getAbsentDays(studentResult))}</td>
                    )}
                </tr>
            );
        })}</Fragment>;
    };

    const renderHighestRow = () => {
        const labelSpan = ["sl", "admission", "id", "name"].filter((key) => showCol[key]).length + (hasJoint ? 1 : 0);
        const restSpan = ["total", "gpa", "grade", "pos", "present", "absent"].filter((key) => showCol[key]).length + (hasExamTotal ? 1 : 0);
        const cell = {
            ...styles.td, ...bg(colorMode === "bw" ? "#fff" : "#ffff00"),
            height: `${HIGHEST_ROW_H}px`, lineHeight: `${HIGHEST_ROW_H - 2}px`, fontWeight: 700,
        };
        return (
            <tr style={{ height: `${HIGHEST_ROW_H}px` }}>
                {labelSpan > 0 && <td colSpan={labelSpan} style={cell}>{t.highestMark}</td>}
                {highestMarks.map((mark, i) => <td key={i} style={cell}>{num(mark)}</td>)}
                {restSpan > 0 && <td colSpan={restSpan} />}
            </tr>
        );
    };

    const shortTh = { ...styles.th, height: `${SHORT_THEAD_H}px`, fontSize: fs(TH_FONT) };

    const renderShortRow = (studentResult, globalIndex, rowH) => {
        const shortTd = {
            ...styles.td,
            height: `${rowH}px`,
            lineHeight: `${rowH - 2}px`,
            fontSize: fs(CELL_FONT),
        };
        const zebra = globalIndex % 2 === 1;
        const rowBg = zebra ? C.primaryFaint : "#fff";
        const total = calcTotal(studentResult, subjectPassNumbers);
        const avg = total / Number(conditionAverage?.AverageSubsonkha || 1);
        const gpaValue = getGpaValue(studentResult, avg);
        const gc = getGradeColor(studentResult, avg);
        const divBg = gc.bg;
        const divFg = gc.fg;
        const fatherOpt = NAME_EXTRA_OPTIONS.find((o) => o.key === "father");
        const fatherName = fatherOpt ? getExtraValue(studentResult, fatherOpt) : "";
        const shortName = getStudentName(studentResult?.User, lang);
        const shortAddr = getShortAddrText(studentResult);
        const shortBase = Math.min(nameSize, 15);
        // padding: শুরুতে ৬px + শেষে ৩px + বর্ডার
        const shortTwoLine = !!twoLineMap.get(studentResult);

        return (
            <tr key={studentResult.ID ?? globalIndex} style={{ background: rowBg, height: `${rowH}px` }}>
                <td style={{ ...shortTd, ...bg(rowBg) }}>{num(studentResult?.User?.UserCode ?? "")}</td>
                <td style={{
                    ...shortTd, ...bg(rowBg), textAlign: "start",
                    paddingInlineStart: "6px", textOverflow: "ellipsis",
                    // ✅ নামের সেটিং এখানেও প্রযোজ্য (সংক্ষিপ্ত মোডে সর্বোচ্চ ১৫px)
                    fontSize: fs(Math.min(nameSize, 15)),
                    fontWeight: nameFontWeight,
                    ...(shortTwoLine ? { whiteSpace: "normal", lineHeight: "normal" } : {}),
                }}>
                    {shortTwoLine
                        ? renderTwoLineName(shortName, shortAddr, shortBase)
                        : <>{shortName}{renderShortAddr(shortAddr, shortBase)}</>}
                </td>
                <td style={{
                    ...shortTd, ...bg(rowBg), textAlign: "start",
                    paddingInlineStart: "6px", textOverflow: "ellipsis",
                }}>{fatherName}</td>
                <td style={{ ...shortTd, ...bg(C.primaryFaint), fontWeight: 700 }}>{num(gpaValue.toFixed(2))}</td>
                <td style={{ ...shortTd, ...bg(divBg), color: divFg, fontWeight: 700, textOverflow: "ellipsis" }}>
                    {getDivisionName(studentResult.Division, lang)}
                </td>
            </tr>
        );
    };

    const renderShortTable = (rows, startIndex, rowHs) => (
        <div style={{ width: `${SHORT_TABLE_W}px`, flexShrink: 0 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
                <colgroup>
                    <col style={{ width: `${SHORT_COL.id}px` }} />
                    <col style={{ width: `${SHORT_NAME_W}px` }} />
                    <col style={{ width: `${SHORT_NAME_W}px` }} />
                    <col style={{ width: `${SHORT_COL.avg}px` }} />
                    <col style={{ width: `${SHORT_COL.division}px` }} />
                </colgroup>
                <thead>
                    <tr style={{ height: `${SHORT_THEAD_H}px` }}>
                        <th style={shortTh}>{LABELS.studentId}</th>
                        <th style={{ ...shortTh, textAlign: "start", paddingInlineStart: "6px" }}>{LABELS.name}</th>
                        <th style={{ ...shortTh, textAlign: "start", paddingInlineStart: "6px" }}>{LABELS.father}</th>
                        <th style={thStrong}>{LABELS.gpa}</th>
                        <th style={thStrong}>{LABELS.grade}</th>
                    </tr>
                </thead>
                <tbody>{rows.map((s, i) => renderShortRow(s, startIndex + i, rowHs[i] ?? SHORT_ROW_H))}</tbody>
            </table>
        </div>
    );

    const dateText = getToday();

    const showHeaderOnPage = (pageIndex) => pageOptions.everyPageHeader || pageIndex === 0;
    const showSignatureOnPage = (pageIndex) => pageOptions.everyPageSignature || pageIndex === pages.length - 1;

    const renderPage = (pageIndex, students) => {
        const offset = pages.slice(0, pageIndex).reduce((sum, chunk) => sum + chunk.length, 0);
        const headerVisible = showHeaderOnPage(pageIndex);
        const signatureVisible = showSignatureOnPage(pageIndex);
        const info = pagesInfo[pageIndex] || { rowHs: [], perCol: 1 };

        const signature = signatureVisible ? (
            <SignatureSection
                C={C}
                fs={fs}
                scale={signScale}
                height={getSignatureH(signScale, fontScale)}
                dateText={dateText}
                dateLabel={t.date}
                PrincipalName={institutionInfo?.PrincipalName}
                principal={principal}
                najem={najem}
                NajemName={institutionInfo?.NajemName}
            />
        ) : null;

        const pageFooter = (
            <div style={{
                position: "absolute", left: 0, right: 0, bottom: "2px",
                textAlign: "center", fontSize: fs(10), color: C.muted,
            }}>
                {t.page(num(pageIndex + 1), num(pages.length))}
            </div>
        );

        if (isShort) {
            const leftRows = students.slice(0, info.perCol);
            const rightRows = students.slice(info.perCol);
            return (
                <>
                    {headerVisible && renderShortHeaderBlock()}
                    <div style={{
                        display: "flex", flexDirection: "row",
                        alignItems: "flex-start", justifyContent: "space-between",
                        gap: `${SHORT_COL_GAP}px`,
                    }}>
                        {renderShortTable(leftRows, offset, info.rowHs.slice(0, info.perCol))}
                        {renderShortTable(rightRows, offset + leftRows.length, info.rowHs.slice(info.perCol))}
                    </div>
                    {signature}
                    {pageFooter}
                </>
            );
        }

        return (
            <>
                {headerVisible && renderHeaderBlock()}
                <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
                    {renderColGroup()}
                    <thead>{renderColumnHeaderRow()}</thead>
                    <tbody>
                        {students.map((s, i) => renderRow(s, offset + i, info.rowHs[i] ?? ROW_H))}
                        {showHighest && pageIndex === pages.length - 1 && renderHighestRow()}
                    </tbody>
                </table>
                {signature}
                {pageFooter}
            </>
        );
    };

    return (
        <SheetPagesView
            pageDims={pageDims}
            previewKey={`${paperSize}-${orientation}`}
            dir={dir}
            pageCount={pages.length}
            renderPage={(pageIndex) => renderPage(pageIndex, pages[pageIndex])}
            isLastSheet={isLastSheet}
        />
    );
}

// ✅ পেজগুলোর প্রিভিউ + প্রিন্ট পোর্টাল (সব ফলাফল শিট এটাই ব্যবহার করে)
export function SheetPagesView({ pageDims, previewKey, dir, pageCount, renderPage, isLastSheet = true }) {
    const { W: PAGE_W, H: PAGE_H } = pageDims;
    const pages = Array.from({ length: pageCount }, (_, i) => i);
    const pageBox = {
        position: "relative", width: `${PAGE_W}px`, height: `${PAGE_H}px`,
        boxSizing: "border-box", overflow: "hidden", background: "#fff", margin: "0 auto",
        fontFamily: SHEET_FONT,
        // ভেতরে ৩px প্যাডিং — বাইরের বর্ডার অর্ধেক কেটে না যায়
        padding: "3px",
    };

    return (
        <>
            <div className="no-print p-4">
                <ScaledPreview designWidth={PAGE_W} key={previewKey}>
                    {pages.map((pageIndex) => (
                        <div key={pageIndex} dir={dir} style={{
                            ...pageBox,
                            boxShadow: "0 1px 6px rgba(15,23,42,0.18)",
                            marginBottom: "24px",
                        }}>
                            {renderPage(pageIndex)}
                        </div>
                    ))}
                </ScaledPreview>
            </div>

            {/* ── প্রিন্ট পোর্টাল ──
                print-sheet     = পুরো কাগজের মাপ (mm), ভেতরে PRINT_MARGIN_MM প্যাডিং
                print-page-outer = printable এলাকা (স্কেলড ডিজাইনের বক্স)
                ডিজাইন = printable এলাকার ভেতরে, কাগজের ঠিক মাঝখানে           */}
            {createPortal(
                <div className="print-portal">
                    {pages.map((pageIndex) => (
                        <div
                            key={pageIndex}
                            className="print-sheet"
                            style={{
                                width: `${pageDims.sheetWmm}mm`,
                                // ০.৬mm কম — rounding এ যেন বাড়তি ফাঁকা পেজ না আসে
                                height: `${pageDims.sheetHmm - 0.6}mm`,
                                padding: `${PRINT_MARGIN_MM}mm`,
                                margin: "0 auto",
                                boxSizing: "border-box",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "center",
                                pageBreakAfter: pageIndex < pageCount - 1 || !isLastSheet ? "always" : "auto",
                                breakAfter: pageIndex < pageCount - 1 || !isLastSheet ? "page" : "auto",
                                pageBreakInside: "avoid",
                                breakInside: "avoid",
                            }}
                        >
                            <div
                                className="print-page-outer"
                                style={{
                                    width: `${pageDims.outW}px`,
                                    height: `${pageDims.outH}px`,
                                    flexShrink: 0,
                                    overflow: "hidden",
                                    padding: 0,
                                    margin: 0,
                                    boxSizing: "border-box",
                                }}
                            >
                                <div dir={dir} style={{
                                    ...pageBox,
                                    margin: 0,
                                    transform: `scale(${pageDims.scale})`,
                                    transformOrigin: "top left",
                                    width: `${PAGE_W}px`,
                                    height: `${PAGE_H}px`,
                                }}>
                                    {renderPage(pageIndex)}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>,
                document.body
            )}

            <style>{`
        .print-portal { display: none; }
        .print-portal, .print-portal * { font-family: ${SHEET_FONT}; }

        @media print {
          /* @page মার্জিন ০ — নিরাপদ মার্জিন আমরা নিজেরাই .print-sheet এর padding দিয়ে দিয়েছি */
          @page { size: ${pageDims.pageCss}; margin: 0 !important; }

          html, body {
            margin: 0 !important; padding: 0 !important;
            width: auto !important;
            height: auto !important; overflow: visible !important;
            background: #fff !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-sizing: border-box !important;
          }
          body > *:not(.print-portal) { display: none !important; }
          .print-portal {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-sheet {
            display: flex !important;
            margin: 0 auto !important;
            overflow: hidden !important;
            page-break-after: always;
            break-after: page;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .print-sheet:last-child {
            page-break-after: auto;
            break-after: auto;
          }
          .print-page-outer {
            display: block !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
          }
          tr, td, th { page-break-inside: avoid !important; break-inside: avoid !important; }
          .signature-section { page-break-inside: avoid !important; break-inside: avoid !important; }
          table { border-collapse: collapse !important; }
        }
      `}</style>
        </>
    );
}

/* ═══════════════════════════════════════════════════════════
   SIDEBAR SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════ */
const SegmentedControl = ({ label, options, value, onChange }) => (
    <div>
        <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{label}</p>
        <div className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-lg bg-slate-100">
            {options.map((opt) => {
                const active = value === opt.key;
                return (
                    <button key={opt.key} type="button" onClick={() => onChange(opt.key)}
                        className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-all ${active
                            ? "bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-200"
                            : "text-slate-500 hover:text-slate-700"
                            }`}>{opt.label}</button>
                );
            })}
        </div>
    </div>
);

export const LanguageSelector = ({ t, value, onChange }) => (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
        <SegmentedControl label={t.printLanguage} options={LANGUAGE_OPTIONS} value={value} onChange={onChange} />
        <p className="text-[10px] text-slate-400 leading-snug">{t.printLanguageNote}</p>
    </div>
);

export const FontSizeSettings = ({ t, num, value, onChange, onReset }) => {
    const btnCls =
        "w-10 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold " +
        "hover:bg-emerald-50 hover:border-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed " +
        "transition-colors flex items-center justify-center select-none";
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 leading-tight">{t.fontSize}</p>
                {value !== DEFAULT_FONT_SCALE && (
                    <button type="button" onClick={onReset}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
                        {t.fontReset}
                    </button>
                )}
            </div>
            <div className="flex items-center gap-2">
                <button type="button" className={btnCls}
                    disabled={value <= FONT_SCALE_MIN}
                    onClick={() => onChange(-FONT_SCALE_STEP)} title="A−">
                    <span className="text-[11px]">A</span><span className="text-xs">−</span>
                </button>
                <div className="flex-1 text-center text-sm font-bold text-emerald-700 bg-white border border-slate-200 rounded-lg py-1">
                    {num(value)}%
                </div>
                <button type="button" className={btnCls}
                    disabled={value >= FONT_SCALE_MAX}
                    onClick={() => onChange(FONT_SCALE_STEP)} title="A+">
                    <span className="text-base">A</span><span className="text-xs">+</span>
                </button>
            </div>
            <p className="text-[10px] text-slate-400 leading-snug">{t.fontSizeNote}</p>
        </div>
    );
};

// ✅ স্বাক্ষরের ছবি ছোট/বড়
export const SignatureSizeSettings = ({ t, num, value, onChange }) => {
    const btnCls =
        "w-8 h-8 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold " +
        "hover:bg-emerald-50 hover:border-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed " +
        "transition-colors flex items-center justify-center select-none";
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 leading-tight">{t.signSize}</p>
                {value !== DEFAULT_SIGN_SCALE && (
                    <button type="button" onClick={() => onChange(DEFAULT_SIGN_SCALE)}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
                        {t.fontReset}
                    </button>
                )}
            </div>
            <div className="flex items-center gap-2">
                <button type="button" className={btnCls} disabled={value <= SIGN_SCALE_MIN}
                    onClick={() => onChange(value - SIGN_SCALE_STEP)} aria-label={`${t.signSize} −`}>−</button>
                <input type="range" className="flex-1 min-w-0 accent-emerald-600 cursor-pointer"
                    min={SIGN_SCALE_MIN} max={SIGN_SCALE_MAX} step={SIGN_SCALE_STEP} value={value}
                    onChange={(e) => onChange(Number(e.target.value))} aria-label={t.signSize} />
                <button type="button" className={btnCls} disabled={value >= SIGN_SCALE_MAX}
                    onClick={() => onChange(value + SIGN_SCALE_STEP)} aria-label={`${t.signSize} +`}>+</button>
                <span className="w-11 text-end text-sm font-bold text-emerald-700">{num(value)}%</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-snug">{t.signSizeNote}</p>
        </div>
    );
};

// ✅ শিক্ষার্থীর নামের সেটিং: বোল্ড/নরমাল + ফন্ট সাইজ
const NameSettings = ({ t, num, weight, onWeightChange, size, onSizeChange, onReset }) => {
    const btnCls =
        "w-10 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold " +
        "hover:bg-emerald-50 hover:border-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed " +
        "transition-colors flex items-center justify-center select-none";
    const options = [
        { key: "bold", label: t.nameBoldOpt },
        { key: "normal", label: t.nameNormalOpt },
    ];
    const isChanged = size !== DEFAULT_NAME_SIZE || weight !== DEFAULT_NAME_WEIGHT;
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 leading-tight">{t.nameSettings}</p>
                {isChanged && (
                    <button type="button" onClick={onReset}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
                        {t.nameReset}
                    </button>
                )}
            </div>

            <SegmentedControl label={t.nameWeightLabel} options={options} value={weight} onChange={onWeightChange} />

            <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.nameSizeLabel}</p>
                <div className="flex items-center gap-2">
                    <button type="button" className={btnCls}
                        disabled={size <= NAME_SIZE_MIN}
                        onClick={() => onSizeChange(-NAME_SIZE_STEP)} title="A−">
                        <span className="text-[11px]">A</span><span className="text-xs">−</span>
                    </button>
                    <div className="flex-1 text-center text-sm font-bold text-emerald-700 bg-white border border-slate-200 rounded-lg py-1">
                        {num(size)}px
                    </div>
                    <button type="button" className={btnCls}
                        disabled={size >= NAME_SIZE_MAX}
                        onClick={() => onSizeChange(NAME_SIZE_STEP)} title="A+">
                        <span className="text-base">A</span><span className="text-xs">+</span>
                    </button>
                </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-snug">{t.nameSettingsNote}</p>
        </div>
    );
};

const JointReportSettings = ({ settings }) => {
    const eligibleExams = Array.isArray(settings?.eligibleExams)
        ? settings.eligibleExams
        : [];
    const selectedExamIDs = Array.isArray(settings?.selectedExamIDs)
        ? settings.selectedExamIDs
        : [];
    const rankingModes = [
        { id: "auto", name: "Auto / ডাটাবেস অনুযায়ী" },
        { id: "total", name: "মোট নম্বর অনুযায়ী" },
        { id: "division", name: "ডিভিশন অনুযায়ী" },
    ];

    return (
        <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-700">অন্য পরীক্ষা যোগ করুন</p>
                    {selectedExamIDs.length > 0 && (
                        <button
                            type="button"
                            onClick={settings.onClearExams}
                            className="rounded-md px-2 py-1 text-[10px] font-semibold text-rose-600 bg-white border border-rose-100 hover:bg-rose-50"
                        >
                            সব মুছুন
                        </button>
                    )}
                </div>
                <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
                    {eligibleExams.map((exam) => {
                        const id = String(exam.ExamID);
                        return (
                            <label key={id} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={selectedExamIDs.includes(id)}
                                    onChange={() => settings.onToggleExam(id)}
                                    className="h-3.5 w-3.5 accent-emerald-600"
                                />
                                <span className="truncate">{exam.ExamName || `পরীক্ষা ${exam.ExamID}`}</span>
                            </label>
                        );
                    })}
                    {eligibleExams.length === 0 && (
                        <p className="text-[10px] leading-snug text-slate-400">
                            একই পরীক্ষার ধরন ও শ্রেণির আর কোনো পরীক্ষা পাওয়া যায়নি
                        </p>
                    )}
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
                <p className="text-xs font-bold text-slate-700">মেধা স্থান নির্ণয়</p>
                <div className="grid gap-2">
                    {rankingModes.map((mode) => (
                        <label
                            key={mode.id}
                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                                settings.rankingMode === mode.id
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                        >
                            <input
                                type="radio"
                                name="jointRankingMode"
                                checked={settings.rankingMode === mode.id}
                                onChange={() => settings.onRankingModeChange(mode.id)}
                                className="sr-only"
                            />
                            <span
                                aria-hidden="true"
                                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                                    settings.rankingMode === mode.id
                                        ? "border-emerald-600 bg-emerald-600"
                                        : "border-slate-300 bg-white"
                                }`}
                            >
                                {settings.rankingMode === mode.id && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                )}
                            </span>
                            {mode.name}
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ✅ শর্ট ঠিকানা: দেখাবে কি না + বাংলায় স্থায়ী/বর্তমান থানা
const ShortAddressSettings = ({ t, show, onToggle, bnType, onBnTypeChange }) => {
    const options = [
        { key: "permanent", label: t.permanentOpt },
        { key: "transient", label: t.transientOpt },
    ];
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
            <p className="text-xs font-bold text-slate-700 leading-tight">{t.shortAddrTitle}</p>

            <label className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${show
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}>
                <input type="checkbox" checked={show} onChange={onToggle}
                    className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                <span>{t.shortAddrShow}</span>
            </label>

            {/* বাংলা ঠিকানার ধরন — শুধু চালু থাকলে দেখাবে; English/Arabic এ এর প্রভাব নেই */}
            {show && (
                <SegmentedControl label={t.bnAddrTypeLabel} options={options} value={bnType} onChange={onBnTypeChange} />
            )}

            <p className="text-[10px] text-slate-400 leading-snug">{t.shortAddrNote}</p>
        </div>
    );
};

export const HeadingSettings = ({ t, mode, onModeChange, gpaText, onGpaText, gradeText, onGradeText }) => {
    const options = [
        { key: "avg", label: t.avgOpt },
        { key: "gpa", label: t.gpaOpt },
    ];
    const inputCls =
        "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 " +
        "placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300";
    const hasCustom = gpaText.trim() !== "" || gradeText.trim() !== "";
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 leading-tight">{t.headingTitle}</p>
                {hasCustom && (
                    <button type="button" onClick={() => { onGpaText(""); onGradeText(""); }}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
                        {t.resetHeading}
                    </button>
                )}
            </div>

            <SegmentedControl label={t.gpaLabelTitle} options={options} value={mode} onChange={onModeChange} />

            <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.gpaTextLabel}</p>
                <input type="text" value={gpaText} onChange={(e) => onGpaText(e.target.value)}
                    placeholder={t.gpaTextPlaceholder} maxLength={30} className={inputCls} />
            </div>

            <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1.5">{t.gradeTextLabel}</p>
                <input type="text" value={gradeText} onChange={(e) => onGradeText(e.target.value)}
                    placeholder={t.gradeTextPlaceholder} maxLength={30} className={inputCls} />
            </div>

            <p className="text-[10px] text-slate-400 leading-snug">{t.headingNote}</p>
        </div>
    );
};

export const PageOptionsSettings = ({ t, value, onToggle, hideHighest = false }) => {
    const items = [
        { key: "everyPageHeader", label: t.everyPageHeader },
        { key: "everyPageSignature", label: t.everyPageSignature },
        { key: "highestMark", label: t.showHighestMark },
    ].filter((item) => !(hideHighest && item.key === "highestMark"));
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
            <p className="text-xs font-bold text-slate-700 leading-tight">{t.pageOptions}</p>
            <div className="grid grid-cols-1 gap-1.5">
                {items.map((item) => {
                    const checked = !!value[item.key];
                    return (
                        <label key={item.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                            }`}>
                            <input type="checkbox" checked={checked} onChange={() => onToggle(item.key)}
                                className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                            <span>{item.label}</span>
                        </label>
                    );
                })}
            </div>
            <p className="text-[10px] text-slate-400 leading-snug">{t.pageOptionsNote}</p>
        </div>
    );
};

export const PrintSettings = ({
    t, colorMode, onColorChange, paperSize, onPaperChange, orientation, onOrientationChange,
}) => {
    const orientationOptions = [
        { key: "landscape", label: t.landscapeOpt },
        { key: "portrait", label: t.portraitOpt },
    ];
    const colorOptions = [
        { key: "color", label: t.colorOpt },
        { key: "bw", label: t.bwOpt },
    ];
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 leading-tight">{t.printSetting}</p>
                <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-md px-1.5 py-0.5">
                    {paperSize} {orientation === "portrait" ? t.portraitOpt : t.landscapeOpt}
                </span>
            </div>

            <SegmentedControl label={t.paperSize} options={PAPER_OPTIONS} value={paperSize} onChange={onPaperChange} />
            <SegmentedControl label={t.orientation} options={orientationOptions} value={orientation} onChange={onOrientationChange} />

            <p className="text-[10px] text-slate-400 leading-snug">{t.printNote}</p>

            <SegmentedControl label={t.color} options={colorOptions} value={colorMode} onChange={onColorChange} />
            <p className="text-[10px] text-slate-400 leading-snug">{t.bwNote}</p>
        </div>
    );
};

const ResultOptionsSelector = ({ t, value, onSelect }) => {
    const groupName = useId();
    const list = [
        { key: "idSerial", label: t.idSerial },
        { key: "byDivision", label: t.byDivision },
        { key: "byNumber", label: t.byNumber },
        { key: "short", label: t.short },
    ];
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <p className="text-xs font-bold text-slate-700 leading-tight">{t.result}</p>
            <p className="text-[10px] text-slate-400 leading-tight mt-0.5 mb-2">{t.resultSub}</p>
            <div role="radiogroup" className="grid grid-cols-1 gap-1.5">
                {list.map((opt) => {
                    const checked = !!value[opt.key];
                    return (
                        <label key={opt.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                            }`}>
                            <input type="radio" name={`resultOption-${groupName}`} value={opt.key}
                                checked={checked} onChange={() => onSelect(opt.key)}
                                className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                            <span>{opt.label}</span>
                        </label>
                    );
                })}
            </div>
        </div>
    );
};

export const ColumnSelector = ({ t, num, value, onToggle, onSetAll, columns = RESULT_COLUMNS }) => {
    const checkedCount = columns.filter((c) => value[c.key]).length;
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <p className="text-xs font-bold text-slate-700 leading-tight">{t.columnSelect}</p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        {t.selectedCount(num(checkedCount), num(columns.length))}
                    </p>
                </div>
                <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onSetAll(true)}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100">
                        {t.all}
                    </button>
                    <button type="button" onClick={() => onSetAll(false)}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 bg-slate-100 hover:bg-slate-200">
                        {t.none}
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
                {columns.map((col) => {
                    const checked = !!value[col.key];
                    return (
                        <label key={col.key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs transition-colors ${checked
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                            }`}>
                            <input type="checkbox" checked={checked} onChange={() => onToggle(col.key)}
                                className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                            <span className="truncate">{col.label}</span>
                        </label>
                    );
                })}
            </div>
        </div>
    );
};

