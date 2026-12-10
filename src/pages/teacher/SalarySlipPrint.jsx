// SalarySlipPrint.jsx — পেশাদার বেতন স্লিপ (Payslip) প্রিন্ট
// ─────────────────────────────────────────────────────────────────────
// • এক মাসের পেমেন্ট  -> শুধু ওই মাসের স্লিপ
// • একাধিক মাস       -> প্রথমে সংক্ষিপ্ত রশিদ, তারপর প্রতি মাসের আলাদা স্লিপ
//                       (প্রিন্টের আগে কোনগুলো ছাপবে বাছাই করা যায়)
// • কাগজ/কপি/লেখার মাপ: বেতন রিপোর্টের "কাগজের সেটিংস" (localStorage: salaryReportSettings:slip)
//   ২ কপি = A4 এর অর্ধেকে শিক্ষকের কপি + অফিস কপি, মাঝে কাটার দাগ
// • অপেক্ষমাণ = "খসড়া — অনুমোদিত নয়" জলছাপ, বাতিল = "বাতিল" জলছাপ
// ─────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import SalaryReportSettingsModal from './SalaryReportSettingsModal';
import { mapPayment } from '../../helper/salaryMappers';
import { LABELS } from '../../helper/labels';
import { getMonthNameBn, numberToBengaliWords } from '../../utils/format';
import { useGetPaymentBreakdownQuery } from '../../features/teachers/teachersSlice';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import {
  FONT_MAX,
  FONT_MIN,
  bnDate,
  bufferToDataUrl,
  clamp,
  loadReportSettings,
  paperSizeMm,
  toBn,
  todayIso,
} from '../../Data/salaryReportConfig';

export const SLIP_REPORT = { id: 'slip', name: 'বেতন স্লিপ (পেমেন্ট রশিদ)', title: 'বেতন স্লিপ' };

const n = (v) => Number(v) || 0;
// ১,২০,০০০ (বাংলা অঙ্ক, ভারতীয় কমা, দশমিক থাকলে দুই ঘর)
const taka = (v) => {
  const x = Math.round(n(v) * 100) / 100;
  return `৳ ${toBn(x.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 }))}`;
};
const monthLabel = (m) => `${(m.MonthValue && getMonthNameBn(Number(m.MonthValue))) || m.MonthName || ''} ${m.YearValue ? toBn(m.YearValue) : ''}`.trim();
const stateOf = (p) => (p?.isReversed ? 'REVERSED' : p?.status === 'PENDING' ? 'PENDING' : 'APPROVED');

/* ───────────── ছোট অংশ ───────────── */
const cell = { border: '1px solid #000', padding: '0.25em 0.45em' };

const Watermark = ({ state, logo, settings }) => (
  <>
    {logo && settings.showLogo && settings.showWatermark && (
      <img
        src={logo}
        alt=""
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          maxWidth: '45%', maxHeight: '60%', opacity: 0.05, pointerEvents: 'none',
          WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact',
        }}
      />
    )}
    {state !== 'APPROVED' && (
      <div
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%) rotate(-24deg)',
          fontSize: '2.3em', fontWeight: 800, whiteSpace: 'nowrap', pointerEvents: 'none',
          color: state === 'REVERSED' ? 'rgba(220,38,38,0.16)' : 'rgba(217,119,6,0.16)',
          border: `0.12em solid ${state === 'REVERSED' ? 'rgba(220,38,38,0.16)' : 'rgba(217,119,6,0.16)'}`,
          padding: '0.05em 0.4em', borderRadius: '0.2em',
          WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact',
        }}
      >
        {state === 'REVERSED' ? 'বাতিল' : 'খসড়া — অনুমোদিত নয়'}
      </div>
    )}
  </>
);

const SlipHeader = ({ institute, settings, title, copyLabel }) => {
  const mobiles = [institute.mobile1, institute.mobile2].filter(Boolean).join(' # ');
  return (
    <div style={{ position: 'relative' }}>
      {copyLabel && (
        <span
          style={{
            position: 'absolute', right: 0, top: 0, fontSize: '0.78em', fontWeight: 700,
            border: '1px solid #000', borderRadius: '1em', padding: '0.05em 0.7em',
          }}
        >
          {copyLabel}
        </span>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6em' }}>
        <div style={{ width: '3.6em', flexShrink: 0 }}>
          {institute.logo && settings.showLogo && (
            <img src={institute.logo} alt="" style={{ width: '3.4em', height: '3.4em', objectFit: 'contain' }} />
          )}
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '1.45em', fontWeight: 800, lineHeight: 1.15 }}>{institute.name}</div>
          {institute.address && <div style={{ fontSize: '0.88em' }}>{institute.address}</div>}
          {mobiles && <div style={{ fontSize: '0.8em' }}>{mobiles}</div>}
        </div>
        <div style={{ width: '3.6em', flexShrink: 0 }} />
      </div>
      <div style={{ textAlign: 'center', marginTop: '0.35em' }}>
        <span style={{ display: 'inline-block', border: '1.5px solid #000', padding: '0.1em 1.1em', fontWeight: 800, fontSize: '1.05em' }}>
          {settings.title?.trim() || title}
        </span>
      </div>
    </div>
  );
};

const MetaGrid = ({ rows }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '1.2em', rowGap: '0.15em', margin: '0.55em 0', fontSize: '0.95em' }}>
    {rows.map(([label, value], i) => (
      <div key={i} style={{ display: 'flex', gap: '0.4em', minWidth: 0 }}>
        <span style={{ whiteSpace: 'nowrap', color: '#333' }}>{label}:</span>
        <b style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{value || '—'}</b>
      </div>
    ))}
  </div>
);

const Signatures = ({ payment }) => (
  // স্বাক্ষর লেখার পরেই (নিচে ঠেলে দিলে মাঝে বড় ফাঁকা জায়গা থাকত); সই করার জন্য ২.৮em জায়গা
  <div style={{ marginTop: '2.8em' }}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5em', textAlign: 'center', fontSize: '0.88em' }}>
      <div><div style={{ borderTop: '1px solid #000', paddingTop: '0.2em' }}>গ্রহীতার স্বাক্ষর</div></div>
      <div><div style={{ borderTop: '1px solid #000', paddingTop: '0.2em' }}>হিসাবরক্ষক</div></div>
      <div>
        {/* অনুমোদিত হলে অনুমোদনকারীর নাম লাইনের উপরে */}
        {payment.approvedByName && <div style={{ fontSize: '0.85em', marginBottom: '0.1em' }}>{payment.approvedByName}</div>}
        <div style={{ borderTop: '1px solid #000', paddingTop: '0.2em' }}>অনুমোদনকারী</div>
      </div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5em', fontSize: '0.72em', color: '#444' }}>
      <span>তৈরি: {payment.createdByName || '—'}{payment.approvedAt ? ` · অনুমোদন: ${bnDate(payment.approvedAt)}` : ''}</span>
      <span>প্রিন্ট: {bnDate(todayIso())} · কম্পিউটারে তৈরি</span>
    </div>
  </div>
);

/* ───────────── এক মাসের স্লিপ ───────────── */
const MonthSlipBody = ({ payment, teacher, month: m, institute, settings, copyLabel, isReversed }) => {
  const earnings = m.Heads.filter((h) => h.HeadType === 'EARNING' && n(h.Amount) !== 0);
  const deductions = m.Heads.filter((h) => h.HeadType !== 'EARNING' && n(h.Amount) !== 0);
  const rows = Math.max(earnings.length, deductions.length, 1);
  // বাতিল পেমেন্টের টাকা ব্যাকএন্ডের যোগফলে নেই, তাই "অন্য রশিদে" হিসাবে বাদ দিই না
  const othersPaid = Math.max(0, n(m.ApprovedPaid) + n(m.PendingPaid) - (isReversed ? 0 : n(m.ThisPayment)));
  const headName = (h) => (
    <>
      {h.HeadName}
      {h.Remarks && <span style={{ fontSize: '0.85em' }}> ({h.Remarks})</span>}
    </>
  );

  return (
    <>
      <SlipHeader institute={institute} settings={settings} title={SLIP_REPORT.title} copyLabel={copyLabel} />
      <MetaGrid
        rows={[
          ['রশিদ নং', payment.receiptNo],
          ['তারিখ', bnDate(payment.paymentDate)],
          ['নাম', payment.userName || teacher?.name],
          ['কোড', toBn(payment.userCode || teacher?.userCode || '')],
          ['পদবি', teacher?.designation],
          ['বেতনের মাস', monthLabel(m)],
          ['অ্যাকাউন্ট', payment.slName ? `${payment.slName}${payment.glName ? ` (${payment.glName})` : ''}` : ''],
          ['শিটের অবস্থা', m.HasSheet ? (m.SheetStatus === 'FINAL' ? 'চূড়ান্ত' : 'খসড়া') : 'শিট নেই'],
        ]}
      />

      {m.HasSheet ? (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95em' }}>
          <thead>
            <tr style={{ fontWeight: 700, textAlign: 'center' }}>
              <td style={cell}>প্রাপ্য খাত</td>
              <td style={{ ...cell, width: '18%' }}>টাকা</td>
              <td style={cell}>কর্তন খাত</td>
              <td style={{ ...cell, width: '18%' }}>টাকা</td>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, i) => {
              const e = earnings[i];
              const d = deductions[i];
              return (
                <tr key={i}>
                  <td style={cell}>{e ? headName(e) : ''}</td>
                  <td style={{ ...cell, textAlign: 'right' }}>{e ? taka(e.Amount) : ''}</td>
                  <td style={cell}>{d ? headName(d) : i === 0 ? '—' : ''}</td>
                  <td style={{ ...cell, textAlign: 'right' }}>{d ? taka(d.Amount) : ''}</td>
                </tr>
              );
            })}
            <tr style={{ fontWeight: 700 }}>
              <td style={cell}>মোট প্রাপ্য</td>
              <td style={{ ...cell, textAlign: 'right' }}>{taka(m.GrossAmount)}</td>
              <td style={cell}>মোট কর্তন</td>
              <td style={{ ...cell, textAlign: 'right' }}>{taka(m.DeductionAmount)}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p style={{ ...cell, textAlign: 'center' }}>এই মাসের বেতনশীট পাওয়া যায়নি</p>
      )}

      {/* হিসাবের সারাংশ */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.45em', textAlign: 'center', fontSize: '0.95em' }}>
        <tbody>
          <tr style={{ fontWeight: 700 }}>
            <td style={cell}>নিট বেতন</td>
            <td style={cell}>অন্য রশিদে পরিশোধ</td>
            <td style={{ ...cell, background: '#f1f5f9', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>এই রশিদে পরিশোধ</td>
            <td style={cell}>বাকি</td>
          </tr>
          <tr>
            <td style={cell}>{taka(m.NetAmount)}</td>
            <td style={cell}>{taka(othersPaid)}</td>
            <td style={{ ...cell, fontWeight: 800, fontSize: '1.1em', background: '#f1f5f9', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
              {taka(m.ThisPayment)}
            </td>
            <td style={cell}>{taka(Math.max(0, n(m.DueAmount)))}</td>
          </tr>
        </tbody>
      </table>
      <p style={{ marginTop: '0.35em', fontSize: '0.92em' }}>
        কথায়: <b>{numberToBengaliWords(n(m.ThisPayment))}</b>
      </p>
      {payment.note && <p style={{ fontSize: '0.85em' }}>নোট: {payment.note}</p>}

      <Signatures payment={payment} />
    </>
  );
};

/* ───────────── একাধিক মাসের সংক্ষিপ্ত রশিদ ───────────── */
const SummaryBody = ({ payment, teacher, months, institute, settings, copyLabel }) => (
  <>
    <SlipHeader institute={institute} settings={settings} title="বেতন পরিশোধ রশিদ" copyLabel={copyLabel} />
    <MetaGrid
      rows={[
        ['রশিদ নং', payment.receiptNo],
        ['তারিখ', bnDate(payment.paymentDate)],
        ['নাম', payment.userName || teacher?.name],
        ['কোড', toBn(payment.userCode || teacher?.userCode || '')],
        ['পদবি', teacher?.designation],
        ['অ্যাকাউন্ট', payment.slName ? `${payment.slName}${payment.glName ? ` (${payment.glName})` : ''}` : ''],
      ]}
    />
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95em' }}>
      <thead>
        <tr style={{ fontWeight: 700, textAlign: 'center' }}>
          <td style={{ ...cell, width: '8%' }}>ক্র.</td>
          <td style={cell}>বেতনের মাস</td>
          <td style={cell}>নিট বেতন</td>
          <td style={cell}>এই রশিদে পরিশোধ</td>
          <td style={cell}>বাকি</td>
        </tr>
      </thead>
      <tbody>
        {months.map((m, i) => (
          <tr key={m.MonthID}>
            <td style={{ ...cell, textAlign: 'center' }}>{toBn(i + 1)}</td>
            <td style={cell}>{monthLabel(m)}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(m.NetAmount) : '—'}</td>
            <td style={{ ...cell, textAlign: 'right', fontWeight: 700 }}>{taka(m.ThisPayment)}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(Math.max(0, n(m.DueAmount))) : '—'}</td>
          </tr>
        ))}
        <tr style={{ fontWeight: 800 }}>
          <td style={{ ...cell, textAlign: 'center' }} colSpan={3}>মোট ({toBn(months.length)} মাস)</td>
          <td style={{ ...cell, textAlign: 'right' }}>{taka(payment.totalAmount)}</td>
          <td style={cell} />
        </tr>
      </tbody>
    </table>
    <p style={{ marginTop: '0.35em', fontSize: '0.92em' }}>
      কথায়: <b>{payment.inWord || numberToBengaliWords(payment.totalAmount)}</b>
    </p>
    <p style={{ fontSize: '0.8em', color: '#333' }}>প্রতি মাসের খাতভিত্তিক হিসাব সংযুক্ত বেতন স্লিপে দেখুন।</p>
    {payment.note && <p style={{ fontSize: '0.85em' }}>নোট: {payment.note}</p>}
    <Signatures payment={payment} />
  </>
);

/* ───────────── মূল কম্পোনেন্ট ───────────── */
export const SalarySlipPrint = ({ payment: listPayment, teacher, onClose }) => {
  const paymentId = listPayment?.paymentId;
  const { data, isFetching, isError } = useGetPaymentBreakdownQuery(paymentId, { skip: !paymentId });
  const { data: institutionInfo } = useGetInstitutionInfoQuery();

  const [settings, setSettings] = useState(() => loadReportSettings(SLIP_REPORT.id));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(true);
  const [hiddenMonths, setHiddenMonths] = useState(() => new Set()); // প্রিন্ট থেকে বাদ দেওয়া মাস

  // নতুন পেমেন্ট খুললে বাছাই আগের অবস্থায়
  useEffect(() => {
    setShowSummary(true);
    setHiddenMonths(new Set());
  }, [paymentId]);

  // Esc = বন্ধ (সেটিংস মডাল খোলা থাকলে সেটাই আগে বন্ধ হবে)
  useEffect(() => {
    if (!paymentId) return undefined;
    const onKey = (e) => e.key === 'Escape' && !settingsOpen && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paymentId, settingsOpen, onClose]);

  const institute = useMemo(
    () => ({
      name: institutionInfo?.InstitutionName || LABELS.app.schoolName,
      address: institutionInfo?.Address || LABELS.app.schoolAddress || '',
      mobile1: institutionInfo?.ContactNumber || '',
      mobile2: institutionInfo?.SMSMobile || '',
      logo: bufferToDataUrl(institutionInfo?.Logo),
    }),
    [institutionInfo]
  );

  // ব্রেকডাউনের পেমেন্ট সবচেয়ে নতুন (নাম/অনুমোদন সহ); না এলে তালিকার ডাটা
  const payment = useMemo(
    () => (data?.data?.payment ? mapPayment(data.data.payment) : listPayment),
    [data, listPayment]
  );
  const months = useMemo(() => data?.data?.months ?? [], [data]);

  if (!listPayment) return null;

  const state = stateOf(payment);
  const isMulti = months.length > 1;
  const copies = Number(settings.slipCopies ?? 2) === 1 ? 1 : 2;
  const fontSize = clamp(settings.fontSize, FONT_MIN, FONT_MAX);
  const { w, h } = paperSizeMm(settings.paper, settings.orientation);
  const margin = Number(settings.marginMm) || 0;
  // ১ মিমি কম: পুরো মাপে রাউন্ডিংয়ের জন্য খালি পাতা চলে আসে
  const innerH = h - 1 - margin * 2;
  const gapMm = 6; // দুই কপির মাঝে কাটার দাগের জায়গা
  const copyH = copies === 2 ? (innerH - gapMm) / 2 : innerH;

  // কোন কোন কাগজ ছাপা হবে
  const docs = [];
  if (isMulti && showSummary) docs.push({ key: 'summary', kind: 'summary' });
  for (const m of months) if (!hiddenMonths.has(m.MonthID)) docs.push({ key: `m-${m.MonthID}`, kind: 'month', month: m });

  const renderBody = (doc, copyLabel) =>
    doc.kind === 'summary' ? (
      <SummaryBody payment={payment} teacher={teacher} months={months} institute={institute} settings={settings} copyLabel={copyLabel} />
    ) : (
      <MonthSlipBody
        payment={payment}
        teacher={teacher}
        month={doc.month}
        institute={institute}
        settings={settings}
        copyLabel={copyLabel}
        isReversed={state === 'REVERSED'}
      />
    );

  const copyBox = (doc, copyLabel) => (
    <div
      style={{
        position: 'relative', height: `${copyH}mm`, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      }}
    >
      <Watermark state={state} logo={institute.logo} settings={settings} />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1 }}>{renderBody(doc, copyLabel)}</div>
    </div>
  );

  const toggleMonth = (id) =>
    setHiddenMonths((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // ✅ body-তে portal: ড্যাশবোর্ডের স্ক্রল/overflow কন্টেইনারের বাইরে, প্রিন্টে কাটা পড়ে না
  return createPortal(
    <div className="slip-overlay fixed inset-0 z-[900] overflow-y-auto bg-slate-700/80">
      <style>
        {`
          /* ✅ স্লিপের ফন্ট: SolaimanLipi (public/SolaimanLipi.ttf) — unicode-range নেই,
             তাই ইংরেজি অক্ষর/সংখ্যাও একই ফন্টে আসে */
          @font-face {
            font-family: 'SlipSolaimanLipi';
            src: url('/SolaimanLipi.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }
          .slip-page, .slip-page * { font-family: 'SlipSolaimanLipi', 'SolaimanLipiNormal', 'SolaimanLipi', sans-serif !important; }
          @media print {
            @page { size: ${w}mm ${h}mm; margin: 0; }
            /* ✅ স্লিপ body-র সরাসরি সন্তান (portal), তাই বাকি সব display:none —
               visibility:hidden দিলে ড্যাশবোর্ডের জায়গা থেকে যায়: পাতা কাটা পড়ে, খালি পাতা আসে */
            html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; background: #fff !important; }
            body > *:not(.slip-overlay) { display: none !important; }
            .slip-overlay { position: static !important; inset: auto !important; overflow: visible !important; background: none !important; height: auto !important; }
            .slip-print-area { padding: 0 !important; }
            .slip-page { margin: 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; }
            .slip-page:last-child { break-after: auto; page-break-after: auto; }
          }
        `}
      </style>

      {/* টুলবার (প্রিন্টে লুকানো) */}
      <div className="print:hidden sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="mx-auto max-w-5xl px-4 py-2.5 flex flex-wrap items-center gap-2">
          <div className="min-w-0 mr-auto">
            <p className="text-sm font-bold text-slate-900">
              বেতন স্লিপ · {payment.receiptNo}
              {state === 'PENDING' && <span className="ml-2 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">অপেক্ষমাণ</span>}
              {state === 'REVERSED' && <span className="ml-2 text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-full px-2 py-0.5">বাতিল</span>}
            </p>
            <p className="text-[11px] text-slate-500">
              {settings.paper} · {copies === 2 ? 'প্রতি পাতায় ২ কপি (শিক্ষক + অফিস)' : 'প্রতি পাতায় ১ কপি'} · {toBn(docs.length)} পাতা
            </p>
          </div>
          <button type="button" onClick={() => setSettingsOpen(true)} className="h-9 px-3 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100">
            কাগজের সেটিংস
          </button>
          <button
            type="button"
            onClick={() => {
              // ফন্ট লোড হওয়ার আগে প্রিন্ট দিলে অন্য ফন্টে ছাপা হয়, তাই আগে লোড নিশ্চিত
              const print = () => window.print();
              if (document.fonts?.load) document.fonts.load("12px 'SlipSolaimanLipi'").then(print, print);
              else print();
            }}
            disabled={isFetching || docs.length === 0}
            className="h-9 px-4 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-50"
          >
            প্রিন্ট করুন
          </button>
          <button type="button" onClick={onClose} className="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            বন্ধ করুন
          </button>
        </div>

        {/* একাধিক মাস: কী কী ছাপবে */}
        {isMulti && (
          <div className="mx-auto max-w-5xl px-4 pb-2.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 mr-1">ছাপবে:</span>
            <label className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 cursor-pointer">
              <input type="checkbox" checked={showSummary} onChange={(e) => setShowSummary(e.target.checked)} className="h-3.5 w-3.5 accent-violet-600" />
              সংক্ষিপ্ত রশিদ
            </label>
            {months.map((m) => (
              <label key={m.MonthID} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 cursor-pointer">
                <input type="checkbox" checked={!hiddenMonths.has(m.MonthID)} onChange={() => toggleMonth(m.MonthID)} className="h-3.5 w-3.5 accent-violet-600" />
                {monthLabel(m)}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* কাগজ */}
      {isFetching && !months.length ? (
        <p className="print:hidden py-20 text-center text-sm text-white">লোড হচ্ছে...</p>
      ) : isError ? (
        <p className="print:hidden py-20 text-center text-sm text-red-200">স্লিপের তথ্য আনতে সমস্যা হয়েছে</p>
      ) : docs.length === 0 ? (
        <p className="print:hidden py-20 text-center text-sm text-white">ছাপার জন্য অন্তত একটি পাতা বাছাই করুন</p>
      ) : (
        <div className="slip-print-area py-6 print:py-0">
          {docs.map((doc) => (
            <div
              key={doc.key}
              className="slip-page mx-auto mb-6 bg-white shadow-xl"
              style={{
                width: `${w}mm`, height: `${h - 1}mm`, padding: `${margin}mm`, boxSizing: 'border-box',
                fontSize: `${fontSize}px`, color: '#000', overflow: 'hidden',
              }}
            >
              {copyBox(doc, copies === 2 ? 'শিক্ষকের কপি' : '')}
              {copies === 2 && (
                <>
                  {/* কাটার দাগ */}
                  <div style={{ height: `${gapMm}mm`, display: 'flex', alignItems: 'center', gap: '0.5em', fontSize: '0.75em', color: '#555' }}>
                    <span>✂</span>
                    <div style={{ flex: 1, borderTop: '1px dashed #777' }} />
                  </div>
                  {copyBox(doc, 'অফিস কপি')}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <SalaryReportSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        report={SLIP_REPORT}
        settings={settings}
        onApply={setSettings}
      />
    </div>,
    document.body
  );
};

export default SalarySlipPrint;
