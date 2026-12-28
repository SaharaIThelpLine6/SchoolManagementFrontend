import { Buffer } from 'buffer';
import { toEnglishDigits, toSmsNumber } from '../../helper/mobileNumber';
import { buildStudentQrValue } from '../StudentCardQr';
import { CARD_COLORS, formatDate } from '../TeacherIdCard/IdCardTemplates';
import { ART_DESIGNS, artOf } from './artDesigns';

/* শিক্ষার্থী ও শিক্ষক, দুই কার্ডের একই ব্যবস্থা; যেটুকু আলাদা তা নিচের KINDS-এ */

export const bn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const DESIGNS = [
  { id: 'royal', name: 'রাজকীয়', frontMax: 5 },
  { id: 'modern', name: 'আধুনিক', frontMax: 5 },
  { id: 'minimal', name: 'সাধারণ', frontMax: 4 },
  ...ART_DESIGNS.map(({ id, name }) => ({ id, name, frontMax: 5 })),
  { id: 'custom', name: 'নিজের ডিজাইন', frontMax: 8 },
];
/** ছবির ওপর অংশ বসানো ডিজাইন: এগুলোতে সব অংশ টেনে সরানো যায় */
export const isPlaced = (design) => design === 'custom' || Boolean(artOf(design));
export const backgroundOf = (options, side) => artOf(options.design)?.bg[side] ?? options.bg[side];
const BACK_MAX = 4;
export const fieldMax = (options, side) =>
  side === 'front'
    ? DESIGNS.find((d) => d.id === options.design)?.frontMax ?? 5
    : { custom: 8 }[options.design] ?? (artOf(options.design) ? 3 : BACK_MAX);

/* কার্ডে যে তথ্যগুলো বসানো যায়; প্রতিটা সামনে, পেছনে বা বন্ধ */
const STUDENT_FIELDS = [
  { id: 'code', name: 'আইডি নং', get: (s) => bn(s.StudentCode) },
  { id: 'father', name: 'পিতা', get: (s) => s.FatherName },
  { id: 'mother', name: 'মাতা', get: (s) => s.MotherName },
  { id: 'session', name: 'শিক্ষাবর্ষ', get: (s) => bn(s.SessionName) },
  { id: 'mobile', name: 'মোবাইল', get: (s) => bn(toEnglishDigits(s.Mobile1)) },
  { id: 'blood', name: 'রক্তের গ্রুপ', get: (s) => s.BloodGroup },
  { id: 'dob', name: 'জন্ম তারিখ', get: (s) => formatDate(s.DateOfBirth) || s.DateOfBirth },
  { id: 'residence', name: 'অবস্থান', get: (s) => s.ResidentialName },
  { id: 'address', name: 'ঠিকানা', get: (s) => s.Address },
  { id: 'nid', name: 'NID', get: (s) => bn(s.NIDNO) },
];
const TEACHER_FIELDS = [
  { id: 'code', name: 'আইডি নং', get: (t) => bn(t.StudentCode) },
  { id: 'blood', name: 'রক্তের গ্রুপ', get: (t) => t.BloodGroup },
  { id: 'mobile', name: 'মোবাইল', get: (t) => bn(toEnglishDigits(t.Mobile1)) },
  { id: 'joining', name: 'যোগদান', get: (t) => formatDate(t.JoiningDate) },
  { id: 'father', name: 'পিতা', get: (t) => t.FatherName },
  { id: 'email', name: 'ইমেইল', get: (t) => t.Email },
];

export const QR_KINDS = [
  { id: 'attendance', name: 'হাজিরা', note: 'Teacher app-এ স্ক্যান করে হাজিরা' },
  { id: 'phone', name: 'ফোন', note: 'স্ক্যান করলে সরাসরি কল' },
  { id: 'link', name: 'ওয়েব লিংক', note: 'যেমন মাদরাসার ওয়েবসাইট' },
];
export const QR_SIZES = [
  { id: 's', name: 'ছোট' },
  { id: 'm', name: 'মাঝারি' },
  { id: 'l', name: 'বড়' },
];

/* নিজের ডিজাইনের অংশগুলো: x = মাঝখান, y = ওপরের কিনারা, w = চওড়া, size = লেখার মাপ (সব মিমি) */
export const CUSTOM_PARTS = {
  front: [
    { id: 'logo', name: 'লোগো', on: false, x: 27, y: 4, w: 10 },
    { id: 'inst', name: 'প্রতিষ্ঠানের নাম', on: true, x: 27, y: 6, w: 48, size: 3.4, color: '#111827' },
    { id: 'address', name: 'ঠিকানা', on: false, x: 27, y: 15, w: 46, size: 2.2, color: '#374151' },
    { id: 'photo', name: 'ছবি', on: true, x: 27, y: 19, w: 20 },
    { id: 'name', name: 'নাম', on: true, x: 27, y: 44, w: 48, size: 3.9, color: '#111827' },
    { id: 'role', name: 'শ্রেণি বা পদবী', on: true, x: 27, y: 49.5, w: 48, size: 2.8, color: '#4F46E5' },
    { id: 'rows', name: 'তথ্য', on: true, x: 27, y: 55, w: 46, size: 2.5, color: '#111827' },
    { id: 'qr', name: 'QR কোড', on: true, x: 9.5, y: 71.5, w: 12 },
    { id: 'sign', name: 'স্বাক্ষর', on: true, x: 42, y: 73, w: 18, size: 2.2, color: '#374151' },
  ],
  back: [
    { id: 'logo', name: 'লোগো', on: false, x: 27, y: 2, w: 9 },
    { id: 'inst', name: 'প্রতিষ্ঠানের নাম', on: true, x: 27, y: 6, w: 48, size: 3.2, color: '#111827' },
    { id: 'address', name: 'ঠিকানা', on: false, x: 27, y: 13, w: 46, size: 2.2, color: '#374151' },
    { id: 'qr', name: 'QR কোড', on: true, x: 27, y: 16, w: 20 },
    { id: 'valid', name: 'মেয়াদ', on: true, x: 27, y: 36.3, w: 40, size: 2, color: '#111827' },
    { id: 'rows', name: 'তথ্য', on: true, x: 27, y: 39, w: 46, size: 2.5, color: '#111827' },
    { id: 'note', name: 'পেছনের লেখা', on: true, x: 27, y: 55, w: 46, size: 2.3, color: '#374151' },
    { id: 'contact', name: 'যোগাযোগ', on: true, x: 27, y: 65, w: 46, size: 2.2, color: '#374151' },
    { id: 'sign', name: 'স্বাক্ষর', on: true, x: 27, y: 74, w: 20, size: 2.2, color: '#374151' },
  ],
};
export const partsFrom = (design, saved) =>
  Object.fromEntries(
    Object.entries(CUSTOM_PARTS).map(([side, list]) => [
      side,
      Object.fromEntries(list.map((part) => [part.id, { ...part, ...artOf(design)?.[side][part.id], ...saved?.[side]?.[part.id] }])),
    ])
  );

const DEFAULTS = {
  design: 'royal',
  color: 'indigo', // CARD_COLORS-এর id, বা নিজের রং '#RRGGBB'
  instName: '', // খালি থাকলে মাদরাসার নিজের নাম ও ঠিকানা বসে
  instAddress: '',
  signLabel: 'মুহতামিম',
  labels: {}, // তথ্যের নাম বদলালে, যেমন { code: 'দাখেলা' }
  validTill: '',
  backNote: 'এই কার্ডটি প্রতিষ্ঠানের সম্পত্তি। কোথাও পাওয়া গেলে ফেরত দেওয়ার অনুরোধ রইল।',
  contact: true,
  back: true,
  layout: 'pair', // pair = সামনে-পেছনে একসাথে, duplex = দুই পিঠে, single = কার্ড প্রিন্টার
  qr: { front: true, back: true, size: 'm', kind: 'attendance', link: '' },
  bg: { front: '', back: '' }, // দেখানোর URL (আগে সেভ করা টেমপ্লেটে ছোট data URL)
  bgKey: { front: '', back: '' }, // RustFS key
  round: false,
};

/** '#4F46E5' → একই রঙের গাঢ় রূপ */
const darken = (hex) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.42).toString(16).padStart(2, '0')).join('')}`;
export const colorsOf = (color) =>
  /^#[0-9a-f]{6}$/i.test(color) ? { c: color, c2: darken(color) } : CARD_COLORS.find((c) => c.id === color) || CARD_COLORS[0];

export const imageSource = (value) => {
  if (typeof value === 'string') return value;
  const bytes = value?.data ?? value;
  return Array.isArray(bytes) && bytes.length ? `data:image/png;base64,${Buffer.from(bytes).toString('base64')}` : '';
};

/** search_student-এর একটা সারি থেকে কার্ডের তথ্য */
export const toStudent = (row) => {
  const user = row.User || {};
  const thana = user.permanentPoliceStation;
  return {
    id: row.AdmissionID,
    StudentCode: user.UserCode || '',
    UserName: user.UserName || '',
    FatherName: user.FatherName || '',
    MotherName: user.MotherName || '',
    Mobile1: user.Mobile1 || '',
    BloodGroup: user.BloodGroup || '',
    DateOfBirth: user.DateOfBirth || '',
    NIDNO: user.NIDNO || '',
    ClassName: row.Class?.ClassName || '',
    SessionName: row.AcademicSession?.SessionName || '',
    ResidentialName: row.userResidential?.ResidentialName || '',
    Address: [user.permanentVill, thana?.PoliceStationName, thana?.District?.DistrictName].filter(Boolean).join(', '),
    Photo: user.ImageUrl || imageSource(user.UserImage?.Image),
  };
};

const SAMPLE_STUDENT = {
  id: 'sample', StudentCode: '100021', UserName: 'মো: আজাদ হাসান', FatherName: 'মো: সোলায়মান হাসান',
  MotherName: 'মোসা: ফাতেমা বেগম', Mobile1: '01700000000', BloodGroup: 'A+', DateOfBirth: '2015-06-12', NIDNO: '20150123456789012',
  ClassName: 'প্রথম শ্রেণি', SessionName: '2026', ResidentialName: 'আবাসিক', Address: 'যাত্রাবাড়ী, ঢাকা', Photo: '',
};

/** শিক্ষকের তালিকার একটা সারি থেকে কার্ডের তথ্য (শিক্ষার্থীর মতো একই নামে) */
export const toTeacher = (row) => ({ ...row, id: row.UserID, StudentCode: row.UserCode, ClassName: row.Designation });

const SAMPLE_TEACHER = {
  id: 'sample', StudentCode: '2019', UserName: 'মাওলানা আব্দুল্লাহ', FatherName: 'মো: সোলায়মান হাসান', Mobile1: '01700000000',
  BloodGroup: 'A+', Email: 'teacher@example.com', JoiningDate: '2020-01-01', ClassName: 'সহকারী শিক্ষক', Photo: '',
};

/* type = Report_Template টেবিলে এই নামে টেমপ্লেট থাকে, তাই মাদরাসার সবাই একই টেমপ্লেট পায় */
const KINDS = {
  student: {
    type: 'student_id_card',
    person: 'শিক্ষার্থী',
    role: 'শ্রেণি',
    fields: STUDENT_FIELDS,
    sample: SAMPLE_STUDENT,
    defaults: {
      title: 'শিক্ষার্থী পরিচয়পত্র',
      fields: {
        code: 'front', father: 'front', session: 'front', mobile: 'front', blood: 'back',
        mother: 'off', dob: 'off', residence: 'off', address: 'back', nid: 'off',
      },
    },
    minimal: { fields: { session: 'back' } },
    art: { signLabel: 'প্রিন্সিপাল', fields: { blood: 'front', address: 'off' } },
  },
  teacher: {
    type: 'teacher_id_card',
    person: 'শিক্ষক',
    role: 'পদবী',
    fields: TEACHER_FIELDS,
    sample: SAMPLE_TEACHER,
    defaults: {
      title: 'শিক্ষক পরিচয়পত্র',
      fields: { code: 'front', blood: 'front', mobile: 'front', joining: 'off', father: 'off', email: 'off' },
    },
  },
};
export const kindOf = (kind) => KINDS[kind] ?? KINDS.student;

/** সেভ করা বা অসম্পূর্ণ সেটিংকে পূর্ণ সেটিং বানায়; kind = student | teacher */
export const makeOptions = (saved = {}, kind = 'student') => {
  const { defaults } = kindOf(kind);
  return {
    ...DEFAULTS,
    ...defaults,
    ...saved,
    kind,
    fields: { ...defaults.fields, ...saved.fields },
    qr: { ...DEFAULTS.qr, ...saved.qr },
    bg: { ...DEFAULTS.bg, ...saved.bg },
    bgKey: { ...DEFAULTS.bgKey, ...saved.bgKey },
    labels: { ...saved.labels },
    parts: partsFrom(saved.design ?? DEFAULTS.design, saved.parts),
  };
};

const makeReady = (kind) => [
  { key: 'ready-royal', name: 'রাজকীয়', options: makeOptions({ design: 'royal', color: 'indigo' }, kind) },
  { key: 'ready-modern', name: 'আধুনিক', options: makeOptions({ design: 'modern', color: 'emerald' }, kind) },
  { key: 'ready-minimal', name: 'সাধারণ', options: makeOptions({ design: 'minimal', color: 'teal', ...KINDS[kind].minimal }, kind) },
  ...ART_DESIGNS.map((d) => ({
    key: `ready-${d.id}`,
    name: d.name,
    options: makeOptions({ design: d.id, color: d.color, qr: { front: false, back: true }, ...KINDS[kind].art }, kind),
  })),
];
Object.keys(KINDS).forEach((kind) => { KINDS[kind].ready = makeReady(kind); });

const qrValue = (options, student, schoolCode) => {
  if (options.qr.kind === 'phone') {
    const phone = toSmsNumber(student.Mobile1);
    return phone ? `tel:+88${phone}` : '';
  }
  if (options.qr.kind === 'link') return options.qr.link.trim();
  return buildStudentQrValue(schoolCode, student.StudentCode);
};

const rowsFor = (options, student, side) =>
  kindOf(options.kind).fields.filter((f) => options.fields[f.id] === side)
    .map((f) => [options.labels[f.id]?.trim() || f.name, String(f.get(student) ?? '').trim()])
    .filter(([, value]) => value)
    .slice(0, fieldMax(options, side));

/** শিক্ষার্থী + সেটিং → কার্ডের ডিজাইন যা চায় */
export const toCard = (options, student, schoolCode) => {
  const qr = qrValue(options, student, schoolCode);
  return {
    ...student,
    UserCode: student.StudentCode,
    Designation: student.ClassName || kindOf(options.kind).person,
    rows: rowsFor(options, student, 'front'),
    backRows: rowsFor(options, student, 'back'),
    qrFront: options.qr.front ? qr : '',
    qrBack: options.qr.back ? qr : '',
  };
};

/* নিজের ডিজাইনের ছবি: সেভ না করা পর্যন্ত ব্রাউজারেই থাকে (blob URL → ফাইল), সেভের সময় RustFS-এ যায় */
const pickedFiles = new Map();
const MAX_FILE = 5 * 1024 * 1024; // /api/storage/upload এর সীমা
const BIG_WIDTH = 1276; // ৫৪ মিমি = ৬০০ dpi

const openImage = async (file) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.src = url;
  try {
    await img.decode();
    return { img, url };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('ছবিটা খোলা যায়নি');
  }
};

/** ছবি কার্ডের অনুপাতে (৫৪ × ৮৫.৬) কেটে width পিক্সেলে আঁকে */
const drawCard = (img, width) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * 85.6) / 54);
  const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  return canvas;
};

/** বাছা ছবি দেখানোর URL দেয়। ৫ MB পর্যন্ত ফাইল হুবহু থাকে, বড় হলে ৬০০ dpi-তে নামে */
export const pickBackground = async (file) => {
  if (!/^image\/(png|jpeg|webp)$/.test(file?.type || '')) throw new Error('PNG, JPG বা WEBP ছবি দিন');
  const { img, url } = await openImage(file);
  if (file.size <= MAX_FILE) {
    pickedFiles.set(url, file);
    return url;
  }
  const blob = await new Promise((r) => { drawCard(img, BIG_WIDTH).toBlob(r, 'image/jpeg', 0.95); });
  URL.revokeObjectURL(url);
  if (!blob || blob.size > MAX_FILE) throw new Error('ছবিটা বেশি বড়, ৫ MB-র কম ছবি দিন');
  const small = URL.createObjectURL(blob);
  pickedFiles.set(small, blob);
  return small;
};

/** সেভের আগে নতুন ছবি RustFS-এ পাঠায়; ফেরে টেমপ্লেটে রাখার মতো সেটিং (ছবির বদলে তার key) */
export const storeBackgrounds = async (options, upload) => {
  const bg = { ...options.bg };
  const bgKey = { ...options.bgKey };
  await Promise.all(
    Object.keys(bg).map(async (side) => {
      const file = pickedFiles.get(bg[side]);
      if (file && options.design === 'custom') bgKey[side] = await upload(file);
      if (!bg[side].startsWith('data:')) bg[side] = ''; // blob ও অস্থায়ী URL সেভ করা যায় না
    })
  );
  return { ...options, bg, bgKey };
};
