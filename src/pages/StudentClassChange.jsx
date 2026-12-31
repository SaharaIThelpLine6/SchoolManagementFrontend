import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGetSessionsQuery } from '../features/session/sessionSlice';
import { useGetSubClassListQuery } from '../features/class/classQuerySlice';
import { permissionsDataList } from '../Data/permissions';
import { usePermission } from '../hooks/usePermission';
import {
  useGetMultipleAdmissionStudentsQuery,
  useMultipleStudentsAdmissionMutation,
} from '../features/student/studentQuerySlice';


/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);

const AVATAR_TONES = [
  'from-[#6D3BEF] to-[#22B8F0]',
  'from-[#5B2EE5] to-[#6D3BEF]',
  'from-[#22B8F0] to-[#6D3BEF]',
  'from-indigo-500 to-sky-500',
  'from-fuchsia-500 to-[#6D3BEF]',
  'from-sky-500 to-cyan-500',
];

const matchSearch = (s, q) => {
  if (!q.trim()) return true;
  const t = q.trim().toLowerCase();
  return (
    String(s.id).includes(t) ||
    (s.name || '').toLowerCase().includes(t) ||
    (s.father || '').toLowerCase().includes(t) ||
    (s.mobile || '').includes(t)
  );
};

/* ---------------------------------------------------------
   Inline Icons
--------------------------------------------------------- */
const Icon = ({ d, className = 'w-5 h-5', stroke = 2 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const ICONS = {
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 13l4 4L19 7',
  minus: 'M6 12h12',
  info: 'M12 16v-4M12 8h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z',
  doc: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M9 15h6M9 11h6',
};

/* ---------------------------------------------------------
   Custom Checkbox
--------------------------------------------------------- */
const Check = ({ checked, partial = false, onChange, label }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={partial ? 'mixed' : !!checked}
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onChange();
    }}
    className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D3BEF]/40 focus-visible:ring-offset-1 ${checked || partial
      ? 'border-[#6D3BEF] bg-[#6D3BEF]'
      : 'border-slate-300 bg-white hover:border-[#6D3BEF]/50'
      }`}
  >
    <Icon
      d={partial ? ICONS.minus : ICONS.check}
      stroke={4}
      className={`h-3 w-3 text-white transition-all duration-200 ${checked || partial ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
    />
  </button>
);

/* ---------------------------------------------------------
   Header chip (gradient banner এর ভেতরে)
--------------------------------------------------------- */
const HeaderChip = ({ label, value }) => (
  <div className="flex h-[38px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-white/15 px-4 backdrop-blur">
    <span className="text-xs font-medium text-white/80">{label}</span>
    <span className="text-sm font-bold tabular-nums text-white">{value}</span>
  </div>
);

/* ---------------------------------------------------------
   Styled Select  (options: [{ value, label }])
--------------------------------------------------------- */
const Field = ({ label, value, onChange, options, disabled }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-xs font-semibold text-slate-500">
      {label}
    </span>
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-slate-800 outline-none transition focus:border-[#6D3BEF] focus:ring-2 focus:ring-[#6D3BEF]/15 disabled:bg-slate-50 disabled:text-slate-400"
      >
        {options.length === 0 && <option value="">লোড হচ্ছে...</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  </label>
);

/* ---------------------------------------------------------
   Search box
--------------------------------------------------------- */
const SearchBox = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Icon
      d={ICONS.search}
      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
    />
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-[36px] w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#6D3BEF] focus:ring-2 focus:ring-[#6D3BEF]/15"
    />
  </div>
);

/* ---------------------------------------------------------
   Student Row
--------------------------------------------------------- */
const Row = ({ s, index, selectable, selected, onToggle, highlight }) => (
  <div
    onClick={selectable ? onToggle : undefined}
    className={`msa-row group grid items-center gap-3 border-b border-slate-50 px-4 py-2.5 transition-colors duration-200 last:border-0 ${selectable
      ? 'cursor-pointer grid-cols-[20px_52px_1fr] sm:grid-cols-[20px_56px_1.4fr_1fr_120px]'
      : 'grid-cols-[52px_1fr] sm:grid-cols-[56px_1.4fr_1fr_120px]'
      } ${highlight
        ? 'msa-flash'
        : selected
          ? 'bg-[#6D3BEF]/[0.06]'
          : 'hover:bg-slate-50'
      }`}
  >
    {selectable && (
      <Check
        checked={selected}
        onChange={onToggle}
        label={`${s.name} নির্বাচন`}
      />
    )}

    <span className="font-mono text-[13px] text-slate-500">{s.id}</span>

    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[13px] font-bold text-white ${AVATAR_TONES[index % AVATAR_TONES.length]
          }`}
      >
        {(s.name || '?').trim().charAt(0)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800">{s.name}</p>
        <p className="truncate text-xs text-slate-500 sm:hidden">
          {s.father} • {s.mobile}
        </p>
      </div>
    </div>

    <p className="hidden truncate text-[13px] text-slate-600 sm:block">
      {s.father}
    </p>
    <p className="hidden truncate font-mono text-[13px] text-slate-500 sm:block">
      {s.mobile}
    </p>
  </div>
);

const SkeletonRows = () =>
  Array.from({ length: 7 }).map((_, i) => (
    <div
      key={i}
      className="flex items-center gap-3 border-b border-slate-50 px-4 py-3"
    >
      <span className="h-4 w-12 animate-pulse rounded bg-slate-100" />
      <span className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
      <span className="h-4 flex-1 animate-pulse rounded bg-slate-100" />
      <span className="hidden h-4 w-28 animate-pulse rounded bg-slate-100 sm:block" />
    </div>
  ));

/* ---------------------------------------------------------
   Panel (Left / Right)
--------------------------------------------------------- */
const ACCENTS = {
  violet: {
    bar: 'bg-[#6D3BEF]',
    badge: 'bg-violet-50 text-violet-700 border-violet-100',
  },
  cyan: {
    bar: 'bg-[#22B8F0]',
    badge: 'bg-sky-50 text-sky-700 border-sky-100',
  },
};

const Panel = ({
  accent = 'violet',
  title,
  subtitle,
  filters,
  search,
  onSearch,
  rows,
  total,
  loading,
  selectable = false,
  selected,
  onToggle,
  allChecked,
  partial,
  onToggleAll,
  highlightIds,
  emptyText,
  busy,
}) => {
  const ac = ACCENTS[accent] || ACCENTS.violet;

  return (
    <section className="flex min-h-[520px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white px-4 pb-4 pt-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className={`mt-0.5 h-6 w-1 shrink-0 rounded-full ${ac.bar}`} />
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold leading-snug text-slate-800">
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>
          <span
            className={`flex h-[32px] shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-xs font-bold ${ac.badge}`}
          >
            {toBn(total)} জন
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{filters}</div>
      </header>

      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="min-w-0 flex-1">
          <SearchBox
            value={search}
            onChange={onSearch}
            placeholder="আইডি, নাম, পিতা বা মোবাইল"
          />
        </div>
        {selectable && (
          <label className="flex shrink-0 cursor-pointer select-none items-center gap-2 text-sm font-medium text-slate-600">
            <Check
              checked={allChecked}
              partial={partial}
              onChange={onToggleAll}
              label="সব নির্বাচন"
            />
            সব নির্বাচন
          </label>
        )}
      </div>

      <div
        className={`hidden items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-[11px] font-semibold tracking-wide text-slate-500 sm:grid ${selectable
          ? 'sm:grid-cols-[20px_56px_1.4fr_1fr_120px]'
          : 'sm:grid-cols-[56px_1.4fr_1fr_120px]'
          }`}
      >
        {selectable && <span />}
        <span>আইডি</span>
        <span>শিক্ষার্থীর নাম</span>
        <span>পিতার নাম</span>
        <span>মোবাইল</span>
      </div>

      <div
        className={`msa-scroll max-h-[520px] flex-1 overflow-y-auto transition-opacity ${busy ? 'opacity-60' : ''
          }`}
      >
        {loading ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon d={ICONS.info} className="h-6 w-6" />
            </span>
            <p className="text-sm italic text-slate-400">{emptyText}</p>
          </div>
        ) : (
          rows.map((s, i) => (
            <Row
              key={s.uid}
              s={s}
              index={i}
              selectable={selectable}
              selected={selected?.has(s.uid)}
              onToggle={() => onToggle?.(s.uid)}
              highlight={highlightIds?.has(s.uid)}
            />
          ))
        )}
      </div>
    </section>
  );
};

/* ---------------------------------------------------------
   Main Page
--------------------------------------------------------- */
const MultipleStudentAdmissions = () => {
  const { hasPermission } = usePermission();
  const canAdmit = hasPermission(permissionsDataList.multi_student_admission, 'insert');
  // ---------- Sessions & Classes (API) ----------
  const { data: sessionData } = useGetSessionsQuery();
  const { data: subclassData } = useGetSubClassListQuery();

  const sessionOptions = useMemo(
    () =>
      [...(sessionData || [])]
        .sort((a, b) => (b.Serial ?? 0) - (a.Serial ?? 0))
        .map((s) => ({
          value: String(s.SessionID),
          label: s.SessionName,
          serial: s.Serial ?? 0,
          isCurrent: s.SessionStatus === 1,
        })),
    [sessionData]
  );

  const classOptions = useMemo(
    () =>
      [...(subclassData || [])]
        // নাম বা ClassID ছাড়া অসম্পূর্ণ row বাদ
        .filter(
          (c) => (c.SubClass || '').trim() && (c.ClassID ?? c.Class?.ClassID)
        )
        .sort((a, b) => (a.Serial ?? 0) - (b.Serial ?? 0))
        .map((c) => {
          const sub = (c.SubClass || '').trim();
          const cls = (c.Class?.ClassName || '').trim();
          return {
            value: String(c.SubClassID),
            classId: c.ClassID ?? c.Class?.ClassID,
            label: cls && cls !== sub ? `${sub} (${cls})` : sub,
          };
        }),
    [subclassData]
  );

  // ---------- Filters ----------
  const [fromSession, setFromSession] = useState('');
  const [fromSub, setFromSub] = useState('');
  const [toSession, setToSession] = useState('');
  const [toSub, setToSub] = useState('');

  // ডিফল্ট মান (একবারই বসবে)
  const sessionInit = useRef(false);
  useEffect(() => {
    if (sessionInit.current || sessionOptions.length === 0) return;
    sessionInit.current = true;

    const from = sessionOptions.find((s) => s.isCurrent) || sessionOptions[0];
    const next = [...sessionOptions]
      .filter((s) => s.serial > from.serial)
      .sort((a, b) => a.serial - b.serial)[0];

    setFromSession(from.value);
    setToSession((next || from).value);
  }, [sessionOptions]);

  const classInit = useRef(false);
  useEffect(() => {
    if (classInit.current || classOptions.length === 0) return;
    classInit.current = true;
    setFromSub(classOptions[0].value);
    setToSub((classOptions[1] || classOptions[0]).value);
  }, [classOptions]);

  // state-এর মান options-এ না থাকলে (পুরনো/মুছে যাওয়া) ঠিক করে দেওয়া
  useEffect(() => {
    if (classOptions.length === 0) return;
    const valid = (v) => classOptions.some((o) => o.value === v);
    if (fromSub && !valid(fromSub)) setFromSub(classOptions[0].value);
    if (toSub && !valid(toSub))
      setToSub((classOptions[1] || classOptions[0]).value);
  }, [classOptions, fromSub, toSub]);

  useEffect(() => {
    if (sessionOptions.length === 0) return;
    const valid = (v) => sessionOptions.some((o) => o.value === v);
    if (fromSession && !valid(fromSession))
      setFromSession(sessionOptions[0].value);
    if (toSession && !valid(toSession)) setToSession(sessionOptions[0].value);
  }, [sessionOptions, fromSession, toSession]);

  // ---------- Lists (API) ----------
  const ready = !!(fromSession && fromSub && toSession && toSub);

  const {
    data: leftData,
    isFetching: leftLoading,
    refetch: refetchLeft,
  } = useGetMultipleAdmissionStudentsQuery(
    {
      SessionID: fromSession,
      SubClassID: fromSub,
      ExcludeSessionID: toSession !== fromSession ? toSession : undefined,
    },
    { skip: !ready }
  );

  const {
    data: rightData,
    isFetching: rightLoading,
    refetch: refetchRight,
  } = useGetMultipleAdmissionStudentsQuery(
    { SessionID: toSession, SubClassID: toSub },
    { skip: !ready }
  );

  const [createAdmission, { isLoading: moving }] =
    useMultipleStudentsAdmissionMutation();

  const mapRows = (list) =>
    (list || []).map((r) => ({
      uid: r.UserID,
      id: r.UserCode,
      name: r.UserName,
      father: r.FatherName,
      mobile: r.Mobile1,
    }));

  const leftAll = useMemo(() => mapRows(leftData), [leftData]);
  const rightAll = useMemo(() => mapRows(rightData), [rightData]);

  // ---------- UI state ----------
  const [selected, setSelected] = useState(new Set());
  const [searchL, setSearchL] = useState('');
  const [searchR, setSearchR] = useState('');
  const [justMoved, setJustMoved] = useState(new Set());
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);
  const flashTimer = useRef(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      clearTimeout(flashTimer.current);
    },
    []
  );

  // filter বদলালে selection reset
  useEffect(() => {
    setSelected(new Set());
  }, [fromSession, fromSub]);

  // তালিকা বদলালে যারা আর নেই তাদের selection বাদ
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;
      const ids = new Set(leftAll.map((s) => s.uid));
      const next = new Set([...prev].filter((x) => ids.has(x)));
      return next.size === prev.size ? prev : next;
    });
  }, [leftAll]);

  const leftRows = useMemo(
    () => leftAll.filter((s) => matchSearch(s, searchL)),
    [leftAll, searchL]
  );
  const rightRows = useMemo(
    () => rightAll.filter((s) => matchSearch(s, searchR)),
    [rightAll, searchR]
  );

  const visibleSelectedCount = leftRows.filter((s) =>
    selected.has(s.uid)
  ).length;
  const allChecked =
    leftRows.length > 0 && visibleSelectedCount === leftRows.length;
  const partial = visibleSelectedCount > 0 && !allChecked;

  const sameTarget = ready && fromSession === toSession && fromSub === toSub;

  const toggleOne = useCallback((uid) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(uid) ? next.delete(uid) : next.add(uid);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) leftRows.forEach((s) => next.delete(s.uid));
      else leftRows.forEach((s) => next.add(s.uid));
      return next;
    });
  }, [allChecked, leftRows]);

  // ---------- Submit ----------
  const handleMove = async () => {
    if (moving || !ready || !canAdmit) return;

    if (sameTarget) {
      showToast('warn', 'সোর্স এবং টার্গেট একই হতে পারবে না');
      return;
    }

    const ids = leftAll.filter((s) => selected.has(s.uid)).map((s) => s.uid);
    if (ids.length === 0) {
      showToast('warn', 'অন্তত একজন শিক্ষার্থী নির্বাচন করুন');
      return;
    }

    const toClassID = Number(
      classOptions.find((o) => o.value === toSub)?.classId
    );
    if (!toClassID) {
      showToast('warn', 'টার্গেট ক্লাস সঠিকভাবে নির্বাচন করুন');
      return;
    }

    try {
      const res = await createAdmission({
        fromSessionID: Number(fromSession),
        fromSubClassID: Number(fromSub),
        toSessionID: Number(toSession),
        toSubClassID: Number(toSub),
        toClassID,
        userIds: ids,
      }).unwrap();

      setSelected(new Set());
      setJustMoved(new Set(ids));
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setJustMoved(new Set()), 2400);

      await Promise.all([refetchLeft(), refetchRight()]);

      const skipped = res?.skipped || 0;
      showToast(
        'ok',
        skipped > 0
          ? `${toBn(res.total)} জন ভর্তি হয়েছে, ${toBn(skipped)} জন আগে থেকেই ভর্তি ছিল`
          : `${toBn(res?.total ?? ids.length)} জন শিক্ষার্থী সফলভাবে ভর্তি হয়েছে`
      );
    } catch (err) {
      showToast(
        'error',
        err?.data?.error ||
        err?.data?.message ||
        'ভর্তি করা যায়নি, আবার চেষ্টা করুন'
      );
    }
  };

  const toastStyle = {
    ok: 'bg-gradient-to-r from-[#6D3BEF] to-[#22B8F0] shadow-[#6D3BEF]/25',
    warn: 'bg-amber-500 shadow-amber-500/25',
    error: 'bg-rose-600 shadow-rose-600/25',
  };

  const canMove = canAdmit && selected.size > 0 && !sameTarget && ready;

  const leftEmpty = !ready
    ? 'লোড হচ্ছে...'
    : 'এই সেশন ও ক্লাসে ভর্তির জন্য কোনো শিক্ষার্থী নেই';
  const rightEmpty = !ready
    ? 'লোড হচ্ছে...'
    : 'এই সেশন ও ক্লাসে এখনো কেউ ভর্তি হয়নি';

  const nameOf = (opts, v) => opts.find((o) => o.value === v)?.label || '';

  return (
    <div
      className="w-full overflow-x-hidden"
      style={{
        fontFamily:
          "'Noto Sans Bengali','Kalpurush','SolaimanLipi',system-ui,sans-serif",
      }}
    >
      <style>{`
        @keyframes msaIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes msaFlash { 0% { background-color: rgb(109 59 239 / .18); } 100% { background-color: transparent; } }
        @keyframes msaToast { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes msaSpin { to { transform: rotate(360deg); } }
        @keyframes msaPulse { 0%,100% { box-shadow: 0 0 0 0 rgb(109 59 239 / .35); } 50% { box-shadow: 0 0 0 10px rgb(109 59 239 / 0); } }
        .msa-row { animation: msaIn .25s ease both; }
        .msa-flash { animation: msaFlash 2.4s ease-out both; }
        .msa-ready { animation: msaPulse 1.8s ease-in-out infinite; }
        .msa-scroll::-webkit-scrollbar { width: 8px; }
        .msa-scroll::-webkit-scrollbar-thumb { background: #d4d4e8; border-radius: 999px; }
        .msa-scroll::-webkit-scrollbar-thumb:hover { background: #b4b4d6; }
        @media (prefers-reduced-motion: reduce) {
          .msa-row, .msa-flash, .msa-ready { animation: none !important; }
        }
      `}</style>

      <div className="w-full">
        {/* ============ Gradient Header Banner ============ */}
        <header className="relative mb-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#5B2EE5] via-[#6D3BEF] to-[#22B8F0] px-5 py-4 shadow-sm">
          <span className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <span className="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-white/10" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/20 text-white">
                <Icon d={ICONS.doc} className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h1 className="text-lg font-bold leading-tight text-white sm:text-xl">
                  একাধিক শিক্ষার্থী ভর্তি
                </h1>
                <p className="text-[12px] leading-snug text-white/80 sm:text-[13px]">
                  সোর্স সেশন ও ক্লাস থেকে শিক্ষার্থী বেছে নিয়ে টার্গেট সেশন ও ক্লাসে একসাথে ভর্তি করুন
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <HeaderChip label="নির্বাচিত" value={`${toBn(selected.size)} জন`} />
              <HeaderChip label="সোর্সে" value={`${toBn(leftAll.length)} জন`} />
              <HeaderChip label="টার্গেটে" value={`${toBn(rightAll.length)} জন`} />
            </div>
          </div>
        </header>

        {/* Same target warning */}
        {sameTarget && (
          <div className="mb-4 flex w-full items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700">
            <Icon d={ICONS.info} className="h-4 w-4 shrink-0" />
            সোর্স ও টার্গেটে একই সেশন ও ক্লাস নির্বাচন করা আছে — টার্গেট বদলান।
          </div>
        )}

        {/* ============ Body ============ */}
        <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_auto_1fr]">
          {/* LEFT */}
          <Panel
            accent="violet"
            title="যাদের ভর্তি করবেন তাদের নির্বাচন করুন"
            subtitle={
              nameOf(classOptions, fromSub)
                ? `ক্লাস: ${nameOf(classOptions, fromSub)}`
                : 'সোর্স তালিকা'
            }
            total={leftAll.length}
            loading={leftLoading}
            busy={moving}
            search={searchL}
            onSearch={setSearchL}
            rows={leftRows}
            selectable
            selected={selected}
            onToggle={toggleOne}
            allChecked={allChecked}
            partial={partial}
            onToggleAll={toggleAll}
            emptyText={leftEmpty}
            filters={
              <>
                <Field
                  label="শিক্ষাবর্ষ হতে"
                  value={fromSession}
                  onChange={setFromSession}
                  options={sessionOptions}
                />
                <Field
                  label="ক্লাস হতে"
                  value={fromSub}
                  onChange={setFromSub}
                  options={classOptions}
                />
              </>
            }
          />

          {/* MIDDLE ACTION */}
          <div className="flex flex-col items-center justify-center gap-3 py-1 lg:sticky lg:top-1/3 lg:self-center lg:py-6">
            <button
              type="button"
              onClick={handleMove}
              disabled={moving || !canMove}
              title={canAdmit ? 'নির্বাচিতদের ভর্তি করুন' : 'একাধিক শিক্ষার্থী ভর্তি করার অনুমতি আপনার নেই'}
              className={`group relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#6D3BEF] to-[#22B8F0] text-white shadow-md shadow-[#6D3BEF]/20 transition-all duration-300 hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6D3BEF]/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none disabled:hover:brightness-100 ${canMove && !moving ? 'msa-ready' : ''
                }`}
            >
              {moving ? (
                <span
                  className="h-5 w-5 rounded-full border-[3px] border-white/40 border-t-white"
                  style={{ animation: 'msaSpin .7s linear infinite' }}
                />
              ) : (
                <Icon
                  d={ICONS.arrow}
                  className="h-5 w-5 rotate-90 transition-transform duration-300 group-hover:translate-x-0.5 lg:rotate-0"
                  stroke={2.5}
                />
              )}
              {selected.size > 0 && !moving && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold tabular-nums text-[#6D3BEF] shadow ring-2 ring-[#6D3BEF]/20">
                  {toBn(selected.size)}
                </span>
              )}
            </button>
          </div>

          {/* RIGHT */}
          <Panel
            accent="cyan"
            title="নিম্নোক্ত শিক্ষার্থীরা এই ক্লাসে ভর্তি আছে"
            subtitle={
              nameOf(classOptions, toSub)
                ? `ক্লাস: ${nameOf(classOptions, toSub)}`
                : 'টার্গেট তালিকা'
            }
            total={rightAll.length}
            loading={rightLoading}
            busy={moving}
            search={searchR}
            onSearch={setSearchR}
            rows={rightRows}
            highlightIds={justMoved}
            emptyText={rightEmpty}
            filters={
              <>
                <Field
                  label="শিক্ষাবর্ষ পর্যন্ত"
                  value={toSession}
                  onChange={setToSession}
                  options={sessionOptions}
                />
                <Field
                  label="ক্লাস পর্যন্ত"
                  value={toSub}
                  onChange={setToSub}
                  options={classOptions}
                />
              </>
            }
          />
        </div>

        {/* Toast */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 flex max-w-[92vw] items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${toastStyle[toast.type]
              }`}
            style={{ animation: 'msaToast .3s ease both' }}
          >
            <Icon
              d={toast.type === 'ok' ? ICONS.check : ICONS.info}
              className="h-4 w-4 shrink-0"
              stroke={3}
            />
            {toast.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultipleStudentAdmissions;