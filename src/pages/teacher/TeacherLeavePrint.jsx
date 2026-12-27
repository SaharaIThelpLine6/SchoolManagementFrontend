// TeacherLeavePrint.jsx: শিক্ষকের গেইটপাশ / ছুটির অনুমতিপত্র ও ছুটির রিপোর্ট ছাপা
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import SalaryReportSettingsModal from './SalaryReportSettingsModal';
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC } from './paperUi';
import { bnTime, leaveDays, leavePeriod } from './TeacherLeaveModals';
import { bnDate, bufferToDataUrl, loadReportSettings, paperSizeMm, toBn, todayIso } from '../../Data/salaryReportConfig';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import { useGetLeaveTeachersQuery, useGetTeacherLeavesQuery } from '../../features/teachers/teacherLeaveSlice';

const barBtn = 'h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50';
const barInput = 'h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';
const minutesOf = (hhmm) => { const [h, m] = String(hhmm || '0:0').split(':').map(Number); return h * 60 + m; };
const bnDuration = (min) => [Math.floor(min / 60) && `${toBn(Math.floor(min / 60))} ঘণ্টা`, min % 60 && `${toBn(min % 60)} মিনিট`].filter(Boolean).join(' ');

const GATE_PASS = { id: 'teacher-gatepass', name: 'গেইটপাশ', title: 'গেইটপাশ' };
const LEAVE_PAPER = { id: 'teacher-leave', name: 'ছুটির অনুমতিপত্র', title: 'ছুটির অনুমতিপত্র' };
const REPORT = { id: 'teacher-leave-report', name: 'শিক্ষকদের ছুটির রিপোর্ট', title: 'শিক্ষকদের ছুটির রিপোর্ট' };

/* ---------- প্রিন্ট সেটিং: তিন কাগজের আলাদা সেটিংস ---------- */
export const LeavePrintSettings = ({ onClose }) => {
  const [paper, setPaper] = useState(GATE_PASS);
  const [settings, setSettings] = useState(() => loadReportSettings(GATE_PASS.id));
  const choose = (next) => {
    setPaper(next);
    setSettings(loadReportSettings(next.id));
  };
  return createPortal(
    <SalaryReportSettingsModal
      open
      onClose={onClose}
      report={paper}
      settings={settings}
      onApply={setSettings}
      picker={
        <div className="flex flex-wrap gap-2" role="group" aria-label="কোন কাগজের সেটিংস">
          {[GATE_PASS, LEAVE_PAPER, REPORT].map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === paper.id}
              onClick={() => choose(x)}
              className={`h-10 rounded-lg border px-4 text-sm font-semibold ${x.id === paper.id ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {x.name}
            </button>
          ))}
        </div>
      }
    />,
    document.body
  );
};
LeavePrintSettings.propTypes = { onClose: PropTypes.func.isRequired };

/* ---------- পুরো পর্দার ছাপার জানালা ---------- */
// body তে portal: ছাপার সময় ড্যাশবোর্ড পুরো বাদ যায়, খালি পাতা আসে না
const PrintOverlay = ({ report, controls, canPrint, onClose, children }) => {
  const [settings, setSettings] = useState(() => loadReportSettings(report.id));
  const [showSettings, setShowSettings] = useState(false);
  const { data: info } = useGetInstitutionInfoQuery();
  const institute = useMemo(
    () => ({
      name: info?.InstitutionName || '',
      address: info?.Address || '',
      mobile1: info?.ContactNumber || '',
      mobile2: info?.SMSMobile || '',
      logo: bufferToDataUrl(info?.Logo),
    }),
    [info]
  );
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !showSettings && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSettings, onClose]);
  const { w, h } = paperSizeMm(settings.paper, settings.orientation);

  return createPortal(
    <div className="leave-print fixed inset-0 z-[900] overflow-y-auto bg-slate-200" role="dialog" aria-modal="true" aria-label={report.name}>
      <style>
        {`
          @media print {
            @page { size: ${w}mm ${h}mm; margin: ${Number(settings.marginMm) || 0}mm; }
            html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; background: #fff !important; }
            body > *:not(.leave-print) { display: none !important; }
            .leave-print { position: static !important; overflow: visible !important; background: none !important; }
            .leave-print .salary-paper-wrap { display: block !important; }
            .leave-print .salary-paper { width: auto !important; min-height: 0 !important; padding: 0 !important; }
            .leave-print thead { display: table-header-group; }
            .leave-print tr, .leave-copy { break-inside: avoid; }
          }
        `}
      </style>
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white shadow-sm print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2.5">
          <p className="mr-auto text-sm font-bold text-slate-900">{report.name}</p>
          {controls}
          <button type="button" className={barBtn} onClick={() => setShowSettings(true)}>কাগজের সেটিংস</button>
          <button type="button" className="h-9 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50" disabled={!canPrint || !info} onClick={() => window.print()}>প্রিন্ট</button>
          <button type="button" className={barBtn} onClick={onClose}>বন্ধ করুন</button>
        </div>
      </div>
      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0">{children({ settings, institute, title: report.title })}</div>
      <SalaryReportSettingsModal open={showSettings} onClose={() => setShowSettings(false)} report={report} settings={settings} onApply={setSettings} />
    </div>,
    document.body
  );
};
PrintOverlay.propTypes = {
  report: PropTypes.object.isRequired,
  controls: PropTypes.node,
  canPrint: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.func.isRequired,
};

/* ---------- গেইটপাশ / ছুটির অনুমতিপত্র ---------- */
const PassCopy = ({ row, institute, settings, title, label, minHeight }) => {
  const info = [
    ['নাম', row.UserName],
    [row.IsGatePass ? 'গেইটপাশ নং' : 'ছুটি নং', toBn(row.LeaveID)],
    ['কোড', toBn(row.UserCode)],
    ['ছুটির ধরন', row.TypeName || ''],
  ].filter(([, v]) => v);
  const cells = row.IsGatePass
    ? [['তারিখ', bnDate(row.FromDate)], ['বের হবেন', bnTime(row.FromTime)], ['ফিরবেন', bnTime(row.ToTime)], ['মোট সময়', bnDuration(minutesOf(row.ToTime) - minutesOf(row.FromTime))]]
    : [['কবে থেকে', bnDate(row.FromDate)], ['কবে পর্যন্ত', bnDate(row.ToDate)], ['মোট', `${toBn(row.Days)} দিন`]];
  const phones = [institute.mobile1, institute.mobile2].filter(Boolean).join(', ');
  return (
    <div className="leave-copy relative flex flex-col border border-black" style={{ minHeight, padding: '1em 1.2em' }}>
      {settings.showLogo && settings.showWatermark && institute.logo && (
        <img
          src={institute.logo}
          alt=""
          className="leave-watermark pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 print:block"
          style={{ maxWidth: '45%', maxHeight: '60%', opacity: 0.06, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
        />
      )}
      <div className="flex items-center gap-2">
        <div style={{ width: '4.4em' }}>
          {settings.showLogo && institute.logo && <img src={institute.logo} alt="" style={{ width: '4.2em', height: '4.2em', objectFit: 'contain' }} />}
        </div>
        <div className="flex-1 text-center">
          <p className="font-bold leading-tight" style={{ fontSize: '1.55em' }}>{institute.name}</p>
          {institute.address && <p>{institute.address}</p>}
          {phones && <p>{toBn(phones)}</p>}
        </div>
        <p className="self-start text-right font-semibold" style={{ width: '4.4em', whiteSpace: 'nowrap', direction: 'rtl', fontSize: '0.9em' }}>{label}</p>
      </div>
      <p className="mx-auto my-2 border border-black px-4 py-0.5 font-bold" style={{ fontSize: '1.2em' }}>{settings.title?.trim() || title}</p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1">
        {info.map(([k, v]) => <p key={k}>{k}: <b className="break-words">{v}</b></p>)}
      </div>
      <table className="mt-3 w-full border-collapse">
        <thead><tr>{cells.map(([k]) => <th key={k} className={th}>{k}</th>)}</tr></thead>
        <tbody><tr>{cells.map(([k, v]) => <td key={k} className={`${tdC} font-semibold`}>{v}</td>)}</tr></tbody>
      </table>
      <p className="mt-3 whitespace-pre-wrap break-words">কারণ: {row.Reason}</p>
      {row.DecisionNote && <p className="mt-1 break-words">মন্তব্য: {row.DecisionNote}</p>}
      <div className="mt-auto flex items-end justify-between gap-8 text-center" style={{ paddingTop: '3.2em' }}>
        <p className="border-t border-black px-4 pt-1">শিক্ষকের স্বাক্ষর</p>
        <div>
          {row.DecidedByName && <p>{row.DecidedByName}</p>}
          <p className="border-t border-black px-4 pt-1">অনুমোদনকারী{row.DecidedAt ? `, ${bnDate(row.DecidedAt)}` : ''}</p>
        </div>
      </div>
    </div>
  );
};
PassCopy.propTypes = {
  row: PropTypes.object.isRequired,
  institute: PropTypes.object.isRequired,
  settings: PropTypes.object.isRequired,
  title: PropTypes.string,
  label: PropTypes.string,
  minHeight: PropTypes.string,
};

export const LeavePassPrint = ({ row, onClose }) => (
    <PrintOverlay report={row.IsGatePass ? GATE_PASS : LEAVE_PAPER} canPrint onClose={onClose}>
      {({ settings, ...rest }) => {
        const { w, h } = paperSizeMm(settings.paper, settings.orientation);
        const margin = Number(settings.marginMm) || 0;
        const two = Number(settings.slipCopies) !== 1;
        // দুই কপি এক পাতায়: মাঝে ১০ মিমি কাটার জায়গা, ২ মিমি কম রাখা যাতে খালি পাতা না আসে
        const minHeight = two ? `${(h - margin * 2 - 12) / 2}mm` : undefined;
        return (
          <div className="salary-paper-wrap flex justify-center py-4 print:py-0">
            <div className="salary-paper shrink-0 bg-white shadow-md print:shadow-none" style={{ width: `${w}mm`, minHeight: `${h - 1}mm`, padding: `${margin}mm`, fontSize: `${settings.fontSize}px`, color: '#000', boxSizing: 'border-box' }}>
              <PassCopy row={row} settings={settings} {...rest} label={two ? 'শিক্ষকের কপি' : ''} minHeight={minHeight} />
              {two && (
                <>
                  <div className="flex items-center" style={{ height: '10mm' }}><div className="flex-1 border-t border-dashed border-black" /></div>
                  <PassCopy row={row} settings={settings} {...rest} label="অফিস কপি" minHeight={minHeight} />
                </>
              )}
            </div>
          </div>
        );
      }}
    </PrintOverlay>
);
LeavePassPrint.propTypes = { row: PropTypes.object.isRequired, onClose: PropTypes.func.isRequired };

/* ---------- ছুটির রিপোর্ট (শুধু অনুমোদিত) ---------- */
const byCode = (a, b) => String(a.UserCode ?? '').localeCompare(String(b.UserCode ?? ''), 'en', { numeric: true }) || a.UserID - b.UserID;

const SummaryTable = ({ rows }) => {
  const teachers = [...rows.reduce((map, r) => {
    const t = map.get(r.UserID) ?? { UserID: r.UserID, UserCode: r.UserCode, UserName: r.UserName, times: 0, days: 0, types: new Map(), passes: 0, minutes: 0 };
    if (r.IsGatePass) {
      t.passes += 1;
      t.minutes += minutesOf(r.ToTime) - minutesOf(r.FromTime);
    } else {
      const type = r.TypeName || 'ধরন ছাড়া';
      t.times += 1;
      t.days += r.inRange;
      t.types.set(type, (t.types.get(type) ?? 0) + r.inRange);
    }
    return map.set(r.UserID, t);
  }, new Map()).values()].sort(byCode);
  const sum = (key) => teachers.reduce((a, t) => a + t[key], 0);
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>{['ক্রমিক', 'কোড', 'নাম', 'কতবার ছুটি', 'মোট দিন', 'কোন ধরনে কত দিন', 'গেইটপাশ', 'গেইটপাশের সময়'].map((x) => <th key={x} className={th}>{x}</th>)}</tr>
      </thead>
      <tbody>
        {teachers.length === 0 ? <EmptyRow colSpan={8} text="এই সময়ে কোনো অনুমোদিত ছুটি নেই" /> : (
          <>
            {teachers.map((t, i) => (
              <tr key={t.UserID}>
                <td className={tdC}>{toBn(i + 1)}</td>
                <td className={tdC}>{toBn(t.UserCode)}</td>
                <td className={td}>{t.UserName}</td>
                <td className={tdC}>{toBn(t.times)}</td>
                <td className={`${tdC} font-bold`}>{toBn(t.days)}</td>
                <td className={td}>{[...t.types].map(([k, n]) => `${k} ${toBn(n)}`).join(', ')}</td>
                <td className={tdC}>{toBn(t.passes)}</td>
                <td className={tdC}>{bnDuration(t.minutes)}</td>
              </tr>
            ))}
            <tr className="font-bold">
              <td className={`${td} text-right`} colSpan={3}>মোট</td>
              <td className={tdC}>{toBn(sum('times'))}</td>
              <td className={tdC}>{toBn(sum('days'))}</td>
              <td className={td} />
              <td className={tdC}>{toBn(sum('passes'))}</td>
              <td className={tdC}>{bnDuration(sum('minutes'))}</td>
            </tr>
          </>
        )}
      </tbody>
    </table>
  );
};
SummaryTable.propTypes = { rows: PropTypes.array.isRequired };

const DetailTable = ({ rows, single }) => {
  const list = [...rows].sort((a, b) => (single ? 0 : byCode(a, b)) || a.FromDate.localeCompare(b.FromDate) || a.LeaveID - b.LeaveID);
  const heads = ['ক্রমিক', ...(single ? [] : ['কোড', 'নাম']), 'সময়', 'দিন', 'ধরন', 'কারণ', 'অনুমোদনকারী'];
  return (
    <table className="w-full border-collapse">
      <thead><tr>{heads.map((x) => <th key={x} className={th}>{x}</th>)}</tr></thead>
      <tbody>
        {list.length === 0 ? <EmptyRow colSpan={heads.length} text="এই সময়ে কোনো অনুমোদিত ছুটি নেই" /> : (
          <>
            {list.map((r, i) => (
              <tr key={r.LeaveID}>
                <td className={tdC}>{toBn(i + 1)}</td>
                {!single && <td className={tdC}>{toBn(r.UserCode)}</td>}
                {!single && <td className={td}>{r.UserName}</td>}
                <td className={td}>{leavePeriod(r)}</td>
                <td className={tdC}>{r.IsGatePass ? 'গেইটপাশ' : toBn(r.inRange)}</td>
                <td className={td}>{r.TypeName || ''}</td>
                <td className={`${td} break-words`}>{r.Reason}</td>
                <td className={td}>{r.DecidedByName || ''}</td>
              </tr>
            ))}
            <tr className="font-bold">
              <td className={`${td} text-right`} colSpan={single ? 2 : 4}>মোট</td>
              <td className={tdC}>{toBn(list.reduce((a, r) => a + r.inRange, 0))}</td>
              <td className={td} colSpan={3} />
            </tr>
          </>
        )}
      </tbody>
    </table>
  );
};
DetailTable.propTypes = { rows: PropTypes.array.isRequired, single: PropTypes.bool };

export const LeaveReport = ({ onClose }) => {
  const year = todayIso().slice(0, 4);
  const [from, setFrom] = useState(`${year}-01-01`);
  const [to, setTo] = useState(`${year}-12-31`);
  const [kind, setKind] = useState('summary');
  const [userId, setUserId] = useState('');
  const badRange = Boolean(from && to && from > to);
  const { data, error, isFetching } = useGetTeacherLeavesQuery(
    { status: 'APPROVED', ...(from && { from }), ...(to && { to }) },
    { skip: badRange, refetchOnMountOrArgChange: true }
  );
  const { data: teacherRes } = useGetLeaveTeachersQuery();
  // ছুটি সময়ের বাইরে গড়ালে শুধু এই সময়ের দিনগুলো গোনা হয়
  const rows = useMemo(
    () =>
      (data?.data ?? [])
        .filter((r) => !userId || Number(r.UserID) === Number(userId))
        .map((r) => ({ ...r, inRange: r.IsGatePass ? 0 : leaveDays(from && r.FromDate < from ? from : r.FromDate, to && r.ToDate > to ? to : r.ToDate) })),
    [data, userId, from, to]
  );
  const teacher = (teacherRes?.data ?? []).find((t) => Number(t.UserID) === Number(userId));
  const message = badRange ? 'শুরুর তারিখ শেষ তারিখের পরে হতে পারবে না' : error ? error?.data?.error || 'তথ্য আনতে সমস্যা হয়েছে' : isFetching ? 'তথ্য আনা হচ্ছে…' : '';

  return (
    <PrintOverlay
      report={REPORT}
      canPrint={!message}
      onClose={onClose}
      controls={
        <>
          <select aria-label="রিপোর্টের ধরন" className={barInput} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="summary">সংক্ষিপ্ত (শিক্ষক অনুযায়ী)</option>
            <option value="detail">বিস্তারিত তালিকা</option>
          </select>
          <select aria-label="শিক্ষক" className={`${barInput} max-w-[200px]`} value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">সব শিক্ষক</option>
            {(teacherRes?.data ?? []).map((t) => <option key={t.UserID} value={t.UserID}>{t.UserName} ({toBn(t.UserCode ?? '')})</option>)}
          </select>
          <input type="date" aria-label="কবে থেকে" className={barInput} value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" aria-label="কবে পর্যন্ত" className={barInput} value={to} onChange={(e) => setTo(e.target.value)} />
        </>
      }
    >
      {({ settings, institute, title }) =>
        message ? (
          <p className={`py-24 text-center text-sm ${badRange || error ? 'text-rose-700' : 'text-slate-600'}`}>{message}</p>
        ) : (
          <PaperFrame
            settings={settings}
            institute={institute}
            title={title}
            subMeta={
              <>
                <span>{from ? bnDate(from) : 'শুরু'} থেকে {to ? bnDate(to) : 'সব'}</span>
                {teacher && <span>{teacher.UserName}, কোড {toBn(teacher.UserCode ?? '')}</span>}
                <span>প্রিন্ট: {bnDate(todayIso())}</span>
              </>
            }
          >
            {kind === 'summary' ? <SummaryTable rows={rows} /> : <DetailTable rows={rows} single={Boolean(teacher)} />}
          </PaperFrame>
        )
      }
    </PrintOverlay>
  );
};
LeaveReport.propTypes = { onClose: PropTypes.func.isRequired };
