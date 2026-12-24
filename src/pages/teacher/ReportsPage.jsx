// ReportsPage.jsx: বেতন রিপোর্ট (১ থেকে ১৫ নং)
// ExamReportList এর মতোই: রিপোর্ট বাছাই, ফিল্টার, সেটিংস মডাল, প্রিন্ট
import { useCallback, useEffect, useMemo, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { TeacherSelect } from './TeacherSelect';
import { SalaryYearSelect } from './SalaryYearSelect';
import { LABELS } from '../../helper/labels';
import { mapTeacher } from '../../helper/salaryMappers';
import {
  useGetTeachersQuery,
  useGetMonthsQuery,
  useGetSalaryReportTeacherListQuery,
  useGetSalaryReportMonthSheetQuery,
  useGetSalaryReportTeacherYearQuery,
  useGetSalaryReportTeacherPaymentsQuery,
  useGetSalaryReportDailyPaymentsQuery,
  useGetSalaryReportAbsenceCutQuery,
  useGetPfSummaryQuery,
  useGetPfLedgerQuery,
  useGetLoanSummaryQuery,
  useGetLoanLedgerQuery,
  useGetIncrementsQuery,
} from '../../features/teachers/teachersSlice';
// ⚠ useGetInstitutionInfoQuery যেই ফাইলে আছে সেখান থেকে ইমপোর্ট করো
import { useGetInstitutionInfoQuery, useGetResidentialQuery } from '../../features/settings/settingsQuerySlice';
import SalaryReportSettingsModal from './SalaryReportSettingsModal';
import MonthlyRegisterPaper from './MonthlyRegisterPaper';
import PersonalRegisterPaper from './PersonalRegisterPaper';
import MonthlySummaryPaper from './MonthlySummaryPaper';
import TeacherListPaper from './TeacherListPaper';
import TeacherPaymentPaper from './TeacherPaymentPaper';
import SignatureSheetPaper from './SignatureSheetPaper';
import AttendanceBookPaper from './AttendanceBookPaper';
import DailyPaymentPaper from './DailyPaymentPaper';
import AbsenceCutPaper from './AbsenceCutPaper';
import { PfLedgerPaper, PfSummaryPaper } from './PfPapers';
import { LoanLedgerPaper, LoanSummaryPaper } from './LoanPapers';
import { IncrementPaper } from './IncrementPaper';
import {
  SALARY_REPORTS,
  READY_REPORTS,
  FONT_MIN,
  FONT_MAX,
  ZOOM_MIN,
  ZOOM_MAX,
  FALLBACK_STATUS_OPTIONS,
  STATUS_ALL,
  clamp,
  loadReportSettings,
  matchStatus,
  normalizeReportTeacher,
  paperSizeMm,
  bufferToDataUrl,
  statusOfOption,
  toBn,
  todayIso,
  monthStartIso,
} from '../../Data/salaryReportConfig';

const inputCls =
  'w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600';
const labelCls = 'block text-xs font-medium text-slate-600 mb-1';
const stepBtn =
  'h-10 w-10 shrink-0 rounded-lg border border-slate-300 bg-white text-lg font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed';

// RTK query এর উত্তর { success, data } বা সরাসরি data — দুইটাই সামলাই
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

export const ReportsPage = () => {
  const [reportId, setReportId] = useState(8);
  const report = SALARY_REPORTS.find((r) => r.id === Number(reportId));
  const has = (f) => report.filters.includes(f);

  // ফিল্টার
  const [yearId, setYearId] = useState(null);
  const [monthId, setMonthId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [fromDate, setFromDate] = useState(monthStartIso());
  const [toDate, setToDate] = useState(todayIso());
  const [statusId, setStatusId] = useState('');

  // কাগজের সেটিংস (প্রতিটা রিপোর্টের নিজের), মডাল থেকে বদলায়
  const [settings, setSettings] = useState(() => loadReportSettings(8));
  const [showSettings, setShowSettings] = useState(false);

  // পর্দায় দেখার জুম (প্রিন্টে কোনো প্রভাব নেই, সেভও হয় না)
  const [previewZoom, setPreviewZoom] = useState(100);

  useEffect(() => {
    setSettings(loadReportSettings(reportId));
  }, [reportId]);

  // প্রতিষ্ঠানের তথ্য: নাম, ঠিকানা, মোবাইল ১, মোবাইল ২, লোগো
  const { data: institutionInfo } = useGetInstitutionInfoQuery();
  const institute = useMemo(
    () => ({
      name: institutionInfo?.InstitutionName || LABELS.app.schoolName,
      address: institutionInfo?.Address || '',
      mobile1: institutionInfo?.ContactNumber || '',
      mobile2: institutionInfo?.SMSMobile || '',
      logo: bufferToDataUrl(institutionInfo?.Logo),
    }),
    [institutionInfo]
  );

  /* ---------- একটিভ / ইনএকটিভ / উভয় (residentialData থেকে) ---------- */
  const { data: residentialData } = useGetResidentialQuery();
  const statusOptions = useMemo(() => {
    const list = Array.isArray(residentialData) ? residentialData : unwrap(residentialData) ?? [];
    if (!Array.isArray(list) || !list.length) return FALLBACK_STATUS_OPTIONS;
    return list.map((o) => ({
      id: String(o.RDID),
      label: o.ResidentialName,
      status: statusOfOption(o.ResidentialName),
    }));
  }, [residentialData]);

  // প্রথমবার পুরনো সফটওয়্যারের মতো "উভয়" বাছাই থাকবে
  useEffect(() => {
    if (statusId && statusOptions.some((o) => o.id === statusId)) return;
    const both = statusOptions.find((o) => o.status === STATUS_ALL) || statusOptions[0];
    if (both) setStatusId(both.id);
  }, [statusOptions, statusId]);

  const status = statusOptions.find((o) => o.id === statusId)?.status ?? STATUS_ALL;

  /* ---------- শিক্ষক ---------- */
  // ড্রপডাউনের জন্য আগের হালকা তালিকা
  const { data: teachersRes } = useGetTeachersQuery();
  const selectTeachers = useMemo(() => (teachersRes?.data ?? []).map(mapTeacher), [teachersRes]);

  // রিপোর্টের জন্য পূর্ণ তালিকা (পদবী ক্রমে সাজানো, active/inactive, পিতা/মাতা/ছবি সহ)
  const { data: teacherListRes, isFetching: teacherListLoading } = useGetSalaryReportTeacherListQuery();
  const reportTeachers = useMemo(
    () => (unwrap(teacherListRes) ?? []).map(normalizeReportTeacher),
    [teacherListRes]
  );
  const teacherMap = useMemo(() => new Map(reportTeachers.map((t) => [t.userId, t])), [reportTeachers]);

  // পদবীর ক্রম ধরে শিটের সারি সাজাতে; তালিকায় না থাকলে শেষে
  const orderMap = useMemo(() => new Map(reportTeachers.map((t, i) => [t.userId, i])), [reportTeachers]);
  const orderOf = useCallback((uid) => orderMap.get(Number(uid)) ?? 1e6 + Number(uid || 0), [orderMap]);

  const filteredTeachers = useMemo(
    () => reportTeachers.filter((t) => matchStatus(t, status)),
    [reportTeachers, status]
  );

  const selectedTeacher = teacherMap.get(Number(teacherId)) ?? null;

  /* ---------- মাস ---------- */
  const { data: monthData } = useGetMonthsQuery();
  const monthOptions = useMemo(
    () => (monthData?.data ?? []).filter((m) => !yearId || Number(m.YearID) === Number(yearId)),
    [monthData, yearId]
  );

  const changeYear = (v) => {
    setYearId(v);
    setMonthId(''); // অন্য বছরের মাস রয়ে গেলে ভুল শিট আসত
  };

  /* ---------- রিপোর্ট ডাটা (যেটা দরকার শুধু সেটাই আনে) ---------- */
  const rid = Number(reportId);

  const monthSheetQ = useGetSalaryReportMonthSheetQuery(
    [1, 3].includes(rid) && yearId && monthId ? { YearID: yearId, MonthID: monthId } : skipToken
  );
  const teacherYearQ = useGetSalaryReportTeacherYearQuery(
    rid === 2 && yearId && teacherId ? { UserID: teacherId, YearID: yearId } : skipToken
  );
  const teacherPaymentsQ = useGetSalaryReportTeacherPaymentsQuery(
    rid === 5 && yearId && teacherId ? { UserID: teacherId, YearID: yearId } : skipToken
  );
  const dailyQ = useGetSalaryReportDailyPaymentsQuery(
    rid === 8 ? { From: fromDate || undefined, To: toDate || undefined } : skipToken
  );
  const absenceQ = useGetSalaryReportAbsenceCutQuery(
    rid === 9 && yearId && monthId ? { YearID: yearId, MonthID: monthId } : skipToken
  );
  const pfSummaryQ = useGetPfSummaryQuery(rid === 10 ? undefined : skipToken);
  const pfLedgerQ = useGetPfLedgerQuery(rid === 11 && teacherId ? { UserID: teacherId } : skipToken);
  const loanSummaryQ = useGetLoanSummaryQuery(rid === 12 ? undefined : skipToken);
  const loanLedgerQ = useGetLoanLedgerQuery(rid === 13 && teacherId ? { UserID: teacherId } : skipToken);
  const incrementsQ = useGetIncrementsQuery(
    rid === 14
      ? { ...(fromDate && { From: fromDate }), ...(toDate && { To: toDate }) }
      : rid === 15 && teacherId
        ? { UserID: teacherId }
        : skipToken
  );

  const activeQuery = { 1: monthSheetQ, 3: monthSheetQ, 2: teacherYearQ, 5: teacherPaymentsQ, 8: dailyQ, 9: absenceQ, 10: pfSummaryQ, 11: pfLedgerQ, 12: loanSummaryQ, 13: loanLedgerQ, 14: incrementsQ, 15: incrementsQ }[rid];
  const loading = activeQuery?.isFetching || ([4, 6, 7].includes(rid) && teacherListLoading);
  const loadError = activeQuery?.isError
    ? activeQuery.error?.data?.error || 'রিপোর্ট আনতে সমস্যা হয়েছে'
    : '';

  // কোন ফিল্টার এখনো বাছা হয়নি
  const missing = (() => {
    if (has('year') && !yearId) return 'অর্থ বছর বাছুন';
    if (has('month') && !monthId) return 'মাস বাছুন';
    if (has('teacher') && !teacherId) return 'শিক্ষক (কোড) বাছুন';
    if (has('dateRange') && fromDate && toDate && fromDate > toDate) return '"হইতে" তারিখ "পর্যন্ত" তারিখের পরে হতে পারবে না';
    return '';
  })();

  const isReady = READY_REPORTS.includes(rid);
  const canShow = isReady && !missing && !loading && !loadError;

  const { w, h } = paperSizeMm(settings.paper, settings.orientation);
  const fontSize = clamp(settings.fontSize, FONT_MIN, FONT_MAX);
  const paperSettings = { ...settings, fontSize };
  const common = { settings: paperSettings, institute, title: report.title };

  return (
    <div className="space-y-4">
      {/* প্রিন্টের সময় কাগজের মাপ ঠিক হয়, কাগজ ছাড়া বাকি সব লুকায়, জুম ১০০%
          একাধিক পাতা (যেমন হাজিরা খাতা) প্রতিটা নতুন পাতায় যায় */}
      <style>
        {`
          .salary-zoom { zoom: var(--salary-zoom, 1); }
          @media print {
            @page { size: ${w}mm ${h}mm; margin: 0; }
            body * { visibility: hidden; }
            .salary-print-area, .salary-print-area * { visibility: visible; }
            .salary-zoom { zoom: 1 !important; }
            .salary-print-area { position: absolute; left: 0; top: 0; width: 100%; }
            .salary-paper-wrap { break-after: page; page-break-after: always; }
            .salary-paper-wrap:last-child { break-after: auto; page-break-after: auto; }
            .salary-paper { box-shadow: none !important; }
            .salary-paper table { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .salary-paper thead { display: table-header-group; }
            .salary-paper tr { break-inside: avoid; }
          }
        `}
      </style>

      {/* ═══ হেডার ═══ */}
      <div className="print:hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-5 py-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-tight sm:text-[20px]">{LABELS.nav.reports}</h3>
            <p className="text-xs text-white/80 sm:text-sm">রিপোর্ট বেছে নিন, কাগজ সাজান, তারপর প্রিন্ট করুন</p>
          </div>

          <div className="ml-auto flex items-center gap-2">

            {/* Print Button */}
            {canShow && (
              <button
                type="button"
                onClick={() => window.print()}
                className="group inline-flex items-center gap-2 h-10 px-4
        rounded-xl bg-white text-indigo-700 font-semibold text-sm
        shadow-sm border border-indigo-100
        hover:bg-indigo-50 hover:shadow-md hover:-translate-y-0.5
        active:scale-95 transition-all duration-200"
                title="প্রিন্ট করুন"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="group-hover:scale-110 transition-transform duration-200"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" rx="1" />
                  <path d="M18 12h.01" />
                </svg>
                <span>প্রিন্ট</span>
              </button>
            )}

            {/* Settings Button */}
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="group inline-flex items-center gap-2 h-10 px-4
      rounded-xl bg-white/15 hover:bg-white/25
      text-white text-sm font-medium
      border border-white/20
      hover:shadow-md hover:-translate-y-0.5
      active:scale-95 transition-all duration-200"
              title="কাগজের সেটিংস"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:rotate-90 transition-transform duration-300"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2.9Z" />
              </svg>
              <span>সেটিংস</span>
            </button>

          </div>
        </div>
      </div>

      {/* ═══ ফিল্টার ═══ */}
      <div className="print:hidden bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className={labelCls}>রিপোর্ট সমূহ</label>
            <select value={reportId} onChange={(e) => setReportId(Number(e.target.value))} className={inputCls}>
              {SALARY_REPORTS.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          {has('year') && (
            <div>
              <label className={labelCls}>অর্থ বছর</label>
              <SalaryYearSelect value={yearId} onChange={changeYear} />
            </div>
          )}

          {has('month') && (
            <div>
              <label className={labelCls}>মাসের নাম</label>
              <select value={monthId} onChange={(e) => setMonthId(e.target.value)} className={inputCls} disabled={!yearId}>
                <option value="">{yearId ? 'মাস বাছুন' : 'আগে বছর বাছুন'}</option>
                {monthOptions.map((m) => (
                  <option key={m.MonthID} value={m.MonthID}>{m.MonthName}</option>
                ))}
              </select>
            </div>
          )}

          {has('teacher') && (
            <div>
              <label className={labelCls}>{LABELS.common.teacher} (কোড)</label>
              <TeacherSelect teachers={selectTeachers} value={teacherId} onChange={setTeacherId} />
            </div>
          )}

          {has('status') && (
            <div>
              <label className={labelCls}>অবস্থা</label>
              <select value={statusId} onChange={(e) => setStatusId(e.target.value)} className={inputCls}>
                {statusOptions.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>
          )}

          {has('dateRange') && (
            <>
              <div>
                <label className={labelCls}>হইতে</label>
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>পর্যন্ত</label>
                <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={inputCls} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* ═══ পর্দার জুম ═══ */}
      {canShow && (
        <div className="print:hidden flex items-center justify-end gap-2">
          <span className="text-xs font-medium text-slate-500">পর্দায় জুম:</span>
          <button type="button" className={stepBtn} disabled={previewZoom <= ZOOM_MIN} onClick={() => setPreviewZoom((z) => clamp(z - 10, ZOOM_MIN, ZOOM_MAX))}>−</button>
          <button
            type="button"
            onClick={() => setPreviewZoom(100)}
            title="১০০% এ ফিরুন"
            className="h-10 min-w-[64px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {toBn(previewZoom)}%
          </button>
          <button type="button" className={stepBtn} disabled={previewZoom >= ZOOM_MAX} onClick={() => setPreviewZoom((z) => clamp(z + 10, ZOOM_MIN, ZOOM_MAX))}>+</button>
        </div>
      )}

      {/* ═══ বার্তা: ফিল্টার বাকি / লোড হচ্ছে / সমস্যা ═══ */}
      {isReady && !canShow && (
        <div className="print:hidden rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
          {missing ? (
            missing
          ) : loading ? (
            <>
              <div className="inline-block h-8 w-8 rounded-full border-[3px] border-indigo-200 border-t-indigo-600 animate-spin" />
              <p className="mt-3">তথ্য আনা হচ্ছে…</p>
            </>
          ) : (
            <span className="text-rose-600">{loadError}</span>
          )}
        </div>
      )}

      {/* ═══ কাগজ ═══ */}
      {canShow && (
        <div className="salary-print-area">
          <div className="salary-zoom" style={{ '--salary-zoom': previewZoom / 100 }}>
            {rid === 1 && (
              <MonthlyRegisterPaper data={unwrap(monthSheetQ.data)} teacherMap={teacherMap} orderOf={orderOf} {...common} />
            )}
            {rid === 2 && (
              <PersonalRegisterPaper data={unwrap(teacherYearQ.data)} teacher={selectedTeacher} {...common} />
            )}
            {rid === 3 && (
              <MonthlySummaryPaper
                data={unwrap(monthSheetQ.data)}
                teacherMap={teacherMap}
                orderOf={orderOf}
                status={status}
                {...common}
              />
            )}
            {rid === 4 && <TeacherListPaper teachers={filteredTeachers} {...common} />}
            {rid === 5 && (
              <TeacherPaymentPaper data={unwrap(teacherPaymentsQ.data)} teacher={selectedTeacher} {...common} />
            )}
            {rid === 6 && <SignatureSheetPaper teachers={filteredTeachers} {...common} />}
            {rid === 7 && <AttendanceBookPaper teachers={filteredTeachers} {...common} />}
            {rid === 8 && (
              <DailyPaymentPaper payments={unwrap(dailyQ.data) ?? []} teacherMap={teacherMap} {...common} />
            )}
            {rid === 9 && (
              <AbsenceCutPaper data={unwrap(absenceQ.data)} teacherMap={teacherMap} orderOf={orderOf} status={status} {...common} />
            )}
            {rid === 10 && <PfSummaryPaper data={unwrap(pfSummaryQ.data)} status={status} {...common} />}
            {rid === 11 && <PfLedgerPaper data={unwrap(pfLedgerQ.data)} teacher={selectedTeacher} {...common} />}
            {rid === 12 && <LoanSummaryPaper data={unwrap(loanSummaryQ.data)} status={status} {...common} />}
            {rid === 13 && <LoanLedgerPaper data={unwrap(loanLedgerQ.data)} teacher={selectedTeacher} {...common} />}
            {rid === 14 && <IncrementPaper data={unwrap(incrementsQ.data)} from={fromDate} to={toDate} {...common} />}
            {rid === 15 && <IncrementPaper data={unwrap(incrementsQ.data)} teacher={selectedTeacher} {...common} />}
          </div>
        </div>
      )}

      {!isReady && (
        <div className="print:hidden rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
          এই রিপোর্টটা পরের ধাপে তৈরি হবে
        </div>
      )}

      {/* ═══ সেটিংস মডাল ═══ */}
      <SalaryReportSettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        report={report}
        settings={settings}
        onApply={setSettings}
      />
    </div>
  );
};
