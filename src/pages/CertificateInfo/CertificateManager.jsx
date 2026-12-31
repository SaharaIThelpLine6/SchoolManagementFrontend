import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';

import DefaultPagination from '../../components/Pagination/DefaultPagination';
import CertificateFace, { ScaledCertificate } from './CertificateFace';
import CertificateTemplateUpload from './CertificateTemplateUpload';
import CertificateForm from './CertificateForm';

import { permissionsDataList } from '../../Data/permissions';
import { setPageName } from '../../features/auth/authSlice';
import { usePermission } from '../../hooks/usePermission';
import { useGetClassListQuery, useGetSubClassListQuery } from '../../features/class/classQuerySlice';
import { useGetSessionsQuery } from '../../features/session/sessionSlice';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import {
  useDeleteCertificateTemplateMutation,
  useDeleteStudentsTransferCertificateMutation,
  useGetCertificateSettingsQuery,
  useGetCertificateTemplatesQuery,
  useGetExamNamesQuery,
  useGetStudentBySearchQuery,
  useGetStudentsTransferCertificateQuery,
  useSaveCertificateSettingsMutation,
  useUpdateCertificateTemplateMutation,
  useUploadCertificateTemplateMutation,
} from '../../features/student/studentQuerySlice';
import bnBijoy2Unicode from '../../utils/conveter';

import {
  CERT_LANGS,
  CERT_PAPER_ORDER,
  CERT_PAPERS,
  CERT_PLACEHOLDERS,
  CERT_TEMPLATES,
  CERT_TYPES,
  CERT_BAR_STYLES,
  CERT_HEADER_SPACE_MAX,
  DEFAULT_CERT_SETUP,
  DEFAULT_CERT_TEMPLATE,
  OFFSET_KEYS,
  OFFSET_LIMIT,
  buildCertRow,
  buildUploadedTemplates,
  formatDate,
  getCertDir,
  getCertUI,
  getDefaultBody,
  getDemoRow,
  getOffsetLabel,
  getPaper,
  getTemplateTitle,
  getUploadUI,
  mergeSetup,
  resolveStyles,
  resolveTitle,
  toImageSrc,
  toLangDigit,
} from '../../Data/certificateConfig';

const API_URL = import.meta.env.VITE_SERVER_URL;
const PAGE_SIZE = 10;
const PRINT_READY_TIMEOUT = 5000;

/* ------------------------------------------------------- ছোট হেল্পার */
const bn = (s) => {
  if (!s) return '';
  try {
    return String(s);
  } catch {
    return String(s);
  }
};

const pickText = (...vals) => {
  const v = vals.find((x) => typeof x === 'string' && x.trim() !== '');
  return v ? v.trim() : '';
};
const byLang = (lang, b, e, a) =>
  lang === 'en' ? pickText(e, b, a) : lang === 'ar' ? pickText(a, b, e) : pickText(b, e, a);

// ফিল্টার এই ব্রাউজারেই জমে, প্রতিষ্ঠান ধরে আলাদা (প্রবেশপত্রের মতো)
const FILTER_PREFIX = 'certificateFilters';
const readFilters = (key) => {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) || 'null');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
};
const writeFilters = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* বন্ধ থাকলে চুপচাপ ছেড়ে দিই */
  }
};

/** ছবি ও ফন্ট লোড হওয়া পর্যন্ত অপেক্ষা — নইলে প্রিন্টে ছবি ফাঁকা আসে */
const waitForPrintReady = async () => {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const ready = (async () => {
    try {
      if (document.fonts?.ready) await document.fonts.ready;
    } catch {
      /* ignore */
    }
    const imgs = Array.from(document.querySelectorAll('.cert-print-root img'));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? null
          : new Promise((res) => {
            img.addEventListener('load', res, { once: true });
            img.addEventListener('error', res, { once: true });
          })
      )
    );
    // লেখা আঁটানোর (auto-fit) ধাপগুলো শেষ হওয়ার জন্য আরেকটু সময়
    await new Promise((r) => setTimeout(r, 250));
  })();
  await Promise.race([ready, new Promise((r) => setTimeout(r, PRINT_READY_TIMEOUT))]);
};

/* --------------------------------------------------------------------
   একজন শিক্ষার্থীর পূর্ণ তথ্য (ঠিকানা, জন্ম তারিখ, ছবি) — সার্টিফিকেটের
   তালিকায় এসব থাকে না, তাই কোড দিয়ে সার্চ করে আনি। কিছু রেন্ডার করে না।
   -------------------------------------------------------------------- */
function DetailLoader({ cfid, code, onDone }) {
  const { currentData, isFetching, isError } = useGetStudentBySearchQuery(
    { search: String(code ?? ''), ClassID: null, SessionID: null },
    { skip: !code, refetchOnFocus: false }
  );

  useEffect(() => {
    if (code && isFetching) return;
    const list = Array.isArray(currentData) ? currentData : [];
    const hit =
      list.find((s) => String(s?.User?.UserCode ?? s?.StudentCode ?? '') === String(code)) || list[0] || null;
    onDone(cfid, hit, isError);
  }, [cfid, code, currentData, isFetching, isError, onDone]);

  return null;
}

/* ------------------------------------------------------------ মোডাল */
const Modal = ({ open, title, onClose, dir, width = 'max-w-5xl', zIndex = 'z-50', disableEsc = false, children, footer }) => {
  useEffect(() => {
    if (!open || disableEsc) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, disableEsc, onClose]);

  if (!open) return null;
  return (
    <div
      className={`fixed inset-0 ${zIndex} flex items-start justify-center overflow-y-auto bg-black/50 p-4 hidden_in_print`}
      onClick={onClose}
    >
      <div
        className={`my-6 flex max-h-[92vh] w-full ${width} flex-col overflow-hidden rounded-xl bg-white shadow-2xl`}
        dir={dir}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
          <h3 className="text-[18px] font-bold">{title}</h3>
          <button type="button" className="text-[26px] leading-none text-gray-500 hover:text-gray-800" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {footer ? (
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">{footer}</div>
        ) : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------- স্লাইডার */
const RANGE_CSS = `
  .cert-range { -webkit-appearance:none; appearance:none; height:6px; border-radius:999px; outline:none; cursor:pointer; }
  .cert-range::-webkit-slider-thumb { -webkit-appearance:none; appearance:none; width:16px; height:16px; border-radius:50%;
    background:#4F46E5; border:2px solid #fff; box-shadow:0 1px 3px rgba(0,0,0,.3); cursor:pointer; }
  .cert-range::-moz-range-thumb { width:16px; height:16px; border-radius:50%; background:#4F46E5; border:2px solid #fff; cursor:pointer; }
  .cert-range::-moz-range-track { background:transparent; }
`;

const Slider = ({ label, hint, value, onChange, min, max, step = 1, suffix = '', resetTo, resetLabel, trailing = null, format }) => {
  const num = Number(value) || 0;
  const pct = Math.min(100, Math.max(0, ((num - min) / (max - min)) * 100));
  const fill = `calc(${pct}% + ${(8 - (pct * 16) / 100).toFixed(2)}px)`;
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm transition hover:border-indigo-200">
      <div className="mb-2 flex min-w-0 items-baseline justify-between gap-2">
        <p className="truncate text-[13px] font-bold text-gray-700">{label}</p>
        {hint ? <p className="shrink-0 truncate text-[11px] text-gray-400">{hint}</p> : null}
      </div>
      <div className="flex items-center gap-3" dir="ltr">
        <input
          type="range"
          className="cert-range min-w-0 flex-1"
          min={min}
          max={max}
          step={step}
          value={num}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ background: `linear-gradient(to right,#4F46E5 0%,#4F46E5 ${fill},#e5e7eb ${fill},#e5e7eb 100%)` }}
        />
        <span className="w-[54px] shrink-0 text-right text-[14px] font-bold text-indigo-700">
          {format ? format(num) : num}
          {suffix}
        </span>
        <button
          type="button"
          onClick={() => onChange(resetTo)}
          disabled={num === resetTo}
          className="shrink-0 text-[12px] font-semibold text-indigo-600 hover:underline disabled:text-gray-400 disabled:no-underline"
        >
          {resetLabel}
        </button>
        {trailing}
      </div>
    </div>
  );
};

const Chip = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 shadow-sm transition hover:bg-gray-50">
    <input type="checkbox" className="h-[15px] w-[15px] rounded accent-indigo-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="text-[13px] font-semibold text-gray-700">{label}</span>
  </label>
);

const Segmented = ({ options, value, onChange, dir = 'ltr' }) => (
  <div className="flex overflow-hidden rounded-lg border border-gray-300 bg-white" dir={dir}>
    {options.map((o) => (
      <button
        key={o.id}
        type="button"
        onClick={() => onChange(o.id)}
        className={`whitespace-nowrap px-3 py-1.5 text-[12px] font-semibold transition ${String(value) === String(o.id) ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const PrintIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9V3h12v6" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="7" rx="1" />
  </svg>
);
const EditIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
  </svg>
);

const DeleteIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v5" />
    <path d="M14 11v5" />
  </svg>
);
/* ==================================================================== */
const CertificateManager = ({ pageTitle = 'Certificate' }) => {
  const dispatch = useDispatch();
  const { hasPermission } = usePermission();
  const canInsert = hasPermission(permissionsDataList.certificate, 'insert');
  const canEdit = hasPermission(permissionsDataList.certificate, 'edit');
  const canDelete = hasPermission(permissionsDataList.certificate, 'delete');
  const canPrint = hasPermission(permissionsDataList.certificate_print, 'view');
  const canSetup = canInsert || canEdit;

  /* ------------------------------------------------------- ডাটা */
  const { data: institutionInfo } = useGetInstitutionInfoQuery();
  const { data: sessionData } = useGetSessionsQuery();
  const { data: classListData } = useGetClassListQuery();
  const { data: subClassListData } = useGetSubClassListQuery();
  const { data: examNamesData } = useGetExamNamesQuery();
  const { data: stcData, isFetching: listFetching, refetch: refetchList } = useGetStudentsTransferCertificateQuery();

  const { data: savedSettings } = useGetCertificateSettingsQuery();
  const [saveCertificateSettings, { isLoading: isSaving }] = useSaveCertificateSettingsMutation();

  const { data: uploadedData } = useGetCertificateTemplatesQuery();
  const [uploadCertificateTemplate] = useUploadCertificateTemplateMutation();
  const [deleteCertificateTemplate] = useDeleteCertificateTemplateMutation();
  const [updateCertificateTemplate] = useUpdateCertificateTemplateMutation();
  const [deleteCertificate] = useDeleteStudentsTransferCertificateMutation();

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  const lookups = useMemo(
    () => ({
      sessions: Array.isArray(sessionData) ? sessionData : [],
      classes: Array.isArray(classListData) ? classListData : [],
      exams: Array.isArray(examNamesData) ? examNamesData : [],
    }),
    [sessionData, classListData, examNamesData]
  );

  /* ---------------------------------------------------- সেটিং */
  const [setup, setSetup] = useState(DEFAULT_CERT_SETUP);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current || !savedSettings) return;
    hydratedRef.current = true;
    if (savedSettings.setup) setSetup(mergeSetup(savedSettings.setup));
  }, [savedSettings]);

  const patch = useCallback((p) => setSetup((s) => ({ ...s, ...p })), []);
  const patchShow = (key, v) => setSetup((s) => ({ ...s, show: { ...s.show, [key]: v } }));
  const patchOffset = (key, v) => setSetup((s) => ({ ...s, offsets: { ...s.offsets, [key]: v } }));
  const patchStyle = (tplId, key, v) =>
    setSetup((s) => ({ ...s, styles: { ...s.styles, [tplId]: { ...(s.styles?.[tplId] || {}), [key]: v } } }));
  const patchBody = (type, lng, text) =>
    setSetup((s) => ({ ...s, bodies: { ...s.bodies, [type]: { ...(s.bodies?.[type] || {}), [lng]: text } } }));
  const patchTitle = (type, lng, text) =>
    setSetup((s) => ({ ...s, titles: { ...s.titles, [type]: { ...(s.titles?.[type] || {}), [lng]: text } } }));

  const lang = setup.lang;
  const dir = getCertDir(lang);
  const ui = (k) => getCertUI(k, lang);
  const num = (v) => toLangDigit(v, lang);
  const paper = getPaper(setup.paper);

  /* ------------------------------------------------ প্রতিষ্ঠান */
  const inst = useMemo(() => {
    const info = institutionInfo || {};
    const logo = toImageSrc(info.Logo || info.InstitutionLogo || info.InstitutionImage, API_URL);
    return {
      name: bn(byLang(lang, info.InstitutionName, info.EngInstitutionName, info.AraInstitutionName)),
      address: bn(byLang(lang, info.Address, info.EngAddress, info.AraAddress)),
      logo,
      watermark: toImageSrc(info.DocumentLogo, API_URL) || logo,
      najemSign: toImageSrc(info.SignatureNajem, API_URL),
      principalSign: toImageSrc(info.SignaturePrincipal, API_URL),
      najemName: info.NajemName || '',
      principalName: info.PrincipalName || '',
      code: info.InstitutionCode,
    };
  }, [institutionInfo, lang]);

  /* ------------------------------------------------- ডিজাইন */
  const uploadedList = uploadedData?.templates;
  const customTemplates = useMemo(() => buildUploadedTemplates(uploadedList, API_URL), [uploadedList]);

  // নিজের ডিজাইন কেবল নিজের কাগজেই চলে; ডিফল্টগুলো সব কাগজে
  const paperTemplates = useMemo(
    () => [...CERT_TEMPLATES, ...customTemplates.filter((t) => t.paper === setup.paper)],
    [customTemplates, setup.paper]
  );

  const template = useMemo(
    () =>
      paperTemplates.find((t) => String(t.id) === String(setup.templateId)) ||
      CERT_TEMPLATES.find((t) => t.id === DEFAULT_CERT_TEMPLATE),
    [paperTemplates, setup.templateId]
  );

  const pickTemplate = (tpl) => {
    if (tpl.uploaded && tpl.paper !== setup.paper) patch({ templateId: tpl.id, paper: tpl.paper });
    else patch({ templateId: tpl.id });
  };

  const changePaper = (id) => {
    // নিজের ডিজাইন অন্য কাগজের হলে ডিফল্টে ফিরি
    const cur = customTemplates.find((t) => t.id === setup.templateId);
    patch(cur && cur.paper !== id ? { paper: id, templateId: DEFAULT_CERT_TEMPLATE } : { paper: id });
  };

  const [tplFilter, setTplFilter] = useState('default');
  const stripTemplates = tplFilter === 'custom' ? customTemplates.filter((t) => t.paper === setup.paper) : CERT_TEMPLATES;

  /* ------------------------------------------------- ফিল্টার */
  const filterKey = `${FILTER_PREFIX}:${institutionInfo?.InstitutionCode ?? 'default'}`;
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [subClassFilter, setSubClassFilter] = useState(''); // ✅ জামাত (সাব ক্লাস)
  const filtersLoaded = useRef('');

  useEffect(() => {
    if (filtersLoaded.current === filterKey || !institutionInfo) return;
    filtersLoaded.current = filterKey;
    const saved = readFilters(filterKey);
    if (saved.session) setSessionFilter(String(saved.session));
    if (saved.cls) setClassFilter(String(saved.cls));
    if (saved.sub) setSubClassFilter(String(saved.sub));
  }, [filterKey, institutionInfo]);

  useEffect(() => {
    if (filtersLoaded.current !== filterKey) return;
    writeFilters(filterKey, { session: sessionFilter, cls: classFilter, sub: subClassFilter });
  }, [filterKey, sessionFilter, classFilter, subClassFilter]);

  // ✅ সাব ক্লাস তালিকা: নাম/ক্লাস ছাড়া ভাঙা সারি বাদ, ক্লাস ও ক্রমিক অনুযায়ী
  const subClasses = useMemo(() => {
    const arr = Array.isArray(subClassListData)
      ? subClassListData
      : Array.isArray(subClassListData?.data)
        ? subClassListData.data
        : Array.isArray(subClassListData?.subClasses)
          ? subClassListData.subClasses
          : [];
    return arr
      .filter((s) => s && s.SubClassID && s.ClassID && String(s.SubClass || '').trim())
      .sort((a, b) => (Number(a.Serial) || 0) - (Number(b.Serial) || 0));
  }, [subClassListData]);
  // বাছাই করা ক্লাসের শাখাগুলোই
  const subClassOptions = useMemo(
    () => (classFilter ? subClasses.filter((s) => String(s.ClassID) === classFilter) : subClasses),
    [subClasses, classFilter]
  );

  const certList = useMemo(() => {
    const arr = Array.isArray(stcData) ? stcData : Array.isArray(stcData?.data) ? stcData.data : [];
    return [...arr].sort((a, b) => Number(b.CFID) - Number(a.CFID));
  }, [stcData]);

  const certById = useMemo(() => new Map(certList.map((c) => [c.CFID, c])), [certList]);

  const nameOf = (list, idField, nameField, id) => {
    const hit = list.find((o) => String(o?.[idField]) === String(id));
    return hit ? bn(hit[nameField]) : '';
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certList.filter((c) => {
      if (sessionFilter && String(c.SessionID) !== sessionFilter) return false;
      if (classFilter && String(c.ClassIDTo) !== classFilter) return false;
      // ✅ শাখা: backend ভর্তি থেকে SubClassID দেয়
      if (subClassFilter && String(c.SubClassID ?? '') !== subClassFilter) return false;
      if (!q) return true;
      const hay = `${c?.User?.UserCode ?? ''} ${bn(c?.User?.UserName)} ${c?.User?.UserName ?? ''} ${bn(c?.User?.FatherName)}`.toLowerCase();
      return hay.includes(q);
    });
  }, [certList, search, sessionFilter, classFilter, subClassFilter]);

  const [currentPage, setCurrentPage] = useState(1);
  useEffect(() => setCurrentPage(1), [search, sessionFilter, classFilter, subClassFilter]);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /* ------------------------------------------------- নির্বাচন */
  const [selected, setSelected] = useState(() => new Set());
  // তালিকা বদলালে মুছে যাওয়া আইডি বাদ
  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((id) => certById.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [certById]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((c) => selected.has(c.CFID));
  const toggleAll = (checked) =>
    setSelected((prev) => {
      const next = new Set(prev);
      filtered.forEach((c) => (checked ? next.add(c.CFID) : next.delete(c.CFID)));
      return next;
    });
  const toggleOne = (id, checked) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  /* ------------------------------------------ শিক্ষার্থীর তথ্য (ক্যাশ) */
  const [details, setDetails] = useState({});
  const handleDetail = useCallback((cfid, student) => {
    setDetails((prev) =>
      prev[cfid]?.done && prev[cfid].student === student ? prev : { ...prev, [cfid]: { student, done: true } }
    );
  }, []);

  const rowFor = useCallback(
    (cfid) => buildCertRow(certById.get(cfid), details[cfid]?.student, lookups, lang, API_URL),
    [certById, details, lookups, lang]
  );

  /* -------------------------------------------------- প্রিন্ট */
  const [printJob, setPrintJob] = useState(null); // { ids, ready, printed }

  const startPrint = (ids) => {
    const list = ids.filter((id) => certById.has(id));
    if (!list.length) {
      Swal.fire({ icon: 'warning', title: ui('pickFirst') });
      return;
    }
    setPrintJob({ ids: list, ready: false, printed: false });
  };
  const handleDelete = useCallback(
    async (id) => {
      const result = await Swal.fire({
        title: 'আপনি কি নিশ্চিত?',
        text: 'এই সার্টিফিকেটটি মুছে ফেলা হবে!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'হ্যাঁ, মুছে ফেলুন',
        cancelButtonText: 'না',
        width: '400px',
      });

      if (result.isConfirmed) {
        try {
          await deleteCertificate(id).unwrap();
          Swal.fire({
            icon: 'success',
            title: 'মুছে ফেলা হয়েছে',
            text: 'সার্টিফিকেটটি সফলভাবে মুছে ফেলা হয়েছে।',
            timer: 1500,
            showConfirmButton: false,
            width: '400px',
          });
          refetchList();
        } catch (error) {
          Swal.fire({
            icon: 'error',
            title: 'ব্যর্থ হয়েছে',
            text: 'সার্টিফিকেটটি মুছে ফেলা যায়নি।',
            width: '400px',
          });
        }
      }
    },
    [deleteCertificate, refetchList]
  );
  const doneCount = printJob ? printJob.ids.filter((id) => details[id]?.done).length : 0;

  useEffect(() => {
    if (printJob && !printJob.ready && doneCount === printJob.ids.length) {
      setPrintJob((j) => (j ? { ...j, ready: true } : j));
    }
  }, [printJob, doneCount]);

  useEffect(() => {
    if (!printJob?.ready || printJob.printed) return undefined;
    let cancelled = false;
    (async () => {
      await waitForPrintReady();
      if (cancelled) return;
      window.print();
      setPrintJob((j) => (j ? { ...j, printed: true } : j));
    })();
    return () => {
      cancelled = true;
    };
  }, [printJob?.ready, printJob?.printed]);

  const printRows = printJob?.ready ? printJob.ids.map(rowFor) : [];

  /* -------------------------------------------- এক সার্টিফিকেট প্রিভিউ */
  const [previewId, setPreviewId] = useState(null);
  const previewCert = previewId ? certById.get(previewId) : null;

  /* ------------------------------------------------- ফর্ম / পপআপ */
  const [form, setForm] = useState({ open: false, mode: 'create', cert: null });
  const [showSetup, setShowSetup] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [upload, setUpload] = useState({ open: false, record: null });
  const [simPrint, setSimPrint] = useState(false);
  const [bodyType, setBodyType] = useState(setup.certType);

  useEffect(() => setBodyType(setup.certType), [setup.certType]);
  useEffect(() => {
    if (!template?.overlay && simPrint) setSimPrint(false);
  }, [template, simPrint]);

  const handleSave = async () => {
    try {
      await saveCertificateSettings({ setup }).unwrap();
      Swal.fire({ icon: 'success', title: ui('savedTitle'), text: ui('savedText'), timer: 1600, showConfirmButton: false });
      setShowSetup(false);
    } catch (err) {
      Swal.fire({ icon: 'error', title: ui('saveFail'), text: err?.data?.error || '' });
    }
  };

  const handleUpload = async (formData) => {
    const res = await uploadCertificateTemplate(formData).unwrap();
    const fresh = res?.template;
    if (fresh?.id) patch({ templateId: `u_${fresh.id}`, paper: fresh.paper || setup.paper });
    setTplFilter('custom');
    Swal.fire({ icon: 'success', title: getUploadUI('uploadOk', lang), timer: 1500, showConfirmButton: false });
  };

  const handleSaveDesign = async (id, design) => {
    await updateCertificateTemplate({ id, design }).unwrap();
    Swal.fire({ icon: 'success', title: getUploadUI('saveOk', lang), timer: 1500, showConfirmButton: false });
  };

  const handleDeleteTemplate = async (tpl) => {
    const ok = await Swal.fire({
      icon: 'warning',
      title: ui('deleteAsk'),
      text: ui('deleteNote'),
      showCancelButton: true,
      confirmButtonText: ui('delete'),
      cancelButtonText: ui('cancel'),
      confirmButtonColor: '#dc2626',
    });
    if (!ok.isConfirmed) return;
    try {
      await deleteCertificateTemplate(tpl.uploadId).unwrap();
      if (String(setup.templateId) === String(tpl.id)) patch({ templateId: DEFAULT_CERT_TEMPLATE });
    } catch (err) {
      Swal.fire({ icon: 'error', title: getUploadUI('errUpload', lang), text: err?.data?.error || '' });
    }
  };

  /* ---------------------------------------------- প্রিভিউর জিনিস */
  const demoRow = useMemo(() => getDemoRow(lang), [lang]);
  const styles = resolveStyles(setup, template);

  const bodyRef = useRef(null);
  const currentBody = setup.bodies?.[bodyType]?.[lang] ?? getDefaultBody(bodyType, lang, 'm');
  const isCustomBody = Boolean(setup.bodies?.[bodyType]?.[lang]?.trim());

  const insertPlaceholder = (key) => {
    const el = bodyRef.current;
    const token = `{${key}}`;
    const text = currentBody;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;
    const next = text.slice(0, start) + token + text.slice(end);
    patchBody(bodyType, lang, next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const thumb = (tpl, width) => (
    <ScaledCertificate
      width={width}
      template={tpl}
      paperId={tpl.uploaded ? tpl.paper : setup.paper}
      lang={lang}
      row={demoRow}
      setup={setup}
      inst={inst}
    />
  );

  const previewWidth = setup.paper === 'A4P' ? 430 : 560;
  const paperOptions = CERT_PAPER_ORDER.map((id) => ({ id, label: CERT_PAPERS[id].label[lang] || id }));
  const typeOptions = CERT_TYPES.map((t) => ({ id: t.id, label: t.title[lang] || t.title.bn }));

  /* ================================================================ */
  return (
    <>
      <div className="max-w-full overflow-x-hidden p-4 font-SolaimanLipi md:p-6 hidden_in_print" dir={dir}>
        <div className="overflow-hidden rounded-xl">
          {/* ---------------------------------------------- হেডার */}
          <div className="relative flex flex-col gap-4 overflow-hidden bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/20 shadow-inner backdrop-blur">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-white">
                  <circle cx="12" cy="8" r="5" />
                  <path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold leading-tight text-white">{ui('pageTitle')}</h3>
                <p className="mt-0.5 text-[13px] text-indigo-100">{ui('pageSub')}</p>
              </div>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <select
                className="cursor-pointer rounded-lg border-0 bg-white/20 px-3 py-2 text-[13px] font-semibold text-white shadow-sm outline-none focus:ring-2 focus:ring-white/50 [&>option]:text-gray-800"
                value={lang}
                onChange={(e) => patch({ lang: e.target.value })}
                dir="ltr"
              >
                {CERT_LANGS.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>
              {canSetup && (
                <button
                  type="button"
                  className="whitespace-nowrap rounded-lg bg-white px-5 py-2 text-[13px] font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                  onClick={() => setShowSetup(true)}
                >
                  {ui('setup')}
                </button>
              )}
            </div>
          </div>

          <div className="p-5 md:p-6">
            {/* ------------------------------ কাগজ, ধরণ ও ডিজাইন */}
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50/50 p-3 xl:flex-row xl:items-center">
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Segmented options={paperOptions} value={setup.paper} onChange={changePaper} />
                <Segmented options={typeOptions} value={setup.certType} onChange={(id) => patch({ certType: id })} dir={dir} />
              </div>

              <div className="w-full min-w-0 flex-1 rounded-xl border border-gray-200 bg-white p-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Segmented
                    options={[
                      { id: 'default', label: ui('tplDefault') },
                      { id: 'custom', label: ui('tplCustom') },
                    ]}
                    value={tplFilter}
                    onChange={setTplFilter}
                    dir={dir}
                  />
                  <div className="flex min-w-0 flex-1 items-stretch gap-2 overflow-x-auto overscroll-x-contain pb-1" dir="ltr">
                    {stripTemplates.length ? (
                      stripTemplates.map((tpl) => {
                        const on = String(template?.id) === String(tpl.id);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => pickTemplate(tpl)}
                            title={getTemplateTitle(tpl, lang)}
                            className={`w-[92px] shrink-0 rounded-lg border-2 bg-white p-1 transition ${on ? 'border-indigo-600 shadow-sm' : 'border-gray-200 hover:border-indigo-300'
                              }`}
                          >
                            <div className="flex items-center justify-center overflow-hidden rounded border border-gray-100">
                              {thumb(tpl, 80)}
                            </div>
                            <p className="mt-1 truncate text-center text-[11px] font-medium text-gray-700">{getTemplateTitle(tpl, lang)}</p>
                          </button>
                        );
                      })
                    ) : !canInsert ? (
                      <p className="px-3 py-5 text-[12px] text-gray-500">{ui('noCustom')}</p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setUpload({ open: true, record: null })}
                        className="px-3 py-5 text-[12px] font-semibold text-indigo-600 hover:underline"
                      >
                        {ui('noCustom')} + {ui('uploadNew')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ------------------------------------------ ফিল্টার */}
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <label className="lg:col-span-2">
                  <span className="mb-1 block text-[13px] font-semibold text-gray-600">{ui('search')}</span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-[40px] w-full rounded-lg border border-gray-300 px-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="১০০০১৪ / নাম"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-[13px] font-semibold text-gray-600">{ui('session')}</span>
                  <select
                    value={sessionFilter}
                    onChange={(e) => setSessionFilter(e.target.value)}
                    className="h-[40px] w-full rounded-lg border border-gray-300 px-3 text-[14px] outline-none focus:border-indigo-500"
                  >
                    <option value="">{ui('all')}</option>
                    {lookups.sessions.map((s) => (
                      <option key={s.SessionID} value={String(s.SessionID)}>{bn(s.SessionName)}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="mb-1 block text-[13px] font-semibold text-gray-600">{ui('classOnly')}</span>
                  <select
                    value={classFilter}
                    onChange={(e) => {
                      setClassFilter(e.target.value);
                      setSubClassFilter(''); // ক্লাস বদলালে শাখা আবার "সব"
                    }}
                    className="h-[40px] w-full rounded-lg border border-gray-300 px-3 text-[14px] outline-none focus:border-indigo-500"
                  >
                    <option value="">{ui('all')}</option>
                    {lookups.classes.map((c) => (
                      <option key={c.ClassID} value={String(c.ClassID)}>{bn(c.ClassName)}</option>
                    ))}
                  </select>
                </label>
                {/* ✅ জামাত / শাখা (সাব ক্লাস) — ক্লাস বাছলে শুধু সেই ক্লাসের শাখা */}
                <label>
                  <span className="mb-1 block text-[13px] font-semibold text-gray-600">{ui('subClassName')}</span>
                  <select
                    value={subClassFilter}
                    onChange={(e) => {
                      const v = e.target.value;
                      setSubClassFilter(v);
                      // শাখা আগে বাছলে তার ক্লাস নিজে থেকেই
                      const hit = subClasses.find((s) => String(s.SubClassID) === v);
                      if (hit && String(hit.ClassID) !== classFilter) setClassFilter(String(hit.ClassID));
                    }}
                    className="h-[40px] w-full rounded-lg border border-gray-300 px-3 text-[14px] outline-none focus:border-indigo-500"
                  >
                    <option value="">{ui('all')}</option>
                    {subClassOptions.map((s) => (
                      <option key={s.SubClassID} value={String(s.SubClassID)}>{bn(s.SubClass)}</option>
                    ))}
                  </select>
                </label>
                <div className="flex gap-2">
                  {canInsert && (
                    <button
                      type="button"
                      onClick={() => setForm({ open: true, mode: 'create', cert: null })}
                      className="h-[40px] flex-1 whitespace-nowrap rounded-lg border-2 border-indigo-600 bg-white px-3 text-[13px] font-bold text-indigo-700 hover:bg-indigo-50"
                    >
                      + {ui('newCert')}
                    </button>
                  )}
                  {canPrint && (
                    <button
                      type="button"
                      onClick={() => startPrint([...selected])}
                      disabled={!selected.size}
                      className="flex h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-[13px] font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <PrintIcon />
                      {selected.size ? ui('printSelected')(num(selected.size)) : ui('print')}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ------------------------------------------ তালিকা */}
            <div className="relative flex h-[calc(100vh-420px)] min-h-[260px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="min-h-0 flex-1 overflow-auto">
                <table className="w-full min-w-[900px] border-collapse text-sm">
                  <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                    <tr className="text-start font-semibold text-gray-600">
                      <th className="w-[44px] p-3 text-start">
                        <input
                          type="checkbox"
                          className="h-4 w-4 cursor-pointer accent-indigo-600"
                          checked={allFilteredSelected}
                          disabled={!filtered.length}
                          onChange={(e) => toggleAll(e.target.checked)}
                        />
                      </th>
                      <th className="p-3 text-start">{ui('code')}</th>
                      <th className="p-3 text-start">{ui('name')}</th>
                      <th className="p-3 text-start">{ui('father')}</th>
                      <th className="p-3 text-start">{ui('className')}</th>
                      <th className="p-3 text-start">{ui('session')}</th>
                      <th className="p-3 text-start">{ui('exam')}</th>
                      <th className="p-3 text-start">{ui('total')}</th>
                      <th className="p-3 text-start">{ui('division')}</th>
                      <th className="p-3 text-start">{ui('date')}</th>
                      <th className="p-3 text-center">{ui('action')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pageRows.map((c) => (
                      <tr key={c.CFID} className="transition-colors hover:bg-indigo-50/40">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            className="h-4 w-4 cursor-pointer accent-indigo-600"
                            checked={selected.has(c.CFID)}
                            onChange={(e) => toggleOne(c.CFID, e.target.checked)}
                          />
                        </td>
                        <td className="p-3 text-gray-700">{num(c?.User?.UserCode ?? '')}</td>
                        <td className="p-3 font-medium text-gray-800">{bn(c?.User?.UserName)}</td>
                        <td className="p-3 text-gray-700">{bn(c?.User?.FatherName)}</td>
                        {/* ✅ জামাত: শাখা (ভর্তি থেকে) থাকলে শাখার নাম, না হলে ক্লাস */}
                        <td className="p-3 text-gray-700">
                          {nameOf(subClasses, 'SubClassID', 'SubClass', c.SubClassID) ||
                            nameOf(lookups.classes, 'ClassID', 'ClassName', c.ClassIDTo)}
                        </td>
                        <td className="p-3 text-gray-700">{nameOf(lookups.sessions, 'SessionID', 'SessionName', c.SessionID)}</td>
                        <td className="p-3 text-gray-700">{nameOf(lookups.exams, 'ExamID', 'ExamName', c.ExamID) || '—'}</td>
                        <td className="p-3 text-gray-700">{Number(c.TotalMark) ? num(c.TotalMark) : '—'}</td>
                        <td className="p-3 text-gray-700">{c.DivisionName ? num(c.DivisionName) : '—'}</td>
                        <td className="p-3 text-gray-700">{formatDate(c.CreateAt, lang)}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewId(c.CFID)}
                              className="rounded-md border border-gray-200 px-2 py-1 text-[12px] font-semibold text-gray-700 hover:bg-gray-100"
                            >
                              👁
                            </button>
                            {canPrint && (
                              <button
                                type="button"
                                onClick={() => startPrint([c.CFID])}
                                className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-indigo-700 hover:bg-indigo-100"
                                title={ui('print')}
                              >
                                <PrintIcon />
                              </button>
                            )}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => setForm({ open: true, mode: 'edit', cert: c })}
                                className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[12px] font-semibold text-amber-700 hover:bg-amber-100"
                              >
                                <EditIcon />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => { handleDelete(c.CFID) }}
                                title="Delete"
                                aria-label="Delete"
                                className="inline-flex items-center justify-center rounded-md border border-red-200 bg-red-50 p-2 text-red-600 transition-colors duration-200 hover:border-red-300 hover:bg-red-100 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
                              >
                                <DeleteIcon />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {!pageRows.length ? (
                      <tr>
                        <td colSpan="11" className="p-12 text-center">
                          <p className="text-[15px] font-semibold text-gray-600">{listFetching ? ui('loading') : ui('empty')}</p>
                          {listFetching ? null : <p className="mt-1 text-[13px] text-gray-400">{ui('emptyHint')}</p>}
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
              <div className="flex shrink-0 items-center justify-center border-t border-gray-200 bg-gray-50 px-3 py-2">
                <DefaultPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
              </div>
            </div>
          </div>
        </div>
      </div >

      {/* ---- প্রিন্টের তথ্য আনা হচ্ছে */}
      {
        printJob && !printJob.ready ? (
          <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm hidden_in_print">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
            <p className="mt-4 text-[15px] font-semibold text-gray-700">
              {ui('preparing')(num(doneCount), num(printJob.ids.length))}
            </p>
            <button type="button" onClick={() => setPrintJob(null)} className="mt-3 text-[13px] text-gray-500 underline">
              {ui('cancel')}
            </button>
          </div>
        ) : null
      }

      {/* ---- শিক্ষার্থীর তথ্য লোডার (প্রিন্ট + প্রিভিউ) */}
      {
        (printJob?.ids || []).concat(previewId ? [previewId] : []).map((id) =>
          details[id]?.done ? null : (
            <DetailLoader key={`d_${id}`} cfid={id} code={certById.get(id)?.User?.UserCode} onDone={handleDetail} />
          )
        )
      }

      {/* ================================ এক সার্টিফিকেটের প্রিভিউ */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewId(null)}
        title={`${resolveTitle(setup, setup.certType, lang)} — ${bn(previewCert?.User?.UserName)}`}
        dir={dir}
        width={setup.paper === 'A4P' ? 'max-w-3xl' : 'max-w-5xl'}
        footer={
          <>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  const c = previewCert;
                  setPreviewId(null);
                  setForm({ open: true, mode: 'edit', cert: c });
                }}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-[14px] text-gray-700 hover:bg-gray-100"
              >
                {ui('edit')}
              </button>
            )}
            {canPrint && (
              <button
                type="button"
                onClick={() => {
                  const id = previewId;
                  setPreviewId(null);
                  startPrint([id]);
                }}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2 text-[14px] font-semibold text-white hover:bg-indigo-700"
              >
                <PrintIcon />
                {ui('print')}
              </button>
            )}
          </>
        }
      >
        {previewCert ? (
          details[previewId]?.done ? (
            <div className="flex justify-center">
              <div className="rounded border border-gray-200 shadow-sm">
                <ScaledCertificate
                  width={setup.paper === 'A4P' ? 620 : 900}
                  template={template}
                  paperId={setup.paper}
                  lang={lang}
                  row={rowFor(previewId)}
                  setup={setup}
                  inst={inst}
                />
              </div>
            </div>
          ) : (
            <p className="py-16 text-center text-gray-500">{ui('loading')}</p>
          )
        ) : null}
      </Modal>

      {/* ================================ সেটিং */}
      <Modal
        open={showSetup}
        onClose={() => setShowSetup(false)}
        title={ui('setup')}
        dir={dir}
        width="max-w-7xl"
        disableEsc={showTemplates || upload.open}
        footer={
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-6 py-2 text-[14px] font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {isSaving ? ui('saving') : ui('save')}
          </button>
        }
      >
        <style>{RANGE_CSS}</style>
        <style>{'.cert-print-sim .cert-paper-only{visibility:hidden !important}'}</style>

        <div className="grid grid-cols-1 gap-7 xl:h-[calc(92vh-180px)] xl:grid-cols-[minmax(0,auto)_1fr]">
          {/* ------------- বাঁ: প্রিভিউ */}
          <div className="min-w-0 xl:overflow-y-auto xl:pr-2">
            <div className="bg-white pb-3 xl:sticky xl:top-0 xl:z-10">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-baseline gap-2">
                  <p className="shrink-0 text-[15px] font-bold text-gray-700">{ui('livePreview')}</p>
                  <p className="truncate text-[13px] text-gray-500">{getTemplateTitle(template, lang)}</p>
                </div>
                {template?.overlay ? (
                  <Segmented
                    options={[
                      { id: 'd', label: ui('previewDesign') },
                      { id: 'p', label: ui('previewPrint') },
                    ]}
                    value={simPrint ? 'p' : 'd'}
                    onChange={(id) => setSimPrint(id === 'p')}
                    dir={dir}
                  />
                ) : null}
              </div>

              <div className="overflow-x-auto pb-2">
                <div className={`mx-auto w-fit rounded border border-gray-200 shadow-sm ${simPrint ? 'cert-print-sim' : ''}`}>
                  <ScaledCertificate
                    width={previewWidth}
                    template={template}
                    paperId={setup.paper}
                    lang={lang}
                    row={demoRow}
                    setup={setup}
                    inst={inst}
                  />
                </div>
              </div>
              {simPrint ? <p className="text-center text-[12px] text-gray-500">{ui('overlayPrintNote')}</p> : null}

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr]">
                <button
                  type="button"
                  onClick={() => setShowTemplates(true)}
                  className="flex min-w-0 flex-col rounded-lg border-2 border-indigo-200 bg-indigo-50/30 p-2 text-start transition hover:border-indigo-500"
                >
                  <div className="flex flex-1 items-center justify-center overflow-hidden rounded border border-gray-200 bg-white">
                    {thumb(template, 130)}
                  </div>
                  <p className="mt-1 truncate text-center text-[11px] font-semibold text-indigo-600">{ui('changeDesign')}</p>
                </button>

                <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
                  <div>
                    <p className="mb-1.5 text-[12px] font-bold text-gray-600">{ui('paper')}</p>
                    <Segmented options={paperOptions} value={setup.paper} onChange={changePaper} />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[12px] font-bold text-gray-600">{ui('certType')}</p>
                    <Segmented options={typeOptions} value={setup.certType} onChange={(id) => patch({ certType: id })} dir={dir} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ------------- ডান: সেটিং */}
          <div className="min-w-0 space-y-6 xl:overflow-y-auto xl:pr-2">
            {/* ফন্ট ও রঙ */}
            <div className="grid grid-cols-1 gap-3">
              <p className="text-[15px] font-bold text-gray-800">{ui('styleBox')}</p>
              {[
                { key: 'name', label: ui('instituteName'), min: 16, max: 44 },
                { key: 'address', label: ui('address'), min: 10, max: 26 },
                { key: 'title', label: ui('titleText'), min: 16, max: 40 },
                { key: 'body', label: ui('bodyText'), min: 12, max: 24 },
              ].map((b) => (
                <Slider
                  key={`${b.key}-${template?.id}`}
                  label={b.label}
                  value={styles[`${b.key}Size`]}
                  onChange={(v) => patchStyle(template.id, `${b.key}Size`, v)}
                  min={b.min}
                  max={b.max}
                  suffix="px"
                  resetTo={resolveStyles({ styles: {} }, template)[`${b.key}Size`]}
                  resetLabel={ui('auto')}
                  trailing={
                    <input
                      type="color"
                      className="h-[26px] w-[34px] shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                      value={styles[`${b.key}Color`]}
                      onChange={(e) => patchStyle(template.id, `${b.key}Color`, e.target.value)}
                    />
                  }
                />
              ))}
              <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                <span className="text-[13px] font-bold text-gray-700">{ui('valueColor')}</span>
                <input
                  type="color"
                  className="h-[26px] w-[34px] cursor-pointer rounded border-0 bg-transparent p-0"
                  value={styles.valueColor}
                  onChange={(e) => patchStyle(template.id, 'valueColor', e.target.value)}
                />
              </div>
              <Slider label={ui('zoom')} hint={ui('zoomHint')} value={setup.zoom} onChange={(v) => patch({ zoom: v })} min={70} max={130} step={5} suffix="%" resetTo={100} resetLabel={ui('auto')} />
              <Slider
                label={ui('lineHeight')}
                value={setup.lineHeight}
                onChange={(v) => patch({ lineHeight: v })}
                min={1.3}
                max={2.6}
                step={0.1}
                resetTo={DEFAULT_CERT_SETUP.lineHeight}
                resetLabel={ui('auto')}
                format={(v) => v.toFixed(1)}
              />
            </div>

            {/* উপর-নিচ */}
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-baseline justify-between">
                <p className="text-[15px] font-bold text-gray-800">{ui('offsets')}</p>
                <p className="text-[12px] text-gray-400">{ui('offsetsHint')}</p>
              </div>
              {OFFSET_KEYS.map((k) => (
                <Slider
                  key={k}
                  label={getOffsetLabel(k, lang)}
                  value={setup.offsets?.[k] || 0}
                  onChange={(v) => patchOffset(k, v)}
                  min={-OFFSET_LIMIT}
                  max={OFFSET_LIMIT}
                  step={2}
                  suffix="px"
                  resetTo={0}
                  resetLabel={ui('auto')}
                />
              ))}
            </div>

            {/* কী কী দেখাবে */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
              <p className="mb-3 text-[15px] font-bold text-gray-800">{ui('display')}</p>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  ['instName', 'showInstName'], // ✅ প্রতিষ্ঠানের নাম
                  ['instAddress', 'showInstAddress'], // ✅ ঠিকানা
                  ['logo', 'showLogo'],
                  ['photo', 'showPhoto'],
                  ['watermark', 'showWatermark'],
                  ['ref', 'showRef'],
                  ['date', 'showDate'],
                  ['highlight', 'highlight'],
                ].map(([k, label]) => (
                  <Chip key={k} checked={Boolean(setup.show[k])} onChange={(v) => patchShow(k, v)} label={ui(label)} />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label>
                  <span className="mb-1 block text-[12px] font-semibold text-gray-600">{ui('refPrefix')}</span>
                  <input
                    value={setup.refPrefix}
                    maxLength={30}
                    onChange={(e) => patch({ refPrefix: e.target.value })}
                    placeholder={ui('refPrefixPh')}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-[13px] outline-none focus:border-indigo-500"
                  />
                </label>
                <div>
                  <span className="mb-1 block text-[12px] font-semibold text-gray-600">{ui('dateMode')}</span>
                  <Segmented
                    options={[
                      { id: 'created', label: ui('dateCreated') },
                      { id: 'today', label: ui('dateToday') },
                    ]}
                    value={setup.dateMode}
                    onChange={(id) => patch({ dateMode: id })}
                    dir={dir}
                  />
                </div>
              </div>
            </div>

            {/* ✅ হেডারের জায়গা ও দাগ — নাম/ঠিকানা বন্ধ থাকলে খালি জায়গা আর দাগের ডিজাইন */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
              <p className="mb-3 text-[15px] font-bold text-gray-800">{ui('headerBox')}</p>
              <Slider
                label={ui('headerSpace')}
                hint={ui('headerSpaceHint')}
                value={setup.headerSpace || 0}
                onChange={(v) => patch({ headerSpace: v })}
                min={0}
                max={CERT_HEADER_SPACE_MAX}
                step={5}
                suffix="px"
                resetTo={0}
                resetLabel={ui('auto')}
              />
              <p className="mb-2 mt-4 text-[12px] font-semibold text-gray-600">{ui('barStyle')}</p>
              <div className="flex flex-wrap gap-2">
                {CERT_BAR_STYLES.map((id) => {
                  const active = (setup.barStyle || 'double') === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => patch({ barStyle: id })}
                      className={`flex w-[92px] flex-col items-center gap-1.5 rounded-lg border px-2 py-2 transition ${active ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' : 'border-gray-200 bg-white hover:bg-gray-50'
                        }`}
                    >
                      {/* ছোট নমুনা */}
                      <span className="flex h-[10px] w-full flex-col justify-center px-1">
                        {id === 'double' && (
                          <>
                            <span className="block h-[2px] bg-gray-700" />
                            <span className="mt-[2px] block h-px bg-gray-400" />
                          </>
                        )}
                        {id === 'single' && <span className="block h-[1.5px] bg-gray-700" />}
                        {id === 'thick' && <span className="block h-[4px] rounded-sm bg-gray-700" />}
                        {id === 'dashed' && <span className="block border-t-2 border-dashed border-gray-700" />}
                        {id === 'dotted' && <span className="block border-t-[3px] border-dotted border-gray-700" />}
                        {id === 'none' && <span className="block text-center text-[10px] leading-none text-gray-400">—</span>}
                      </span>
                      <span className={`text-[11px] font-semibold ${active ? 'text-indigo-700' : 'text-gray-600'}`}>{ui(`bar_${id}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* স্বাক্ষর */}
            {[
              { side: 'najem', title: ui('leftSign'), nameKey: 'najemName', titleKey: 'najemTitle', ph: inst.najemName, desig: ui('designNajem') },
              { side: 'principal', title: ui('rightSign'), nameKey: 'principalName', titleKey: 'principalTitle', ph: inst.principalName, desig: ui('designPrincipal') },
            ].map((s) => (
              <div key={s.side} className="rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                <p className="mb-3 text-[15px] font-bold text-gray-800">{s.title}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Chip checked={Boolean(setup.show[`${s.side}Sign`])} onChange={(v) => patchShow(`${s.side}Sign`, v)} label={ui('sign')} />
                  <Chip checked={Boolean(setup.show[`${s.side}Name`])} onChange={(v) => patchShow(`${s.side}Name`, v)} label={ui('signName')} />
                  <Chip checked={Boolean(setup.show[`${s.side}Date`])} onChange={(v) => patchShow(`${s.side}Date`, v)} label={ui('signDate')} />
                </div>
                {/* ✅ নামের ঘর শুধু "নাম" টিক দিলে — না হলে শুধু পদবির ঘর (পুরো চওড়া) */}
                <div className={`mt-3 grid grid-cols-1 gap-2 ${setup.show[`${s.side}Name`] ? 'sm:grid-cols-2' : ''}`}>
                  {setup.show[`${s.side}Name`] && (
                    <input
                      value={setup[s.nameKey]}
                      onChange={(e) => patch({ [s.nameKey]: e.target.value })}
                      placeholder={s.ph || ui('signNamePh')}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-[13px] outline-none focus:border-indigo-500"
                    />
                  )}
                  <input
                    value={setup[s.titleKey]}
                    onChange={(e) => patch({ [s.titleKey]: e.target.value })}
                    placeholder={s.desig || ui('signTitlePh')}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-[13px] outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            ))}

            {/* লেখা */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[15px] font-bold text-gray-800">
                  {ui('bodyEditor')}{' '}
                  <span className="text-[12px] font-medium text-gray-500">
                    ({CERT_LANGS.find((l) => l.id === lang)?.label}
                    {isCustomBody ? ` · ${ui('customText')}` : ''})
                  </span>
                </p>
                <Segmented options={typeOptions} value={bodyType} onChange={setBodyType} dir={dir} />
              </div>

              <label className="mb-3 block">
                <span className="mb-1 block text-[12px] font-semibold text-gray-600">{ui('titleOverride')}</span>
                <input
                  value={setup.titles?.[bodyType]?.[lang] || ''}
                  onChange={(e) => patchTitle(bodyType, lang, e.target.value)}
                  placeholder={resolveTitle({}, bodyType, lang)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-[14px] outline-none focus:border-indigo-500"
                />
              </label>

              <p className="mb-2 text-[12px] text-gray-500">{ui('bodyEditorHint')}</p>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {CERT_PLACEHOLDERS.filter((p) => p.label[lang] !== '').map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => insertPlaceholder(p.key)}
                    className="rounded-md border border-indigo-200 bg-white px-2 py-0.5 text-[12px] font-medium text-indigo-700 hover:bg-indigo-600 hover:text-white"
                    title={`{${p.key}}`}
                  >
                    {p.label[lang] || p.label.bn}
                  </button>
                ))}
              </div>
              <textarea
                ref={bodyRef}
                dir={dir}
                rows={9}
                value={currentBody}
                onChange={(e) => patchBody(bodyType, lang, e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-[14px] leading-7 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!isCustomBody}
                  onClick={() => patchBody(bodyType, lang, '')}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1 text-[12px] text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                >
                  ⟲ {ui('resetText')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* ================================ ডিজাইন বাছাই */}
      <Modal
        open={showTemplates}
        onClose={() => setShowTemplates(false)}
        title={`${ui('selectTemplate')} — ${paper.label[lang] || paper.id}`}
        dir={dir}
        width="max-w-5xl"
        zIndex="z-[60]"
        disableEsc={upload.open}
      >
        <div className={`grid gap-4 ${setup.paper === 'A4P' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
          {canInsert && (
            <button
              type="button"
              onClick={() => setUpload({ open: true, record: null })}
              className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-3 text-center transition hover:border-indigo-500 hover:bg-indigo-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-[24px] leading-none text-white shadow-md">+</span>
              <span className="text-[14px] font-bold text-indigo-700">{ui('uploadNew')}</span>
              <span className="text-[11px] font-medium text-gray-600" dir="ltr">
                {paper.upload.width} × {paper.upload.height}px · PNG/JPG
              </span>
            </button>
          )}

          {paperTemplates.map((tpl) => {
            const on = String(template?.id) === String(tpl.id);
            return (
              <div key={tpl.id} className="group relative min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    pickTemplate(tpl);
                    setShowTemplates(false);
                  }}
                  className={`w-full min-w-0 rounded-xl border-2 p-2 transition ${on ? 'border-indigo-600 bg-indigo-50/20 shadow-lg' : 'border-gray-200 bg-white hover:border-indigo-300'
                    }`}
                >
                  <div className="flex justify-center overflow-hidden rounded-lg border border-gray-100 bg-white">
                    {thumb(tpl, setup.paper === 'A4P' ? 180 : 260)}
                  </div>
                  <p className="mt-2 truncate text-center text-[14px] font-semibold text-gray-800">{getTemplateTitle(tpl, lang)}</p>
                  {tpl.uploaded ? <p className="text-center text-[11px] font-medium text-indigo-600">{ui('uploaded')}</p> : null}
                </button>
                {tpl.uploaded ? (
                  <>
                    {canDelete && (
                      <button
                        type="button"
                        title={ui('delete')}
                        onClick={() => handleDeleteTemplate(tpl)}
                        className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[18px] leading-none text-red-600 shadow transition hover:bg-red-600 hover:text-white"
                      >
                        ×
                      </button>
                    )}
                    {canEdit && (
                      <button
                        type="button"
                        title={ui('adjust')}
                        onClick={() => {
                          const rec = (uploadedList || []).find((r) => String(r.id) === String(tpl.uploadId));
                          if (rec) setUpload({ open: true, record: rec });
                        }}
                        className="absolute left-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow transition hover:bg-indigo-600 hover:text-white"
                      >
                        ✎
                      </button>
                    )}
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      </Modal>

      {/* ================================ নিজের ডিজাইন */}
      <CertificateTemplateUpload
        open={upload.open}
        record={upload.record}
        paperId={setup.paper}
        lang={lang}
        setup={setup}
        inst={inst}
        apiUrl={API_URL}
        onClose={() => setUpload({ open: false, record: null })}
        onUpload={handleUpload}
        onSaveDesign={handleSaveDesign}
      />

      {/* ================================ তৈরি / সম্পাদনা */}
      <CertificateForm
        open={form.open}
        mode={form.mode}
        cert={form.cert}
        lookups={lookups}
        onClose={() => setForm({ open: false, mode: 'create', cert: null })}
        onSaved={() => {
          refetchList?.();
          setDetails((prev) => {
            if (!form.cert) return prev;
            const next = { ...prev };
            delete next[form.cert.CFID];
            return next;
          });
        }}
      />

      {/* ================================ প্রিন্ট
          body এর সরাসরি সন্তান — ছাপার সময় অ্যাপের বাকি সব লুকায়।
          পাতার উচ্চতা ২px কম, নইলে rounding এ শেষে ফাঁকা পাতা আসত। */}
      {
        printRows.length
          ? createPortal(
            <div className={`cert-print-root ${template?.overlay ? 'cert-overlay' : ''}`}>
              {printRows.map((row, i) => (
                <div key={`${row.CFID}-${i}`} className="cert-print-page" style={{ width: paper.w, height: paper.h - 2, overflow: 'hidden' }}>
                  <CertificateFace template={template} paperId={setup.paper} lang={lang} row={row} setup={setup} inst={inst} />
                </div>
              ))}
            </div>,
            document.body
          )
          : null
      }

      {/* ছাপার CSS শুধু প্রিন্টের সময় — নইলে এই পেজে সাধারণ Ctrl+P এ ফাঁকা পাতা আসত */}
      {
        printRows.length ? (
          <style>{`
        @media screen {
          .cert-print-root { position: fixed; left: -100000px; top: 0; opacity: 0; pointer-events: none; }
        }
        @media print {
          @page { size: ${paper.css}; margin: 0; }
          html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
          body > *:not(.cert-print-root) { display: none !important; }
          .cert-print-root { position: static !important; opacity: 1 !important; }
          .cert-print-page { break-after: page; page-break-after: always; break-inside: avoid; }
          .cert-print-page:last-child { break-after: auto; page-break-after: auto; }
          .cert-overlay .cert-paper-only { visibility: hidden !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
        ) : null
      }
    </>
  );
};

export default CertificateManager;