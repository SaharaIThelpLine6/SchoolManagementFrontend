import { useEffect, useState } from 'react';

const MAX_SIDE = 1000; // বড় ছবি এর বেশি px এ মাপার দরকার নেই
const cache = new Map();

/** ছবির চারপাশের সাদা/স্বচ্ছ ফাঁকা অংশ ছেঁটে দেয়। না পারলে আসল ছবিই ফেরে */
const trimImage = async (src) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  await img.decode();

  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  let left = w;
  let top = h;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const isInk = data[i + 3] > 40 && Math.min(data[i], data[i + 1], data[i + 2]) < 200;
      if (isInk) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < left || bottom < top) return src;

  const cutW = right - left + 1;
  const cutH = bottom - top + 1;
  const out = document.createElement('canvas');
  out.width = cutW;
  out.height = cutH;
  out.getContext('2d').drawImage(canvas, left, top, cutW, cutH, 0, 0, cutW, cutH);
  return out.toDataURL('image/png');
};

const useTrimmedImage = (src) => {
  const [result, setResult] = useState(src);

  useEffect(() => {
    setResult(src);
    if (!src) return undefined;
    let alive = true;
    if (!cache.has(src)) cache.set(src, trimImage(src).catch(() => src));
    cache.get(src).then((trimmed) => alive && setResult(trimmed));
    return () => {
      alive = false;
    };
  }, [src]);

  return result;
};

export default useTrimmedImage;
