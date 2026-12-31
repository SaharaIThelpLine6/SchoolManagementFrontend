import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_SETUP, FORM_H, FORM_W, applySetup } from '../../Data/admissionFormTemplateConfig';

const API_URL = import.meta.env.VITE_SERVER_URL;

// ছাপা কাগজের উপর ছাপা হলে এই ক্লাসের অংশগুলো ছাপার সময় বাদ যায়
export const PAPER_ONLY_CLASS = 'afm-paper-only';

// App.css এর global নিয়ম (জোড় row এ #F0F0F0, ছাপায় table/td/th সাদা,
// শেষ row এ কালো দাগ) ফরমেও বসে যেত — ডিজাইনের ছবি ঢেকে দিত আর থিমের রঙ
// মুছে দিত। ফরমের ভিতরে টেবিলের রঙ শুধু থিম থেকে আসবে।
const SHEET_CSS = `
.afm-sheet table, .afm-sheet thead, .afm-sheet tbody, .afm-sheet tr, .afm-sheet td { background-color: transparent !important; }
.afm-sheet th { background-color: var(--afm-th-bg, transparent) !important; }
.afm-sheet tr:last-child td { border-bottom: 1px solid var(--afm-line, currentColor) !important; }
`;

/** প্রতিষ্ঠানের লোগো (Buffer JSON / base64 / ফাইলের পাথ / url) → <img src> */
export const toLogoSrc = (logo) => {
  if (!logo) return null;
  if (typeof logo === 'string') {
    const v = logo.trim();
    if (!v) return null;
    if (/^(data:|https?:|blob:)/i.test(v)) return v;
    // '/uploads/..' বা 'uploads/x.png' — সার্ভারের public ফোল্ডারের ফাইল
    if (v.includes('/') && /\.(png|jpe?g|gif|webp|svg)$/i.test(v)) {
      const base = String(API_URL || '').replace(/\/+$/, '');
      const path = v.replace(/^\/+/, '').replace(/^public\//, '');
      return `${base}/public/${path}`;
    }
    return `data:image/png;base64,${v}`;
  }
  const arr = logo?.data;
  if (!Array.isArray(arr) || !arr.length) return null;
  let s = '';
  for (let i = 0; i < arr.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, arr.slice(i, i + 0x8000));
  }
  return `data:image/png;base64,${btoa(s)}`;
};

const getSubjectCount = (subjectSummary, student) => {
  const fromSummary = Number(subjectSummary?.SubSonkha || 0);
  if (fromSummary) return fromSummary;
  return Array.from({ length: 14 }).reduce((count, _, i) => {
    const slot = i + 1;
    return student?.[`Subject${slot}`] ||
      student?.[`SubVal${slot}`] != null ||
      student?.[`PassNumber${slot}`] != null
      ? slot
      : count;
  }, 0);
};

// কেরাতের নম্বর মোট ও গড়ে ধরা হয় না
const subjectTotal = (student, summary, count) =>
  Array.from({ length: count }).reduce(
    (t, _, i) => (summary?.[`KeratAction${i + 1}`] ? t : t + (Number(student?.[`SubVal${i + 1}`]) || 0)),
    0
  );

const subjectAverage = (student, summary, count) => {
  const divisor = Number(summary?.ForAverageSubsonkha || count || 0);
  return divisor ? (subjectTotal(student, summary, count) / divisor).toFixed(2) : '';
};

/* ---------------------------------------------------------------------------
   ফরমের ভিতরের লেখা — রঙ সব template.theme থেকে
--------------------------------------------------------------------------- */
const Tick = ({ on, color }) => (
  <span
    className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center text-[12px] leading-none"
    style={{ border: `1.5px solid ${color}`, borderRadius: 2, color }}
  >
    {on ? '✓' : ''}
  </span>
);

const DottedLine = ({ color, width = 110 }) => (
  <span
    className="inline-block align-bottom"
    style={{ width, borderBottom: `1px dotted ${color}`, height: 18, marginInlineStart: 4 }}
  />
);

/** একটা অংশ উপরে-নিচে সরানো — বাড়তি ফাঁকা জায়গা, ঋণাত্মক হলে উপরে টানে */
const Gap = ({ v }) => (v ? <div aria-hidden style={v > 0 ? { height: v } : { marginTop: v }} /> : null);

export const AdmissionFormBody = ({
  student = {},
  report = {},
  institution = {},
  logoSrc,
  residentials = [],
  theme: t,
  showHeader = true,
  setup = DEFAULT_SETUP,
}) => {
  const summary = report.subjectSummary || {};
  const count = getSubjectCount(summary, student);
  const left = Math.min(count, 6);
  const right = Math.max(count - 6, 0);
  const formSettings = report.formSettings || {};

  const box = {
    border: `1px solid ${t.accent}`,
    borderRadius: t.radius,
    background: t.boxBg,
  };
  const label = {
    border: `2px solid ${t.accent}`,
    background: t.labelBg,
    color: t.labelColor,
    borderRadius: t.radius ? 999 : 0,
  };
  const cell = { border: `1px solid ${t.accent}` };
  const th = {
    ...cell,
    background: t.tableHeadBg,
    '--afm-th-bg': t.tableHeadBg,
    color: t.tableHeadColor,
  };
  const tableStyle = { borderCollapse: 'collapse', '--afm-line': t.accent };

  // শিক্ষার্থীর তথ্য/ঠিকানার টেবিল — ব্যাকগ্রাউন্ড স্বচ্ছ, যাতে কাস্টম ছবি/প্যাডের
  // ডিজাইন টেবিলের নিচ দিয়ে দেখা যায়। শুধু বর্ডার আর বোল্ড লেবেল।
  const infoTint = 'transparent';
  const infoHeadTint = 'transparent';
  const infoTableStyle = { ...tableStyle, border: `1.5px solid ${t.accent}` };
  const infoCell = {
    ...cell,
    padding: '4px 10px',
    fontSize: 'var(--afm-info-sm)',
    lineHeight: 1.3,
    verticalAlign: 'middle',
  };
  const infoLabel = { ...infoCell, textAlign: 'left', background: infoTint, '--afm-th-bg': infoTint, color: t.text };
  const infoHead = { ...infoCell, textAlign: 'center', background: infoHeadTint, '--afm-th-bg': infoHeadTint, color: t.text };
  const infoValue = { ...infoCell, fontWeight: 500 };

  const subjectRow = (i) => (
    <tr key={i}>
      <td className="text-center text-[length:var(--afm-table)] px-1" style={cell}>{i + 1}</td>
      <td className="text-[length:var(--afm-table)] px-2" style={cell}>
        {summary[`Subject${i + 1}`] || student[`Subject${i + 1}`] || ''}
      </td>
      <td className="text-center text-[length:var(--afm-table)] px-1" style={cell}>
        {summary[`PassNumber${i + 1}`] ?? student[`PassNumber${i + 1}`] ?? ''}
      </td>
      <td className="text-center text-[length:var(--afm-table)] px-1" style={cell}>{student[`SubVal${i + 1}`] ?? ''}</td>
    </tr>
  );

  const tableHead = (
    <thead>
      <tr>
        {['ক্র:', 'কিতাবের নাম', 'পাশ নম্বর', 'প্রাপ্ত নম্বর'].map((h) => (
          <th key={h} className="p-1.5 text-center text-[length:var(--afm-table-head)] font-bold" style={th}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );

  const bandHeader = t.headerStyle === 'band';
  const showLogo = Boolean(logoSrc) && setup.showLogo;
  // হেডারের সব অংশ বন্ধ থাকলে খালি বাক্স বা দাগও থাকবে না
  const headerOn = showHeader && (setup.showLogo || setup.showName || setup.showAddress || setup.showPhone);

  return (
    <div
      style={{
        color: t.text,
        // লেখার মাপ — "ফরম সেটিং" থেকে
        '--afm-text': `${setup.textSize}px`,
        '--afm-info': `${setup.infoSize}px`,
        '--afm-info-sm': `${setup.infoSize - 2}px`,
        '--afm-info-xs': `${setup.infoSize - 4}px`,
        '--afm-table': `${setup.tableSize}px`,
        '--afm-table-head': `${setup.tableSize - 1}px`,
      }}
    >
      {/* ------------------------------------------------------- হেডার */}
      {headerOn ? (
        <div
          className={`relative text-center pb-2 mb-1 ${showLogo ? 'min-h-[92px]' : ''}`}
          style={
            bandHeader
              ? { background: t.bandBg, color: t.bandText, borderRadius: t.radius, padding: '12px 100px' }
              : { borderBottom: `2px solid ${t.accent}` }
          }
        >
          {showLogo ? (
            <img
              className="absolute h-[78px] w-[78px] object-contain"
              style={{
                left: bandHeader ? 12 : 0,
                top: bandHeader ? 8 : 0,
                background: bandHeader ? '#fff' : 'transparent',
                borderRadius: bandHeader ? 999 : 0,
                padding: bandHeader ? 4 : 0,
              }}
              src={logoSrc}
              alt=""
              // লোগো খুলতে না পারলে ভাঙা ছবির চিহ্ন না দেখিয়ে লুকিয়ে ফেলি
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : null}
          {setup.showName ? (
            <h1 className="font-bold leading-tight" style={{ color: t.nameColor, fontSize: setup.nameSize }}>
              {institution?.InstitutionName}
            </h1>
          ) : null}
          {setup.showAddress ? (
            <p className="my-[3px]" style={{ color: t.subColor, fontSize: setup.addressSize }}>{institution?.Address}</p>
          ) : null}
          {setup.showPhone ? (
            <p style={{ color: t.subColor, fontSize: setup.addressSize }}>{institution?.ContactNumber}</p>
          ) : null}
        </div>
      ) : null}

      {/* ------------------------------------------ বিগত / বর্তমান তথ্য */}
      <div className="pt-4">
        <Gap v={setup.gapInfo} />
        <div className="flex justify-between gap-[30px] items-center mb-5 flex-nowrap">
          <div className="w-full pt-5 px-3 pb-3 relative self-start" style={box}>
            <div className="absolute top-[1px] left-1/2 -translate-x-1/2 -translate-y-1/2" style={label}>
              <p className="text-[length:var(--afm-info-xs)] py-0.5 px-4 whitespace-nowrap">বিগত তথ্য</p>
            </div>
            <p className="text-[length:var(--afm-info-sm)] mt-1 mb-2">শ্রেণি/জামাত: {report.SubClass}</p>
            <p className="text-[length:var(--afm-info-sm)] mt-1 mb-2">শিক্ষাবর্ষ: {student.SessionName}</p>
            <p className="text-[length:var(--afm-info-sm)] mt-1">আইডি নং: {student.UserCode}</p>
          </div>

          <div
            className="px-4 py-1 mx-auto shrink-0"
            style={{
              border: `2px solid ${t.accent}`,
              background: t.titleBg,
              color: t.titleColor,
              borderRadius: t.radius,
              boxShadow: t.titleShadow ? `5px 5px 0 0 ${t.accent}` : 'none',
            }}
          >
            <p className="font-bold whitespace-nowrap" style={{ fontSize: setup.titleSize }}>ভর্তির ফরম</p>
          </div>

          <div className="w-full pt-5 px-3 pb-3 relative" style={box}>
            <div className="absolute top-[1px] left-1/2 -translate-x-1/2 -translate-y-1/2" style={label}>
              <p className="text-[length:var(--afm-info-xs)] py-0.5 px-4 whitespace-nowrap">বর্তমান তথ্য</p>
            </div>
            <p className="text-[length:var(--afm-info-sm)] mt-1">শ্রেণি/জামাত:</p>
            <p className="text-[length:var(--afm-info-sm)] mt-1">শিক্ষাবর্ষ:</p>
            <p className="text-[length:var(--afm-info-sm)] mt-1">আইডি নং:</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
              {(residentials || [])
                .filter((r) => r.RDID !== 4)
                .map((r) => (
                  <li key={r.RDID} className="text-[length:var(--afm-info-xs)] flex gap-[5px] items-center">
                    {r.ResidentialName}
                    <Tick on={student.ResidentialStatusId === r.RDID} color={t.accent} />
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* ---------------------------------------------- ফরম নং ইত্যাদি */}
        <div className="flex items-center justify-between">
          {['ফরম নং :', 'ভর্তি নং :'].map((txt) => (
            <div key={txt} className="flex items-center gap-2">
              <p className="text-[length:var(--afm-text)]">{txt}</p>
              <div className="h-[28px] w-[100px]" style={{ border: `1px solid ${t.accent}`, borderRadius: t.radius ? 4 : 0 }} />
            </div>
          ))}
          <div className="flex items-center gap-[16px]">
            {['সচ্ছল', 'এতিম', 'গরিব', 'অসহায়'].map((txt) => (
              <div key={txt} className="flex gap-1.5 items-center">
                <p className="text-[length:var(--afm-text)]">{txt}</p>
                <Tick color={t.accent} />
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------- আবেদনের লেখা */}
        <Gap v={setup.gapApply} />
        {formSettings.Description1 ? (
          <div
            className="text-[length:var(--afm-text)] mb-2 mt-3 leading-[1.765] editor_block"
            dangerouslySetInnerHTML={{ __html: String(formSettings.Description1) }}
          />
        ) : (
          <div className="mt-3" />
        )}

        {/* ---------------------------------------------- শিক্ষার্থীর তথ্য */}
        <Gap v={setup.gapStudent} />
        {/* বাঁয়ে তথ্যের টেবিল, ডানে স্থায়ী/অস্থায়ী ঠিকানার টেবিল — দুই টেবিল সমান উঁচু।
            লেবেলের ঘর <th>: SHEET_CSS এ td এর রঙ মুছে যায়, th এর রঙ --afm-th-bg থেকে আসে। */}
        <div className="flex gap-4 flex-nowrap items-stretch">
          <div className="w-[56%]">
            <table className="w-full h-full" style={infoTableStyle}>
              <tbody>
                {[
                  ['নাম', student.UserName],
                  ['পিতার নাম', student.FatherName],
                  ['মাতার নাম', student.MotherName],
                  ['জন্ম তারিখ', student.DateOfBirth],
                  ['NID/জন্ম নিবন্ধন', student.NIDNO],
                  ['অভিভাবকের মোবাইল', student.Mobile1],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row" className="w-[40%] font-bold whitespace-nowrap" style={infoLabel}>{k}</th>
                    <td style={infoValue}>{v ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="w-[44%]">
            <table className="w-full h-full" style={infoTableStyle}>
              <tbody>
                {[
                  {
                    head: 'স্থায়ী ঠিকানা',
                    vill: student.permanentVill,
                    post: student.permanentPost,
                    thana: student.permanentThana,
                    district: student.permanentDistrict,
                  },
                  {
                    head: 'অস্থায়ী ঠিকানা',
                    vill: student.TransientVill,
                    post: student.TransientPost,
                    thana: student.transientThana,
                    district: student.transientDistrict,
                  },
                ].flatMap((a) => [
                  <tr key={a.head}>
                    <th colSpan={2} className="font-bold text-center" style={infoHead}>{a.head}</th>
                  </tr>,
                  ...[
                    ['গ্রাম/মহল্লা', a.vill],
                    ['ডাক', a.post],
                    ['থানা', a.thana],
                    ['জেলা', a.district],
                  ].map(([k, v]) => (
                    <tr key={`${a.head}-${k}`}>
                      <th scope="row" className="w-[36%] font-bold whitespace-nowrap" style={infoLabel}>{k}</th>
                      <td style={infoValue}>{v ?? ''}</td>
                    </tr>
                  )),
                ])}
              </tbody>
            </table>
          </div>
        </div>

        {/* ---------------------------------------------- অভিভাবক */}
        <Gap v={setup.gapGuardian} />
        <div className="grid grid-cols-3 gap-y-[16px] mt-3">
          {['অভিভাবকের নাম:', 'সম্পর্ক:', 'স্বাক্ষর:', 'তালিমী মুরব্বীর নাম:', 'স্বাক্ষর:', 'তারিখ:'].map((txt, i) => (
            <p key={i} className="text-[length:var(--afm-text)] whitespace-nowrap">
              {txt}
              <DottedLine color={t.accent} width={i === 3 ? 70 : 110} />
            </p>
          ))}
        </div>

        {/* ---------------------------------------------- ফলাফল */}
        <Gap v={setup.gapResult} />
        <div className="text-center pt-4">
          <h3
            className="font-bold inline-block px-4 py-1.5"
            style={{
              fontSize: setup.titleSize - 2,
              border: `3px solid ${t.accent}`,
              borderRadius: t.radius,
              background: t.titleBg,
              color: t.titleColor,
            }}
          >
            {report.ExamName}
          </h3>
        </div>
        <div className="grid grid-cols-2 items-start pt-3 gap-5">
          <table className="w-full" style={tableStyle}>
            {tableHead}
            <tbody>{Array.from({ length: left }).map((_, i) => subjectRow(i))}</tbody>
          </table>
          <table className="w-full" style={tableStyle}>
            {tableHead}
            <tbody>{Array.from({ length: right }).map((_, i) => subjectRow(i + 6))}</tbody>
          </table>
        </div>
        <div className="grid grid-cols-4 pt-3">
          <p className="text-[length:var(--afm-text)] font-bold">সর্বমোট নম্বর : {subjectTotal(student, summary, count)}</p>
          <p className="text-[length:var(--afm-text)] font-bold">গড় নম্বর : {subjectAverage(student, summary, count)}</p>
          <p className="text-[length:var(--afm-text)] font-bold">বিভাগ : {student.Division ?? ''}</p>
          <p className="text-[length:var(--afm-text)] font-bold">মেধাস্থান : {student.Positions ?? ''}</p>
        </div>

        <div className="grid grid-cols-4 mt-4">
          <p className="text-[length:var(--afm-text)] col-span-3">যে বিভাগে/জামাতে ভর্তি হতে ইচ্ছুক :.......................................................</p>
          <p className="text-[length:var(--afm-text)]">স্বাক্ষর :.............</p>
        </div>
        <p className="text-[length:var(--afm-text)] mt-3">দারুল ইকামা/শ্রেণী শিক্ষকের মতামত :</p>

        <Gap v={setup.gapSign} />
        <div className="text-end mt-5">
          <p className="inline-block text-[length:var(--afm-text)]" style={{ borderTop: `2px solid ${t.accent}` }}>অভিভাবকের স্বাক্ষর</p>
        </div>

        {/* ---------------------------------------------- অফিসের অংশ */}
        <Gap v={setup.gapOffice} />
        <div className="text-center">
          <h3
            className="font-bold inline-block py-1 px-3"
            style={{
              fontSize: setup.titleSize - 3,
              border: `2px solid ${t.accent}`,
              borderRadius: t.radius || 4,
              background: t.labelBg,
              color: t.labelColor,
            }}
          >
            অফিসের অংশ
          </h3>
        </div>
        {formSettings.Description2 ? (
          <div
            className="mt-3 text-[length:var(--afm-text)] editor_block"
            dangerouslySetInnerHTML={{ __html: String(formSettings.Description2) }}
          />
        ) : null}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------------
   A4 পাতা — ব্যাকগ্রাউন্ড, ফ্রেম, মার্জিন আর auto-fit

   লেখা পাতার চেয়ে লম্বা হলে নিজে থেকেই ছোট হয়ে এক পাতায় আঁটে। ছোট
   করার সময় লেখার প্রস্থও সেই অনুপাতে বাড়ে, তাই পাশের মার্জিন ঠিক থাকে।
   template/zoom/তথ্য বদলালে fitKey দিয়ে আবার মাপা হয়।
--------------------------------------------------------------------------- */
export const AdmissionFormSheet = ({
  template,
  padImage,          // ক্লাসিক ডিজাইনে ফরম সেটিং এর প্যাড ছবি
  zoom = 100,
  fitKey = '',
  className = '',
  children,
}) => {
  const m = template.margins;
  const innerW = FORM_W - 2 * m.marginX;
  const innerH = FORM_H - m.marginTop - m.marginBottom;
  const z = Math.max(0.6, Math.min(1.3, (Number(zoom) || 100) / 100));

  const contentRef = useRef(null);

  // পাতায় আঁটে এমন সবচেয়ে বড় মাপটা সরাসরি DOM এ মেপে বের হয় (binary search),
  // তারপর তার উপর ব্যবহারকারীর zoom বসে — তাই ৯০% দিলে সবসময়ই ছোট দেখায়।
  // React state এ ধাপে ধাপে করা হয় না: বারবার re-render এ "Maximum update
  // depth" এসে পেজ ভেঙে যেত। width/transform তাই JSX এ নয়, এখানেই বসে।
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return undefined;
    const fit = () => {
      if (!el.offsetHeight) return;
      const fits = (s) => {
        el.style.width = `${innerW / s}px`;
        return el.offsetHeight * s <= innerH + 0.5;
      };
      let best = Math.max(1, z);
      if (!fits(best)) {
        let lo = 0.3;
        let hi = best;
        for (let i = 0; i < 9; i += 1) {
          const mid = (lo + hi) / 2;
          if (fits(mid)) lo = mid;
          else hi = mid;
        }
        best = lo;
      }
      const scale = z < 1 ? best * z : best;
      el.style.width = `${innerW / scale}px`;
      el.style.transform = `scale(${scale})`;
    };
    fit();
    // ফন্ট বা ছবি পরে লোড হলে উচ্চতা বদলায় — আবার মাপা
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [z, innerW, innerH, fitKey]);

  const t = template.theme;
  const bg = template.background;
  const bgSrc =
    bg?.src === 'pad'
      ? padImage
        ? `${API_URL}/public${padImage}`
        : ''
      : bg?.src || '';

  return (
    <div
      className={`afm-sheet relative overflow-hidden bg-white ${className}`}
      style={{ width: FORM_W, height: FORM_H }}
      dir="ltr"
    >
      <style>{SHEET_CSS}</style>
      {bgSrc ? (
        <img
          src={bgSrc}
          alt=""
          className={template.overlay ? PAPER_ONLY_CLASS : ''}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            opacity: bg.opacity ?? 1,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* নিজের প্যাডে ছাপা — প্যাডের জায়গাটা পর্দায় দেখাই, ছাপায় আসে না */}
      {[
        { h: template.padTop, side: { top: 0, borderBottom: '2px dashed #f59e0b' }, text: 'আপনার প্যাডের হেডারের জায়গা — ছাপা হবে না' },
        { h: template.padBottom, side: { bottom: 0, borderTop: '2px dashed #f59e0b' }, text: 'প্যাডের নিচের অংশ' },
      ]
        .filter((p) => p.h > 0)
        .map((p) => (
          <div
            key={p.text}
            className={`${PAPER_ONLY_CLASS} flex items-center justify-center overflow-hidden text-[18px] font-bold`}
            style={{ position: 'absolute', left: 0, right: 0, height: p.h, background: '#fffbeb', color: '#b45309', ...p.side }}
          >
            {p.h >= 26 ? p.text : ''}
          </div>
        ))}

      {t.frame !== 'none' ? (
        <div
          style={{
            position: 'absolute',
            inset: 14,
            border: `${t.frame === 'double' ? 5 : 2}px ${t.frame === 'double' ? 'double' : 'solid'} ${t.frameColor}`,
            borderRadius: t.radius ? t.radius + 4 : 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          left: m.marginX,
          top: m.marginTop,
          width: innerW,
          height: innerH,
        }}
      >
        <div
          ref={contentRef}
          style={{ transformOrigin: 'top left' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------------
   পর্দায় দেখানোর জন্য — পাতাটাকে বাক্সের প্রস্থে ছোট করে বসায়
   (ভিতরের মাপ-জোক বদলায় না, তাই যা দেখা যায় ছাপাতেও তাই)
--------------------------------------------------------------------------- */
export const ScaledBox = ({ width, children, className = '' }) => {
  const boxRef = useRef(null);
  const [w, setW] = useState(width || 0);

  useLayoutEffect(() => {
    if (width) return undefined;
    const el = boxRef.current;
    if (!el) return undefined;
    const measure = () => setW(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  const s = (width || w) / FORM_W || 0;

  return (
    <div ref={boxRef} className={`relative ${className}`} style={{ width: width || '100%', height: FORM_H * s }}>
      {s > 0 ? (
        <div
          className="absolute top-0 left-0"
          style={{ width: FORM_W, height: FORM_H, transform: `scale(${s})`, transformOrigin: 'top left' }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};

/* ---------------------------------------------------------------------------
   ছাপার পাতা — পর্দায় বাক্সের প্রস্থে ছোট করে দেখায় (ScaledBox এর মতো),
   আর ছাপার সময় CSS দিয়ে বাছাই করা কাগজের (A4/A5) মাপে বসে যায়।

   আলাদা লুকানো কপি থেকে ছাপা হয় না — লুকানো জিনিসের উচ্চতা মাপা যায় না,
   তাই "এক পাতায় আঁটানো" সেখানে কাজ করত না আর নিচের লেখা কেটে যেত।
   এখন পর্দায় যা মাপা ও দেখা হয়, হুবহু সেটাই ছাপা হয়।
--------------------------------------------------------------------------- */
export const PrintablePage = ({ paper, children, className = '' }) => {
  const boxRef = useRef(null);
  const [w, setW] = useState(0);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const measure = () => {
      if (el.clientWidth) setW(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const s = w / FORM_W || 0;

  return (
    <div
      ref={boxRef}
      className={`afm-page relative w-full overflow-hidden ${className}`}
      style={{
        height: FORM_H * s,
        '--afm-pw': `${paper.w}px`,
        '--afm-ph': `${paper.h}px`,
        '--afm-ps': paper.w / FORM_W,
      }}
    >
      {s > 0 ? (
        <div
          className="afm-page-inner absolute top-0 left-0"
          style={{ width: FORM_W, height: FORM_H, transform: `scale(${s})`, transformOrigin: 'top left' }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};

/** একটা টেমপ্লেটের পুরো ফরম (শিট + ভিতর) — থাম্বনেইল ও প্রিভিউতে সুবিধার জন্য */
export const AdmissionFormPage = ({
  template: rawTemplate,
  student,
  report,
  institution,
  logoSrc,
  residentials,
  setup = DEFAULT_SETUP,
  className,
}) => {
  const template = useMemo(() => applySetup(rawTemplate, setup), [rawTemplate, setup]);
  const fitKey = useMemo(
    () =>
      [
        template.id,
        student?.ID ?? student?.UserID ?? '',
        report?.formSettings?.Description1?.length ?? 0,
        report?.formSettings?.Description2?.length ?? 0,
        JSON.stringify(setup),
      ].join('|'),
    [template.id, student, report, setup]
  );

  return (
    <AdmissionFormSheet
      template={template}
      padImage={report?.formSettings?.ReportPadImage}
      zoom={setup.zoom}
      fitKey={fitKey}
      className={className}
    >
      <AdmissionFormBody
        student={student}
        report={report}
        institution={institution}
        logoSrc={logoSrc}
        residentials={residentials}
        theme={template.theme}
        showHeader={template.showHeader}
        setup={setup}
      />
    </AdmissionFormSheet>
  );
};

export default AdmissionFormPage;
