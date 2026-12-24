// src/Data/salaryReportConfig.js
// বেতন রিপোর্টের তালিকা, কাগজের মাপ, সেটিংস (localStorage) আর ছোট হেল্পার
import { Buffer } from 'buffer';

// filters = এই রিপোর্টে কোন কোন ফিল্টার দেখাবে
// status = residentialData থেকে আসা একটিভ / ইনএকটিভ / উভয়
export const SALARY_REPORTS = [
  { id: 1, name: '১. বেতনশীট সকলের একত্রে', filters: ['year', 'month'], orientation: 'landscape', title: 'মাসিক বেতন রেজিস্টার বহি' },
  { id: 2, name: '২. বেতনশীট ব্যক্তি আলাদা', filters: ['year', 'teacher'], orientation: 'landscape', title: 'বেতন-ভাতা প্রদান রেজি:' },
  { id: 3, name: '৩. বেতনশীট একত্রে সংক্ষিপ্ত', filters: ['year', 'month', 'status'], orientation: 'portrait', title: 'মাসিক বেতন রেজিস্টার বহি' },
  { id: 4, name: '৪. শিক্ষকদের তালিকা', filters: ['status'], orientation: 'landscape', title: 'শিক্ষকদের তালিকা' },
  { id: 5, name: '৫. বেতন প্রদান তালিকা ব্যক্তি', filters: ['year', 'teacher'], orientation: 'portrait', title: 'শিক্ষক বেতন প্রদান তালিকা' },
  { id: 6, name: '৬. স্বাক্ষর সীট', filters: ['status'], orientation: 'portrait', title: 'স্বাক্ষর সীট' },
  { id: 7, name: '৭. উস্তাদ হাজিরা খাতা', filters: ['status'], orientation: 'portrait', title: 'উস্তাদদের হাজিরা খাতা' },
  { id: 8, name: '৮. দৈনিক বেতন প্রদান তালিকা', filters: ['dateRange'], orientation: 'portrait', title: 'দৈনিক বেতন প্রদান তালিকা' },
  { id: 9, name: '৯. অনুপস্থিতি কর্তন', filters: ['year', 'month', 'status'], orientation: 'landscape', title: 'শিক্ষক অনুপস্থিতি কর্তন তালিকা' },
  { id: 10, name: '১০. PF সকলের স্থিতি', filters: ['status'], orientation: 'portrait', title: 'ভবিষ্যৎ তহবিল (PF) স্থিতি' },
  { id: 11, name: '১১. PF খাতা ব্যক্তি', filters: ['teacher'], orientation: 'portrait', title: 'ভবিষ্যৎ তহবিল (PF) খাতা' },
  { id: 12, name: '১২. ঋণ সকলের বাকি', filters: ['status'], orientation: 'portrait', title: 'শিক্ষকদের ঋণের তালিকা' },
  { id: 13, name: '১৩. ঋণের খাতা ব্যক্তি', filters: ['teacher'], orientation: 'portrait', title: 'শিক্ষকের ঋণের খাতা' },
  { id: 14, name: '১৪. বেতন বৃদ্ধি ও কমার তালিকা', filters: ['dateRange'], orientation: 'portrait', title: 'শিক্ষকদের বেতন বৃদ্ধি ও কমার তালিকা' },
  { id: 15, name: '১৫. বেতনের ইতিহাস ব্যক্তি', filters: ['teacher'], orientation: 'portrait', title: 'শিক্ষকের বেতনের ইতিহাস' },
];

// সব রিপোর্ট তৈরি
export const READY_REPORTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

export const PAPERS = [
  { id: 'A3', label: 'A3', w: 297, h: 420 },
  { id: 'A4', label: 'A4', w: 210, h: 297 },
  { id: 'A5', label: 'A5', w: 148, h: 210 },
  { id: 'Legal', label: 'Legal', w: 216, h: 356 },
  { id: 'Letter', label: 'Letter', w: 216, h: 279 },
];

export const ORIENTATIONS = [
  { id: 'portrait', label: 'পোর্ট্রেট (লম্বা)' },
  { id: 'landscape', label: 'ল্যান্ডস্কেপ (আড়াআড়ি)' },
];

export const FONT_MIN = 8;
export const FONT_MAX = 20;
export const ZOOM_MIN = 50;
export const ZOOM_MAX = 200;

export const paperById = (id) => PAPERS.find((p) => p.id === id) || PAPERS[1];

// কাগজের মাপ (mm), দিক হিসাব করে
export const paperSizeMm = (paperId, orientation) => {
  const p = paperById(paperId);
  return orientation === 'landscape' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
};

export const clamp = (n, min, max) => Math.min(Math.max(Number(n) || min, min), max);

// প্রতিষ্ঠানের নাম, ঠিকানা, মোবাইল আর লোগো আসে institutionInfo থেকে, তাই সেটিংসে নেই
export const DEFAULT_SETTINGS = {
  paper: 'A4',
  orientation: 'portrait',
  fontSize: 12,
  title: '',
  showLogo: true,
  showWatermark: true,
  marginMm: 8,
  // ১ ও ২ নং: আগের মাসের বাকি "বকেয়া প্রাপ্য" ঘরে যোগ হবে কি না (ছবিতে ০, তাই ডিফল্ট বন্ধ)
  carryDue: false,
  // ১ ও ২ নং: যে খাতে কারো টাকা নেই সেই কলাম লুকাবে কি না
  hideZeroHeads: false,
  // ৪ নং: ছবির কলাম
  showPhoto: true,
  // ৭ নং: এক পাতায় কয়জন উস্তাদ, আর কয় দিনের সারি
  attendanceCols: 3,
  attendanceDays: 31,
  // বেতন স্লিপ: প্রতি পাতায় কয় কপি (২ = শিক্ষকের কপি + অফিস কপি, A4 এর অর্ধেকে)
  slipCopies: 2,
};

const keyOf = (reportId) => `salaryReportSettings:${reportId}`;

export const loadReportSettings = (reportId) => {
  const report = SALARY_REPORTS.find((r) => r.id === Number(reportId));
  const base = { ...DEFAULT_SETTINGS, orientation: report?.orientation || 'portrait' };
  try {
    const raw = localStorage.getItem(keyOf(reportId));
    if (!raw) return base;
    const saved = JSON.parse(raw);
    // আগের সংস্করণে সেভ হওয়া ঠিকানা/ফোন বাদ
    delete saved.address;
    delete saved.phone;
    return { ...base, ...saved };
  } catch {
    return base;
  }
};

export const saveReportSettings = (reportId, settings) => {
  try {
    localStorage.setItem(keyOf(reportId), JSON.stringify(settings));
  } catch {
    /* localStorage বন্ধ থাকলে চুপচাপ ছেড়ে দিই */
  }
};

export const resetReportSettings = (reportId) => {
  try {
    localStorage.removeItem(keyOf(reportId));
  } catch {
    /* ignore */
  }
  return loadReportSettings(reportId);
};

// institutionInfo.Logo = { type: 'Buffer', data: [...] } -> data URL
export const bufferToDataUrl = (file, mime = 'image/png') => {
  if (!file) return '';
  if (typeof file === 'string') {
    // আগে থেকেই data URL / http লিংক হলে সরাসরি, নইলে base64 ধরে নিই
    if (/^(data:|https?:|\/)/.test(file)) return file;
    return `data:${mime};base64,${file}`;
  }
  if (file?.data) {
    return `data:${mime};base64,${Buffer.from(file.data).toString('base64')}`;
  }
  return '';
};

// ইংরেজি সংখ্যা -> বাংলা সংখ্যা
export const toBn = (value) =>
  String(value ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

// 2026-11-23 -> ২৩/১১/২০২৬
export const bnDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  if (!y || !m || !d) return '';
  return toBn(`${d}/${m}/${y}`);
};

// ১,০০০.০০ (কমা + দুই দশমিক) — মোটের ঘরে
export const bnMoney = (n) =>
  toBn(
    Number(n || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );

// ১৮০০০ (কমা ছাড়া, পূর্ণ সংখ্যায় দশমিক নেই) — ১ ও ২ নং এর ঘন কলামে জায়গা বাঁচাতে
export const bnAmount = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return toBn(Number.isInteger(v) ? v : v.toFixed(2));
};

export const todayIso = () => {
  // toISOString UTC দেয়; বাংলাদেশে রাত ১২টা থেকে ৬টার মধ্যে আগের দিন দেখাত, তাই লোকাল তারিখ
  const d = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const monthStartIso = () => `${todayIso().slice(0, 8)}01`;

// অর্থ বছর: ২০২৬ -> ২০২৬-২০২৭ (পুরনো সফটওয়্যারের মতো)
// ⚠ তোমার YearValue যদি আগে থেকেই "2026-2027" ধরনের হয়, তাহলে যেমন আছে তেমনই দেখাবে
// ✅ বছর এখন টেক্সটও হতে পারে: "2026" অথবা "2025-2026" / "2025-26"
// লেখার ভেতরের বছরগুলো (২ অঙ্কের শেষ অংশ হলে পুরো বছর বানিয়ে) — [2025, 2026]
export const yearsInValue = (yearValue) => {
  const m = /(\d{4})(?:\s*[-–—/]\s*(\d{4}|\d{2}))?/.exec(String(yearValue ?? ''));
  if (!m) return [];
  const start = Number(m[1]);
  if (!m[2]) return [start];
  const end = m[2].length === 2 ? Math.floor(start / 100) * 100 + Number(m[2]) : Number(m[2]);
  return [start, end];
};

// বছরের তালিকা থেকে চলতি বছর: আগে হুবহু "2026", না পেলে যেটার ভেতরে 2026 আছে ("2025-2026")
export const findCurrentSalaryYear = (years = []) => {
  const now = new Date().getFullYear();
  return (
    years.find((y) => String(y?.YearValue ?? '').trim() === String(now)) ||
    years.find((y) => yearsInValue(y?.YearValue).includes(now)) ||
    null
  );
};
export const isCurrentSalaryYear = (yearValue) => yearsInValue(yearValue).includes(new Date().getFullYear());

export const yearLabel = (yearValue) => {
  if (yearValue === undefined || yearValue === null || yearValue === '') return '';
  const n = Number(yearValue);
  return Number.isInteger(n) ? `${n}-${n + 1}` : String(yearValue);
};

// SP-2026-000001 -> 1 (ছবিতে ভাউচার নং ছোট করে দেখানো)
export const voucherNo = (receiptNo) => {
  const parts = String(receiptNo ?? '').split('-');
  const n = Number(parts[parts.length - 1]);
  return Number.isFinite(n) && n > 0 ? n : receiptNo ?? '';
};

// TeacherInfo বা User — যেখানেই থাকুক, তালিকার প্রথম খালি-নয় এমন কলামটা নেয়।
// কলামের নাম ডাটাবেসে কী আছে নিশ্চিত না, তাই কয়েকটা সম্ভাব্য নাম দেখি।
export const teacherField = (t, keys) => {
  for (const src of [t, t?.User]) {
    if (!src) continue;
    for (const k of keys) {
      const v = src[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') return v;
    }
  }
  return '';
};

// /reports/teacher-list এর এক সারি -> রিপোর্টে যা লাগে
export const normalizeReportTeacher = (t) => ({
  raw: t,
  userId: Number(t.UserID),
  name: t.User?.UserName ?? '',
  code: t.User?.UserCode ?? '',
  serial: t.Serial ?? '',
  designation: t.Designation?.Designation ?? '',
  mobile1: t.User?.Mobile1 ?? '',
  mobile2: teacherField(t, ['Mobile2', 'Mobile_2', 'AltMobile']),
  isActive: t.isActive !== false,
});

/* ---------------- একটিভ / ইনএকটিভ / উভয় ---------------- */
export const STATUS_ALL = 'all';
export const STATUS_ACTIVE = 'active';
export const STATUS_INACTIVE = 'inactive';

// residentialData এর নাম দেখে বুঝি কোনটা কী (RDID এর মান প্রতিষ্ঠান ভেদে আলাদা হতে পারে)
export const statusOfOption = (name) => {
  const s = String(name ?? '').toLowerCase();
  if (/উভয়|উভয়|both|all|সকল|সব/.test(s)) return STATUS_ALL;
  if (/ইন|inactive|in-active|নিষ্ক্রিয়|অনা/.test(s)) return STATUS_INACTIVE;
  return STATUS_ACTIVE;
};

// residentialData না এলে এটা দেখাবে
export const FALLBACK_STATUS_OPTIONS = [
  { id: 'active', label: 'একটিভ', status: STATUS_ACTIVE },
  { id: 'inactive', label: 'ইনএকটিভ', status: STATUS_INACTIVE },
  { id: 'all', label: 'উভয়', status: STATUS_ALL },
];

export const matchStatus = (teacher, status) => {
  if (!status || status === STATUS_ALL) return true;
  const active = teacher ? teacher.isActive !== false : true;
  return status === STATUS_ACTIVE ? active : !active;
};
