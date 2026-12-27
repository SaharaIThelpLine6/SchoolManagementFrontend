/* Report 9 (শিক্ষকের কিতাব রিপোর্ট): ডিভিশন কলাম আসে প্রতিটি সারির নিজের কন্ডিশন থেকে */

const EPS = 1e-6;
const nameKey = (d) => [d.name, d.nameEn, d.nameAr].map((s) => String(s ?? "").trim()).join("|");

/**
 * একটি সারির (সাব ক্লাস + বিষয়) হিসাব।
 * যে ডিভিশনের পুরো সীমা পাসমার্কের নিচে (বা নামই ফেল/রাসিব), সেটা আলাদা কলাম না হয়ে "ফেল" কলামের নাম হয়।
 */
export const calcConditionRow = (row, isFailDivision) => {
  const marks = Array.isArray(row.marks) ? row.marks : [];
  const pass = Number(row.passNumber) || 0;
  const bands = [...(row.conditionDivisions || [])].sort((a, b) => b.minMark - a.minMark);

  const columns = [];
  const failColumns = [];
  bands.forEach((band, i) => {
    const upper = i === 0 ? Infinity : bands[i - 1].minMark;
    const isFail = isFailDivision(band) || upper <= pass + EPS;
    (isFail ? failColumns : columns).push(band);
  });

  const counts = columns.map(() => 0);
  let fail = 0;
  marks.forEach((m) => {
    const band = bands.find((b) => m + EPS >= b.minMark) || bands[bands.length - 1];
    if (m < pass || failColumns.includes(band)) {
      fail += 1;
      return;
    }
    const index = columns.indexOf(band);
    if (index >= 0) counts[index] += 1;
  });

  return {
    examinees: marks.length,
    fail,
    counts,
    columns,
    failColumns,
    key: `${columns.map(nameKey).join("#")}##${failColumns.map(nameKey).join("#")}`,
  };
};

/** কলাম ধরে সোজাসুজি যোগফল: ১ম ডিভিশন কলামের মোট ১ম কলামের নিচে, ২য়টার ২য়টার নিচে ... */
export const sumCalcs = (calcs) => {
  const widest = calcs.reduce((a, b) => (b.columns.length > a.columns.length ? b : a));
  return {
    examinees: calcs.reduce((sum, c) => sum + c.examinees, 0),
    fail: calcs.reduce((sum, c) => sum + c.fail, 0),
    counts: widest.columns.map((_, i) => calcs.reduce((sum, c) => sum + (c.counts[i] || 0), 0)),
    columns: widest.columns,
    failColumns: widest.failColumns,
  };
};

/**
 * শিক্ষকের নাম → কলাম হেডিং → সারি → মোট
 * একই শিক্ষকের পরের সারির ডিভিশন আলাদা হলে আবার হেডিং ও তার নিজের মোট; সবার শেষে সর্বমোট
 */
export const buildConditionItems = (teachers) => {
  const items = [];
  const all = [];
  teachers.forEach((teacher) => {
    let group = [];
    const closeGroup = () => {
      if (group.length) items.push({ type: "subtotal", teacher, calc: sumCalcs(group) });
      group = [];
    };
    items.push({ type: "teacher", teacher });
    teacher.rows.forEach((row, idx) => {
      if (group[0]?.key !== row.calc.key) {
        closeGroup();
        items.push({ type: "head", teacher, calc: row.calc });
      }
      items.push({ type: "row", teacher, row, idx });
      group.push(row.calc);
      all.push(row.calc);
    });
    closeGroup();
  });
  if (all.length) items.push({ type: "grandTotal", calc: sumCalcs(all) });
  return items;
};

/** নতুন পেজ এই আইটেম দিয়ে শুরু হলে উপরে কয়টি সারি আবার বসে (শিক্ষকের নাম, কলাম হেডিং) */
const repeatedRows = (item) => {
  if (item.type === "row" || item.type === "subtotal") return 2;
  return item.type === "head" ? 1 : 0;
};

/**
 * পেজ ভাগ। firstRows / nextRows: প্রথম ও পরের পেজে স্বাক্ষর ছাড়া যত সারি ধরে।
 * signRows / smallSignRows: স্বাক্ষর (স্বাভাবিক / ছোট) যত সারির জায়গা নেয় (ভগ্নাংশ হতে পারে)।
 * স্বাভাবিক স্বাক্ষরে না ধরলে ছোট স্বাক্ষর দিয়ে একই পেজে শেষ করা হয়;
 * তাতেও না ধরলে শেষ পেজে অন্তত একটি সারি যায়, মোট/সর্বমোট একা পড়ে না।
 */
export const paginateConditionItems = (items, { firstRows, nextRows, signRows, smallSignRows }) => {
  const pages = [];
  let i = 0;
  while (i < items.length) {
    const isFirst = pages.length === 0;
    const capacity = (isFirst ? firstRows : nextRows) - (isFirst ? 0 : repeatedRows(items[i]));
    const remaining = items.length - i;

    if (remaining <= capacity - smallSignRows) {
      pages.push(items.slice(i));
      return { pages, smallSign: remaining > capacity - signRows };
    }

    let take = Math.max(1, Math.min(Math.floor(capacity), remaining - 1));
    while (take > 1 && !items.slice(i + take).some((it) => it.type === "row")) take -= 1;
    while (take > 1 && ["teacher", "head"].includes(items[i + take - 1].type)) take -= 1;
    pages.push(items.slice(i, i + take));
    i += take;
  }
  return { pages: pages.length ? pages : [[]], smallSign: false };
};
