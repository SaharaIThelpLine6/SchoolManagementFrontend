// Device → হাজিরা খাতা: ডিভাইস ছাড়া হাতে হাজিরা (মূলত মোবাইলে — শিক্ষক ক্লাসে ক্লাসে হাজিরা নেবেন)
// তারিখ + শিফট + সেশন + সাব-ক্লাস + হাজিরার ধরন (সুইচ) বেছে প্রত্যেককে উপস্থিত / অনুপস্থিত / ছুটি দিয়ে সেভ।
// ডিভাইসের হাজিরার মতো একই টেবিলে সেভ হয় — লাইভ হাজিরা, রিপোর্ট, দেরি ও এসএমএস একইভাবে কাজ করে
// (backend/helper/manualAttendanceSave.js)
//
// মোবাইল নকশা: সাব-ক্লাস বাছাই হলে ফিল্টার এক লাইনে গুটিয়ে যায়; উপরে হিসাব + অগ্রগতি স্ক্রলেও দেখা যায়;
// প্রতিটি ছাত্র কার্ডে, বড় তিনটি বোতাম; নিচে বড় সেভ বোতাম। (main নিজেই স্ক্রল করে, তাই sticky — fixed নয়)
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { FormProvider, useForm } from 'react-hook-form';
import SvgIcon from '../components/icons/SvgIcon';
import DefaultSelect from '../components/Forms/DefaultSelect';
import { useGetSessionsQuery } from '../features/session/sessionSlice';
import { useGetSubClassListQuery } from '../features/class/classQuerySlice';
import { useGetResidentialQuery } from '../features/settings/settingsQuerySlice';
import {
  useGetManualBookQuery,
  useGetTimeShiftingsQuery,
  useGetTimeSwitchesQuery,
  useSaveManualBookMutation,
} from '../features/attendance/attendanceSlice';
import { errorText, toBnDigits, toBnDisplay, toHHMM } from '../view/deviceTimeSettings/timeUtils';

const EMPTY = [];
const CONFIRM_DISCARD = 'সেভ না করা পরিবর্তন মুছে যাবে। চালিয়ে যাবেন?';

const pad = (n) => String(n).padStart(2, '0');
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// শুরু, দেরি, শেষ — তিনটি সময়ই সেট করা সুইচেই হাতে হাজিরা নেওয়া যায়
const hasTimes = (s) => Boolean(toHHMM(s.StartTime) && toHHMM(s.StartLate) && toHHMM(s.EndTime));
const minutes = (hhmm) => {
  const [h, m] = String(hhmm || '').split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};
// দেরির সময়সীমার পরে কত মিনিট
const lateMinutes = (time, startLate) => {
  const t = minutes(time);
  const l = minutes(toHHMM(startLate));
  return t != null && l != null && t > l ? t - l : 0;
};
const dateText = (ymd) =>
  new Date(`${ymd}T00:00:00`).toLocaleDateString('bn-BD', { weekday: 'short', day: 'numeric', month: 'short' });
const hasSerial = (u) => u.AdmissionSerial != null && String(u.AdmissionSerial).trim() !== '';

const STATUS = {
  present: {
    label: 'উপস্থিত',
    on: 'bg-emerald-600 text-white shadow-sm shadow-emerald-200',
    off: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    bar: 'border-l-emerald-500',
  },
  absent: {
    label: 'অনুপস্থিত',
    on: 'bg-red-600 text-white shadow-sm shadow-red-200',
    off: 'bg-red-50 text-red-600 hover:bg-red-100',
    bar: 'border-l-red-500',
  },
  leave: {
    label: 'ছুটি',
    on: 'bg-violet-600 text-white shadow-sm shadow-violet-200',
    off: 'bg-violet-50 text-violet-700 hover:bg-violet-100',
    bar: 'border-l-violet-500',
  },
};
const STATUS_KEYS = ['present', 'absent', 'leave'];
const DAY_LABEL = { holiday: 'ছুটির দিন', weekend: 'সাপ্তাহিক বন্ধ' };

const matches = (u, q) =>
  !q ||
  String(u.UserName || '').toLowerCase().includes(q) ||
  String(u.FatherName || '').toLowerCase().includes(q) ||
  String(u.UserCode ?? '').includes(q) ||
  String(u.AdmissionSerial ?? '') === q;

// ---------- একজন ছাত্রের কার্ড ----------
const StudentCard = ({ u, cur, changed, late, onMark, onTime }) => {
  const st = STATUS[cur.status];
  return (
    <li
      className={`rounded-2xl border border-l-[5px] bg-white p-3 shadow-sm transition sm:p-3.5 md:flex md:items-center md:justify-between md:gap-4 ${
        st ? st.bar : 'border-l-slate-200'
      } ${changed ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          title="ভর্তির ক্রমিক"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[17px] font-bold tabular-nums text-slate-700"
        >
          {hasSerial(u) ? toBnDigits(u.AdmissionSerial) : '–'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-SolaimanLipi text-[16px] font-semibold leading-snug text-slate-800">{u.UserName || '-'}</p>
          <p className="mt-0.5 truncate font-SolaimanLipi text-xs text-slate-500">
            {[`কোড ${u.UserCode}`, u.FatherName].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {changed && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">সেভ হয়নি</span>}
            {u.byDevice && !changed && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">ডিভাইস</span>}
            {!changed && DAY_LABEL[u.status] && (
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] text-violet-700">{DAY_LABEL[u.status]}</span>
            )}
            {cur.status === 'present' && (
              <label className="inline-flex items-center gap-1 rounded-full bg-emerald-50 py-0.5 pl-2 pr-1 text-[12px] text-emerald-800">
                সময়
                <input
                  type="time"
                  aria-label={`${u.UserName} — হাজিরার সময়`}
                  value={cur.time || ''}
                  onChange={(e) => onTime(e.target.value)}
                  className="rounded-full border-0 bg-white px-1.5 py-0 text-[12px] text-slate-800 outline-none focus:ring-2 focus:ring-emerald-300"
                />
              </label>
            )}
            {late > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">দেরি {toBnDigits(late)} মি.</span>
            )}
          </div>
        </div>
      </div>

      {/* বড় বোতাম — মোবাইলে পুরো চওড়া, বড় পর্দায় ডানে */}
      <div className="mt-3 grid grid-cols-3 gap-2 md:mt-0 md:w-[330px] md:shrink-0">
        {STATUS_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={cur.status === key}
            onClick={() => onMark(key)}
            className={`h-12 rounded-xl font-SolaimanLipi text-[15px] font-semibold transition active:scale-95 md:h-10 md:text-sm ${
              cur.status === key ? STATUS[key].on : STATUS[key].off
            }`}
          >
            {STATUS[key].label}
          </button>
        ))}
      </div>
    </li>
  );
};

StudentCard.propTypes = {
  u: PropTypes.object.isRequired,
  cur: PropTypes.object.isRequired,
  changed: PropTypes.bool,
  late: PropTypes.number,
  onMark: PropTypes.func.isRequired,
  onTime: PropTypes.func.isRequired,
};

const ManualAttendance = ({ pageTitle }) => {
  // শুধু ছাত্রদের হাজিরা — ইউজার টাইপ নেই; সক্রিয় সেশন আগে থেকে নির্বাচিত, সাব-ক্লাস বাধ্যতামূলক
  const methods = useForm({ defaultValues: { ShiftID: '', SessionID: '', SubClassID: '', ResidentialID: '' } });
  const { watch, setValue } = methods;
  const [shiftId, sessionId, subClassId, residentialId] = watch(['ShiftID', 'SessionID', 'SubClassID', 'ResidentialID']);
  const [date, setDate] = useState(localDate);
  const [switchId, setSwitchId] = useState(null);
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: shiftData } = useGetTimeShiftingsQuery();
  const shifts = useMemo(() => shiftData?.data || EMPTY, [shiftData]);
  const shift = shifts.find((s) => String(s.ID) === String(shiftId ?? '')) || null;
  useEffect(() => {
    if (shifts.length === 1 && !shiftId) setValue('ShiftID', String(shifts[0].ID));
  }, [shifts, shiftId, setValue]);

  const { data: switchData } = useGetTimeSwitchesQuery(shift?.ID, { skip: !shift });
  const allSwitches = useMemo(() => (shift ? switchData?.data || EMPTY : EMPTY), [switchData, shift]);
  const switches = useMemo(() => allSwitches.filter(hasTimes), [allSwitches]);
  useEffect(() => {
    if (!switches.some((s) => s.ID === switchId)) setSwitchId(switches[0]?.ID ?? null);
  }, [switches, switchId]);

  const { data: sessions = EMPTY } = useGetSessionsQuery();
  const { data: subClasses = EMPTY } = useGetSubClassListQuery();
  const { data: residentials = EMPTY } = useGetResidentialQuery();
  const activeSessionId = sessions.find((s) => Number(s.SessionStatus) === 1)?.SessionID;
  const className = subClasses.find((c) => String(c.SubClassID) === String(subClassId ?? ''))?.SubClass;

  const skip = !shift || !switchId || !sessionId || !subClassId;
  const showFilters = skip || filtersOpen;
  const args = {
    date,
    ShiftID: shift?.ID,
    SwitchID: switchId,
    SessionID: sessionId,
    SubClassID: subClassId,
    ResidentialStatusId: residentialId,
  };
  const argsKey = JSON.stringify(args);
  const { data, isFetching, error } = useGetManualBookQuery(args, { skip, refetchOnMountOrArgChange: true });
  const book = skip ? null : data?.data;
  const users = useMemo(() => book?.users || EMPTY, [book]);
  const sw = book?.switch;
  // উপস্থিত দিলে যে সময় বসে: দেরি শুরুর ১ মিনিট আগে (সার্ভার হিসাব করে দেয়)
  const defaultTime = toHHMM(sw?.DefaultTime);

  // সেভ না হওয়া পরিবর্তন: UserID → { status, time }
  const [edits, setEdits] = useState({});
  useEffect(() => setEdits({}), [argsKey]);
  const [saveBook, { isLoading: isSaving }] = useSaveManualBookMutation();

  const dirtyCount = Object.keys(edits).length;
  useEffect(() => {
    if (!dirtyCount) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirtyCount]);

  const current = (u) => edits[u.UserID] || { status: u.status, time: toHHMM(u.time) };

  const setEntry = (u, next) =>
    setEdits((prev) => {
      const copy = { ...prev };
      const same = next.status === u.status && (next.status !== 'present' || next.time === toHHMM(u.time));
      if (same) delete copy[u.UserID];
      else copy[u.UserID] = next;
      return copy;
    });

  const mark = (u, status) => {
    const cur = current(u);
    if (cur.status === status && edits[u.UserID]) {
      // একই বোতাম আবার চাপলে পরিবর্তন বাতিল
      setEdits((prev) => {
        const copy = { ...prev };
        delete copy[u.UserID];
        return copy;
      });
      return;
    }
    setEntry(u, { status, time: status === 'present' ? cur.time || defaultTime : null });
  };

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, leave: 0, none: 0 };
    users.forEach((u) => {
      const s = (edits[u.UserID] || { status: u.status }).status;
      if (s === 'present' || s === 'absent' || s === 'leave') c[s]++;
      else c.none++;
    });
    return c;
  }, [users, edits]);
  const markedPct = users.length ? Math.round(((users.length - counts.none) / users.length) * 100) : 0;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => matches(u, q));
  }, [users, search]);

  const guard = (fn) => () => {
    if (dirtyCount && !window.confirm(CONFIRM_DISCARD)) return;
    fn();
  };

  const save = async () => {
    const entries = Object.entries(edits).map(([UserID, e]) => ({ UserID: Number(UserID), status: e.status, time: e.time || null }));
    if (entries.some((e) => e.status === 'present' && !e.time)) {
      toast.error('উপস্থিতদের সময় দিন');
      return;
    }
    try {
      const res = await saveBook({ date, ShiftID: shift.ID, SwitchID: switchId, entries }).unwrap();
      toast.success(res?.message || 'সেভ হয়েছে');
      setEdits({});
    } catch (err) {
      toast.error(errorText(err, 'সেভ করা যায়নি'));
    }
  };

  const today = localDate();

  return (
    // মোবাইলে নিচে fixed সেভ বার থাকে — শেষ কার্ড যেন তার নিচে চাপা না পড়ে
    <div className="font-default -mx-1 space-y-3 pb-[110px] sm:mx-0 sm:space-y-4 lg:pb-2">
      {/* শিরোনাম */}
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200 sm:h-12 sm:w-12">
          <SvgIcon name="TbChecklist" size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="font-SolaimanLipi text-[19px] font-bold text-slate-800 sm:text-[22px]">{pageTitle}</h3>
          <p className="hidden text-sm text-slate-500 sm:block">
            ডিভাইস ছাড়া হাতে হাজিরা — লাইভ হাজিরা, রিপোর্ট ও এসএমএস ডিভাইসের মতোই কাজ করবে।
          </p>
        </div>
      </div>

      {/* ---------- ফিল্টার ---------- */}
      <FormProvider {...methods}>
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* গুটানো অবস্থা: এক লাইনের সারাংশ। ফিল্টারগুলো শুধু লুকানো থাকে (unmount নয়) —
              নাহলে আবার খুললে DefaultSelect-এর initialValue বাছাই করা সেশন বদলে দিত */}
          {!showFilters && (
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate font-SolaimanLipi text-[16px] font-bold text-slate-800">
                  {className || 'সাব-ক্লাস'} {shifts.length > 1 && shift ? <span className="font-normal text-slate-500">· {shift.ShiftNameBangla}</span> : null}
                </span>
                <span className="block text-[13px] text-slate-500">
                  {dateText(date)}
                  {date === today && <span className="ml-1 rounded bg-blue-50 px-1.5 text-[11px] font-semibold text-blue-700">আজ</span>}
                </span>
              </span>
              <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">বদলান</span>
            </button>
          )}
          <div className={showFilters ? 'p-4' : 'hidden'}>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="manual-date" className="text-sm font-medium text-slate-700">
                    তারিখ <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="manual-date"
                    type="date"
                    value={date}
                    max={today}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (!next) return;
                      guard(() => setDate(next))();
                    }}
                    className="h-[38px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 text-[14px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <DefaultSelect label="শিফট" require registerKey="ShiftID" options={shifts} valueField="ID" nameField="ShiftNameBangla" defaultValue="শিফট" />
                <DefaultSelect
                  label="সেশন"
                  require
                  registerKey="SessionID"
                  options={sessions}
                  valueField="SessionID"
                  nameField="SessionName"
                  defaultValue="সেশন"
                  initialValue={activeSessionId != null ? String(activeSessionId) : undefined}
                />
                <DefaultSelect label="সাব-ক্লাস" require registerKey="SubClassID" options={subClasses} valueField="SubClassID" nameField="SubClass" defaultValue="সাব-ক্লাস নির্বাচন" />
                <div className="col-span-2 lg:col-span-1">
                  <DefaultSelect label="আবাসিক অবস্থা" registerKey="ResidentialID" options={residentials} valueField="RDID" nameField="ResidentialName" defaultValue="সব" />
                </div>
              </div>
              {!skip && (
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="mt-3 w-full rounded-lg bg-slate-100 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  ঠিক আছে
                </button>
              )}
          </div>

          {/* হাজিরার ধরন — আগমন / প্রস্থান, পাশাপাশি স্ক্রল */}
          {switches.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-3 [scrollbar-width:none]">
              {switches.map((s) => {
                const active = s.ID === switchId;
                return (
                  <button
                    key={s.ID}
                    type="button"
                    aria-pressed={active}
                    onClick={active ? undefined : guard(() => setSwitchId(s.ID))}
                    className={`shrink-0 rounded-xl border px-4 py-2 text-left transition active:scale-95 ${
                      active ? 'border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-200' : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <span className="block font-SolaimanLipi text-[15px] font-bold">{s.TypeNameBangla || `সুইচ ${s.ID}`}</span>
                    <span className={`block text-[11px] ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                      {toBnDisplay(toHHMM(s.StartTime))} – {toBnDisplay(toHHMM(s.EndTime))}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {shift && switchData && switches.length === 0 && (
            <p className="mx-4 mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              {allSwitches.length
                ? 'এই শিফটের কোনো হাজিরার ধরনের শুরু, দেরি ও শেষের সময় সেট করা নেই — আগে "টাইম সেটিংস" থেকে সময় দিন।'
                : 'এই শিফটে কোনো সময়সূচি (সুইচ) নেই — আগে "টাইম সেটিংস" থেকে যোগ করুন।'}
            </p>
          )}
        </section>
      </FormProvider>

      {/* ---------- বার্তা ---------- */}
      {skip && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
          শিফট, সেশন ও সাব-ক্লাস নির্বাচন করুন — ছাত্রদের তালিকা আসবে।
        </div>
      )}
      {!skip && isFetching && !book && <p className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</p>}
      {!skip && error && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorText(error, 'তথ্য আনা যায়নি।')}</p>}
      {book && users.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
          এই সাব-ক্লাসের কোনো ছাত্র এই শিফটে যুক্ত নেই — আগে &quot;টাইম সেটিংস&quot; থেকে শিফটে যুক্ত করুন।
        </div>
      )}

      {book && users.length > 0 && (
        <>
          {/* হিসাব + খোঁজা — স্ক্রল করলেও উপরে থাকে */}
          <div className="sticky top-0 z-20 -mx-1 rounded-b-2xl bg-[#f4efe2]/95 px-1 pb-2 pt-1 backdrop-blur sm:mx-0 sm:px-0">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[
                  { label: 'উপস্থিত', value: counts.present, cls: 'bg-emerald-50 text-emerald-700' },
                  { label: 'অনুপস্থিত', value: counts.absent, cls: 'bg-red-50 text-red-600' },
                  { label: 'ছুটি', value: counts.leave, cls: 'bg-violet-50 text-violet-700' },
                  { label: 'বাকি', value: counts.none, cls: counts.none ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-500' },
                ].map((c) => (
                  <div key={c.label} className={`rounded-xl py-1.5 ${c.cls}`}>
                    <p className="text-[18px] font-bold leading-tight tabular-nums">{toBnDigits(c.value)}</p>
                    <p className="font-SolaimanLipi text-[11px]">{c.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${markedPct}%` }} />
                </div>
                <span className="shrink-0 text-[11px] tabular-nums text-slate-500">
                  {toBnDigits(users.length - counts.none)}/{toBnDigits(users.length)}
                </span>
              </div>
              <div className="relative mt-2.5">
                <SvgIcon name="FaSearch" size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  aria-label="খুঁজুন"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="নাম, কোড বা ক্রমিক দিয়ে খুঁজুন"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-[14px] outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>
              {sw?.StartLate && (
                <p className="mt-2 text-center text-[11px] text-slate-500">
                  উপস্থিত দিলে সময় বসবে {toBnDisplay(defaultTime)} · দেরি ধরা হবে {toBnDisplay(toHHMM(sw.StartLate))}-এর পরে
                </p>
              )}
            </div>
          </div>

          {/* ছাত্রদের কার্ড */}
          <ul className="space-y-2.5">
            {visible.map((u) => {
              const cur = current(u);
              return (
                <StudentCard
                  key={u.UserID}
                  u={u}
                  cur={cur}
                  changed={Boolean(edits[u.UserID])}
                  late={cur.status === 'present' ? lateMinutes(cur.time, sw?.StartLate) : 0}
                  onMark={(status) => mark(u, status)}
                  onTime={(time) => setEntry(u, { status: 'present', time })}
                />
              );
            })}
            {visible.length === 0 && <li className="p-6 text-center text-sm text-slate-500">কাউকে পাওয়া যায়নি</li>}
          </ul>

          {/* সেভ বার — নিচের "Developed by" লেখাটি (DeveloperCredit) fixed, z-99, প্রায় ৪৬px উঁচু।
              মোবাইলে: স্ক্রিনের সাথে fixed, ওই লেখার ঠিক উপরে (h-screen লেআউট মোবাইল ব্রাউজারে স্ক্রিনের নিচে
              চলে যায়, তাই sticky ভরসাযোগ্য নয়)। বড় পর্দায়: sticky, ওই লেখার উপরে। */}
          <div className="fixed inset-x-2 bottom-[50px] z-[100] lg:sticky lg:inset-x-auto lg:bottom-[52px]">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_-4px_20px_rgba(15,23,42,0.18)]">
              <div className="min-w-0 flex-1 px-1">
                {dirtyCount ? (
                  <p className="text-sm text-slate-700">
                    <b className="text-amber-700">{toBnDigits(dirtyCount)}</b> জনের পরিবর্তন
                    {counts.none > 0 && <span className="block text-[12px] text-amber-700">{toBnDigits(counts.none)} জন এখনো বাকি</span>}
                  </p>
                ) : (
                  <p className="text-sm text-slate-500">
                    সব সেভ করা আছে
                    {counts.none > 0 && <span className="block text-[12px] text-amber-700">{toBnDigits(counts.none)} জন এখনো বাকি</span>}
                  </p>
                )}
              </div>
              {dirtyCount > 0 && (
                <button
                  type="button"
                  onClick={() => window.confirm(CONFIRM_DISCARD) && setEdits({})}
                  disabled={isSaving}
                  className="h-12 shrink-0 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  বাতিল
                </button>
              )}
              <button
                type="button"
                onClick={save}
                disabled={!dirtyCount || isSaving}
                className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-[15px] font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SvgIcon name="TbCheck" size={17} />
                {isSaving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

ManualAttendance.propTypes = {
  pageTitle: PropTypes.string,
};

export default ManualAttendance;
