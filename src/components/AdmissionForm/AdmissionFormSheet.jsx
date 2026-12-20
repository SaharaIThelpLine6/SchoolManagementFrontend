import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FORM_H, FORM_W } from '../../Data/admissionFormTemplateConfig';

const API_URL = import.meta.env.VITE_SERVER_URL;

// ছাপা কাগজের উপর ছাপা হলে এই ক্লাসের অংশগুলো ছাপার সময় বাদ যায়
export const PAPER_ONLY_CLASS = 'afm-paper-only';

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

const subjectTotal = (student, count) =>
  Array.from({ length: count }).reduce((t, _, i) => t + (Number(student?.[`SubVal${i + 1}`]) || 0), 0);

const subjectAverage = (student, summary, count) => {
  const divisor = Number(summary?.ForAverageSubsonkha || count || 0);
  return divisor ? (subjectTotal(student, count) / divisor).toFixed(2) : '';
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

export const AdmissionFormBody = ({
  student = {},
  report = {},
  institution = {},
  logoSrc,
  residentials = [],
  theme: t,
  showHeader = true,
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
    color: t.tableHeadColor,
  };

  const subjectRow = (i) => (
    <tr key={i}>
      <td className="text-center text-[16px] px-1" style={cell}>{i + 1}</td>
      <td className="text-[16px] px-2" style={cell}>
        {summary[`Subject${i + 1}`] || student[`Subject${i + 1}`] || ''}
      </td>
      <td className="text-center text-[16px] px-1" style={cell}>
        {summary[`PassNumber${i + 1}`] ?? student[`PassNumber${i + 1}`] ?? ''}
      </td>
      <td className="text-center text-[16px] px-1" style={cell}>{student[`SubVal${i + 1}`] ?? ''}</td>
    </tr>
  );

  const tableHead = (
    <thead>
      <tr>
        {['ক্র:', 'কিতাবের নাম', 'পাশ নম্বর', 'প্রাপ্ত নম্বর'].map((h) => (
          <th key={h} className="p-1.5 text-center text-[15px] font-bold" style={th}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );

  const bandHeader = t.headerStyle === 'band';

  return (
    <div style={{ color: t.text }}>
      {/* ------------------------------------------------------- হেডার */}
      {showHeader ? (
        <div
          className="relative text-center min-h-[92px] pb-2 mb-1"
          style={
            bandHeader
              ? { background: t.bandBg, color: t.bandText, borderRadius: t.radius, padding: '12px 100px' }
              : { borderBottom: `2px solid ${t.accent}` }
          }
        >
          {logoSrc ? (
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
          <h1 className="text-[26px] font-bold leading-tight" style={{ color: t.nameColor }}>
            {institution?.InstitutionName}
          </h1>
          <p className="text-[15px] my-[3px]" style={{ color: t.subColor }}>{institution?.Address}</p>
          <p className="text-[15px]" style={{ color: t.subColor }}>{institution?.ContactNumber}</p>
        </div>
      ) : null}

      {/* ------------------------------------------ বিগত / বর্তমান তথ্য */}
      <div className="pt-4">
        <div className="flex justify-between gap-[30px] items-center mb-5 flex-nowrap">
          <div className="w-full pt-5 px-3 pb-3 relative self-start" style={box}>
            <div className="absolute top-[1px] left-1/2 -translate-x-1/2 -translate-y-1/2" style={label}>
              <p className="text-[13px] py-0.5 px-4 whitespace-nowrap">বিগত তথ্য</p>
            </div>
            <p className="text-[15px] mt-1 mb-2">শ্রেণি/জামাত: {report.SubClass}</p>
            <p className="text-[15px] mt-1 mb-2">শিক্ষাবর্ষ: {student.SessionName}</p>
            <p className="text-[15px] mt-1">আইডি নং: {student.UserCode}</p>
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
            <p className="text-[22px] font-bold whitespace-nowrap">ভর্তির ফরম</p>
          </div>

          <div className="w-full pt-5 px-3 pb-3 relative" style={box}>
            <div className="absolute top-[1px] left-1/2 -translate-x-1/2 -translate-y-1/2" style={label}>
              <p className="text-[13px] py-0.5 px-4 whitespace-nowrap">বর্তমান তথ্য</p>
            </div>
            <p className="text-[15px] mt-1">শ্রেণি/জামাত:</p>
            <p className="text-[15px] mt-1">শিক্ষাবর্ষ:</p>
            <p className="text-[15px] mt-1">আইডি নং:</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
              {(residentials || [])
                .filter((r) => r.RDID !== 4)
                .map((r) => (
                  <li key={r.RDID} className="text-[13px] flex gap-[5px] items-center">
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
              <p className="text-[17px]">{txt}</p>
              <div className="h-[28px] w-[100px]" style={{ border: `1px solid ${t.accent}`, borderRadius: t.radius ? 4 : 0 }} />
            </div>
          ))}
          <div className="flex items-center gap-[16px]">
            {['সচ্ছল', 'এতিম', 'গরিব', 'অসহায়'].map((txt) => (
              <div key={txt} className="flex gap-1.5 items-center">
                <p className="text-[17px]">{txt}</p>
                <Tick color={t.accent} />
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------- আবেদনের লেখা */}
        {formSettings.Description1 ? (
          <div
            className="text-[17px] mb-2 mt-3 leading-[30px] editor_block"
            dangerouslySetInnerHTML={{ __html: String(formSettings.Description1) }}
          />
        ) : (
          <div className="mt-3" />
        )}

        {/* ---------------------------------------------- শিক্ষার্থীর তথ্য */}
        <div className="flex gap-3 flex-nowrap font-bold">
          <div className="w-[45%] px-4 py-2" style={box}>
            {[
              ['নাম', student.UserName],
              ['পিতার নাম', student.FatherName],
              ['মাতার নাম', student.MotherName],
              ['জন্ম তারিখ', student.DateOfBirth],
              ['জন্ম নিবন্ধন নং', student.NIDNO],
              ['অভিভাবকের মোবাইল', student.Mobile1],
            ].map(([k, v]) => (
              <p key={k} className="text-[17px] leading-[20px] whitespace-nowrap mb-3">
                {k}: {v ?? ''}
              </p>
            ))}
          </div>
          <div className="w-[55%] px-4 py-2" style={box}>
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
            ].map((a, idx) => (
              <div key={a.head}>
                <div className={`text-center mb-2 ${idx ? 'mt-1' : ''}`} style={{ borderBottom: `2px solid ${t.accent}` }}>
                  <p className="text-[17px] mb-1" style={{ color: t.accent }}>{a.head}</p>
                </div>
                <div className="grid grid-cols-2">
                  <p className="text-[17px] mb-2">গ্রাম/মহল্লা: {a.vill ?? ''}</p>
                  <p className="text-[17px] mb-2">ডাক: {a.post ?? ''}</p>
                  <p className="text-[17px] mb-2">থানা: {a.thana ?? ''}</p>
                  <p className="text-[17px] mb-2">জেলা: {a.district ?? ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------- অভিভাবক */}
        <div className="grid grid-cols-3 gap-y-[16px] mt-3">
          {['অভিভাবকের নাম:', 'সম্পর্ক:', 'স্বাক্ষর:', 'তালিমী মুরব্বীর নাম:', 'স্বাক্ষর:', 'তারিখ:'].map((txt, i) => (
            <p key={i} className="text-[17px] whitespace-nowrap">
              {txt}
              <DottedLine color={t.accent} width={i === 3 ? 70 : 110} />
            </p>
          ))}
        </div>

        {/* ---------------------------------------------- ফলাফল */}
        <div className="text-center pt-4">
          <h3
            className="font-bold text-[20px] inline-block px-4 py-1.5"
            style={{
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
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            {tableHead}
            <tbody>{Array.from({ length: left }).map((_, i) => subjectRow(i))}</tbody>
          </table>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            {tableHead}
            <tbody>{Array.from({ length: right }).map((_, i) => subjectRow(i + 6))}</tbody>
          </table>
        </div>
        <div className="grid grid-cols-4 pt-3">
          <p className="text-[17px] font-bold">সর্বমোট নম্বর : {subjectTotal(student, count)}</p>
          <p className="text-[17px] font-bold">গড় নম্বর : {subjectAverage(student, summary, count)}</p>
          <p className="text-[17px] font-bold">বিভাগ : {student.Division ?? ''}</p>
          <p className="text-[17px] font-bold">মেধাস্থান : {student.Positions ?? ''}</p>
        </div>

        <div className="grid grid-cols-4 mt-4">
          <p className="text-[17px] col-span-3">যে বিভাগে/জামাতে ভর্তি হতে ইচ্ছুক :.......................................................</p>
          <p className="text-[17px]">স্বাক্ষর :.............</p>
        </div>
        <p className="text-[17px] mt-3">দারুল ইকামা/শ্রেণী শিক্ষকের মতামত :</p>

        <div className="text-end mt-5">
          <p className="inline-block text-[16px]" style={{ borderTop: `2px solid ${t.accent}` }}>অভিভাবকের স্বাক্ষর</p>
        </div>

        {/* ---------------------------------------------- অফিসের অংশ */}
        <div className="text-center">
          <h3
            className="text-[19px] font-bold inline-block py-1 px-3"
            style={{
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
            className="mt-3 text-[17px] editor_block"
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
   scale শুধু কমে (বাড়ে না), তাই মাপা-আঁকার কোনো দোলাচল হয় না;
   template/zoom/তথ্য বদলালে fitKey দিয়ে আবার শুরু থেকে মাপা হয়।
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
  const base = Math.max(0.5, Math.min(1.2, (Number(zoom) || 100) / 100));

  const [scale, setScale] = useState(base);
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    setScale(base);
  }, [base, innerW, innerH, fitKey]);

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return undefined;
    const check = () => {
      const h = el.offsetHeight;
      if (!h) return;
      setScale((s) => (h * s > innerH + 0.5 ? Math.max(0.35, (innerH / h) * 0.995) : s));
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [innerH, scale]);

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
          style={{
            width: innerW / scale,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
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
  template,
  student,
  report,
  institution,
  logoSrc,
  residentials,
  zoom,
  className,
}) => {
  const fitKey = useMemo(
    () => `${template.id}|${student?.ID ?? student?.UserID ?? ''}|${report?.formSettings?.Description1?.length ?? 0}|${report?.formSettings?.Description2?.length ?? 0}`,
    [template.id, student, report]
  );

  return (
    <AdmissionFormSheet
      template={template}
      padImage={report?.formSettings?.ReportPadImage}
      zoom={zoom}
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
      />
    </AdmissionFormSheet>
  );
};

export default AdmissionFormPage;
