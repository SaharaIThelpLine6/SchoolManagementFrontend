// ---------------------------------------------------------------------------
// ভর্তি ফরম — ডিজাইন (টেমপ্লেট) config
//
// প্রবেশপত্রের মতোই: কয়েকটা তৈরি ডিজাইন + ব্যবহারকারীর নিজের আপলোড করা
// ডিজাইন। প্রতিটা ফরম একটা A4 পাতা (৭৯৩ × ১১২২ px), লেখা যত লম্বাই হোক
// পাতার ভিতরে আঁটিয়ে দেওয়া হয় (AdmissionFormSheet এর auto-fit)।
//
// ⚠️ UPLOAD_SPEC আর DESIGN_LIMITS ব্যাকএন্ডের utils/admissionFormTemplates.js
// এর সাথে হুবহু এক রাখতে হবে।
// ---------------------------------------------------------------------------

// A4 @96dpi — ১১২৩ না দিয়ে ১১২২, নইলে আধা পিক্সেলের জন্য খালি পাতা আসে
export const FORM_W = 793;
export const FORM_H = 1122;

// কাগজের মাপ — ফরমটা সবসময় A4 মাপে আঁকা হয়, A5 এ ছাপলে পুরোটা
// একই অনুপাতে ছোট হয় (A5 = A4 এর ১/√২), তাই নকশা ও লেখা হুবহু থাকে
export const PAPER_SIZES = {
  A4: { id: 'A4', label: 'A4', w: 793, h: 1122, css: 'A4 portrait' },
  A5: { id: 'A5', label: 'A5', w: 559, h: 793, css: 'A5 portrait' },
};

export const UPLOAD_SPEC = {
  ratio: 210 / 297,
  ratioTolerance: 0.01,
  minWidth: 1240,
  maxWidth: 5000,
  maxBytes: 5 * 1024 * 1024,
  types: ['image/png', 'image/jpeg'],
  // পর্দায় পরামর্শ হিসেবে দেখানো মাপ (A4 @300dpi)
  suggestW: 2480,
  suggestH: 3508,
};

// [min, max, default] — px এ, ফরমের পাতার হিসাবে
export const DESIGN_LIMITS = {
  marginTop: [0, 400, 150],
  marginBottom: [0, 300, 90],
  marginX: [0, 160, 50],
};

export const DESIGN_KEYS = Object.keys(DESIGN_LIMITS);

export const DEFAULT_DESIGN = {
  ...Object.fromEntries(DESIGN_KEYS.map((k) => [k, DESIGN_LIMITS[k][2]])),
  showHeader: true,
  overlayPrint: false,
};

export const sanitizeDesign = (raw) => {
  let src = raw;
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch {
      src = {};
    }
  }
  if (!src || typeof src !== 'object') src = {};

  const out = {};
  DESIGN_KEYS.forEach((key) => {
    const [min, max, fallback] = DESIGN_LIMITS[key];
    const n = Number(src[key]);
    out[key] = Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
  });
  out.showHeader = src.showHeader === undefined ? true : Boolean(src.showHeader);
  out.overlayPrint = Boolean(src.overlayPrint);
  return out;
};

// ---------------------------------------------------------------------------
// রঙের সেট — প্রতিটা তৈরি ডিজাইন এর উপর নিজের রঙ বসায়
// ---------------------------------------------------------------------------
const BASE_THEME = {
  accent: '#111827', // বক্সের বর্ডার, লাইন
  text: '#111827',
  nameColor: '#111827',
  subColor: '#374151',
  headerStyle: 'line', // 'line' | 'band'
  bandBg: '#111827',
  bandText: '#ffffff',
  titleBg: '#ffffff',
  titleColor: '#111827',
  titleShadow: true,
  labelBg: '#ffffff',
  labelColor: '#111827',
  tableHeadBg: 'transparent',
  tableHeadColor: '#111827',
  boxBg: 'transparent',
  radius: 0,
  frame: 'none', // 'none' | 'single' | 'double'
  frameColor: '#111827',
};

const theme = (over) => ({ ...BASE_THEME, ...over });

/**
 * তৈরি ডিজাইনগুলো।
 * background: { src, opacity } — src = 'pad' হলে ফরম কনটেন্ট সেটিং এর
 * প্যাড ছবিটাই বসে (আগের ফরম যেমন ছিল, হুবহু)।
 */
export const BUILTIN_TEMPLATES = [
  {
    id: 'classic',
    title: 'ক্লাসিক',
    theme: theme({}),
    margins: { marginTop: 34, marginBottom: 34, marginX: 34 },
  },
  {
    id: 'navy',
    title: 'নীল ব্যান্ড',
    theme: theme({
      accent: '#1e3a8a',
      nameColor: '#ffffff',
      subColor: '#dbeafe',
      headerStyle: 'band',
      bandBg: '#1e3a8a',
      titleBg: '#1e3a8a',
      titleColor: '#ffffff',
      titleShadow: false,
      labelBg: '#1e3a8a',
      labelColor: '#ffffff',
      tableHeadBg: '#1e3a8a',
      tableHeadColor: '#ffffff',
      boxBg: '#f8fafc',
      radius: 6,
      frame: 'single',
      frameColor: '#1e3a8a',
    }),
    margins: { marginTop: 30, marginBottom: 30, marginX: 34 },
  },
  {
    id: 'green',
    title: 'সবুজ ডাবল ফ্রেম',
    theme: theme({
      accent: '#065f46',
      nameColor: '#065f46',
      subColor: '#047857',
      titleBg: '#065f46',
      titleColor: '#ffffff',
      titleShadow: false,
      labelBg: '#065f46',
      labelColor: '#ffffff',
      tableHeadBg: '#d1fae5',
      tableHeadColor: '#065f46',
      radius: 4,
      frame: 'double',
      frameColor: '#065f46',
    }),
    margins: { marginTop: 40, marginBottom: 40, marginX: 44 },
  },
  {
    id: 'maroon',
    title: 'মেরুন',
    theme: theme({
      accent: '#7f1d1d',
      nameColor: '#7f1d1d',
      subColor: '#991b1b',
      titleBg: '#ffffff',
      titleColor: '#7f1d1d',
      labelBg: '#fef2f2',
      labelColor: '#7f1d1d',
      tableHeadBg: '#7f1d1d',
      tableHeadColor: '#ffffff',
      frame: 'double',
      frameColor: '#7f1d1d',
    }),
    margins: { marginTop: 40, marginBottom: 40, marginX: 44 },
  },
  {
    id: 'teal',
    title: 'মডার্ন টিল',
    theme: theme({
      accent: '#0f766e',
      nameColor: '#ffffff',
      subColor: '#ccfbf1',
      headerStyle: 'band',
      bandBg: '#0f766e',
      titleBg: '#f0fdfa',
      titleColor: '#0f766e',
      titleShadow: false,
      labelBg: '#0f766e',
      labelColor: '#ffffff',
      tableHeadBg: '#ccfbf1',
      tableHeadColor: '#134e4a',
      radius: 10,
    }),
    margins: { marginTop: 26, marginBottom: 30, marginX: 30 },
  },
  // ---- ছবির ব্যাকগ্রাউন্ড (frontend/public/admissionForm)
  {
    id: 'pad1',
    title: 'রঙিন কোণা',
    theme: theme({ accent: '#0f5132', tableHeadBg: '#e7f5ee' }),
    background: { src: '/admissionForm/1.jpg', opacity: 1 },
    margins: { marginTop: 70, marginBottom: 70, marginX: 60 },
  },
  {
    id: 'pad2',
    title: 'নীল ঢেউ',
    theme: theme({ accent: '#1e3a8a', nameColor: '#1e3a8a', tableHeadBg: '#dbeafe' }),
    background: { src: '/admissionForm/2.jpg', opacity: 1 },
    margins: { marginTop: 60, marginBottom: 90, marginX: 46 },
  },
  {
    id: 'pad3',
    title: 'জলরং',
    theme: theme({ accent: '#3f3f46', tableHeadBg: '#fef9c3' }),
    background: { src: '/admissionForm/3.jpg', opacity: 1 },
    margins: { marginTop: 50, marginBottom: 50, marginX: 46 },
  },
  {
    id: 'pad4',
    title: 'আকাশি জলরং',
    theme: theme({ accent: '#0c4a6e', nameColor: '#0c4a6e', tableHeadBg: '#e0f2fe' }),
    background: { src: '/admissionForm/4.jpg', opacity: 1 },
    margins: { marginTop: 50, marginBottom: 50, marginX: 50 },
  },
  {
    id: 'pad5',
    title: 'সবুজ নকশা',
    theme: theme({ accent: '#065f46', nameColor: '#065f46', tableHeadBg: '#d1fae5' }),
    background: { src: '/admissionForm/5.jpg', opacity: 1 },
    margins: { marginTop: 80, marginBottom: 80, marginX: 64 },
  },
].map((t) => ({ showHeader: true, overlay: false, uploaded: false, ...t }));

export const DEFAULT_TEMPLATE_ID = BUILTIN_TEMPLATES[0].id;

// ---------------------------------------------------------------------------
// আপলোড করা ডিজাইন → টেমপ্লেট
// ---------------------------------------------------------------------------
export const UPLOADED_PREFIX = 'u_';

export const buildAssetUrl = (value, apiUrl) => {
  const raw = value == null ? '' : String(value).trim();
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) return raw;
  const base = String(apiUrl || '').replace(/\/+$/, '');
  return `${base}/public/${raw.replace(/^\/+/, '')}`;
};

export const buildUploadedTemplate = (rec = {}, { apiUrl, image, design } = {}) => {
  const d = sanitizeDesign(design ?? rec.design);
  return {
    id: `${UPLOADED_PREFIX}${rec.id}`,
    uploadId: rec.id,
    uploaded: true,
    title: rec.title || 'নিজের ডিজাইন',
    theme: theme({}),
    background: { src: image || buildAssetUrl(rec.file, apiUrl), opacity: 1 },
    margins: { marginTop: d.marginTop, marginBottom: d.marginBottom, marginX: d.marginX },
    showHeader: d.showHeader,
    overlay: d.overlayPrint,
  };
};

export const buildUploadedTemplates = (list, apiUrl) => (Array.isArray(list) ? list : []).map((r) => buildUploadedTemplate(r, { apiUrl }));

// ---------------------------------------------------------------------------
// ফরম সেটিং — সব ডিজাইনে খাটে, প্রতিষ্ঠানের জন্য সার্ভারে জমা থাকে
//
// headerMode: 'show' = সাধারণ ছাপা, হেডারসহ
//             'pad'  = মাদ্রাসার নিজের ছাপানো প্যাডে ছাপা: হেডার, ফ্রেম ও
//                      ব্যাকগ্রাউন্ড বাদ, উপরে-নিচে প্যাডের জায়গা ফাঁকা
//
// ⚠️ ব্যাকএন্ডের utils/admissionFormTemplates.js এর সাথে হুবহু এক রাখতে হবে।
// ---------------------------------------------------------------------------


export const HEADER_MODES = ['show', 'pad'];
export const SETUP_FLAGS = ['showLogo', 'showName', 'showAddress', 'showPhone'];
// [min, max, default] — px এ, A4 পাতার (৭৯৩ × ১১২২) হিসাবে
export const SETUP_LIMITS = {
  padTop: [0, 450, 170],
  padBottom: [0, 300, 40],
  shiftTop: [-60, 250, 0],
  shiftBottom: [-60, 250, 0],
  shiftX: [-40, 100, 0],
  zoom: [60, 130, 100],
  nameSize: [14, 44, 26],
  addressSize: [10, 26, 15],
  titleSize: [14, 34, 22],
  textSize: [12, 24, 17],
  infoSize: [12, 22, 17],
  tableSize: [11, 22, 16],
  gapInfo: [-20, 150, 0],
  gapApply: [-20, 150, 0],
  gapStudent: [-20, 150, 0],
  gapGuardian: [-20, 150, 0],
  gapResult: [-20, 150, 0],
  gapSign: [-20, 150, 0],
  gapOffice: [-20, 150, 0],
};

export const sanitizeSetup = (raw) => {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = { headerMode: HEADER_MODES.includes(src.headerMode) ? src.headerMode : 'show' };
  SETUP_FLAGS.forEach((key) => {
    out[key] = src[key] === undefined ? true : Boolean(src[key]);
  });
  Object.entries(SETUP_LIMITS).forEach(([key, [min, max, fallback]]) => {
    const n = src[key] === null || src[key] === '' ? NaN : Number(src[key]);
    out[key] = Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
  });
  return out;
};

export const DEFAULT_SETUP = sanitizeSetup({});

/** ডিজাইনের উপর ফরম সেটিং বসিয়ে ছাপার চূড়ান্ত ডিজাইন */
export const applySetup = (template, setup = DEFAULT_SETUP) => {
  const pad = setup.headerMode === 'pad';
  const m = template.margins;
  const clamp = (n) => Math.max(0, n);
  const marginX = clamp((pad ? Math.min(m.marginX, 44) : m.marginX) + setup.shiftX);

  if (pad) {
    return {
      ...template,
      theme: { ...template.theme, frame: 'none' },
      background: undefined,
      overlay: false,
      showHeader: false,
      padTop: setup.padTop,
      padBottom: setup.padBottom,
      margins: { marginTop: setup.padTop, marginBottom: setup.padBottom, marginX },
    };
  }

  return {
    ...template,
    showHeader: template.showHeader,
    margins: {
      marginTop: clamp(m.marginTop + setup.shiftTop),
      marginBottom: clamp(m.marginBottom + setup.shiftBottom),
      marginX,
    },
  };
};

// ---------------------------------------------------------------------------
// ছবিটা নিয়মে পড়ে কি না — ব্যাকএন্ডেও একই যাচাই হয়
// ---------------------------------------------------------------------------
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const formatSize = (w, h) => `${bn(w)} × ${bn(h)}`;
export const formatBytes = (b) => `${bn(Math.round((b / (1024 * 1024)) * 10) / 10)} MB`;

export const checkUploadFile = (file, size) => {
  if (!file) return 'আগে ছবিটি বাছুন';
  if (!UPLOAD_SPEC.types.includes(file.type)) return 'শুধু PNG বা JPG ছবি দেওয়া যাবে';
  if (file.size > UPLOAD_SPEC.maxBytes) return `ছবির আকার ${formatBytes(UPLOAD_SPEC.maxBytes)} এর বেশি হওয়া যাবে না`;

  const w = Number(size?.w) || 0;
  const h = Number(size?.h) || 0;
  if (!w || !h) return 'ছবিটি পড়া যায়নি';

  const ratio = w / h;
  if (Math.abs(ratio - UPLOAD_SPEC.ratio) / UPLOAD_SPEC.ratio > UPLOAD_SPEC.ratioTolerance) {
    return `ছবিটি A4 (খাড়া) অনুপাতে নয় — আপনার ছবি ${formatSize(w, h)} পিক্সেল। যেমন ${formatSize(UPLOAD_SPEC.suggestW, UPLOAD_SPEC.suggestH)} পিক্সেল দিন।`;
  }
  if (w < UPLOAD_SPEC.minWidth) return `ছবিটি ছোট — কমপক্ষে ${bn(UPLOAD_SPEC.minWidth)} পিক্সেল চওড়া হতে হবে`;
  if (w > UPLOAD_SPEC.maxWidth) return `ছবিটি অনেক বড় — সর্বোচ্চ ${bn(UPLOAD_SPEC.maxWidth)} পিক্সেল চওড়া`;
  return null;
};

// ---------------------------------------------------------------------------
// থাম্বনেইল আর আপলোডের প্রিভিউর জন্য নমুনা তথ্য
// ---------------------------------------------------------------------------
export const DEMO_INSTITUTION = {
  InstitutionName: 'জামিয়া ইসলামিয়া দারুল উলুম মাদ্রাসা',
  Address: 'যাত্রাবাড়ী, ঢাকা',
  ContactNumber: '০১৭০০-০০০০০০',
};

export const DEMO_REPORT = {
  SubClass: 'হিফজ',
  ExamName: 'বার্ষিক পরীক্ষা',
  subjectSummary: {
    SubSonkha: 8,
    ForAverageSubsonkha: 8,
    Subject1: 'কুরআন', Subject2: 'হাদীস', Subject3: 'ফিকহ', Subject4: 'আরবি',
    Subject5: 'বাংলা', Subject6: 'ইংরেজি', Subject7: 'গণিত', Subject8: 'আকাইদ',
    PassNumber1: 33, PassNumber2: 33, PassNumber3: 33, PassNumber4: 33,
    PassNumber5: 33, PassNumber6: 33, PassNumber7: 33, PassNumber8: 33,
  },
};

export const DEMO_STUDENT = {
  ID: 'demo',
  UserName: 'মো: আব্দুল্লাহ',
  FatherName: 'মো: আব্দুর রহমান',
  MotherName: 'মোছা: ফাতেমা বেগম',
  DateOfBirth: '০১-০১-২০১২',
  NIDNO: '২০১২১২৩৪৫৬৭৮৯',
  Mobile1: '০১৭০০০০০০০০',
  SessionName: '২০২৬',
  UserCode: '১০২৫',
  permanentVill: 'বাগাদি',
  permanentPost: 'দোহার',
  permanentThana: 'দোহার',
  permanentDistrict: 'ঢাকা',
  TransientVill: 'যাত্রাবাড়ী',
  TransientPost: 'যাত্রাবাড়ী',
  transientThana: 'যাত্রাবাড়ী',
  transientDistrict: 'ঢাকা',
  SubVal1: 85, SubVal2: 78, SubVal3: 90, SubVal4: 72,
  SubVal5: 80, SubVal6: 68, SubVal7: 88, SubVal8: 75,
  Division: 'মুমতাজ',
  Positions: '১',
};

// ---------------------------------------------------------------------------
// পছন্দগুলো মনে রাখা (ব্রাউজারে)
// ---------------------------------------------------------------------------
export const STORE_KEYS = {
  template: 'admissionForm_template',
  paper: 'admissionForm_paper',
};

export const readStore = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
};

export const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    /* ignore */
  }
};
