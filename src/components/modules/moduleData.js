/* ───────────── রঙের থিম (Tailwind ক্লাস স্ট্যাটিক রাখা হয়েছে, যাতে purge না হয়) ─────────────
   নতুন থিম যোগ করতে: এখানে একটা entry + নিচের themeSwatch-এ একটা entry দিলেই modal-এ আপনাআপনি দেখা যাবে */
export const themes = {
  orange: {
    bar: 'from-orange-300 via-orange-400 to-amber-300',
    glow: 'from-orange-100/80 via-orange-50/40',
    tile: 'from-orange-300 to-orange-500 shadow-[0_10px_22px_-8px_rgba(249,115,22,0.7)]',
    featBg: 'bg-orange-100',
    featText: 'text-orange-500',
    dot: 'bg-orange-400',
    verPill: 'bg-orange-50 ring-orange-200/70',
    verText: 'text-orange-600',
    btn: 'from-orange-400 to-orange-500 shadow-[0_10px_24px_-8px_rgba(249,115,22,0.75)] hover:from-orange-500 hover:to-orange-600',
    focus: 'focus-visible:ring-orange-300',
  },
  sky: {
    bar: 'from-sky-300 via-sky-400 to-cyan-300',
    glow: 'from-sky-100/80 via-sky-50/40',
    tile: 'from-sky-300 to-sky-500 shadow-[0_10px_22px_-8px_rgba(14,165,233,0.7)]',
    featBg: 'bg-sky-100',
    featText: 'text-sky-500',
    dot: 'bg-sky-400',
    verPill: 'bg-sky-50 ring-sky-200/70',
    verText: 'text-sky-600',
    btn: 'from-sky-400 to-sky-500 shadow-[0_10px_24px_-8px_rgba(14,165,233,0.75)] hover:from-sky-500 hover:to-sky-600',
    focus: 'focus-visible:ring-sky-300',
  },
  violet: {
    bar: 'from-violet-300 via-violet-400 to-fuchsia-300',
    glow: 'from-violet-100/80 via-violet-50/40',
    tile: 'from-violet-300 to-violet-500 shadow-[0_10px_22px_-8px_rgba(139,92,246,0.7)]',
    featBg: 'bg-violet-100',
    featText: 'text-violet-500',
    dot: 'bg-violet-400',
    verPill: 'bg-violet-50 ring-violet-200/70',
    verText: 'text-violet-600',
    btn: 'from-violet-400 to-violet-500 shadow-[0_10px_24px_-8px_rgba(139,92,246,0.75)] hover:from-violet-500 hover:to-violet-600',
    focus: 'focus-visible:ring-violet-300',
  },
  rose: {
    bar: 'from-rose-300 via-rose-400 to-pink-300',
    glow: 'from-rose-100/80 via-rose-50/40',
    tile: 'from-rose-300 to-rose-500 shadow-[0_10px_22px_-8px_rgba(244,63,94,0.7)]',
    featBg: 'bg-rose-100',
    featText: 'text-rose-500',
    dot: 'bg-rose-400',
    verPill: 'bg-rose-50 ring-rose-200/70',
    verText: 'text-rose-600',
    btn: 'from-rose-400 to-rose-500 shadow-[0_10px_24px_-8px_rgba(244,63,94,0.75)] hover:from-rose-500 hover:to-rose-600',
    focus: 'focus-visible:ring-rose-300',
  },
  teal: {
    bar: 'from-teal-300 via-teal-400 to-emerald-300',
    glow: 'from-teal-100/80 via-teal-50/40',
    tile: 'from-teal-300 to-teal-500 shadow-[0_10px_22px_-8px_rgba(20,184,166,0.7)]',
    featBg: 'bg-teal-100',
    featText: 'text-teal-600',
    dot: 'bg-teal-400',
    verPill: 'bg-teal-50 ring-teal-200/70',
    verText: 'text-teal-600',
    btn: 'from-teal-400 to-teal-500 shadow-[0_10px_24px_-8px_rgba(20,184,166,0.75)] hover:from-teal-500 hover:to-teal-600',
    focus: 'focus-visible:ring-teal-300',
  },
  amber: {
    bar: 'from-amber-300 via-amber-400 to-yellow-300',
    glow: 'from-amber-100/80 via-amber-50/40',
    tile: 'from-amber-300 to-amber-500 shadow-[0_10px_22px_-8px_rgba(245,158,11,0.7)]',
    featBg: 'bg-amber-100',
    featText: 'text-amber-600',
    dot: 'bg-amber-400',
    verPill: 'bg-amber-50 ring-amber-200/70',
    verText: 'text-amber-600',
    btn: 'from-amber-400 to-amber-500 shadow-[0_10px_24px_-8px_rgba(245,158,11,0.75)] hover:from-amber-500 hover:to-amber-600',
    focus: 'focus-visible:ring-amber-300',
  },
  indigo: {
    bar: 'from-indigo-300 via-indigo-400 to-blue-300',
    glow: 'from-indigo-100/80 via-indigo-50/40',
    tile: 'from-indigo-300 to-indigo-500 shadow-[0_10px_22px_-8px_rgba(99,102,241,0.7)]',
    featBg: 'bg-indigo-100',
    featText: 'text-indigo-500',
    dot: 'bg-indigo-400',
    verPill: 'bg-indigo-50 ring-indigo-200/70',
    verText: 'text-indigo-600',
    btn: 'from-indigo-400 to-indigo-500 shadow-[0_10px_24px_-8px_rgba(99,102,241,0.75)] hover:from-indigo-500 hover:to-indigo-600',
    focus: 'focus-visible:ring-indigo-300',
  },
  pink: {
    bar: 'from-pink-300 via-pink-400 to-fuchsia-300',
    glow: 'from-pink-100/80 via-pink-50/40',
    tile: 'from-pink-300 to-pink-500 shadow-[0_10px_22px_-8px_rgba(236,72,153,0.7)]',
    featBg: 'bg-pink-100',
    featText: 'text-pink-500',
    dot: 'bg-pink-400',
    verPill: 'bg-pink-50 ring-pink-200/70',
    verText: 'text-pink-600',
    btn: 'from-pink-400 to-pink-500 shadow-[0_10px_24px_-8px_rgba(236,72,153,0.75)] hover:from-pink-500 hover:to-pink-600',
    focus: 'focus-visible:ring-pink-300',
  },
  cyan: {
    bar: 'from-cyan-300 via-cyan-400 to-sky-300',
    glow: 'from-cyan-100/80 via-cyan-50/40',
    tile: 'from-cyan-300 to-cyan-500 shadow-[0_10px_22px_-8px_rgba(6,182,212,0.7)]',
    featBg: 'bg-cyan-100',
    featText: 'text-cyan-600',
    dot: 'bg-cyan-400',
    verPill: 'bg-cyan-50 ring-cyan-200/70',
    verText: 'text-cyan-700',
    btn: 'from-cyan-500 to-cyan-600 shadow-[0_10px_24px_-8px_rgba(6,182,212,0.75)] hover:from-cyan-600 hover:to-cyan-700',
    focus: 'focus-visible:ring-cyan-300',
  },
  lime: {
    bar: 'from-lime-300 via-lime-400 to-green-300',
    glow: 'from-lime-100/80 via-lime-50/40',
    tile: 'from-lime-400 to-lime-600 shadow-[0_10px_22px_-8px_rgba(101,163,13,0.7)]',
    featBg: 'bg-lime-100',
    featText: 'text-lime-600',
    dot: 'bg-lime-500',
    verPill: 'bg-lime-50 ring-lime-200/70',
    verText: 'text-lime-700',
    btn: 'from-lime-500 to-lime-600 shadow-[0_10px_24px_-8px_rgba(101,163,13,0.75)] hover:from-lime-600 hover:to-lime-700',
    focus: 'focus-visible:ring-lime-300',
  },
};

/* modal-এর রঙ বাছাইয়ের গোল বোতামের রঙ (এটাও স্ট্যাটিক) */
export const themeSwatch = {
  orange: 'bg-orange-400',
  sky: 'bg-sky-400',
  violet: 'bg-violet-400',
  rose: 'bg-rose-400',
  teal: 'bg-teal-400',
  amber: 'bg-amber-400',
  indigo: 'bg-indigo-400',
  pink: 'bg-pink-400',
  cyan: 'bg-cyan-500',
  lime: 'bg-lime-500',
};

/* ───────────── আইকন লাইব্রেরি — ডেটায় শুধু key রাখা হয় (ডাটাবেসে সেভ করাও সহজ) ───────────── */
export const icons = {
  reminder: {
    label: 'রিমাইন্ডার',
    paths: ['M4 5a2 2 0 012-2h12a2 2 0 012 2v9l-6 6H6a2 2 0 01-2-2V5z', 'M14 20v-4a2 2 0 012-2h4'],
  },
  attendance: {
    label: 'হাজিরা',
    paths: [
      'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    ],
  },
  book: {
    label: 'বই',
    paths: [
      'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    ],
  },
  result: {
    label: 'ফলাফল',
    paths: [
      'M12 14l9-5-9-5-9 5 9 5z',
      'M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
    ],
  },
  clock: { label: 'ঘড়ি', paths: ['M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'] },
  video: {
    label: 'ভিডিও',
    paths: [
      'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
    ],
  },
  notice: {
    label: 'নোটিশ',
    paths: [
      'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
    ],
  },
  alert: { label: 'অভিযোগ', paths: ['M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'] },
  wallet: {
    label: 'ফি',
    paths: [
      'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
    ],
  },
  ticket: {
    label: 'অ্যাডমিট',
    paths: [
      'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z',
    ],
  },
  bell: {
    label: 'বেল',
    paths: [
      'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
    ],
  },
  star: {
    label: 'স্টার',
    paths: [
      'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    ],
  },
};

/* ───────────── কোন অ্যাপের মডিউল — ব্যাজের লেখা ও রঙ ───────────── */
export const audiences = {
  teacher: { label: 'শিক্ষক অ্যাপ', cls: 'bg-blue-50 text-blue-600 ring-blue-100' },
  parent: { label: 'অভিভাবক অ্যাপ', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-100' },
  both: { label: 'শিক্ষক ও অভিভাবক অ্যাপ', cls: 'bg-amber-50 text-amber-700 ring-amber-100' },
  // মাদ্রাসার মডিউল তালিকায় দেখায় না
  admin: { label: 'শুধু অ্যাডমিন (লুকানো)', cls: 'bg-slate-100 text-slate-700 ring-slate-300' },
};

/* ───────────── মূল্যের ধরন ───────────── */
export const priceTypes = {
  monthly: { label: 'প্রতি মাসে', suffix: '/মাস' },
  yearly: { label: 'প্রতি বছরে', suffix: '/বছর' },
  once: { label: 'এককালীন', suffix: ' (এককালীন)' },
};

export const formatPrice = (price, priceType) =>
  Number(price) > 0
    ? `৳${Number(price).toLocaleString('bn-BD')}${priceTypes[priceType]?.suffix ?? ''}`
    : 'ফ্রি';

/* কেনার মেয়াদ: ৩ মাস, ১ বছর, এককালীন */
export const formatQuantity = (quantity, priceType) =>
  priceType === 'once'
    ? 'এককালীন'
    : `${Number(quantity).toLocaleString('bn-BD')} ${priceType === 'yearly' ? 'বছর' : 'মাস'}`;

/* 'YYYY-MM-DD' → বাংলা তারিখ */
export const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' });

export const errorText = (error, fallback = 'আবার চেষ্টা করুন।') =>
  error?.data?.error || error?.data?.message || fallback;

/* ছোট বোতামের আইকন */
export const P = {
  plus: ['M12 4v16m8-8H4'],
  edit: ['M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'],
  trash: [
    'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
  ],
  close: ['M6 18L18 6M6 6l12 12'],
  check: ['M5 13l4 4L19 7'],
};
