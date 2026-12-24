// SalarySlipPrint.jsx — পেশাদার বেতন স্লিপ (Payslip) প্রিন্ট
// ─────────────────────────────────────────────────────────────────────
// • এক মাসের পেমেন্ট  -> শুধু ওই মাসের স্লিপ
// • একাধিক মাস       -> এক রশিদ নং = এক কাগজ: সব মাসের সারাংশ + খাতভিত্তিক বিবরণ একসাথে
// • লেখা এক কাগজে না ধরলে নিজে থেকে "ফ্লো মোড": ১ কপি, লেখা পরের পাতায় গড়িয়ে যায়
//   (একই রশিদ নং আলাদা আলাদা কাগজে ভাগ হয় না)
// • কাগজ/কপি/লেখার মাপ: বেতন রিপোর্টের "কাগজের সেটিংস" (localStorage: salaryReportSettings:slip)
//   ২ কপি = A4 এর অর্ধেকে শিক্ষকের কপি + অফিস কপি, মাঝে কাটার দাগ
// • অপেক্ষমাণ = "খসড়া — অনুমোদিত নয়" জলছাপ, বাতিল = "বাতিল" জলছাপ
// ─────────────────────────────────────────────────────────────────────
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  // ✅ স্বাক্ষর কাগজের (কপির) একদম নিচে: marginTop 'auto' — বাবা flex column, তাই বাকি ফাঁকা জায়গা উপরে যায়।
  // paddingTop: লেখা আর স্বাক্ষরের মাঝে অন্তত ২.৮em সই করার জায়গা থাকবেই।
  <div style={{ marginTop: 'auto', paddingTop: '2.8em', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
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
// ✅ এক রশিদ = এক পাতা: মাসভিত্তিক মোট প্রাপ্য / কর্তন / নিট সব এখানেই, তাই আলাদা স্লিপ ছাড়াই পুরো হিসাব
// ✅ খাতভিত্তিক বিবরণ: সারি = খাত, কলাম = মাস (+ মোট)।
// খাত যত বাড়ুক টেবিল নিচে বাড়ে, পাশে কাগজের বাইরে যায় না। ৬ মাসের বেশি হলে ৬ টা করে আলাদা টেবিল।
const MONTHS_PER_TABLE = 6;
const HeadMatrix = ({ months }) => {
  // সব মাসের খাত একসাথে (প্রথম যেভাবে এসেছে সেই ক্রমে), প্রাপ্য আগে, কর্তন পরে
  const heads = [];
  const seen = new Map();
  months.forEach((m) =>
    (m.Heads || []).forEach((h) => {
      const key = `${h.HeadType === 'EARNING' ? 'E' : 'D'}-${h.HeadID ?? h.HeadName}`;
      if (!seen.has(key)) {
        seen.set(key, true);
        heads.push({ key, HeadID: h.HeadID, HeadName: h.HeadName, isEarning: h.HeadType === 'EARNING' });
      }
    })
  );
  const amountOf = (m, hd) =>
    (m.Heads || []).find((h) => (h.HeadType === 'EARNING') === hd.isEarning && (h.HeadID ?? h.HeadName) === (hd.HeadID ?? hd.HeadName));
  const nonZero = (hd) => months.some((m) => n(amountOf(m, hd)?.Amount) !== 0);
  const earnings = heads.filter((hd) => hd.isEarning && nonZero(hd));
  const deductions = heads.filter((hd) => !hd.isEarning && nonZero(hd));

  const chunks = [];
  for (let i = 0; i < months.length; i += MONTHS_PER_TABLE) chunks.push(months.slice(i, i + MONTHS_PER_TABLE));
  const showTotal = chunks.length === 1 && months.length > 1; // সব মাস এক টেবিলে হলেই মোট কলাম

  const num = { ...cell, textAlign: 'right', whiteSpace: 'nowrap' };
  const sectionRow = (label, cols) => (
    <tr style={{ fontWeight: 700, background: '#f1f5f9', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
      <td style={cell} colSpan={cols}>{label}</td>
    </tr>
  );
  const headRow = (hd, list) => {
    const vals = list.map((m) => amountOf(m, hd));
    return (
      <tr key={hd.key}>
        <td style={{ ...cell, wordBreak: 'break-word' }}>{hd.HeadName}</td>
        {vals.map((v, i) => (
          <td key={list[i].MonthID} style={num}>
            {v && n(v.Amount) !== 0 ? taka(v.Amount) : '—'}
            {/* খাতের মন্তব্য (যেমন "১ম সাময়িক") — ছোট করে, দরকারে ভাঙবে */}
            {v?.Remarks && <div style={{ fontSize: '0.8em', whiteSpace: 'normal', wordBreak: 'break-word', textAlign: 'left' }}>{v.Remarks}</div>}
          </td>
        ))}
        {showTotal && <td style={{ ...num, fontWeight: 700 }}>{taka(months.reduce((a, m) => a + n(amountOf(m, hd)?.Amount), 0))}</td>}
      </tr>
    );
  };
  const totalRow = (label, key, list) => (
    <tr style={{ fontWeight: 700 }}>
      <td style={cell}>{label}</td>
      {list.map((m) => <td key={m.MonthID} style={num}>{taka(m[key])}</td>)}
      {showTotal && <td style={num}>{taka(months.reduce((a, m) => a + n(m[key]), 0))}</td>}
    </tr>
  );

  return chunks.map((list, ci) => {
    const cols = 1 + list.length + (showTotal ? 1 : 0);
    return (
      <table
        key={ci}
        style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', marginTop: '0.45em', fontSize: '0.82em' }}
      >
        <colgroup>
          <col style={{ width: '26%' }} />
          {list.map((m) => <col key={m.MonthID} />)}
          {showTotal && <col />}
        </colgroup>
        <thead>
          <tr style={{ fontWeight: 700, textAlign: 'center' }}>
            <td style={cell}>খাত</td>
            {list.map((m) => <td key={m.MonthID} style={{ ...cell, wordBreak: 'break-word' }}>{monthLabel(m)}</td>)}
            {showTotal && <td style={cell}>মোট</td>}
          </tr>
        </thead>
        <tbody>
          {sectionRow('প্রাপ্য খাত', cols)}
          {earnings.map((hd) => headRow(hd, list))}
          {totalRow('মোট প্রাপ্য', 'GrossAmount', list)}
          {deductions.length > 0 && (
            <>
              {sectionRow('কর্তন খাত', cols)}
              {deductions.map((hd) => headRow(hd, list))}
              {totalRow('মোট কর্তন', 'DeductionAmount', list)}
            </>
          )}
          {totalRow('নিট বেতন', 'NetAmount', list)}
        </tbody>
      </table>
    );
  });
};

const SummaryBody = ({ payment, teacher, months, institute, settings, copyLabel }) => {
  const detailMonths = months.filter((m) => m.HasSheet && Array.isArray(m.Heads) && m.Heads.length);
  const withSheet = months.filter((m) => m.HasSheet);
  const sum = (key) => withSheet.reduce((a, m) => a + n(m[key]), 0);
  const sumDue = withSheet.reduce((a, m) => a + Math.max(0, n(m.DueAmount)), 0);
  return (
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
            <td style={{ ...cell, width: '7%' }}>ক্র.</td>
            <td style={cell}>বেতনের মাস</td>
            <td style={cell}>মোট প্রাপ্য</td>
            <td style={cell}>মোট কর্তন</td>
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
              <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(m.GrossAmount) : '—'}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(m.DeductionAmount) : '—'}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(m.NetAmount) : '—'}</td>
              <td style={{ ...cell, textAlign: 'right', fontWeight: 700 }}>{taka(m.ThisPayment)}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{m.HasSheet ? taka(Math.max(0, n(m.DueAmount))) : '—'}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: 800 }}>
            <td style={{ ...cell, textAlign: 'center' }} colSpan={2}>মোট ({toBn(months.length)} মাস)</td>
            <td style={{ ...cell, textAlign: 'right' }}>{taka(sum('GrossAmount'))}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{taka(sum('DeductionAmount'))}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{taka(sum('NetAmount'))}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{taka(payment.totalAmount)}</td>
            <td style={{ ...cell, textAlign: 'right' }}>{taka(sumDue)}</td>
          </tr>
        </tbody>
      </table>
      <p style={{ marginTop: '0.35em', fontSize: '0.92em' }}>
        কথায়: <b>{payment.inWord || numberToBengaliWords(payment.totalAmount)}</b>
      </p>
      {/* ✅ খাতভিত্তিক বিবরণ — একই রশিদে সব মাস (আলাদা স্লিপ লাগে না), ভেঙে বাইরে যায় না */}
      {detailMonths.length > 0 && <HeadMatrix months={detailMonths} />}
      {payment.note && <p style={{ fontSize: '0.85em' }}>নোট: {payment.note}</p>}
      <Signatures payment={payment} />
    </>
  );
};

/* ───────────── মূল কম্পোনেন্ট ───────────── */
export const SalarySlipPrint = ({ payment: listPayment, teacher, onClose }) => {
  const paymentId = listPayment?.paymentId;
  const { data, isFetching, isError } = useGetPaymentBreakdownQuery(paymentId, { skip: !paymentId });
  const { data: institutionInfo } = useGetInstitutionInfoQuery();

  const [settings, setSettings] = useState(() => loadReportSettings(SLIP_REPORT.id));
  const [settingsOpen, setSettingsOpen] = useState(false);
  // ✅ ফ্লো মোড: লেখা নির্দিষ্ট কাগজে না ধরলে true — ১ কপি, পরের পাতায় গড়িয়ে যায়
  const [flow, setFlow] = useState(false);
  const pagesRef = useRef(null);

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

  // পেমেন্ট / সেটিংস / ডাটা বদলালে আবার নির্দিষ্ট মাপে চেষ্টা (বড় কাগজে হয়তো ধরে যাবে)
  useEffect(() => {
    setFlow(false);
  }, [paymentId, settings, months]);

  // লেখা কপির বাক্সের বাইরে গেলে (কাটা পড়ছে) -> ফ্লো মোড
  useLayoutEffect(() => {
    if (flow) return undefined;
    let cancelled = false;
    const check = () => {
      if (cancelled || !pagesRef.current) return;
      const boxes = pagesRef.current.querySelectorAll('[data-copybox]');
      if ([...boxes].some((b) => b.scrollHeight > b.clientHeight + 2)) setFlow(true);
    };
    check();
    // ফন্ট লোডের পর উচ্চতা বদলায়, তাই আবার মাপা
    document.fonts?.ready?.then(check);
    return () => {
      cancelled = true;
    };
  });

  if (!listPayment) return null;

  const state = stateOf(payment);
  const isMulti = months.length > 1;
  // ফ্লো মোডে ১ কপি — অর্ধেক কাগজে না ধরলে দুই কপি পাশাপাশি রাখা সম্ভব নয়
  const copies = flow ? 1 : Number(settings.slipCopies ?? 2) === 1 ? 1 : 2;
  const fontSize = clamp(settings.fontSize, FONT_MIN, FONT_MAX);
  const { w, h } = paperSizeMm(settings.paper, settings.orientation);
  const margin = Number(settings.marginMm) || 0;
  // ১ মিমি কম: পুরো মাপে রাউন্ডিংয়ের জন্য খালি পাতা চলে আসে
  const innerH = h - 1 - margin * 2;
  const gapMm = 6; // দুই কপির মাঝে কাটার দাগের জায়গা
  const copyH = copies === 2 ? (innerH - gapMm) / 2 : innerH;

  // কোন কোন কাগজ ছাপা হবে
  // ✅ এক রশিদ নং = একটাই কাগজ: একাধিক মাস হলে সারাংশ + খাতভিত্তিক বিবরণ একসাথে
  const docs = [];
  if (isMulti) docs.push({ key: 'summary', kind: 'summary' });
  else if (months[0]) docs.push({ key: `m-${months[0].MonthID}`, kind: 'month', month: months[0] });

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
      data-copybox
      style={
        flow
          ? { position: 'relative', display: 'flex', flexDirection: 'column' } // উচ্চতা লেখা অনুযায়ী
          : { position: 'relative', height: `${copyH}mm`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }
      }
    >
      <Watermark state={state} logo={institute.logo} settings={settings} />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1 }}>{renderBody(doc, copyLabel)}</div>
    </div>
  );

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
            /* ✅ ফ্লো মোড: প্রতিটি পাতায় মার্জিন @page থেকে, সারি/স্বাক্ষর মাঝখানে ভাঙবে না, শিরোনাম প্রতি পাতায় */
            ${flow ? `
            @page { size: ${w}mm ${h}mm; margin: ${margin}mm; }
            .slip-page { width: auto !important; min-height: 0 !important; padding: 0 !important; }
            ` : ''}
            .slip-page tr { break-inside: avoid; page-break-inside: avoid; }
            .slip-page thead { display: table-header-group; }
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
              {settings.paper} · {copies === 2 ? 'প্রতি পাতায় ২ কপি (শিক্ষক + অফিস)' : 'প্রতি পাতায় ১ কপি'}
              {isMulti && ` · ${toBn(months.length)} মাস একই রশিদে`}
              {flow && <span className="ml-1 text-amber-700">· লেখা বেশি, তাই ১ কপি — দরকার হলে পরের পাতায় যাবে</span>}
            </p>
          </div>
          {/* ✅ সেটিংস: আইকন বোতাম */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="কাগজের সেটিংস"
            aria-label="কাগজের সেটিংস"
            className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span className="hidden sm:inline">সেটিংস</span>
          </button>
          <button
            type="button"
            onClick={() => {
              // ফন্ট লোড হওয়ার আগে প্রিন্ট দিলে অন্য ফন্টে ছাপা হয়, তাই আগে লোড নিশ্চিত
              const print = () => window.print();
              if (document.fonts?.load) document.fonts.load("12px 'SlipSolaimanLipi'").then(print, print);
              else print();
            }}
            disabled={isFetching || docs.length === 0 || state === 'PENDING'}
            title={state === 'PENDING' ? 'অনুমোদনের পর প্রিন্ট করা যাবে' : 'প্রিন্ট করুন'}
            className="h-9 px-4 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" rx="1" />
              <path d="M18 12h.01" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-9 px-3
    text-xs font-semibold text-slate-600
    bg-white border border-slate-300 rounded-lg
    hover:bg-slate-100 hover:text-slate-800 hover:border-slate-400
    hover:shadow-sm hover:-translate-y-0.5
    active:scale-95
    transition-all duration-200 ease-out"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            <span>বন্ধ করুন</span>
          </button>
        </div>

      </div>

      {/* কাগজ */}
      {isFetching && !months.length ? (
        <p className="print:hidden py-20 text-center text-sm text-white">লোড হচ্ছে...</p>
      ) : isError ? (
        <p className="print:hidden py-20 text-center text-sm text-red-200">স্লিপের তথ্য আনতে সমস্যা হয়েছে</p>
      ) : docs.length === 0 ? (
        <p className="print:hidden py-20 text-center text-sm text-white">ছাপার জন্য অন্তত একটি পাতা বাছাই করুন</p>
      ) : (
        <div ref={pagesRef} className="slip-print-area py-6 print:py-0">
          {docs.map((doc) => (
            <div
              key={doc.key}
              className="slip-page mx-auto mb-6 bg-white shadow-xl"
              style={{
                width: `${w}mm`, padding: `${margin}mm`, boxSizing: 'border-box',
                fontSize: `${fontSize}px`, color: '#000',
                // ফ্লো মোডে উচ্চতা লেখা অনুযায়ী (প্রিন্টে পরের পাতায় গড়ায়), নইলে ঠিক এক কাগজ
                ...(flow ? { minHeight: `${h - 1}mm` } : { height: `${h - 1}mm`, overflow: 'hidden' }),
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
