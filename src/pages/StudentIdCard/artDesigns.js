/* ছবিওয়ালা ৭টা ডিজাইন ("ডিজাইন যুক্ত করুন"-এর ২ থেকে ৮)। সামনের ছবি আগেরটাই (public/idcard/cardN),
   পেছনের ছবি public/idcard/backN.svg। অংশগুলোর মাপ মিমি: x = মাঝখান, y = ওপরের কিনারা, w = চওড়া। */
const INK = '#111827';
const WHITE = '#ffffff';

/** সামনের দিক; top = ছবির ওপরের কিনারা, sign = স্বাক্ষরের জায়গা */
const front = ({ head = WHITE, sub = head, name, top, sign, signColor = INK, headY = 3.5, headW = 48 }) => ({
  inst: { x: 27, y: headY, w: headW, size: 3.6, color: head },
  address: { on: true, x: 27, y: headY + 9.2, w: headW - 4, size: 2.2, color: sub },
  photo: { x: 27, y: top, w: 17 },
  name: { x: 27, y: top + 20.3, w: 48, size: 3.7, color: name },
  role: { x: 27, y: top + 25, w: 46, size: 2.6, color: INK },
  rows: { x: 27, y: top + 29, w: 44, size: 2.45, color: INK },
  qr: { x: 45.5, y: top + 8.5, w: 11 },
  sign: { x: sign[0], y: sign[1], w: 17, size: 2.1, color: signColor },
});

/** পেছনের দিক: লোগো, নাম, ঠিকানা, QR, লেখা, যোগাযোগ ওপর থেকে নিচে */
const back = ({ name, logoY = 2.4, change }) => ({
  logo: { on: true, x: 27, y: logoY, w: 9 },
  inst: { x: 27, y: logoY + 10.6, w: 47, size: 3.3, color: name },
  address: { on: true, x: 27, y: logoY + 19.2, w: 44, size: 2.2, color: INK },
  qr: { x: 27, y: logoY + 23, w: 18 },
  valid: { x: 27, y: logoY + 41.4, w: 40, size: 1.9, color: name },
  note: { x: 27, y: logoY + 44.6, w: 42, size: 2.15, color: INK },
  contact: { x: 27, y: logoY + 54, w: 44, size: 2.1, color: INK },
  rows: { x: 27, y: logoY + 62.6, w: 42, size: 2.1, color: INK },
  sign: { on: false, x: 27, y: 66, w: 18, size: 2, color: INK },
  ...change,
});

export const ART_DESIGNS = [
  {
    id: 'card2', name: 'সবুজ ব্যানার', color: '#2f7d4f', image: '/idcard/card2.png',
    front: front({ name: '#cf3b3b', top: 19.6, headY: 2.6, sign: [27, 72.4], signColor: WHITE }),
    back: back({
      name: '#1c6b3c',
      change: {
        logo: { on: true, x: 27, y: 2.4, w: 9.6 },
        inst: { x: 27, y: 17, w: 47, size: 3.3, color: '#1c6b3c' },
        address: { on: true, x: 27, y: 25.6, w: 44, size: 2.2, color: INK },
        note: { x: 27, y: 29.6, w: 44, size: 2.2, color: INK },
        contact: { x: 27, y: 39, w: 44, size: 2.15, color: INK },
        rows: { x: 20, y: 48.6, w: 33, size: 2.1, color: INK },
        valid: { x: 18, y: 63, w: 30, size: 1.9, color: '#cf3b5c' },
        qr: { x: 43.5, y: 68, w: 14 },
      },
    }),
  },
  {
    id: 'card3', name: 'নেভি কমলা', color: '#ef5836', image: '/idcard/card3.jpeg',
    front: front({ name: '#1d1a51', top: 21, sign: [42, 73.4] }),
    back: back({
      name: '#1d1a51',
      change: {
        logo: { on: true, x: 45, y: 3, w: 9 },
        qr: { x: 27, y: 13, w: 20 },
        valid: { x: 27, y: 34, w: 40, size: 1.9, color: '#ef5836' },
        note: { x: 27, y: 37.4, w: 42, size: 2.2, color: INK },
        rows: { x: 25, y: 46.4, w: 40, size: 2.1, color: INK },
        inst: { x: 25, y: 68, w: 33, size: 2.7, color: WHITE },
        address: { on: true, x: 25, y: 75, w: 42, size: 2, color: WHITE },
        contact: { x: 26, y: 77.4, w: 44, size: 1.8, color: WHITE },
      },
    }),
  },
  {
    id: 'card4', name: 'নীল নকশা', color: '#3f83c8', image: '/idcard/card4.jpeg',
    front: front({ name: '#2f6fb3', top: 20.4, headW: 44, sign: [43.5, 67.4] }),
    back: back({
      name: '#1d4f8d',
      change: {
        inst: { x: 27, y: 13.6, w: 47, size: 3.2, color: '#1d4f8d' },
        qr: { x: 27, y: 25, w: 16 },
        valid: { x: 27, y: 41.4, w: 40, size: 1.9, color: '#1d4f8d' },
        note: { x: 27, y: 44.4, w: 42, size: 2.15, color: INK },
        contact: { x: 27, y: 53, w: 44, size: 2.1, color: INK },
        rows: { x: 27, y: 61.4, w: 42, size: 2.1, color: INK },
      },
    }),
  },
  {
    id: 'card5', name: 'কমলা কালো', color: '#d97706', image: '/idcard/card5.jpeg',
    front: front({ head: '#c2410c', sub: INK, name: '#9f1d1d', top: 18.6, sign: [42, 70] }),
    back: back({ name: '#c2410c' }),
  },
  {
    id: 'card6', name: 'গোলাপি নকশা', color: '#d6336c', image: '/idcard/card6.jpeg',
    front: front({ head: '#c2255c', sub: '#6b2c91', name: '#c2255c', top: 18.6, sign: [42, 71.4] }),
    back: back({
      name: '#c2255c', logoY: 6,
      change: {
        contact: { x: 23, y: 60, w: 40, size: 2.1, color: INK },
        rows: { x: 20, y: 68.6, w: 32, size: 2.1, color: INK },
      },
    }),
  },
  {
    id: 'card7', name: 'গাঢ় সবুজ', color: '#23696c', image: '/idcard/card7.jpeg',
    front: front({ name: '#15605f', top: 20.4, sign: [30, 72.4] }),
    back: back({ name: '#15605f', logoY: 3 }),
  },
  {
    id: 'card8', name: 'আকাশি নীল', color: '#2788c8', image: '/idcard/card8.jpeg',
    front: front({ name: '#1f6fae', top: 20.4, sign: [40, 69.4] }),
    back: back({ name: '#1f6fae', logoY: 5.4 }),
  },
].map((d) => ({ ...d, bg: { front: d.image, back: `/idcard/back${d.id.slice(4)}.svg` } }));

export const artOf = (id) => ART_DESIGNS.find((d) => d.id === id);
