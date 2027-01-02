import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import Swal from "sweetalert2";

import { setPageName } from "../features/auth/authSlice";
import useTranslate from "../utils/Translate";
import DefaultSelect from "../components/Forms/DefaultSelect";
import DefaultInput from "../components/Forms/DefaultInput";
import { fetchSettingsData } from "../features/settings/settingsSlice";
import {
    useDeleteAdmissionFormTemplateMutation,
    useGetAdmissionFormSetupQuery,
    useGetAdmissionFormTemplatesQuery,
    useGetAverageVReportQuery,
    useGetResultSettingsDetailsQuery,
    useSaveAdmissionFormSetupMutation,
    useUpdateAdmissionFormTemplateMutation,
    useUploadAdmissionFormTemplateMutation,
} from "../features/userReports/userReportsSlice";
import { useGetSessionsQuery } from "../features/session/sessionSlice";
import { useGetSubClassListQuery } from "../features/class/classQuerySlice";
import { useGetExamNamesQuery } from "../features/exam/examQuerySlice";
import { useGetInstitutionInfoQuery, useGetResidentialQuery } from "../features/settings/settingsQuerySlice";
import { showModal } from "../utils/ModalControlar";

import {
    AdmissionFormPage,
    PAPER_ONLY_CLASS,
    PrintablePage,
    ScaledBox,
    toLogoSrc,
} from "../components/AdmissionForm/AdmissionFormSheet";
import { DesignRow, TemplateGalleryModal } from "../components/AdmissionForm/AdmissionTemplatePicker";
import AdmissionTemplateUpload from "../components/AdmissionForm/AdmissionTemplateUpload";
import AdmissionFormSettings, { HEADER_MODE_OPTIONS, toPaperCm } from "../components/AdmissionForm/AdmissionFormSettings";
import {
    BUILTIN_TEMPLATES,
    DEFAULT_TEMPLATE_ID,
    DEMO_INSTITUTION,
    DEMO_REPORT,
    DEMO_STUDENT,
    PAPER_SIZES,
    STORE_KEYS,
    UPLOADED_PREFIX,
    buildUploadedTemplates,
    readStore,
    sanitizeSetup,
    writeStore,
} from "../Data/admissionFormTemplateConfig";
import SvgIcon from "../components/icons/SvgIcon";
import { usePermission } from '../hooks/usePermission';
import { permissionsDataList } from '../Data/permissions';

const API_URL = import.meta.env.VITE_SERVER_URL;

// ছাপার নিয়ম — শুধু এই পেজ খোলা থাকলেই বসে। পর্দার প্রিভিউটাই ছাপা হয়;
// ছাপার সময় প্রতিটা পাতা বাছাই করা কাগজের (A4/A5) মাপে বসে যায়।
const buildPrintCss = (paper) => `
@media print {
  @page { size: ${paper.css}; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; }
  main { padding-bottom: 0 !important; }
  .${PAPER_ONLY_CLASS} { display: none !important; }
  .afm-print-area, .afm-print-area > div { padding: 0 !important; margin: 0 !important; gap: 0 !important; background: #fff !important; border-radius: 0 !important; display: block !important; }
  .afm-print-page { width: ${paper.w}px !important; max-width: none !important; margin: 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; break-inside: avoid; }
  .afm-print-page:last-child { break-after: auto; page-break-after: auto; }
  /* inline-block = Chrome পাতাটাকে ভাঙে না। transform করা লেখা Chrome ছোট
     করার আগের উচ্চতা ধরে পরের পাতায় ঠেলে দিত, তাই নিচের অংশ কেটে যেত */
  .afm-page { width: var(--afm-pw) !important; height: var(--afm-ph) !important; display: inline-block !important; vertical-align: top; }
  .afm-page-inner { transform: scale(var(--afm-ps)) !important; }
}
.afm-print-sim .${PAPER_ONLY_CLASS} { display: none !important; }
`;

// ছাপার আগে ডিজাইনের ছবি আর ফন্ট লোড হওয়া পর্যন্ত অপেক্ষা — না হলে Chrome
// ছবি ছাড়াই পাতা ছেপে ফেলে। খুব দেরি হলে maxMs পরে যেভাবে আছে সেভাবেই ছাপা।
const waitForPrintAssets = async (root, maxMs = 10000) => {
    const imgs = root ? [...root.querySelectorAll("img")] : [];
    const pending = imgs
        .filter((img) => !img.complete)
        .map(
            (img) =>
                new Promise((resolve) => {
                    img.addEventListener("load", resolve, { once: true });
                    img.addEventListener("error", resolve, { once: true });
                })
        );
    if (document.fonts?.ready) pending.push(document.fonts.ready);
    await Promise.race([Promise.all(pending), new Promise((r) => setTimeout(r, maxMs))]);
    // ছবি আসার পর লেখা আবার মাপে বসে — সেটুকু সময়
    await new Promise((r) => setTimeout(r, 300));
};

const AdmissionForm = ({ pageTitle }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.result_report, 'insert');
  const canEdit = hasPermission(permissionsDataList.result_report, 'edit');
  const canDelete = hasPermission(permissionsDataList.result_report, 'delete');
    const translate = useTranslate();
    const dispatch = useDispatch();
    const methods = useForm();
    const { status } = useSelector((state) => state.settings);
    const { control, handleSubmit } = methods;

    const selectedReportID = useWatch({ control, name: "ReportID" });

    const shouldShowFields = (fieldName) => {
        switch (selectedReportID) {
            case 1:
                return ["ReportID", "SessionID", "ExamID", "SubClassID", "UserCode"].includes(fieldName);
            case 2:
                return ["ReportID", "SessionID", "ExamID", "SubClassID"].includes(fieldName);
            default:
                return false;
        }
    };

    const [queryParams, setQueryParams] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);

    const { isFetching, isError, error, data: reportData, currentData } = useGetAverageVReportQuery(queryParams, {
        skip: !queryParams,
    });

    const { data: sessionData } = useGetSessionsQuery();
    const { data: subclassListData } = useGetSubClassListQuery();
    const { data: examNameData } = useGetExamNamesQuery();
    const { data: residentialData } = useGetResidentialQuery();
    const { data: institutionInfo } = useGetInstitutionInfoQuery();
    const { data: formSettingsData } = useGetResultSettingsDetailsQuery();

    // ---------------------------------------------------- ডিজাইন (টেমপ্লেট)
    const { data: uploadedData } = useGetAdmissionFormTemplatesQuery();
    const [uploadTemplate] = useUploadAdmissionFormTemplateMutation();
    const [updateTemplate] = useUpdateAdmissionFormTemplateMutation();
    const [deleteTemplate] = useDeleteAdmissionFormTemplateMutation();

    const [templateId, setTemplateId] = useState(() => readStore(STORE_KEYS.template, DEFAULT_TEMPLATE_ID));
    const [showGallery, setShowGallery] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [editRecord, setEditRecord] = useState(null);
    const [simPrint, setSimPrint] = useState(false);

    useEffect(() => writeStore(STORE_KEYS.template, templateId), [templateId]);

    const [paperId, setPaperId] = useState(() => (readStore(STORE_KEYS.paper, "A4") === "A5" ? "A5" : "A4"));
    useEffect(() => writeStore(STORE_KEYS.paper, paperId), [paperId]);
    const paper = PAPER_SIZES[paperId];

    // ---- ফরম সেটিং: হেডার, লেখার মাপ, অবস্থান (প্রতিষ্ঠানের জন্য সার্ভারে জমা)
    const { data: setupData } = useGetAdmissionFormSetupQuery();
    const [saveSetup] = useSaveAdmissionFormSetupMutation();
    const [localSetup, setLocalSetup] = useState(null);
    const [showSettings, setShowSettings] = useState(false);
    const setup = useMemo(() => localSetup || sanitizeSetup(setupData?.setup), [localSetup, setupData]);
    // আপলোডের পপআপে ডিজাইনটা দেখা দরকার, তাই সেখানে প্যাড মোড ধরা হয় না
    const uploadSetup = useMemo(() => ({ ...setup, headerMode: "show" }), [setup]);

    const handleSaveSetup = async (next) => {
        const clean = sanitizeSetup(next);
        await saveSetup(clean).unwrap();
        setLocalSetup(clean);
    };

    // উপরের বোতাম থেকে হেডার বদল — সাথে সাথে বসে, পিছনে সার্ভারে জমা হয়
    const handleHeaderMode = async (headerMode) => {
        const next = sanitizeSetup({ ...setup, headerMode });
        setLocalSetup(next);
        if (!canAdd && !canEdit) return; // শুধু এই পর্দায় বদলায়, জমা হয় না
        try {
            await saveSetup(next).unwrap();
        } catch {
            Swal.fire({
                icon: "warning",
                title: "সেটিং সংরক্ষণ হয়নি",
                text: "এখন প্রিন্ট করতে পারবেন, কিন্তু পেজ আবার খুললে এই বাছাই থাকবে না।",
                confirmButtonText: "ঠিক আছে",
            });
        }
    };

    const uploadedList = uploadedData?.templates;
    const customTemplates = useMemo(() => buildUploadedTemplates(uploadedList, API_URL), [uploadedList]);
    // নিজের ডিজাইনগুলো আগে, তারপর তৈরি ডিজাইন
    const allTemplates = useMemo(() => [...customTemplates, ...BUILTIN_TEMPLATES], [customTemplates]);

    const template = useMemo(
        () => allTemplates.find((t) => String(t.id) === String(templateId)) || BUILTIN_TEMPLATES[0],
        [allTemplates, templateId]
    );

    // প্যাডে ছাপলে ব্যাকগ্রাউন্ড এমনিতেই ছাপা হয় না, আর প্যাডের জায়গাটা পর্দায় দাগ দিয়ে দেখানো হয়
    const padMode = setup.headerMode === "pad";
    const canSimPrint = template.overlay || padMode;
    useEffect(() => {
        if (!canSimPrint && simPrint) setSimPrint(false);
    }, [canSimPrint, simPrint]);

    const logoSrc = useMemo(() => toLogoSrc(institutionInfo?.Logo), [institutionInfo]);

    // থাম্বনেইল ও আপলোডের প্রিভিউ — নমুনা শিক্ষার্থী, কিন্তু আসল প্রতিষ্ঠান ও ফরম সেটিং
    const formSettings = reportData?.formSettings || formSettingsData || null;
    const preview = useMemo(
        () => ({
            report: { ...DEMO_REPORT, formSettings },
            institution: institutionInfo?.InstitutionName ? institutionInfo : DEMO_INSTITUTION,
            logoSrc,
            residentials: residentialData || [],
        }),
        [formSettings, institutionInfo, logoSrc, residentialData]
    );

    const pickTemplate = (tpl) => {
        setTemplateId(tpl.id);
        setShowGallery(false);
    };

    const noAccess = () => Swal.fire({ icon: 'warning', title: 'এই কাজের অনুমতি নেই' });

    const openUpload = () => {
        if (!canAdd) return noAccess();
        setEditRecord(null);
        setShowUpload(true);
    };

    const openEdit = (tpl) => {
        if (!canEdit) return noAccess();
        const rec = (uploadedList || []).find((r) => String(r.id) === String(tpl.uploadId));
        if (!rec) return;
        setEditRecord(rec);
        setShowUpload(true);
    };

    const handleUpload = async (form) => {
        const res = await uploadTemplate(form).unwrap();
        if (res?.template?.id) {
            setTemplateId(`${UPLOADED_PREFIX}${res.template.id}`);
        }
        setShowGallery(false);
        Swal.fire({ icon: "success", title: "ডিজাইন সংরক্ষণ করা হয়েছে", timer: 1600, showConfirmButton: false });
    };

    const handleSave = async (id, design, title) => {
        await updateTemplate({ id, design, title }).unwrap();
        Swal.fire({ icon: "success", title: "ডিজাইন সংরক্ষণ করা হয়েছে", timer: 1600, showConfirmButton: false });
    };

    const handleDelete = async (tpl) => {
        if (!canDelete) return noAccess();
        const ok = await Swal.fire({
            icon: "warning",
            title: "ডিজাইনটি মুছে ফেলবেন?",
            text: "এই ডিজাইনে আর ভর্তি ফরম ছাপা যাবে না।",
            showCancelButton: true,
            confirmButtonText: "মুছুন",
            cancelButtonText: "বাতিল",
            confirmButtonColor: "#dc2626",
        });
        if (!ok.isConfirmed) return;
        try {
            await deleteTemplate(tpl.uploadId).unwrap();
            if (String(templateId) === String(tpl.id)) setTemplateId(DEFAULT_TEMPLATE_ID);
        } catch (err) {
            Swal.fire({ icon: "error", title: "মুছে ফেলা যায়নি", text: err?.data?.error || "" });
        }
    };

    // ---------------------------------------------------- পেজ ও রিপোর্ট
    useEffect(() => {
        dispatch(setPageName(pageTitle));
        if (status === "idle") dispatch(fetchSettingsData());
    }, [status, dispatch, pageTitle]);

    useEffect(() => {
        if (isError && error) {
            setErrorMessage(
                error.status === 403
                    ? translate("You do not have permission to view this report")
                    : error.status === 400
                        ? translate("Missing or invalid data provided")
                        : translate("An error occurred while fetching the report")
            );
        } else if (!isFetching && reportData && Object.keys(reportData).length === 0) {
            setErrorMessage(translate("No report data available"));
        } else {
            setErrorMessage(null);
        }
    }, [isError, error, isFetching, reportData, translate]);

    useEffect(() => {
        if (errorMessage) Swal.fire({ icon: "error", title: "Oops...", text: errorMessage });
    }, [errorMessage]);

    const onSubmit = (formData) => {
        const params = {
            report_id: 6,
            session_id: formData.SessionID,
            class_id: formData.ClassID,
            subclass_id: formData.SubClassID,
            exam_id: formData.ExamID,
            residential_id: formData.RDID,
            is_active: formData.IsActive,
            usercode: formData.UserCode,
        };
        Object.keys(params).forEach(
            (key) => (params[key] === undefined || params[key] === "") && delete params[key]
        );
        setQueryParams({ ...params });
    };

    const report = useMemo(
        () =>
            reportData
                ? {
                    SubClass: reportData.SubClass,
                    ExamName: reportData.ExamName,
                    subjectSummary: reportData.subjectSummary || {},
                    formSettings: reportData.formSettings || formSettingsData || {},
                }
                : null,
        [reportData, formSettingsData]
    );

    const students = useMemo(
        () =>
            [...(reportData?.result || [])].sort(
                (a, b) =>
                    (Number(b.Total) || 0) - (Number(a.Total) || 0) ||
                    (Number(a.UserCode) || 0) - (Number(b.UserCode) || 0)
            ),
        [reportData]
    );

    const hasData = Boolean(report && students.length);

    const renderPage = (student, className) => (
        <AdmissionFormPage
            template={template}
            student={student}
            report={report}
            institution={institutionInfo}
            logoSrc={logoSrc}
            residentials={residentialData || []}
            setup={setup}
            className={className}
        />
    );

    const studentCount = students.length;

    // খোঁজা হয়েছে, উত্তরও এসেছে, কিন্তু কেউ নেই
    const searchedEmpty = Boolean(queryParams) && !isFetching && currentData !== undefined && !hasData;

    const showNoStudent = () =>
        Swal.fire({
            icon: "info",
            title: "কোনো শিক্ষার্থী পাওয়া যায়নি",
            text: "ভর্তি ফরমের তালিকা আসে বাছাই করা পরীক্ষার ফলাফল থেকে। এই শিক্ষাবর্ষ ও জামাতে এই পরীক্ষার কোনো ফলাফল জমা নেই — অন্য পরীক্ষা বা জামাত বেছে দেখুন।",
            confirmButtonText: "ঠিক আছে",
        });

    // প্রিন্ট চাপলে: তালিকা লোড থাকলে সরাসরি ছাপা। না থাকলে ১ নম্বর ধাপের
    // ঘরগুলো যাচাই করে নিজেই লোড করে, তারপর ছাপা — আলাদা করে "প্রিভিউ দেখুন"
    // চাপতে হয় না।

    const [pendingPrint, setPendingPrint] = useState(false);
    const [preparingPrint, setPreparingPrint] = useState(false);
    const printAreaRef = useRef(null);

    const printWhenReady = async () => {
        setPreparingPrint(true);
        try {
            await waitForPrintAssets(printAreaRef.current);
        } finally {
            setPreparingPrint(false);
        }
        window.print();
    };

    const handlePrint = () => {
        if (preparingPrint) return;
        if (hasData) {
            printWhenReady();
            return;
        }
        handleSubmit((formData) => {
            onSubmit(formData);
            setPendingPrint(true);
        },
            () => {
                Swal.fire({
                    icon: "info",
                    title: "১ নম্বর ধাপের ঘরগুলো পূরণ করুন",
                    text: "রিপোর্ট (একজন / সবাই), শিক্ষাবর্ষ, পরীক্ষা ও জামাত বেছে নিন — তারপর প্রিন্ট চাপুন।",
                    confirmButtonText: "ঠিক আছে",
                }).then(() => window.scrollTo({ top: 0, behavior: "smooth" }));
            }
        )();
    };

    useEffect(() => {
        if (!pendingPrint) return undefined;
        if (isError) {
            setPendingPrint(false);
            return undefined;
        }
        // নতুন বাছাইয়ের উত্তর এখনো আসেনি
        if (isFetching || currentData === undefined) return undefined;

        setPendingPrint(false);
        if (!(currentData?.result || []).length) {
            showNoStudent();
            return undefined;
        }
        // ফরমগুলো আঁকা ও ছবি লোড হওয়া পর্যন্ত অপেক্ষা করে ছাপা। টাইমার এখানে
        // cleanup এ রাখা যায় না: setPendingPrint(false) এ effect আবার চলে আর
        // টাইমারটা মুছে যেত, তাই নিজে থেকে প্রিন্ট কখনো শুরুই হতো না।
        printWhenReady();
        return undefined;
    }, [pendingPrint, isFetching, currentData, isError]);

    return (
        <div className="font-SolaimanLipi space-y-4 print:space-y-0">
            <style>{buildPrintCss(paper)}</style>

            {/* ================================================== হেডার */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 shadow-sm print:hidden">
                <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/20">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-white">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="mb-0 text-xl font-bold leading-tight text-white">{translate(pageTitle)}</h1>
                            <p className="mt-0.5 text-[13px] text-indigo-100">
                                শিক্ষার্থী বাছাই করুন → ডিজাইন বেছে নিন → প্রিন্ট করুন
                            </p>
                        </div>
                    </div>
                    {(canAdd || canEdit) && (
                      <button
                          type="button"
                          onClick={() => showModal("Edit Admission Report Content", "ADMISSION_CONTENT_SETTINGS")}
                          className="flex items-center gap-2 self-start rounded-lg bg-white px-4 py-2 text-[13px] font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 sm:self-auto"
                      >
                          <SvgIcon name="SubSettings" className="h-4 w-4" />
                          লেখা সেটিং
                      </button>
                    )}
                </div>
            </div>

            {/* ================================================== ১. শিক্ষার্থী বাছাই */}


            {/* ================================================== ২. ডিজাইন */}
            <StepCard
                n="1"
                title="ডিজাইন বাছাই"
                hint={
                    <>
                        বর্তমান ডিজাইন: <b className="text-indigo-700">{template.title}</b>
                        {customTemplates.length ? "" : " · নিজের ডিজাইনও আপলোড করতে পারেন"}
                    </>
                }
                right={
                    <button
                        type="button"
                        onClick={() => setShowGallery(true)}
                        className="rounded-lg px-3 py-1.5 text-[13px] font-semibold text-indigo-700 transition hover:bg-indigo-50"
                    >
                        সব ডিজাইন বড় করে দেখুন →
                    </button>
                }
            >
                <DesignRow
                    templates={allTemplates}
                    activeId={template.id}
                    onPick={pickTemplate}
                    onUpload={openUpload}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    preview={preview}
                />
            </StepCard>

            <StepCard n="2" title="শিক্ষার্থী বাছাই" hint="কাদের ভর্তি ফরম ছাপবেন">
                <FormProvider {...methods}>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
                    >
                        <DefaultSelect
                            label={translate("Report") + ":"}
                            nameField="ReportName"
                            registerKey="ReportID"
                            valueField="ReportID"
                            options={[
                                { ReportID: 1, ReportName: `${translate("Individual")}` },
                                { ReportID: 2, ReportName: `${translate("All User")}` },
                            ]}
                            type="number"
                            require="This Field is required"
                        />

                        {shouldShowFields("SessionID") && (
                            <DefaultSelect
                                label={translate("Session") + " :"}
                                nameField="SessionName"
                                registerKey="SessionID"
                                valueField="SessionID"
                                options={sessionData ?? []}
                                require="This Field is required"
                                defaultSelect={false}
                                unicode={true}
                            />
                        )}

                        {shouldShowFields("ExamID") && (
                            <DefaultSelect
                                label={translate("Exam") + " :"}
                                nameField="ExamName"
                                registerKey="ExamID"
                                valueField="ExamID"
                                options={examNameData ?? []}
                                require={"This Field is required"}
                                unicode={true}
                            />
                        )}

                        {shouldShowFields("SubClassID") && (
                            <DefaultSelect
                                label={translate("Sub Class") + " :"}
                                nameField="SubClass"
                                registerKey="SubClassID"
                                valueField="SubClassID"
                                options={subclassListData ?? []}
                                require={"This Field is required"}
                                unicode={true}
                            />
                        )}

                        {shouldShowFields("UserCode") && (
                            <DefaultInput registerKey="UserCode" label={`${translate("User Code")}: `} />
                        )}

                        {selectedReportID ? (
                            <button
                                type="submit"
                                disabled={isFetching}
                                className="flex h-[46px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-[14px] font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60 xl:col-start-6"
                            >
                                {isFetching ? "লোড হচ্ছে..." : "প্রিভিউ দেখুন"}
                            </button>
                        ) : (
                            <p className="pb-3 text-[13px] text-gray-500 sm:col-span-1 lg:col-span-2 xl:col-span-5">
                                ← আগে রিপোর্টের ধরন বাছাই করুন (একজন / সবাই), তারপর বাকি ঘরগুলো আসবে।
                            </p>
                        )}
                    </form>
                </FormProvider>
            </StepCard>

            {/* ================================================== ৩. প্রিভিউ ও প্রিন্ট */}
            <StepCard
                printBody
                n="৩"
                title="প্রিভিউ ও প্রিন্ট"
                hint={
                    hasData
                        ? `${bn(studentCount)} জন শিক্ষার্থী · প্রতিজনের জন্য একটি ${paper.label} পাতা`
                        : "নমুনা দেখাচ্ছে — উপরে শিক্ষার্থী বাছাই করে \u201cপ্রিভিউ দেখুন\u201d চাপুন"
                }
                right={
                    <div className="flex flex-wrap items-center gap-2">
                        <Segmented
                            label="কাগজ"
                            value={paperId}
                            onChange={setPaperId}
                            options={[
                                { value: "A4", label: "A4" },
                                { value: "A5", label: "A5" },
                            ]}
                            title="যে মাপের কাগজে ছাপবেন — A5 এ পুরো ফরম একই অনুপাতে ছোট হয়"
                        />
                        <Segmented
                            label="ছাপার ধরন"
                            value={setup.headerMode}
                            onChange={handleHeaderMode}
                            options={HEADER_MODE_OPTIONS}
                            title="সাদা কাগজে হেডারসহ ছাপবেন, নাকি মাদ্রাসার ছাপানো প্যাডে"
                        />
                        {canSimPrint ? (
                            <Segmented
                                label="দেখাও"
                                value={simPrint}
                                onChange={setSimPrint}
                                options={[
                                    { value: false, label: padMode ? "প্যাডের দাগসহ" : "ডিজাইনসহ" },
                                    { value: true, label: "যা ছাপা হবে" },
                                ]}
                                tone="amber"
                            />
                        ) : null}
                        {(canAdd || canEdit) && (
                          <button
                              type="button"
                              onClick={() => setShowSettings(true)}
                              className="flex items-center gap-2 rounded-lg border border-indigo-300 bg-white px-4 py-2 text-[14px] font-bold text-indigo-700 transition hover:bg-indigo-50"
                          >
                              <SvgIcon name="SubSettings" className="h-4 w-4" />
                              ফরম সেটিং
                          </button>
                        )}
                        <button
                            type="button"
                            onClick={handlePrint}
                            disabled={isFetching || preparingPrint}
                            className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-[14px] font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-wait disabled:opacity-60"
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 9V3h12v6" />
                                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                <rect x="6" y="14" width="12" height="7" rx="1" />
                            </svg>
                            {preparingPrint
                                ? "তৈরি হচ্ছে..."
                                : hasData
                                    ? `প্রিন্ট (${bn(studentCount)})`
                                    : "প্রিন্ট"}
                        </button>
                    </div>
                }
            >
                {padMode ? (
                    <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-[13px] text-amber-900 print:hidden">
                        প্রিন্টারে মাদ্রাসার প্যাড দিন। প্যাডের হেডারের জন্য উপরে <b>{toPaperCm(setup.padTop, paper)} সেমি</b> ফাঁকা থাকবে।{" "}
                        {(canAdd || canEdit) && (
                          <button type="button" onClick={() => setShowSettings(true)} className="font-bold text-indigo-700 underline">
                              জায়গা কম-বেশি করুন
                          </button>
                        )}
                    </p>
                ) : null}
                {template.overlay && !padMode ? (
                    <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-[13px] text-amber-900 print:hidden">
                        এই ডিজাইনে <b>&ldquo;ছাপা কাগজের উপর ছাপা&rdquo;</b> চালু আছে, তাই ডিজাইনের ছবিটা ছাপা হবে না, শুধু লেখাগুলো আসবে।
                        সাদা কাগজে ডিজাইনসহ ছাপতে চাইলে{" "}
                        <button type="button" onClick={() => openEdit(template)} className="font-bold text-indigo-700 underline">
                            ডিজাইন এডিট করে
                        </button>{" "}
                        অপশনটা বন্ধ করুন।
                    </p>
                ) : null}
                <div
                    ref={printAreaRef}
                    className={`afm-print-area rounded-xl bg-gray-100 p-4 ${simPrint ? "afm-print-sim" : ""}`}
                >
                    {isFetching ? (
                        <p className="py-10 text-center text-[14px] text-gray-500">
                            {pendingPrint ? "শিক্ষার্থীদের ফরম তৈরি হচ্ছে, তারপর প্রিন্ট শুরু হবে..." : translate("Loading report...")}
                        </p>
                    ) : searchedEmpty ? (
                        <div className="mx-auto max-w-[520px] rounded-xl border border-amber-200 bg-amber-50 px-5 py-6 text-center">
                            <p className="text-[15px] font-bold text-amber-900">কোনো শিক্ষার্থী পাওয়া যায়নি</p>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-amber-900/80">
                                ভর্তি ফরমের তালিকা আসে বাছাই করা পরীক্ষার ফলাফল থেকে। এই শিক্ষাবর্ষ ও জামাতে এই
                                পরীক্ষার কোনো ফলাফল জমা নেই — অন্য পরীক্ষা বা জামাত বেছে দেখুন।
                            </p>
                        </div>
                    ) : hasData ? (
                        <div className="flex flex-col items-center gap-4">
                            {students.map((student, i) => (
                                <div
                                    key={student.ID || student.UserID || i}
                                    className="afm-print-page w-full bg-white shadow-md"
                                    style={{ maxWidth: paper.w }}
                                >
                                    <PrintablePage paper={paper}>{renderPage(student)}</PrintablePage>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mx-auto w-full max-w-[560px] bg-white shadow-md print:hidden">
                            <ScaledBox>
                                <AdmissionFormPage
                                    template={template}
                                    student={DEMO_STUDENT}
                                    report={preview.report}
                                    institution={preview.institution}
                                    logoSrc={logoSrc}
                                    residentials={preview.residentials}
                                    setup={setup}
                                />
                            </ScaledBox>
                        </div>
                    )}
                </div>
            </StepCard>

            <TemplateGalleryModal
                open={showGallery}
                onClose={() => setShowGallery(false)}
                templates={allTemplates}
                activeId={template.id}
                onPick={pickTemplate}
                onUpload={openUpload}
                onEdit={openEdit}
                onDelete={handleDelete}
                preview={preview}
                disableEsc={showUpload}
            />

            <AdmissionFormSettings
                open={showSettings}
                onClose={() => setShowSettings(false)}
                setup={setup}
                onSave={handleSaveSetup}
                template={template}
                paper={paper}
                student={hasData ? students[0] : DEMO_STUDENT}
                report={hasData ? report : preview.report}
                institution={preview.institution}
                logoSrc={logoSrc}
                residentials={preview.residentials}
            />

            <AdmissionTemplateUpload
                open={showUpload}
                record={editRecord}
                apiUrl={API_URL}
                institution={preview.institution}
                logoSrc={logoSrc}
                residentials={preview.residentials}
                formSettings={formSettings}
                setup={uploadSetup}
                onClose={() => {
                    setShowUpload(false);
                    setEditRecord(null);
                }}
                onUpload={handleUpload}
                onSave={handleSave}
            />
        </div>
    );
};

const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

/** ধাপের কার্ড — নম্বর, শিরোনাম, ছোট ব্যাখ্যা, ডানে বাড়তি কিছু */
const StepCard = ({ n, title, hint, right, children, printBody = false }) => (
    <section
        className={`rounded-2xl border border-gray-200 bg-white shadow-sm ${printBody ? "print:rounded-none print:border-0 print:shadow-none" : "print:hidden"
            }`}
    >
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4 print:hidden">
            <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[14px] font-bold text-white">
                    {n}
                </span>
                <div className="min-w-0">
                    <h2 className="mb-0 text-[16px] font-bold leading-tight text-gray-800">{title}</h2>
                    {hint ? <p className="mt-0.5 text-[12px] text-gray-500">{hint}</p> : null}
                </div>
            </div>
            {right}
        </header>
        <div className="px-5 pb-5 print:p-0">{children}</div>
    </section>
);

/** ছোট বোতামের দল — একটাই বাছা যায় */
const Segmented = ({ label, value, onChange, options, title, tone = "indigo" }) => {
    const onCls = tone === "amber" ? "bg-amber-500 text-white" : "bg-indigo-600 text-white";
    return (
        <div className="flex items-center gap-2" title={title}>
            <span className="whitespace-nowrap text-[12px] font-semibold text-gray-600">{label}</span>
            <div className="flex overflow-hidden rounded-lg border border-gray-300 bg-white">
                {options.map((o) => (
                    <button
                        key={String(o.value)}
                        type="button"
                        onClick={() => onChange(o.value)}
                        className={`px-2.5 py-1.5 text-[12px] font-semibold transition ${value === o.value ? onCls : "text-gray-600 hover:bg-gray-100"
                            }`}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AdmissionForm;
