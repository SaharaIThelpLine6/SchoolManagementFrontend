// PartMonthModal.jsx: মাসের মাঝে যোগদান / বিদায়
// শিটে পুরো বেতন থাকে, চাকরিতে না থাকা দিনের টাকা আলাদা কর্তন খাতে বসে
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { FundHeadModal } from './FundHeadModal';
import { MonthRangeForm } from './AbsenceCutModal';
import { bnAmount, bnDate, toBn } from '../../Data/salaryReportConfig';
import {
  useApplyPartMonthMutation,
  useGetPartMonthQuery,
  useGetServiceEndsQuery,
  useSavePartMonthSettingMutation,
  useSaveServiceEndMutation,
} from '../../features/teachers/teachersSlice';

const inputCls =
  'h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const errorOf = (err) => err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে';

/* ---------- বিদায়ের তারিখ ---------- */
const LeaveDates = () => {
  const { data, error } = useGetServiceEndsQuery();
  const [saveEnd, { isLoading }] = useSaveServiceEndMutation();
  const [userId, setUserId] = useState('');
  const [date, setDate] = useState('');
  const teachers = data?.data ?? [];
  const leaving = teachers.filter((t) => t.LeaveDate);

  const save = async (UserID, LeaveDate) => {
    try {
      await saveEnd({ userId: UserID, LeaveDate }).unwrap();
      setUserId('');
      setDate('');
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };
  const remove = async (t) => {
    const yes = await salaryAlert.confirm({ title: 'বিদায়ের তারিখ মুছবেন?', text: `${t.UserName}: ${bnDate(t.LeaveDate)}`, danger: true });
    if (yes) save(t.UserID, null);
  };

  if (error) return <p className="text-sm text-rose-600">{errorOf(error)}</p>;
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div>
        <p className="text-sm font-semibold text-slate-800">কোনো শিক্ষক চাকরি ছাড়ছেন?</p>
        <p className="text-xs text-slate-500">
          শেষ দিনটা এখানে দিন। শেষ বেতন পরিশোধ হওয়া পর্যন্ত শিক্ষককে নিষ্ক্রিয় করবেন না। যোগদানের তারিখ শিক্ষকের তথ্য থেকে আসে।
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-56 text-xs font-medium text-slate-700">
          শিক্ষক
          <select id="leave-teacher" className={`${inputCls} mt-1 block w-full`} value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">শিক্ষক বাছুন</option>
            {teachers.filter((t) => t.IsActive).map((t) => <option key={t.UserID} value={t.UserID}>{toBn(t.UserCode ?? '')} - {t.UserName}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-700">
          চাকরির শেষ দিন
          <input id="leave-date" type="date" className={`${inputCls} mt-1 block`} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button type="button" className={plainBtn} disabled={!userId || !date || isLoading} onClick={() => save(Number(userId), date)}>তারিখ সংরক্ষণ</button>
      </div>
      {leaving.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {leaving.map((t) => (
            <span key={t.UserID} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700">
              {t.UserName}: {bnDate(t.LeaveDate)}
              <button type="button" className="font-semibold text-red-700 hover:underline" aria-label={`${t.UserName} এর তারিখ মুছুন`} onClick={() => remove(t)}>মুছুন</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const PartMonthModal = ({ isOpen, onClose, yearId, monthId, monthLabel, onApplied }) => {
  const { data, error, isFetching } = useGetPartMonthQuery(
    { YearID: yearId, MonthID: monthId },
    { skip: !isOpen || !yearId || !monthId, refetchOnMountOrArgChange: true }
  );
  const [applyCut, { isLoading: applying }] = useApplyPartMonthMutation();
  const [saveSetting, { isLoading: savingHead }] = useSavePartMonthSettingMutation();
  const [headOpen, setHeadOpen] = useState(false);
  const [days, setDays] = useState({}); // SheetID -> কর্তনের দিন (লেখা)
  const [picked, setPicked] = useState({});
  const info = data?.data;
  const rows = useMemo(() => info?.rows ?? [], [info]);
  const monthDays = info?.monthDays ?? 30;

  useEffect(() => {
    if (!isOpen) return;
    setDays(Object.fromEntries(rows.map((r) => [r.SheetID, String(r.CutDays)])));
    // পুরো মাস বাইরে (যোগদানের তারিখ ভুল হতে পারে) বা শিটে অন্য টাকা থাকলে নিজে থেকে টিক পড়ে না
    setPicked(
      Object.fromEntries(
        rows.map((r) => [r.SheetID, r.Status === 'DRAFT' && r.WorkDays > 0 && r.CutDays > 0 && (r.CurrentAmount === 0 || r.CurrentAmount === r.CutAmount)])
      )
    );
  }, [isOpen, rows]);

  if (!isOpen) return null;

  const badDays = (r) => {
    const v = Number(days[r.SheetID]);
    return days[r.SheetID] === '' || !(v >= 0 && v <= monthDays && Number.isInteger(v * 2));
  };
  const amountOf = (r) => (badDays(r) ? 0 : Math.round((r.Gross / monthDays) * Number(days[r.SheetID]) * 100) / 100);
  const chosen = rows.filter((r) => r.Status === 'DRAFT' && picked[r.SheetID]);
  const total = chosen.reduce((a, r) => a + amountOf(r), 0);
  const ready = info?.head && !info.needsRange && !error;

  const apply = async () => {
    const yes = await salaryAlert.confirm({ title: 'কর্তন বসাবেন?', text: `${toBn(chosen.length)} জনের খসড়া শিটে মোট ${bnAmount(total)} টাকা কর্তন বসবে।` });
    if (!yes) return;
    try {
      const res = await applyCut({
        YearID: yearId,
        MonthID: monthId,
        Items: chosen.map((r) => ({ SheetID: r.SheetID, Days: Number(days[r.SheetID]) })),
      }).unwrap();
      const skipped = res?.skipped ?? [];
      onApplied?.(`${toBn(res?.updated ?? 0)} টি শিটে আংশিক মাসের কর্তন বসানো হয়েছে`);
      if (skipped.length) {
        salaryAlert.error(`${toBn(skipped.length)} টি শিট বাদ গেছে:\n${skipped.map((s) => `${s.UserName}: ${s.Reason}`).join('\n')}`);
      }
      onClose();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  // দুইটা dialog একসাথে না রেখে খাত বাছার সময় শুধু সেটাই দেখানো হয়
  if (headOpen) {
    return (
      <FundHeadModal
        title="আংশিক মাসের কর্তন খাত"
        subtitle="চাকরিতে না থাকা দিনের টাকা কোন খাতে কাটবে"
        hint="তালিকায় না থাকলে বেতনের খাত পাতায় “আংশিক মাস কর্তন” নামে একটি কর্তন খাত তৈরি করুন। অনুপস্থিতি, PF বা ঋণের খাত এখানে দেওয়া যাবে না।"
        currentId={info?.head?.HeadID}
        saving={savingHead}
        onSave={(HeadID) => saveSetting({ HeadID }).unwrap()}
        onClose={() => setHeadOpen(false)}
      />
    );
  }

  return (
    <Modal
      isOpen
      onClose={() => !applying && onClose()}
      title="মাসের মাঝে যোগদান / বিদায়"
      subtitle={monthLabel}
      size="5xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">{ready && rows.length > 0 && <>মোট কর্তন <b>৳ {bnAmount(total)}</b></>}</p>
          <div className="flex gap-2">
            <button type="button" className={plainBtn} onClick={onClose} disabled={applying}>বন্ধ করুন</button>
            <button type="button" className={primaryBtn} onClick={apply} disabled={!ready || isFetching || applying || chosen.length === 0 || chosen.some(badDays)}>
              {applying ? 'বসানো হচ্ছে…' : `${toBn(chosen.length)} জনের শিটে বসান`}
            </button>
          </div>
        </div>
      }
    >
      {error ? (
        <p className="py-10 text-center text-sm text-rose-600">{error?.data?.error || 'হিসাব আনতে সমস্যা হয়েছে'}</p>
      ) : !info ? (
        <p className="py-10 text-center text-sm text-slate-500">হিসাব আনা হচ্ছে…</p>
      ) : !info.head ? (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-600">কোন কর্তন খাতে টাকা কাটবে তা একবার ঠিক করে দিন।</p>
          <button type="button" className={`${primaryBtn} mt-4`} onClick={() => setHeadOpen(true)}>খাত বাছুন</button>
        </div>
      ) : (
        <div className="space-y-3">
          <LeaveDates />
          {info.needsRange ? (
            <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm text-amber-900">এই মাস কোন তারিখ থেকে কোন তারিখ, তা একবার দিন।</p>
              <MonthRangeForm monthId={monthId} onDone={() => {}} />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span><b>{bnDate(info.range?.StartDate)}</b> থেকে <b>{bnDate(info.range?.EndDate)}</b> ({toBn(monthDays)} দিন)</span>
                <button type="button" className="text-xs font-semibold text-indigo-700 underline underline-offset-2" onClick={() => setHeadOpen(true)}>খাত: {info.head.HeadName}</button>
              </div>
              {rows.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">এই মাসের শিটে মাঝপথে যোগদান বা বিদায়ের কেউ নেই</p>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-600">
                      <tr>
                        <th className="w-10 px-3 py-2" />
                        <th className="px-2 py-2 text-left">শিক্ষক</th>
                        <th className="px-2 py-2 text-right">পুরো মাসের বেতন</th>
                        <th className="px-2 py-2 text-right">চাকরিতে ছিলেন</th>
                        <th className="px-2 py-2 text-center">কর্তনের দিন</th>
                        <th className="px-3 py-2 text-right">কর্তন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((r) => {
                        const locked = r.Status !== 'DRAFT';
                        const off = locked || !picked[r.SheetID];
                        return (
                          <tr key={r.SheetID} className={locked ? 'bg-slate-50 text-slate-400' : off ? 'text-slate-500' : 'text-slate-800'}>
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                aria-label={`${r.UserName} বাছুন`}
                                disabled={locked}
                                checked={Boolean(picked[r.SheetID])}
                                onChange={(e) => setPicked((p) => ({ ...p, [r.SheetID]: e.target.checked }))}
                              />
                            </td>
                            <td className="px-2 py-2">
                              <p className="font-semibold">{r.UserName}</p>
                              <p className="text-xs text-slate-500">
                                কোড {toBn(r.UserCode)}
                                {r.JoiningDate && ` · যোগদান ${bnDate(r.JoiningDate)}`}
                                {r.LeaveDate && ` · শেষ দিন ${bnDate(r.LeaveDate)}`}
                                {locked && ' · চূড়ান্ত, বদলাবে না'}
                              </p>
                              {!locked && r.WorkDays === 0 && <p className="text-xs font-medium text-amber-700">এই মাসে চাকরিতেই ছিলেন না। তারিখ ঠিক আছে কি না দেখুন</p>}
                              {!locked && r.CurrentAmount > 0 && r.CurrentAmount !== r.CutAmount && (
                                <p className="text-xs font-medium text-amber-700">শিটে এখন ৳ {bnAmount(r.CurrentAmount)} আছে, টিক দিলে বদলে যাবে</p>
                              )}
                            </td>
                            <td className="px-2 py-2 text-right whitespace-nowrap">{bnAmount(r.Gross)}</td>
                            <td className="px-2 py-2 text-right whitespace-nowrap">{toBn(r.WorkDays)} দিন</td>
                            <td className="px-2 py-2 text-center">
                              <input
                                type="number"
                                min="0"
                                max={monthDays}
                                step="0.5"
                                aria-label={`${r.UserName} কর্তনের দিন`}
                                disabled={off}
                                value={days[r.SheetID] ?? ''}
                                onChange={(e) => setDays((d) => ({ ...d, [r.SheetID]: e.target.value }))}
                                className={`${inputCls} w-20 text-center disabled:bg-slate-100 ${!off && badDays(r) ? 'border-red-500' : ''}`}
                              />
                            </td>
                            <td className="px-3 py-2 text-right font-semibold whitespace-nowrap">৳ {bnAmount(off ? r.CurrentAmount : amountOf(r))}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
};
PartMonthModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  yearId: PropTypes.number,
  monthId: PropTypes.number,
  monthLabel: PropTypes.string,
  onApplied: PropTypes.func,
};
