// আজকের অনুপস্থিত (একটি সুইচ) — দেখে নিয়ে বাটন চাপলে এসএমএস (লাইভ হাজিরা পেজের পপআপে)
// তালিকায় শুধু যাদের পাঠানো যাবে; শ্রেণী ফিল্টার দিয়ে আজ বন্ধ থাকা শ্রেণী বাদ দেওয়া যায়
// কে বাদ যায় ও কখন পাঠানো বন্ধ থাকে: backend/helper/attendanceAbsentSms.js
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import SvgIcon from '../../components/icons/SvgIcon';
import { useGetAttendanceSmsAbsentQuery, useSendAttendanceSmsAbsentMutation } from '../../features/attendance/attendanceSlice';
import { errorText, toBnDigits, toBnDisplay, toHHMM } from '../deviceTimeSettings/timeUtils';

const EMPTY = [];
const DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const NO_CLASS = '—';

const BLOCKED = {
  disabled: 'অনুপস্থিত এসএমএস সেটিংসে বন্ধ করা আছে — "হাজিরা এসএমএস সেটিংস" থেকে চালু করুন।',
  no_template: '"হাজিরা এসএমএস সেটিংস" পেজে এই সুইচের "অনুপস্থিত হলে" মেসেজ লিখে সেভ করুন।',
  weekly_off: 'আজ সাপ্তাহিক ছুটির দিন — অনুপস্থিত এসএমএস পাঠানো বন্ধ।',
  nobody_present: 'আজ এই সুইচে কেউই হাজিরা দেয়নি — ডিভাইস বা প্রতিষ্ঠান বন্ধ থাকতে পারে, তাই পাঠানো বন্ধ।',
};

const classKey = (u) => u.ClassName || NO_CLASS;

const AbsentSmsPanel = ({ sw, onSent }) => {
  const { data, isFetching, error, refetch } = useGetAttendanceSmsAbsentQuery(
    { ShiftID: sw.ShiftID, SwitchID: sw.SwitchID },
    { refetchOnMountOrArgChange: true }
  );
  const state = data?.data;
  const users = useMemo(() => state?.users || EMPTY, [state]);
  const ready = useMemo(() => users.filter((u) => u.status === 'ready'), [users]);
  const [sendAbsent, { isLoading: isSending }] = useSendAttendanceSmsAbsentMutation();

  // শ্রেণী ফিল্টার — যে শ্রেণী আজ বন্ধ, সেটির টিক তুলে দিলে ওই শ্রেণীর কেউ পাবে না
  const classes = useMemo(() => {
    const counts = new Map();
    ready.forEach((u) => counts.set(classKey(u), (counts.get(classKey(u)) || 0) + 1));
    return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'bn'));
  }, [ready]);
  const [offClasses, setOffClasses] = useState(new Set());
  const visible = useMemo(() => ready.filter((u) => !offClasses.has(classKey(u))), [ready, offClasses]);

  // যারা দেখা যাচ্ছে তারা শুরুতে সবাই নির্বাচিত
  const [selected, setSelected] = useState(new Set());
  useEffect(() => setSelected(new Set(visible.map((u) => u.UserID))), [visible]);

  const toggleClass = (name) =>
    setOffClasses((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const sendList = visible.filter((u) => selected.has(u.UserID));
  const blocked = state?.blockedReason;
  const canSend = !blocked && sendList.length > 0 && !isSending;
  const allOn = visible.length > 0 && visible.every((u) => selected.has(u.UserID));

  const send = async () => {
    const confirmation = await Swal.fire({
      icon: 'question',
      title: `${toBnDigits(sendList.length)} জনকে অনুপস্থিত এসএমএস পাঠাবেন?`,
      html: state?.windowOpen
        ? `<p style="color:#b45309">হাজিরার সময় এখনো শেষ হয়নি (শেষ ${toBnDisplay(toHHMM(state.endTime))})। এখন পাঠালে পরে যারা আসবে তারাও অনুপস্থিত এসএমএস পেয়ে যাবে।</p>`
        : 'প্রতিটি এসএমএস ব্যালেন্স থেকে কাটবে। আজ একজন একবারই পাবে।',
      showCancelButton: true,
      confirmButtonText: 'পাঠান',
      cancelButtonText: 'বাতিল',
      confirmButtonColor: '#2563eb',
    });
    if (!confirmation.isConfirmed) return;
    try {
      const res = await sendAbsent({ ShiftID: sw.ShiftID, SwitchID: sw.SwitchID, UserIDs: sendList.map((u) => u.UserID) }).unwrap();
      toast.success(res?.message || 'পাঠানো হচ্ছে');
      onSent?.();
    } catch (err) {
      toast.error(errorText(err, 'পাঠানো যায়নি'));
    }
  };

  return (
    <div>
      {state && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-600">
          <span>
            {toBnDigits(state.date.split('-').reverse().join('-'))} ({DAYS[state.weekday]})
          </span>
          <span>
            মোট <b className="text-slate-800">{toBnDigits(state.total)}</b> · উপস্থিত{' '}
            <b className="text-emerald-700">{toBnDigits(state.presentCount)}</b> · অনুপস্থিত{' '}
            <b className="text-red-600">{toBnDigits(users.length)}</b> · পাঠানো যাবে <b className="text-blue-700">{toBnDigits(ready.length)}</b>
          </span>
          <button
            type="button"
            onClick={refetch}
            disabled={isFetching}
            className="ml-auto rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {isFetching ? 'লোড হচ্ছে...' : 'রিফ্রেশ'}
          </button>
        </div>
      )}

      {blocked && <p className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{BLOCKED[blocked]}</p>}
      {!blocked && state?.windowOpen && (
        <p className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          হাজিরার সময় এখনো শেষ হয়নি (শেষ {toBnDisplay(toHHMM(state.endTime))}) — এর পরে পাঠানোই ভালো।
        </p>
      )}

      {classes.length > 0 && (
        <div className="mx-4 mt-4">
          <p className="mb-1.5 text-xs text-slate-500">শ্রেণী — আজ যে শ্রেণী বন্ধ/ক্লাস হয়নি, সেটির টিক তুলে দিন:</p>
          <div className="flex flex-wrap gap-1.5">
            {classes.map((c) => {
              const on = !offClasses.has(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleClass(c.name)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-SolaimanLipi text-sm ring-1 transition ${
                    on ? 'bg-blue-600 text-white ring-blue-600' : 'bg-white text-slate-400 line-through ring-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {c.name} <span className={`text-xs ${on ? 'text-blue-100' : ''}`}>({toBnDigits(c.count)})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="max-h-[420px] min-h-[160px] overflow-y-auto">
        {!state && isFetching && <p className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</p>}
        {error && <p className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorText(error, 'তথ্য আনা যায়নি।')}</p>}
        {state && users.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">{state.total ? 'আজ এই সুইচে কেউ অনুপস্থিত নেই ✓' : 'এই সুইচে কেউ যুক্ত নেই।'}</p>
        )}
        {state && users.length > 0 && ready.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            অনুপস্থিত {toBnDigits(users.length)} জন, কিন্তু কাউকে পাঠানোর মতো নেই — এসএমএস বন্ধ, আজ আগেই পাঠানো, ছুটি/লিভ, বা মোবাইল নম্বর নেই।
          </p>
        )}
        {ready.length > 0 && visible.length === 0 && <p className="p-8 text-center text-sm text-slate-500">সব শ্রেণী বাদ দেওয়া হয়েছে।</p>}
        {visible.length > 0 && (
          <table className="mt-2 w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-white text-xs text-slate-500 shadow-[0_1px_0_#e2e8f0]">
              <tr>
                <th className="w-10 px-4 py-2">
                  <input
                    type="checkbox"
                    aria-label="সবাইকে নির্বাচন"
                    checked={allOn}
                    onChange={() => setSelected(allOn ? new Set() : new Set(visible.map((u) => u.UserID)))}
                    className="h-4 w-4 accent-blue-600"
                  />
                </th>
                <th className="px-2 py-2 font-semibold">কোড</th>
                <th className="px-2 py-2 font-semibold">নাম</th>
                <th className="px-4 py-2 font-semibold">মোবাইল</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => (
                <tr key={u.UserID} className={selected.has(u.UserID) ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      aria-label={`${u.UserName} নির্বাচন`}
                      checked={selected.has(u.UserID)}
                      onChange={() => toggle(u.UserID)}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-slate-600">{u.UserCode}</td>
                  <td className="max-w-[240px] px-2 py-2">
                    <p className="truncate font-SolaimanLipi text-[15px] font-semibold text-slate-800">{u.UserName || '-'}</p>
                    <p className="truncate font-SolaimanLipi text-xs text-slate-500">{[u.FatherName, u.ClassName].filter(Boolean).join(' · ')}</p>
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-700">{u.Mobile1 || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
        <p className="text-xs text-slate-600 tabular-nums">
          নির্বাচিত <b className="text-slate-800">{toBnDigits(sendList.length)}</b> জন
        </p>
        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="flex items-center gap-1.5 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SvgIcon name="SubSms" size={15} />
          {isSending ? 'পাঠানো হচ্ছে...' : 'অনুপস্থিত এসএমএস পাঠান'}
        </button>
      </div>
    </div>
  );
};

AbsentSmsPanel.propTypes = {
  sw: PropTypes.object.isRequired,
  onSent: PropTypes.func,
};

export default AbsentSmsPanel;
