// হাজিরা এসএমএস — placeholder, প্রিভিউ ও এসএমএস সংখ্যা
// ব্যাকএন্ডের helper/attendanceSms.js একই placeholder ব্যবহার করে
import { toBnDigits } from '../deviceTimeSettings/timeUtils';

export const SMS_MAX = 550;

export const PLACEHOLDERS = [
  { key: 'name', label: 'নাম' },
  { key: 'code', label: 'কোড' },
  { key: 'father', label: 'পিতার নাম' },
  { key: 'class', label: 'শ্রেণী' },
  { key: 'date', label: 'তারিখ' },
  { key: 'time', label: 'হাজিরার সময়' },
  { key: 'late', label: 'কত দেরি' },
  { key: 'type', label: 'হাজিরার ধরন' },
  { key: 'shift', label: 'শিফট' },
];

const KEYS = PLACEHOLDERS.map((p) => p.key);

export const DEFAULT_ON_TIME = 'আপনার সন্তান {name} ({code}) আজ {date} তারিখে {time}-এ মাদ্রাসায় উপস্থিত হয়েছে।';
export const DEFAULT_LATE = 'আপনার সন্তান {name} ({code}) আজ {date} তারিখে {time}-এ {late} দেরিতে মাদ্রাসায় উপস্থিত হয়েছে।';
export const DEFAULT_ABSENT = 'আপনার সন্তান {name} ({code}) আজ {date} তারিখে মাদ্রাসায় অনুপস্থিত। কারণ জানাতে মাদ্রাসায় যোগাযোগ করুন।';

export const renderSms = (template, vars) =>
  String(template || '')
    .replace(/\{(\w+)\}/g, (match, key) => (KEYS.includes(key) ? vars[key] ?? '' : match))
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

// মেসেজে অজানা {..} থাকলে সেগুলো
export const unknownPlaceholders = (template) =>
  [...String(template || '').matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((k) => !KEYS.includes(k));

// বাংলা (ইউনিকোড) মেসেজ: ৭০ অক্ষরে ১টি, এর বেশি হলে প্রতি ৬৭ অক্ষরে ১টি; ইংরেজি: ১৬০ / ১৫৩
export const smsCount = (text) => {
  const length = [...String(text || '')].length;
  if (!length) return { length: 0, parts: 0, unicode: false };
  const unicode = /[^\x20-\x7E\n\r]/.test(text);
  const [single, multi] = unicode ? [70, 67] : [160, 153];
  return { length, parts: length <= single ? 1 : Math.ceil(length / multi), unicode };
};

// বাংলাদেশি মোবাইল নম্বর (01XXXXXXXXX) — ব্যাকএন্ড এর বাইরে কাউকে পাঠায় না
export const validMobile = (value) => {
  const digits = String(value || '').replace(/\D/g, '').replace(/^(?:00)?880?(?=1\d{9}$)/, '0');
  return /^01\d{9}$/.test(digits);
};

const today = () => {
  const d = new Date();
  return toBnDigits(`${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`);
};

// "07:30:00" → "০৭:৩০ AM" (ব্যাকএন্ডের ফরম্যাটের মতো)
const timeSample = (hms, addMinutes = 0) => {
  const [h0, m0] = String(hms || '08:00').split(':').map(Number);
  const total = (Number.isFinite(h0) ? h0 : 8) * 60 + (Number.isFinite(m0) ? m0 : 0) + addMinutes;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return toBnDigits(`${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`);
};

// kind: 'onTime' | 'late' | 'absent' (অনুপস্থিত মেসেজে {time} ও {late} খালি থাকে)
export const sampleVars = (sw, shiftName, kind) => ({
  name: 'মোঃ আব্দুল্লাহ',
  code: toBnDigits('105'),
  father: 'মোঃ আব্দুর রহিম',
  class: 'পঞ্চম শ্রেণী',
  date: today(),
  time: kind === 'absent' ? '' : kind === 'late' ? timeSample(sw?.StartLate, 10) : timeSample(sw?.StartTime, 5),
  late: kind === 'late' ? toBnDigits('10 মিনিট') : '',
  type: sw?.TypeNameBangla || '',
  shift: shiftName || '',
});
