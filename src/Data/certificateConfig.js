// ===========================================================================
// প্রত্যয়নপত্র / ছাড়পত্র / প্রশংসাপত্র — সব কনফিগ এক জায়গায়
//
// এখানে কোনো React নেই — শুধু ডাটা আর ছোট হেল্পার। পর্দা, প্রিভিউ,
// ছাপা আর ব্যাকএন্ডের যাচাই — সবাই এই একই মাপ ও নিয়ম পড়ে, তাই কোথাও
// কিছু আলাদা হয়ে যায় না।
// ===========================================================================
import { Buffer } from 'buffer';
import bnBijoy2Unicode from '../utils/conveter';

/* ------------------------------------------------------------------ ভাষা */
export const CERT_LANGS = [
  { id: 'bn', label: 'বাংলা' },
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية' },
];
export const DEFAULT_CERT_LANG = 'bn';
export const getCertDir = (lang) => (lang === 'ar' ? 'rtl' : 'ltr');

const DIGITS = { bn: '০১২৩৪৫৬৭৮৯', ar: '٠١٢٣٤٥٦٧٨٩' };

/** সংখ্যাগুলো ভাষার অঙ্কে — ইংরেজিতে যেমন আছে তেমনই */
export const toLangDigit = (v, lang) => {
  if (v === undefined || v === null) return '';
  const s = String(v);
  const d = DIGITS[lang];
  return d ? s.replace(/[0-9]/g, (c) => d[Number(c)]) : s;
};

/** বাংলা/আরবি অঙ্ক → ইংরেজি (ইনপুটে যেভাবেই লিখুক) */
export const toEnDigit = (v) =>
  String(v ?? '')
    .replace(/[০-৯]/g, (c) => String(DIGITS.bn.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String(DIGITS.ar.indexOf(c)));

/* ------------------------------------------------------------- কাগজ
   মাপ px এ, ৯৬ dpi — ব্রাউজারে ১px = ১/৯৬ ইঞ্চি, তাই ৭৯৪px ঠিক ২১০mm।
   ছাপার সময় @page margin 0 রেখে এই মাপেই পাতা বসে, কোনো স্কেল লাগে না।
   pad = ভিতরের নিরাপদ ফাঁক (প্রিন্টার কাগজের কিনারায় ছাপতে পারে না)। */
export const CERT_PAPERS = {
  A4P: {
    id: 'A4P', w: 794, h: 1123, pad: 38, css: 'A4 portrait',
    label: { bn: 'A4 লম্বা', en: 'A4 Portrait', ar: 'A4 طولي' },
    upload: { width: 2480, height: 3508, maxBytes: 4 * 1024 * 1024 },
  },
  A4L: {
    id: 'A4L', w: 1123, h: 794, pad: 38, css: 'A4 landscape',
    label: { bn: 'A4 আড়াআড়ি', en: 'A4 Landscape', ar: 'A4 عرضي' },
    upload: { width: 3508, height: 2480, maxBytes: 4 * 1024 * 1024 },
  },
  A5L: {
    id: 'A5L', w: 794, h: 559, pad: 28, css: 'A5 landscape',
    label: { bn: 'A5 আড়াআড়ি', en: 'A5 Landscape', ar: 'A5 عرضي' },
    upload: { width: 2480, height: 1748, maxBytes: 3 * 1024 * 1024 },
  },
};
export const CERT_PAPER_ORDER = ['A4P', 'A4L', 'A5L'];
export const DEFAULT_CERT_PAPER = 'A4P';
export const getPaper = (id) => CERT_PAPERS[id] || CERT_PAPERS[DEFAULT_CERT_PAPER];

/* ------------------------------------------------- নিজের ডিজাইন আপলোড
   মাপ হুবহু না মিললেও চলে — কিন্তু অনুপাত (চওড়া:উচ্চতা) ২% এর বেশি
   আলাদা হলে কাগজে টেনে লম্বা/চ্যাপ্টা হয়ে যেত, তাই নেওয়া হয় না।
   খুব ছোট ছবি ছাপায় ঝাপসা আসে — তাই সর্বনিম্ন চওড়াও বাঁধা।
   ⚠️ ব্যাকএন্ডের CERT_TEMPLATE_SPECS এর সাথে হুবহু এক রাখুন। */
export const UPLOAD_RATIO_TOLERANCE = 0.02;
export const UPLOAD_MIN_SCALE = 0.5; // স্পেকের অর্ধেক চওড়ার কম হলে নয়

export const getUploadSpec = (paperId) => getPaper(paperId).upload;

export const checkUploadFile = (file, size, paperId) => {
  const spec = getUploadSpec(paperId);
  if (!file) return { ok: false, code: 'noFile' };
  if (!/^image\/(png|jpe?g)$/i.test(file.type || '')) return { ok: false, code: 'type' };
  if (file.size > spec.maxBytes) return { ok: false, code: 'bytes' };
  if (!size?.w || !size?.h) return { ok: false, code: 'unreadable' };
  const want = spec.width / spec.height;
  const got = size.w / size.h;
  if (Math.abs(got - want) / want > UPLOAD_RATIO_TOLERANCE) return { ok: false, code: 'ratio' };
  if (size.w < spec.width * UPLOAD_MIN_SCALE) return { ok: false, code: 'small' };
  return { ok: true };
};

export const formatBytes = (n, lang) =>
  `${toLangDigit(Math.round((n / (1024 * 1024)) * 10) / 10, lang)} MB`;
export const formatSize = (w, h, lang) => `${toLangDigit(w, lang)} × ${toLangDigit(h, lang)}`;

/* --------------------------------------------------- সার্টিফিকেটের ধরণ */
export const CERT_TYPES = [
  { id: 'attestation', title: { bn: 'প্রত্যয়নপত্র', en: 'Certificate of Attestation', ar: 'شهادة إفادة' } },
  { id: 'transfer', title: { bn: 'ছাড়পত্র', en: 'Transfer Certificate', ar: 'شهادة نقل' } },
  { id: 'testimonial', title: { bn: 'প্রশংসাপত্র', en: 'Testimonial', ar: 'شهادة حسن سيرة وسلوك' } },
];
export const DEFAULT_CERT_TYPE = 'attestation';
export const getCertTypeTitle = (type, lang) =>
  (CERT_TYPES.find((t) => t.id === type) || CERT_TYPES[0]).title[lang] ||
  CERT_TYPES[0].title.bn;

/* -------------------------------------------------- বডির ঘর (placeholder)
   লেখার ভিতরে {name} লিখলে সেখানে শিক্ষার্থীর নাম বসে। কোনো তথ্য
   ফাঁকা থাকলে ডটেড লাইন আসে — হাতে লিখে নেওয়া যায়। */
export const CERT_PLACEHOLDERS = [
  { key: 'name', label: { bn: 'নাম', en: 'Name', ar: 'الاسم' } },
  { key: 'father', label: { bn: 'পিতার নাম', en: 'Father', ar: 'الأب' } },
  { key: 'mother', label: { bn: 'মাতার নাম', en: 'Mother', ar: 'الأم' } },
  { key: 'village', label: { bn: 'গ্রাম', en: 'Village', ar: 'القرية' } },
  { key: 'post', label: { bn: 'ডাক', en: 'Post', ar: 'البريد' } },
  { key: 'thana', label: { bn: 'থানা', en: 'Thana', ar: 'المركز' } },
  { key: 'district', label: { bn: 'জেলা', en: 'District', ar: 'المحافظة' } },
  { key: 'address', label: { bn: 'পূর্ণ ঠিকানা', en: 'Address', ar: 'العنوان' } },
  { key: 'code', label: { bn: 'কোড নং', en: 'Code', ar: 'رقم القيد' } },
  { key: 'dob', label: { bn: 'জন্ম তারিখ', en: 'Birth date', ar: 'تاريخ الميلاد' } },
  { key: 'session', label: { bn: 'শিক্ষাবর্ষ', en: 'Session', ar: 'العام الدراسي' } },
  { key: 'class', label: { bn: 'জামাত', en: 'Class', ar: 'الصف' } },
  { key: 'exam', label: { bn: 'পরীক্ষা', en: 'Exam', ar: 'الامتحان' } },
  { key: 'total', label: { bn: 'মোট নম্বর', en: 'Total', ar: 'المجموع' } },
  { key: 'division', label: { bn: 'বিভাগ', en: 'Division', ar: 'التقدير' } },
  { key: 'institution', label: { bn: 'প্রতিষ্ঠান', en: 'Institution', ar: 'المؤسسة' } },
  { key: 'son', label: { bn: 'পুত্র/কন্যা', en: 'son/daughter', ar: 'ابن/بنت' } },
  { key: 'he', label: { bn: 'সে', en: 'he/she', ar: 'هو/هي' } },
  { key: 'his', label: { bn: 'তার', en: 'his/her', ar: '' } },
  { key: 'him', label: { bn: 'তাকে', en: 'him/her', ar: '' } },
];

// লিঙ্গভেদে বদলানো শব্দ — বাংলায় সে/তার একই, ইংরেজি-আরবিতে আলাদা
const PRONOUNS = {
  bn: {
    m: { son: 'পুত্র', he: 'সে', He: 'সে', his: 'তার', His: 'তার', him: 'তাকে' },
    f: { son: 'কন্যা', he: 'সে', He: 'সে', his: 'তার', His: 'তার', him: 'তাকে' },
  },
  en: {
    m: { son: 'son', he: 'he', He: 'He', his: 'his', His: 'His', him: 'him' },
    f: { son: 'daughter', he: 'she', He: 'She', his: 'her', His: 'Her', him: 'her' },
  },
  ar: {
    m: { son: 'ابن', he: 'هو', He: 'هو', his: 'ه', His: 'ه', him: 'ه' },
    f: { son: 'بنت', he: 'هي', He: 'هي', his: 'ها', His: 'ها', him: 'ها' },
  },
};

/* ----------------------------------------------------- ডিফল্ট লেখা
   আরবিতে ক্রিয়া পর্যন্ত লিঙ্গভেদে বদলায়, তাই ছেলে (m) ও মেয়ে (f) এর
   আলাদা লেখা। বাংলা-ইংরেজিতে একটাই লেখা, সর্বনাম ঘর দিয়ে বদলায়।
   সেটিং থেকে যেকোনো লেখা বদলে নিজের মতো করা যায়। */
const DEFAULT_BODIES = {
  attestation: {
    bn:
      'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, {name}, পিতা: {father}, মাতা: {mother}, গ্রাম: {village}, ডাক: {post}, থানা: {thana}, জেলা: {district}। ভর্তি রেজিস্ট্রি অনুযায়ী তার কোড নং {code} এবং জন্ম তারিখ {dob}। সে অত্র প্রতিষ্ঠানে {session} শিক্ষাবর্ষে {class} জামাতে অধ্যয়ন করেছে এবং {exam} পরীক্ষায় মোট {total} নম্বর পেয়ে {division} বিভাগে উত্তীর্ণ হয়েছে।\n\nঅত্র প্রতিষ্ঠানে অধ্যয়নকালে তার আচার-আচরণ সন্তোষজনক ছিল। আমার জানা মতে সে কোনো রাষ্ট্রবিরোধী কার্যকলাপে জড়িত নয়। আমি তার উজ্জ্বল ভবিষ্যৎ ও সর্বাঙ্গীণ সফলতা কামনা করি।',
    en:
      'This is to certify that {name}, {son} of {father} and {mother}, of {address}, bearing admission code {code} and date of birth {dob}, studied at this institution in class {class} during the academic session {session}. {He} passed the {exam} examination securing a total of {total} marks in the {division} division.\n\n{His} conduct and character during {his} study here were satisfactory. To the best of my knowledge, {he} was not involved in any activity against the state. I wish {him} every success in life.',
    ar: {
      m: 'نشهد بأن الطالب {name}، {son} {father}، ووالدته {mother}، من سكان {address}، ورقم قيده {code}، وتاريخ ميلاده {dob}، قد درس في هذه المؤسسة في الصف {class} للعام الدراسي {session}، ونجح في امتحان {exam} بمجموع {total} درجة وبتقدير {division}.\n\nوكان حسن السيرة والسلوك طوال مدة دراسته، ولم يُعرف عنه أي نشاط مخالف للدولة. نسأل الله له التوفيق والسداد.',
      f: 'نشهد بأن الطالبة {name}، {son} {father}، ووالدتها {mother}، من سكان {address}، ورقم قيدها {code}، وتاريخ ميلادها {dob}، قد درست في هذه المؤسسة في الصف {class} للعام الدراسي {session}، ونجحت في امتحان {exam} بمجموع {total} درجة وبتقدير {division}.\n\nوكانت حسنة السيرة والسلوك طوال مدة دراستها، ولم يُعرف عنها أي نشاط مخالف للدولة. نسأل الله لها التوفيق والسداد.',
    },
  },
  transfer: {
    bn:
      'এই মর্মে ছাড়পত্র প্রদান করা যাচ্ছে যে, {name}, পিতা: {father}, মাতা: {mother}, গ্রাম: {village}, ডাক: {post}, থানা: {thana}, জেলা: {district}, অত্র প্রতিষ্ঠানের {session} শিক্ষাবর্ষের {class} জামাতের একজন নিয়মিত শিক্ষার্থী ছিল। ভর্তি রেজিস্ট্রি অনুযায়ী তার কোড নং {code} এবং জন্ম তারিখ {dob}। সে {exam} পরীক্ষায় মোট {total} নম্বর পেয়ে {division} বিভাগে উত্তীর্ণ হয়েছে।\n\nঅত্র প্রতিষ্ঠানের নিকট তার কোনো পাওনা নেই। সে স্বেচ্ছায় অন্যত্র ভর্তি হওয়ার উদ্দেশ্যে এই ছাড়পত্র গ্রহণ করছে। আমি তার উত্তরোত্তর সাফল্য কামনা করি।',
    en:
      'This transfer certificate is issued to {name}, {son} of {father} and {mother}, of {address}, who was a regular student of class {class} at this institution during the academic session {session}. As per the admission register, {his} code is {code} and date of birth is {dob}. {He} passed the {exam} examination with a total of {total} marks in the {division} division.\n\n{He} has no dues to this institution and is leaving of {his} own accord to seek admission elsewhere. I wish {him} continued success.',
    ar: {
      m: 'تُمنح هذه الشهادة للطالب {name}، {son} {father}، ووالدته {mother}، من سكان {address}، وقد كان طالبًا منتظمًا في الصف {class} بهذه المؤسسة للعام الدراسي {session}، ورقم قيده {code}، وتاريخ ميلاده {dob}، ونجح في امتحان {exam} بمجموع {total} درجة وبتقدير {division}.\n\nوليس عليه أي مستحقات للمؤسسة، وقد طلب هذه الشهادة برغبته للالتحاق بمؤسسة أخرى. نسأل الله له دوام التوفيق.',
      f: 'تُمنح هذه الشهادة للطالبة {name}، {son} {father}، ووالدتها {mother}، من سكان {address}، وقد كانت طالبة منتظمة في الصف {class} بهذه المؤسسة للعام الدراسي {session}، ورقم قيدها {code}، وتاريخ ميلادها {dob}، ونجحت في امتحان {exam} بمجموع {total} درجة وبتقدير {division}.\n\nوليس عليها أي مستحقات للمؤسسة، وقد طلبت هذه الشهادة برغبتها للالتحاق بمؤسسة أخرى. نسأل الله لها دوام التوفيق.',
    },
  },
  testimonial: {
    bn:
      'এই মর্মে প্রশংসাপত্র প্রদান করা যাচ্ছে যে, {name}, পিতা: {father}, মাতা: {mother}, ঠিকানা: {address}, অত্র প্রতিষ্ঠানে {session} শিক্ষাবর্ষে {class} জামাতে অধ্যয়ন করেছে এবং {exam} পরীক্ষায় মোট {total} নম্বর পেয়ে {division} বিভাগে উত্তীর্ণ হয়েছে। তার কোড নং {code} এবং জন্ম তারিখ {dob}।\n\nঅধ্যয়নকালে সে অত্যন্ত ভদ্র, বিনয়ী ও নিয়মানুবর্তী ছিল। তার চরিত্র ও আচার-আচরণ প্রশংসনীয়। আমি তার দ্বীনি ও দুনিয়াবি সর্বাঙ্গীণ সফলতা কামনা করি।',
    en:
      'This is to certify that {name}, {son} of {father} and {mother}, of {address}, studied at this institution in class {class} during the academic session {session} and passed the {exam} examination with a total of {total} marks in the {division} division. {His} code is {code} and date of birth is {dob}.\n\nDuring {his} study, {he} was courteous, humble and disciplined. {His} character and conduct are praiseworthy. I wish {him} all success in religious and worldly life.',
    ar: {
      m: 'نشهد بأن الطالب {name}، {son} {father}، ووالدته {mother}، من سكان {address}، قد درس في هذه المؤسسة في الصف {class} للعام الدراسي {session}، ونجح في امتحان {exam} بمجموع {total} درجة وبتقدير {division}، ورقم قيده {code}، وتاريخ ميلاده {dob}.\n\nوكان طوال دراسته مؤدبًا متواضعًا ملتزمًا بالنظام، محمود السيرة والسلوك. نسأل الله له النجاح في الدين والدنيا.',
      f: 'نشهد بأن الطالبة {name}، {son} {father}، ووالدتها {mother}، من سكان {address}، قد درست في هذه المؤسسة في الصف {class} للعام الدراسي {session}، ونجحت في امتحان {exam} بمجموع {total} درجة وبتقدير {division}، ورقم قيدها {code}، وتاريخ ميلادها {dob}.\n\nوكانت طوال دراستها مؤدبة متواضعة ملتزمة بالنظام، محمودة السيرة والسلوك. نسأل الله لها النجاح في الدين والدنيا.',
    },
  },
};

export const getDefaultBody = (type, lang, gender = 'm') => {
  const byType = DEFAULT_BODIES[type] || DEFAULT_BODIES.attestation;
  const v = byType[lang] ?? byType.bn;
  return typeof v === 'string' ? v : v[gender] || v.m;
};

/** সেটিংয়ে নিজের লেখা থাকলে সেটা, নইলে ডিফল্ট */
export const resolveBody = (setup, type, lang, gender) => {
  const custom = setup?.bodies?.[type]?.[lang];
  return custom && String(custom).trim() ? String(custom) : getDefaultBody(type, lang, gender);
};

export const resolveTitle = (setup, type, lang) => {
  const custom = setup?.titles?.[type]?.[lang];
  return custom && String(custom).trim() ? String(custom).trim() : getCertTypeTitle(type, lang);
};

/**
 * লেখাটা টুকরো করে দেয় — সাধারণ লেখা আর তথ্যের ঘর আলাদা।
 * পর্দায় তথ্যগুলো মোটা করে দেখানো যায়, ফাঁকাগুলো ডটেড লাইন হয়।
 * ফেরত: অনুচ্ছেদের অ্যারে, প্রতিটায় { text } বা { value, empty } টুকরো।
 */
export const fillBody = (text, row, lang) => {
  const g = row?.gender === 'f' ? 'f' : 'm';
  const pron = PRONOUNS[lang]?.[g] || PRONOUNS.bn[g];
  return String(text || '')
    .split(/\n\s*\n/)
    .map((para) => {
      const parts = [];
      let last = 0;
      para.replace(/\{(\w+)\}/g, (m, key, idx) => {
        if (idx > last) parts.push({ text: para.slice(last, idx) });
        if (key in pron) {
          parts.push({ text: pron[key] });
        } else {
          const v = row?.[key];
          let s = v === undefined || v === null ? '' : String(v).trim();
          // "দ্বিতীয় সাময়িক পরীক্ষা পরীক্ষায়" না হয়ে "দ্বিতীয় সাময়িক পরীক্ষায়"
          if (key === 'exam' && /^\s*পরীক্ষা/.test(para.slice(idx + m.length))) s = s.replace(/\s+পর[ীি]ক্ষা$/, '');
          parts.push(s ? { value: s } : { value: '', empty: true });
        }
        last = idx + m.length;
        return m;
      });
      if (last < para.length) parts.push({ text: para.slice(last) });
      return parts;
    })
    .filter((p) => p.length);
};

/* --------------------------------------------------------- ডিজাইন
   frame = চারপাশের নকশার ধরণ (CertificateFace এ আঁকা)
   titleStyle = শিরোনামের ধরণ
   রঙগুলো সেটিং থেকে প্রতি ডিজাইনে আলাদা বদলানো যায়। */
export const CERT_TEMPLATES = [
  {
    id: 'classic', frame: 'double', titleStyle: 'ribbon',
    primary: '#1f2937', accent: '#b45309', bg: '#ffffff',
    title: { bn: 'ক্লাসিক', en: 'Classic', ar: 'كلاسيكي' },
  },
  {
    id: 'emerald', frame: 'corner', titleStyle: 'pill',
    primary: '#065f46', accent: '#c9a227', bg: '#fffdf6',
    title: { bn: 'সবুজ-সোনালি', en: 'Emerald Gold', ar: 'زمردي ذهبي' },
  },
  {
    id: 'royal', frame: 'ornate', titleStyle: 'ribbon',
    primary: '#7c2d12', accent: '#ca8a04', bg: '#fffbeb',
    title: { bn: 'রাজকীয়', en: 'Royal', ar: 'ملكي' },
  },
  {
    id: 'navy', frame: 'band', titleStyle: 'underline',
    primary: '#1e3a8a', accent: '#c9a227', bg: '#ffffff',
    title: { bn: 'নেভি ব্যান্ড', en: 'Navy Band', ar: 'شريط كحلي' },
  },
  {
    id: 'islamic', frame: 'pattern', titleStyle: 'pill',
    primary: '#0f766e', accent: '#0f766e', bg: '#f7fffd',
    title: { bn: 'নকশি ফ্রেম', en: 'Pattern Frame', ar: 'إطار زخرفي' },
  },
  {
    id: 'maroon', frame: 'double', titleStyle: 'block',
    primary: '#881337', accent: '#be123c', bg: '#fffafb',
    title: { bn: 'মেরুন', en: 'Maroon', ar: 'عنابي' },
  },
  {
    id: 'modern', frame: 'side', titleStyle: 'block',
    primary: '#4338ca', accent: '#06b6d4', bg: '#ffffff',
    title: { bn: 'আধুনিক', en: 'Modern', ar: 'عصري' },
  },
  {
    id: 'plain', frame: 'line', titleStyle: 'underline',
    primary: '#111827', accent: '#6b7280', bg: '#ffffff',
    title: { bn: 'সাদা', en: 'Plain', ar: 'بسيط' },
  },
];
export const DEFAULT_CERT_TEMPLATE = CERT_TEMPLATES[0].id;

export const getTemplateTitle = (tpl, lang) =>
  typeof tpl?.title === 'string' ? tpl.title : tpl?.title?.[lang] || tpl?.title?.bn || '';

/* ------------------------------------------- আপলোড করা ডিজাইন
   চারটি ঘরের উপর-নিচ: হেডার, শিরোনাম, লেখা, স্বাক্ষর।
   ⚠️ ব্যাকএন্ডের OFFSET_LIMIT এর সমান রাখুন। */
export const OFFSET_LIMIT = 80;
export const OFFSET_KEYS = ['headerOffsetY', 'titleOffsetY', 'bodyOffsetY', 'signOffsetY'];
// ✅ হেডারের নিচের দাগের ডিজাইন
export const CERT_BAR_STYLES = ['double', 'single', 'thick', 'dashed', 'dotted', 'none'];
export const CERT_HEADER_SPACE_MAX = 250; // px (জুম ১০০% এ)

export const ZERO_OFFSETS = { headerOffsetY: 0, titleOffsetY: 0, bodyOffsetY: 0, signOffsetY: 0 };
export const OVERLAY_KEY = 'overlayPrint';

const OFFSET_LABELS = {
  headerOffsetY: { bn: 'হেডার (নাম-ঠিকানা)', en: 'Header', ar: 'الترويسة' },
  titleOffsetY: { bn: 'শিরোনাম', en: 'Title', ar: 'العنوان' },
  bodyOffsetY: { bn: 'মূল লেখা', en: 'Body text', ar: 'النص' },
  signOffsetY: { bn: 'স্বাক্ষর', en: 'Signatures', ar: 'التوقيعات' },
};
export const getOffsetLabel = (key, lang) => OFFSET_LABELS[key]?.[lang] || OFFSET_LABELS[key]?.bn || key;

const clampOffset = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-OFFSET_LIMIT, Math.min(OFFSET_LIMIT, Math.round(n)));
};

export const sanitizeDesign = (raw = {}) => ({
  headerOffsetY: clampOffset(raw.headerOffsetY),
  titleOffsetY: clampOffset(raw.titleOffsetY),
  bodyOffsetY: clampOffset(raw.bodyOffsetY),
  signOffsetY: clampOffset(raw.signOffsetY),
  [OVERLAY_KEY]: Boolean(raw[OVERLAY_KEY]),
});

export const buildAssetUrl = (value, apiUrl) => {
  const raw = value == null ? '' : String(value).trim();
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) return raw;
  const base = String(apiUrl || '').replace(/\/+$/, '');
  return `${base}/public/${raw.replace(/^\/+/, '').replace(/^public\//, '')}`;
};

/** সার্ভারের রেকর্ড → ডিজাইন অবজেক্ট (প্রিভিউ ও ছাপা একই অবজেক্ট পড়ে) */
export const buildUploadedTemplate = (rec, { image } = {}, apiUrl) => {
  const design = sanitizeDesign(rec?.design || {});
  return {
    id: `u_${rec.id}`,
    uploadId: rec.id,
    uploaded: true,
    paper: rec.paper || DEFAULT_CERT_PAPER,
    title: rec.title || 'Custom',
    image: image || buildAssetUrl(rec.file, apiUrl),
    frame: 'none',
    titleStyle: 'plain',
    primary: '#111827',
    accent: '#111827',
    bg: 'transparent',
    overlay: design[OVERLAY_KEY],
    offsets: design,
  };
};

export const buildUploadedTemplates = (list, apiUrl) =>
  (Array.isArray(list) ? list : []).map((rec) => buildUploadedTemplate(rec, {}, apiUrl));

/* --------------------------------------------------------- সেটিং
   পুরো সেটিংটা এক অবজেক্ট — Report_Template এ JSON হয়ে জমে। */
export const CERT_FONT_DEFAULTS = {
  nameSize: 30, addressSize: 15, titleSize: 26, bodySize: 17,
  nameColor: '', addressColor: '#4b5563', titleColor: '', bodyColor: '#111827', valueColor: '',
};

export const DEFAULT_CERT_SETUP = {
  templateId: DEFAULT_CERT_TEMPLATE,
  paper: DEFAULT_CERT_PAPER,
  lang: DEFAULT_CERT_LANG,
  certType: DEFAULT_CERT_TYPE,
  show: {
    logo: true, photo: true, watermark: true, ref: true, date: true, highlight: true,
    // ✅ প্রতিষ্ঠানের নাম ও ঠিকানা — কেউ কেউ প্যাডে ছাপা থাকায় চায় না, তাই বন্ধ করা যায়
    instName: true, instAddress: true,
    // ✅ স্বাক্ষরের নাম ও তারিখ ডিফল্ট বন্ধ (শুধু স্বাক্ষর চালু)
    najemSign: true, najemName: false, najemDate: false,
    principalSign: true, principalName: false, principalDate: false,
  },
  zoom: 100,
  lineHeight: 1.9,
  // ✅ হেডারের জায়গা: ০ = স্বয়ংক্রিয় (লেখা অনুযায়ী); বেশি দিলে অন্তত ততটা খালি জায়গা (ছাপা প্যাডের জন্য)
  headerSpace: 0,
  barStyle: 'double', // CERT_BAR_STYLES
  offsets: { ...ZERO_OFFSETS },
  styles: {},   // { [templateId]: { nameSize, nameColor, ... } }
  bodies: {},   // { [type]: { [lang]: text } }
  titles: {},   // { [type]: { [lang]: text } }
  najemName: '',
  principalName: '',
  najemTitle: '',
  principalTitle: '',
  refPrefix: '',
  dateMode: 'created', // 'created' = সার্টিফিকেট তৈরির তারিখ, 'today' = ছাপার দিন
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** সংরক্ষিত সেটিং + ডিফল্ট — পুরোনো সেটিংয়ে নতুন ঘর না থাকলেও চলে */
export const mergeSetup = (saved) => {
  const s = isObj(saved) ? saved : {};
  const pick = (v, list, fb) => (list.includes(v) ? v : fb);
  return {
    ...DEFAULT_CERT_SETUP,
    ...s,
    paper: pick(s.paper, CERT_PAPER_ORDER, DEFAULT_CERT_SETUP.paper),
    lang: pick(s.lang, CERT_LANGS.map((l) => l.id), DEFAULT_CERT_SETUP.lang),
    certType: pick(s.certType, CERT_TYPES.map((t) => t.id), DEFAULT_CERT_SETUP.certType),
    show: { ...DEFAULT_CERT_SETUP.show, ...(isObj(s.show) ? s.show : {}) },
    offsets: { ...ZERO_OFFSETS, ...(isObj(s.offsets) ? s.offsets : {}) },
    styles: isObj(s.styles) ? s.styles : {},
    bodies: isObj(s.bodies) ? s.bodies : {},
    titles: isObj(s.titles) ? s.titles : {},
    zoom: Number(s.zoom) || 100,
    lineHeight: Number(s.lineHeight) || DEFAULT_CERT_SETUP.lineHeight,
    headerSpace: Math.min(CERT_HEADER_SPACE_MAX, Math.max(0, Number(s.headerSpace) || 0)),
    barStyle: pick(s.barStyle, CERT_BAR_STYLES, DEFAULT_CERT_SETUP.barStyle),
  };
};

/** একটা ডিজাইনের চূড়ান্ত ফন্ট-রঙ: সেটিংয়ে থাকলে সেটা, নইলে ডিজাইনের রঙ */
export const resolveStyles = (setup, template) => {
  const own = setup?.styles?.[template?.id] || {};
  const d = CERT_FONT_DEFAULTS;
  const pc = template?.primary || '#111827';
  return {
    nameSize: Number(own.nameSize) || d.nameSize,
    addressSize: Number(own.addressSize) || d.addressSize,
    titleSize: Number(own.titleSize) || d.titleSize,
    bodySize: Number(own.bodySize) || d.bodySize,
    nameColor: own.nameColor || pc,
    addressColor: own.addressColor || d.addressColor,
    titleColor: own.titleColor || pc,
    bodyColor: own.bodyColor || d.bodyColor,
    valueColor: own.valueColor || pc,
  };
};

/* ---------------------------------------------------------- ছবি */
/** Buffer / data URL / http / সার্ভারের পাথ — যেভাবেই আসুক, <img src> */
export const toImageSrc = (val, apiUrl) => {
  if (!val) return '';
  if (typeof val === 'string') return buildAssetUrl(val, apiUrl);
  const data = Array.isArray(val?.data) ? val.data : null;
  if (data && data.length) {
    try {
      return `data:image/png;base64,${Buffer.from(data).toString('base64')}`;
    } catch {
      return '';
    }
  }
  return '';
};

const PHOTO_PATHS = [
  'User.ImageUrl', 'ImageUrl', 'User.UserImage.Image', // ✅ RustFS লিংক আগে, তারপর পুরনো binary
  'User.Image', 'User.Photo', 'User.StudentPhoto', 'User.UserImage', 'User.ProfileImage',
  'Image', 'Photo', 'StudentImage', 'StudentPhoto',
];
const getByPath = (obj, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), obj);

export const getStudentPhoto = (student, apiUrl) => {
  for (const p of PHOTO_PATHS) {
    const src = toImageSrc(getByPath(student, p), apiUrl);
    if (src) return src;
  }
  return '';
};

/* ----------------------------------------------------- লেখা বাছাই */
const pickText = (...vals) => {
  const v = vals.find((x) => typeof x === 'string' && x.trim() !== '');
  return v ? v.trim() : '';
};
const fixBn = (s) => {
  if (!s) return '';
  try {
    return bnBijoy2Unicode(String(s)) || String(s);
  } catch {
    return String(s);
  }
};
const byLang = (lang, bn, en, ar) => {
  if (lang === 'en') return pickText(en, fixBn(bn), ar);
  if (lang === 'ar') return pickText(ar, fixBn(bn), en);
  return pickText(fixBn(bn), en, ar);
};

/** 2011-10-12T00:00 → ১২/১০/২০১১ */
export const formatDate = (value, lang) => {
  if (!value) return '';
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  let out = '';
  if (m) out = `${m[3]}/${m[2]}/${m[1]}`;
  else {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    out = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }
  return toLangDigit(out, lang);
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const nameFromList = (list, idField, nameField, id) => {
  if (id === undefined || id === null || id === '') return '';
  const hit = (Array.isArray(list) ? list : []).find((o) => String(o?.[idField]) === String(id));
  return hit ? fixBn(hit[nameField]) : '';
};

/**
 * একটা সার্টিফিকেটের সব তথ্য এক জায়গায়, প্রিন্টের ভাষায় —
 *   cert    = Students_Transfer_Certificate এর সারি (CFID, TotalMark…)
 *   student = শিক্ষার্থী সার্চের ফল (ঠিকানা, জন্ম তারিখ, ছবি)
 *   lookups = { sessions, classes, exams } — আইডি থেকে নাম
 */
export const buildCertRow = (cert, student, lookups = {}, lang = 'bn', apiUrl = '') => {
  const cu = cert?.User || {};
  const su = student?.User || {};
  const u = { ...cu, ...su };
  const enName = u.studentEnglishName && typeof u.studentEnglishName === 'object' ? u.studentEnglishName : {};
  const arName = u.studentArabicName && typeof u.studentArabicName === 'object' ? u.studentArabicName : {};

  const village = fixBn(u.permanentVill);
  const post = fixBn(u.permanentPost);
  const thana = fixBn(u.permanentPoliceStation?.PoliceStationName);
  const district = fixBn(u.permanentPoliceStation?.District?.DistrictName);
  const bnAddress = [
    village && `গ্রাম: ${village}`,
    post && `ডাক: ${post}`,
    thana && `থানা: ${thana}`,
    district && `জেলা: ${district}`,
  ].filter(Boolean).join(', ');

  const address =
    lang === 'en'
      ? pickText(enName.EnglishShortAdd, [village, post, thana, district].filter(Boolean).join(', '))
      : lang === 'ar'
        ? pickText(arName.ArabicShortAdd, [village, post, thana, district].filter(Boolean).join('، '))
        : bnAddress;

  const total = Number(cert?.TotalMark);
  const issueRaw = cert?.CreateAt || '';

  return {
    CFID: cert?.CFID,
    userId: cert?.UserID,
    gender: Number(u.GenderID) === 2 ? 'f' : 'm',
    code: toLangDigit(u.UserCode ?? '', lang),
    name: byLang(lang, u.UserName, enName.EnglishName, arName.ArabicName),
    father: byLang(lang, u.FatherName, enName.EnglishFather, arName.ArabicFather),
    mother: byLang(lang, u.MotherName, enName.EnglishMother, arName.ArabicMother),
    village, post, thana, district, address,
    dob: formatDate(u.DateOfBirth, lang),
    session: toLangDigit(nameFromList(lookups.sessions, 'SessionID', 'SessionName', cert?.SessionID), lang),
    class: nameFromList(lookups.classes, 'ClassID', 'ClassName', cert?.ClassIDTo),
    exam: nameFromList(lookups.exams, 'ExamID', 'ExamName', cert?.ExamID),
    total: Number.isFinite(total) && total > 0 ? toLangDigit(total, lang) : '',
    division: cert?.DivisionName ? toLangDigit(cert.DivisionName, lang) : '',
    photo: getStudentPhoto(student, apiUrl) || getStudentPhoto(cert, apiUrl),
    issueRaw,
  };
};

/** সেটিং ও প্রিভিউর নমুনা শিক্ষার্থী */
export const getDemoRow = (lang = 'bn') => {
  const demo = {
    bn: {
      name: 'মো: আব্দুস সালাম', father: 'মো: কিবরিয়া', mother: 'মোসা: আমেনা বেগম',
      village: 'কার্তিকপুর', post: 'ভেদরগঞ্জ', thana: 'ভেদরগঞ্জ', district: 'শরীয়তপুর',
      session: '১৪৪৬-৪৭ হি.', class: 'হিদায়াতুন্নাহু', exam: 'বার্ষিক পরীক্ষা', division: 'মুমতায',
    },
    en: {
      name: 'Md. Abdus Salam', father: 'Md. Kibria', mother: 'Mst. Amena Begum',
      village: 'Kartikpur', post: 'Bhedarganj', thana: 'Bhedarganj', district: 'Shariatpur',
      session: '1446-47 H', class: 'Hidayatun Nahu', exam: 'Annual Exam', division: 'Mumtaz',
    },
    ar: {
      name: 'محمد عبد السلام', father: 'محمد كبريا', mother: 'آمنة بيغم',
      village: 'كارتيكبور', post: 'بيدرغنج', thana: 'بيدرغنج', district: 'شريعتبور',
      session: '١٤٤٦-٤٧ هـ', class: 'هداية النحو', exam: 'الامتحان السنوي', division: 'ممتاز',
    },
  }[lang] || {};
  const sep = lang === 'ar' ? '، ' : ', ';
  return {
    CFID: 12,
    gender: 'm',
    code: toLangDigit('100021', lang),
    ...demo,
    address:
      lang === 'bn'
        ? `গ্রাম: ${demo.village}, ডাক: ${demo.post}, থানা: ${demo.thana}, জেলা: ${demo.district}`
        : [demo.village, demo.post, demo.district].join(sep),
    dob: toLangDigit('12/10/2011', lang),
    total: toLangDigit('486', lang),
    photo: '',
    issueRaw: todayISO(),
  };
};

/* ---------------------------------------------------- পর্দার লেখা
   সাইডবার/পপআপ সব নির্বাচিত ভাষায়। */
const UI = {
  bn: {
    pageTitle: 'প্রত্যয়নপত্র ও ছাড়পত্র',
    pageSub: 'সার্টিফিকেট তৈরি, সম্পাদনা, ডিজাইন বাছাই ও প্রিন্ট — এক জায়গায়',
    setup: 'টেমপ্লেট ও ডাটা সেটিং',
    newCert: 'নতুন সার্টিফিকেট',
    print: 'প্রিন্ট',
    printSelected: (n) => `নির্বাচিত ${n}টি প্রিন্ট`,
    search: 'কোড / নাম দিয়ে খুঁজুন',
    session: 'শিক্ষাবর্ষ',
    className: 'জামাত',
    classOnly: 'ক্লাস', // ✅ ফিল্টার: আগে ক্লাস, তারপর জামাত (সাব ক্লাস)
    subClassName: 'জামাত / শাখা',
    all: 'সব',
    certType: 'সার্টিফিকেটের ধরণ',
    code: 'কোড',
    name: 'শিক্ষার্থীর নাম',
    father: 'পিতার নাম',
    exam: 'পরীক্ষা',
    total: 'মোট',
    division: 'বিভাগ',
    date: 'তারিখ',
    action: 'অ্যাকশন',
    edit: 'সম্পাদনা',
    empty: 'কোনো সার্টিফিকেট পাওয়া যায়নি',
    emptyHint: 'উপরের "নতুন সার্টিফিকেট" বোতামে চাপ দিয়ে তৈরি করুন।',
    loading: 'লোড হচ্ছে...',
    preparing: (a, b) => `প্রিন্টের তথ্য প্রস্তুত হচ্ছে... ${a}/${b}`,
    pickFirst: 'আগে অন্তত একটি সার্টিফিকেট নির্বাচন করুন',
    tplDefault: 'ডিফল্ট',
    tplCustom: 'নিজের',
    noCustom: 'নিজের কোনো ডিজাইন আপলোড করা হয়নি।',
    selectTemplate: 'ডিজাইন নির্বাচন করুন',
    changeDesign: 'ডিজাইন পরিবর্তন করুন',
    livePreview: 'লাইভ প্রিভিউ',
    previewDesign: 'ডিজাইনসহ',
    previewPrint: 'যা ছাপা হবে',
    overlayPrintNote: 'ছাপা কাগজের উপর ছাপা — নকশা, লোগো, নাম ও শিরোনাম ছাপা হবে না।',
    paper: 'কাগজ',
    instituteName: 'প্রতিষ্ঠানের নাম',
    address: 'ঠিকানা',
    titleText: 'শিরোনাম',
    bodyText: 'মূল লেখা',
    valueColor: 'তথ্যের রঙ',
    zoom: 'সব লেখার মাপ',
    zoomHint: 'হেডার, লেখা ও স্বাক্ষর একসাথে',
    lineHeight: 'লাইনের ফাঁক',
    offsets: 'উপর-নিচ সরানো',
    offsetsHint: 'মাইনাস = উপরে, প্লাস = নিচে',
    auto: 'স্বয়ংক্রিয়',
    display: 'কী কী দেখাবে',
    showInstName: 'প্রতিষ্ঠানের নাম',
    showInstAddress: 'ঠিকানা',
    headerBox: 'হেডারের জায়গা ও দাগ',
    headerSpace: 'হেডারের জায়গা',
    headerSpaceHint: 'প্যাডে নাম-ঠিকানা ছাপা থাকলে খালি জায়গা রাখুন',
    barStyle: 'হেডারের দাগ',
    bar_double: 'দুই দাগ', bar_single: 'এক দাগ', bar_thick: 'মোটা দাগ',
    bar_dashed: 'ভাঙা দাগ', bar_dotted: 'ফোঁটা দাগ', bar_none: 'দাগ নেই',
    showLogo: 'লোগো',
    showPhoto: 'ছবি',
    showWatermark: 'জলছাপ',
    showRef: 'স্মারক নং',
    showDate: 'তারিখ',
    highlight: 'তথ্য মোটা অক্ষরে',
    leftSign: 'বাঁ পাশের স্বাক্ষর (নাযেম)',
    rightSign: 'ডান পাশের স্বাক্ষর (মুহতামিম)',
    sign: 'স্বাক্ষর',
    signName: 'নাম',
    signDate: 'তারিখ',
    signNamePh: 'স্বাক্ষরকারীর নাম',
    signTitlePh: 'পদবি (যেমন: মুহতামিম)',
    refPrefix: 'স্মারক নম্বরের শুরু',
    refPrefixPh: 'যেমন: মাদ্রাসা/প্রত্য/',
    dateMode: 'সার্টিফিকেটের তারিখ',
    dateCreated: 'তৈরির তারিখ',
    dateToday: 'ছাপার দিন',
    bodyEditor: 'সার্টিফিকেটের লেখা',
    bodyEditorHint: 'নিচের ঘরে চাপ দিলে লেখায় বসে যাবে। ফাঁকা তথ্য ডটেড লাইন হয়ে ছাপা হবে।',
    titleOverride: 'শিরোনাম (নিজে লিখুন)',
    resetText: 'ডিফল্ট লেখায় ফিরুন',
    customText: 'নিজের লেখা',
    save: 'সংরক্ষণ করুন',
    saving: 'সংরক্ষণ হচ্ছে...',
    savedTitle: 'সংরক্ষণ হয়েছে',
    savedText: 'সেটিং সংরক্ষণ করা হয়েছে',
    saveFail: 'সংরক্ষণ করা যায়নি',
    cancel: 'বাতিল',
    uploadNew: 'নিজের ডিজাইন আপলোড',
    uploaded: 'আপলোড করা',
    deleteAsk: 'ডিজাইনটি মুছবেন?',
    deleteNote: 'মুছে ফেললে আর ফেরত আনা যাবে না।',
    delete: 'মুছুন',
    adjust: 'ঘর ঠিক করুন',
    styleBox: 'ফন্ট ও রঙ',
    ready: (n) => `${n}টি সার্টিফিকেট প্রিন্টের জন্য প্রস্তুত`,
    refLabel: 'স্মারক নং',
    dateLabel: 'তারিখ',
    designNajem: 'নাযেমে তালিমাত',
    designPrincipal: 'মুহতামিম',
  },
  en: {
    pageTitle: 'Certificates', pageSub: 'Create, edit, design and print certificates in one place',
    setup: 'Template & data settings', newCert: 'New certificate', print: 'Print',
    printSelected: (n) => `Print ${n} selected`, search: 'Search by code / name',
    session: 'Session', className: 'Class', classOnly: 'Class', subClassName: 'Section', all: 'All', certType: 'Certificate type',
    code: 'Code', name: 'Student name', father: "Father's name", exam: 'Exam', total: 'Total',
    division: 'Division', date: 'Date', action: 'Action', edit: 'Edit',
    empty: 'No certificates found', emptyHint: 'Click "New certificate" above to create one.',
    loading: 'Loading...', preparing: (a, b) => `Preparing print data... ${a}/${b}`,
    pickFirst: 'Select at least one certificate first',
    tplDefault: 'Default', tplCustom: 'Custom', noCustom: 'No custom design uploaded yet.',
    selectTemplate: 'Select design', changeDesign: 'Change design', livePreview: 'Live preview',
    previewDesign: 'With design', previewPrint: 'Print only',
    overlayPrintNote: 'Pre-printed paper — frame, logo, name and title will not print.',
    paper: 'Paper', instituteName: 'Institution name', address: 'Address', titleText: 'Title',
    bodyText: 'Body text', valueColor: 'Data colour', zoom: 'All text size',
    zoomHint: 'Header, body and signatures together', lineHeight: 'Line spacing',
    offsets: 'Move up / down', offsetsHint: 'Minus = up, plus = down', auto: 'Auto',
    display: 'What to show', showInstName: 'Institution name', showInstAddress: 'Address', showLogo: 'Logo',
    headerBox: 'Header space & line', headerSpace: 'Header space', headerSpaceHint: 'Keep blank space for a printed pad',
    barStyle: 'Header line', bar_double: 'Double', bar_single: 'Single', bar_thick: 'Thick',
    bar_dashed: 'Dashed', bar_dotted: 'Dotted', bar_none: 'None', showPhoto: 'Photo', showWatermark: 'Watermark',
    showRef: 'Ref. no', showDate: 'Date', highlight: 'Bold data',
    leftSign: 'Left signature', rightSign: 'Right signature', sign: 'Signature', signName: 'Name',
    signDate: 'Date', signNamePh: 'Signer name', signTitlePh: 'Designation',
    refPrefix: 'Ref. number prefix', refPrefixPh: 'e.g. MAD/CERT/', dateMode: 'Certificate date',
    dateCreated: 'Created date', dateToday: 'Print date', bodyEditor: 'Certificate text',
    bodyEditorHint: 'Click a chip to insert it. Empty data prints as a dotted line.',
    titleOverride: 'Title (custom)', resetText: 'Reset to default', customText: 'Custom text',
    save: 'Save', saving: 'Saving...', savedTitle: 'Saved', savedText: 'Settings saved',
    saveFail: 'Could not save', cancel: 'Cancel', uploadNew: 'Upload own design',
    uploaded: 'Uploaded', deleteAsk: 'Delete this design?', deleteNote: 'This cannot be undone.',
    delete: 'Delete', adjust: 'Adjust areas', styleBox: 'Fonts & colours',
    ready: (n) => `${n} certificates ready to print`, refLabel: 'Ref. No', dateLabel: 'Date',
    designNajem: 'Academic Director', designPrincipal: 'Principal',
  },
  ar: {
    pageTitle: 'الشهادات', pageSub: 'إنشاء الشهادات وتعديلها وتصميمها وطباعتها في مكان واحد',
    setup: 'إعدادات القالب والبيانات', newCert: 'شهادة جديدة', print: 'طباعة',
    printSelected: (n) => `طباعة ${n} محددة`, search: 'ابحث بالرقم / الاسم',
    session: 'العام الدراسي', className: 'الصف', classOnly: 'الصف', subClassName: 'الشعبة', all: 'الكل', certType: 'نوع الشهادة',
    code: 'الرقم', name: 'اسم الطالب', father: 'اسم الأب', exam: 'الامتحان', total: 'المجموع',
    division: 'التقدير', date: 'التاريخ', action: 'إجراء', edit: 'تعديل',
    empty: 'لا توجد شهادات', emptyHint: 'اضغط "شهادة جديدة" للإنشاء.',
    loading: 'جارٍ التحميل...', preparing: (a, b) => `جارٍ تجهيز الطباعة... ${a}/${b}`,
    pickFirst: 'اختر شهادة واحدة على الأقل',
    tplDefault: 'افتراضي', tplCustom: 'مخصص', noCustom: 'لم يتم رفع أي تصميم مخصص.',
    selectTemplate: 'اختر التصميم', changeDesign: 'تغيير التصميم', livePreview: 'معاينة مباشرة',
    previewDesign: 'مع التصميم', previewPrint: 'ما سيُطبع فقط',
    overlayPrintNote: 'ورق مطبوع مسبقًا — لن يُطبع الإطار والشعار والاسم والعنوان.',
    paper: 'الورق', instituteName: 'اسم المؤسسة', address: 'العنوان', titleText: 'العنوان الرئيسي',
    bodyText: 'النص', valueColor: 'لون البيانات', zoom: 'حجم كل النصوص',
    zoomHint: 'الترويسة والنص والتوقيعات معًا', lineHeight: 'تباعد الأسطر',
    offsets: 'تحريك لأعلى / لأسفل', offsetsHint: 'سالب = لأعلى، موجب = لأسفل', auto: 'تلقائي',
    display: 'ما يظهر', showInstName: 'اسم المؤسسة', showInstAddress: 'العنوان', showLogo: 'الشعار',
    headerBox: 'مساحة الترويسة والخط', headerSpace: 'مساحة الترويسة', headerSpaceHint: 'اترك مساحة فارغة للورق المطبوع',
    barStyle: 'خط الترويسة', bar_double: 'مزدوج', bar_single: 'مفرد', bar_thick: 'سميك',
    bar_dashed: 'متقطع', bar_dotted: 'منقط', bar_none: 'بدون', showPhoto: 'الصورة', showWatermark: 'العلامة المائية',
    showRef: 'الرقم المرجعي', showDate: 'التاريخ', highlight: 'بيانات بخط عريض',
    leftSign: 'التوقيع الأيسر', rightSign: 'التوقيع الأيمن', sign: 'التوقيع', signName: 'الاسم',
    signDate: 'التاريخ', signNamePh: 'اسم الموقّع', signTitlePh: 'المنصب',
    refPrefix: 'بادئة الرقم المرجعي', refPrefixPh: 'مثال: م/ش/', dateMode: 'تاريخ الشهادة',
    dateCreated: 'تاريخ الإنشاء', dateToday: 'تاريخ الطباعة', bodyEditor: 'نص الشهادة',
    bodyEditorHint: 'اضغط على خانة لإدراجها. البيانات الفارغة تُطبع خطًا منقطًا.',
    titleOverride: 'العنوان (مخصص)', resetText: 'استعادة النص الافتراضي', customText: 'نص مخصص',
    save: 'حفظ', saving: 'جارٍ الحفظ...', savedTitle: 'تم الحفظ', savedText: 'تم حفظ الإعدادات',
    saveFail: 'تعذر الحفظ', cancel: 'إلغاء', uploadNew: 'رفع تصميم خاص',
    uploaded: 'مرفوع', deleteAsk: 'حذف هذا التصميم؟', deleteNote: 'لا يمكن التراجع عن ذلك.',
    delete: 'حذف', adjust: 'ضبط المواضع', styleBox: 'الخطوط والألوان',
    ready: (n) => `${n} شهادة جاهزة للطباعة`, refLabel: 'الرقم المرجعي', dateLabel: 'التاريخ',
    designNajem: 'مدير التعليم', designPrincipal: 'المدير',
  },
};
export const getCertUI = (key, lang) => UI[lang]?.[key] ?? UI.bn[key] ?? key;

/* ----------------------------------------------------- আপলোড পর্দা */
const UPLOAD_UI = {
  bn: {
    uploadTitle: 'নিজের ডিজাইন আপলোড', editTitle: 'ডিজাইনের ঘর ঠিক করা',
    sizeRule: 'ছবির মাপের নিয়ম',
    sizeRuleText: (size, mb) =>
      `PNG বা JPG, সর্বোচ্চ ${mb}। ভালো মানের জন্য ${size} পিক্সেল (৩০০ dpi) দিন — অনুপাত হুবহু এই কাগজের মতো হতে হবে।`,
    yourSize: 'আপনার ছবি', pickFile: 'ছবি বাছুন', changeFile: 'ছবি বদলান', designName: 'ডিজাইনের নাম',
    preview: 'প্রিভিউ', previewNote: 'যা দেখছেন, ছাপাতেও হুবহু তাই আসবে।',
    overlayTitle: 'ছাপা কাগজের উপর ছাপা',
    overlayLabel: 'প্রেসে ছাপানো কাগজে শুধু তথ্যগুলো ছাপব',
    overlayNote: 'চালু থাকলে ছবি, লোগো, প্রতিষ্ঠানের নাম ও শিরোনাম ছাপা হবে না — কেবল লেখা ও স্বাক্ষর।',
    adjustNote: 'ছবির নকশার সাথে মিলিয়ে প্রতিটা ঘর উপর-নিচ করুন। প্রিভিউ সাথে সাথে বদলাবে।',
    resetAll: 'সব শূন্য', up: 'উপরে', down: 'নিচে',
    offsetHint: (v) => (v === 0 ? 'ঠিক জায়গায়' : `${toLangDigit(Math.abs(v), 'bn')}px ${v < 0 ? 'উপরে' : 'নিচে'}`),
    upload: 'আপলোড করুন', uploading: 'আপলোড হচ্ছে...', save: 'সংরক্ষণ করুন', saving: 'সংরক্ষণ হচ্ছে...',
    cancel: 'বাতিল', uploadOk: 'ডিজাইন আপলোড হয়েছে', saveOk: 'ঘরগুলো সংরক্ষণ হয়েছে',
    errNoFile: 'আগে একটি ছবি বাছুন', errUpload: 'আপলোড করা যায়নি',
    err_type: 'শুধু PNG বা JPG ছবি দিন',
    err_bytes: (mb) => `ছবির আকার ${mb} এর বেশি হওয়া যাবে না`,
    err_ratio: (got, want) => `অনুপাত মিলছে না — আপনার ছবি ${got}, লাগবে ${want} অনুপাতের`,
    err_small: (want) => `ছবিটি খুব ছোট — কমপক্ষে ${want} পিক্সেল চওড়া দিন`,
    err_unreadable: 'ছবিটি পড়া যায়নি',
  },
  en: {
    uploadTitle: 'Upload own design', editTitle: 'Adjust design areas', sizeRule: 'Image size rule',
    sizeRuleText: (size, mb) => `PNG or JPG, max ${mb}. For best quality use ${size} px (300 dpi) — aspect ratio must match this paper.`,
    yourSize: 'Your image', pickFile: 'Choose image', changeFile: 'Change image', designName: 'Design name',
    preview: 'Preview', previewNote: 'What you see is exactly what prints.',
    overlayTitle: 'Print on pre-printed paper', overlayLabel: 'Only print the data on press-printed paper',
    overlayNote: 'When on, image, logo, institution name and title are not printed — only text and signatures.',
    adjustNote: 'Move each area up or down to match the design. Preview updates instantly.',
    resetAll: 'Reset all', up: 'Up', down: 'Down',
    offsetHint: (v) => (v === 0 ? 'In place' : `${Math.abs(v)}px ${v < 0 ? 'up' : 'down'}`),
    upload: 'Upload', uploading: 'Uploading...', save: 'Save', saving: 'Saving...', cancel: 'Cancel',
    uploadOk: 'Design uploaded', saveOk: 'Areas saved', errNoFile: 'Choose an image first',
    errUpload: 'Upload failed', err_type: 'Only PNG or JPG images',
    err_bytes: (mb) => `Image must not exceed ${mb}`,
    err_ratio: (got, want) => `Aspect ratio mismatch — yours ${got}, needs ${want}`,
    err_small: (want) => `Image too small — at least ${want}px wide`, err_unreadable: 'Image could not be read',
  },
  ar: {
    uploadTitle: 'رفع تصميم خاص', editTitle: 'ضبط مواضع التصميم', sizeRule: 'قاعدة مقاس الصورة',
    sizeRuleText: (size, mb) => `PNG أو JPG، بحد أقصى ${mb}. للجودة استخدم ${size} بكسل (300 dpi) — يجب أن تطابق النسبة هذا الورق.`,
    yourSize: 'صورتك', pickFile: 'اختر صورة', changeFile: 'تغيير الصورة', designName: 'اسم التصميم',
    preview: 'معاينة', previewNote: 'ما تراه هو ما سيُطبع تمامًا.',
    overlayTitle: 'الطباعة على ورق مطبوع', overlayLabel: 'طباعة البيانات فقط على ورق مطبوع مسبقًا',
    overlayNote: 'عند التفعيل لا تُطبع الصورة والشعار واسم المؤسسة والعنوان — النص والتوقيعات فقط.',
    adjustNote: 'حرّك كل منطقة لأعلى أو لأسفل لتطابق التصميم.', resetAll: 'تصفير الكل', up: 'أعلى', down: 'أسفل',
    offsetHint: (v) => (v === 0 ? 'في مكانه' : `${toLangDigit(Math.abs(v), 'ar')}px ${v < 0 ? 'لأعلى' : 'لأسفل'}`),
    upload: 'رفع', uploading: 'جارٍ الرفع...', save: 'حفظ', saving: 'جارٍ الحفظ...', cancel: 'إلغاء',
    uploadOk: 'تم رفع التصميم', saveOk: 'تم حفظ المواضع', errNoFile: 'اختر صورة أولًا',
    errUpload: 'تعذر الرفع', err_type: 'صور PNG أو JPG فقط',
    err_bytes: (mb) => `يجب ألا تتجاوز الصورة ${mb}`,
    err_ratio: (got, want) => `النسبة غير مطابقة — صورتك ${got}، المطلوب ${want}`,
    err_small: (want) => `الصورة صغيرة جدًا — عرض ${want} بكسل على الأقل`, err_unreadable: 'تعذرت قراءة الصورة',
  },
};
export const getUploadUI = (key, lang) => UPLOAD_UI[lang]?.[key] ?? UPLOAD_UI.bn[key] ?? key;

export const uploadErrorText = (code, paperId, lang, size) => {
  const spec = getUploadSpec(paperId);
  const t = (k) => getUploadUI(k, lang);
  switch (code) {
    case 'type': return t('err_type');
    case 'bytes': return t('err_bytes')(formatBytes(spec.maxBytes, lang));
    case 'ratio': return t('err_ratio')(
      size ? formatSize(size.w, size.h, lang) : '?',
      formatSize(spec.width, spec.height, lang)
    );
    case 'small': return t('err_small')(toLangDigit(Math.round(spec.width * UPLOAD_MIN_SCALE), lang));
    case 'noFile': return t('errNoFile');
    default: return t('err_unreadable');
  }
};