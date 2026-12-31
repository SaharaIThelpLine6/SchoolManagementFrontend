// AbsenceCutModal.jsx: শিক্ষকের হাজিরা থেকে অনুপস্থিতি কর্তন দেখা ও খসড়া শিটে বসানো
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { bnAmount, bnDate, toBn } from '../../Data/salaryReportConfig';
import {
  useGetAbsenceCutQuery,
  useApplyAbsenceCutMutation,
  useSaveSalaryMonthRangeMutation,
} from '../../features/teachers/teachersSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

const inputCls =
  'h-9 px-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const shortDates = (list) => list.map((d) => toBn(`${Number(d.slice(8))}/${Number(d.slice(5, 7))}`)).join(', ');

export const MonthRangeForm = ({ monthId, range, onDone, onCancel }) => {
  const [from, setFrom] = useState(range?.StartDate ?? '');
  const [to, setTo] = useState(range?.EndDate ?? '');
  const [saveRange, { isLoading }] = useSaveSalaryMonthRangeMutation();
  const save = async () => {
    try {
      await saveRange({ monthId, StartDate: from, EndDate: to }).unwrap();
      onDone();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <label className="text-xs font-medium text-slate-700">
        মাসের শুরু
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputCls} mt-1 block`} />
      </label>
      <label className="text-xs font-medium text-slate-700">
        মাসের শেষ
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputCls} mt-1 block`} />
      </label>
      <button type="button" className={primaryBtn} onClick={save} disabled={isLoading || !from || !to}>{isLoading ? '…' : 'তারিখ সংরক্ষণ'}</button>
      {onCancel && <button type="button" className={plainBtn} onClick={onCancel}>বাতিল</button>}
    </div>
  );
};
MonthRangeForm.propTypes = { monthId: PropTypes.number, range: PropTypes.object, onDone: PropTypes.func, onCancel: PropTypes.func };

export const AbsenceCutModal = ({ isOpen, onClose, yearId, monthId, monthLabel, onOpenSettings, onApplied }) => {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission(permissionsDataList.teacher_payroll, 'edit');
  const { data, error, isFetching } = useGetAbsenceCutQuery(
    { YearID: yearId, MonthID: monthId },
    { skip: !isOpen || !yearId || !monthId, refetchOnMountOrArgChange: true }
  );
  const [applyCut, { isLoading: applying }] = useApplyAbsenceCutMutation();
  const [days, setDays] = useState({}); // SheetID -> কর্তনের দিন (লেখা)
  const [picked, setPicked] = useState({}); // SheetID -> বসবে কি না
  const [editRange, setEditRange] = useState(false);

  const info = data?.data;
  const rows = useMemo(() => info?.rows ?? [], [info]);
  const drafts = useMemo(() => rows.filter((r) => r.Status === 'DRAFT'), [rows]);

  useEffect(() => {
    if (!isOpen) return;
    // হাতে লেখা টাকা থাকলে টিক দেওয়া থাকে না, না হলে ভুলে মুছে যেত
    setDays(Object.fromEntries(rows.map((r) => [r.SheetID, String(r.ManualDays ? r.AppliedDays ?? r.CutDays : r.CutDays)])));
    setPicked(Object.fromEntries(rows.map((r) => [r.SheetID, r.Status === 'DRAFT' && !r.HandTyped])));
    setEditRange(false);
  }, [isOpen, rows]);

  const daysOf = (r) => Number(days[r.SheetID]);
  const badDays = (r) => {
    const d = daysOf(r);
    return days[r.SheetID] === '' || !(d >= 0 && d <= (info?.monthDays ?? 31) && Number.isInteger(d * 2));
  };
  const amountOf = (r) => (badDays(r) ? 0 : round2((r.CustomRate ?? r.BaseAmount / (info?.monthDays || 30)) * daysOf(r)));
  const chosen = drafts.filter((r) => picked[r.SheetID]);
  const total = round2(chosen.reduce((a, r) => a + amountOf(r), 0));
  const cutCount = chosen.filter((r) => amountOf(r) > 0).length;
  const hasBad = chosen.some(badDays);
  const allPicked = drafts.length > 0 && chosen.length === drafts.length;

  const apply = async () => {
    const yes = await salaryAlert.confirm({
      title: 'কর্তন বসাবেন?',
      text: `${toBn(chosen.length)} জনের খসড়া শিট আপডেট হবে। কাটবে ${toBn(cutCount)} জনের, মোট ${bnAmount(total)} টাকা।`,
    });
    if (!yes) return;
    try {
      const res = await applyCut({
        YearID: yearId,
        MonthID: monthId,
        Items: chosen.map((r) => ({ SheetID: r.SheetID, Days: daysOf(r) })),
      }).unwrap();
      const skipped = res?.skipped ?? [];
      onApplied?.(`${toBn(res?.updated ?? 0)} টি শিটে কর্তন বসানো হয়েছে`);
      if (skipped.length) {
        salaryAlert.error(`${toBn(skipped.length)} টি শিট বাদ গেছে:\n${skipped.map((s) => `${s.UserName}: ${s.Reason}`).join('\n')}`);
      }
      onClose();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'কর্তন বসাতে সমস্যা হয়েছে');
    }
  };

  const ready = !error && info && !info.needsRange;
  const running = ready && info.today && info.range.EndDate >= info.today;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !applying && onClose()}
      title="হাজিরা থেকে অনুপস্থিতি কর্তন"
      subtitle={monthLabel}
      size="6xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            {ready && rows.length > 0 && <>কাটবে <b>{toBn(cutCount)}</b> জনের, মোট <b>৳ {bnAmount(total)}</b></>}
          </p>
          <div className="flex gap-2">
            <button type="button" className={plainBtn} onClick={onClose} disabled={applying}>বাতিল</button>
            {canEdit && (
              <button type="button" className={primaryBtn} onClick={apply} disabled={!ready || isFetching || applying || hasBad || chosen.length === 0}>
                {applying ? 'বসানো হচ্ছে…' : `${toBn(chosen.length)} জনের শিটে বসান`}
              </button>
            )}
          </div>
        </div>
      }
    >
      {isFetching && <p className="py-10 text-center text-sm text-slate-500">হাজিরা গোনা হচ্ছে…</p>}

      {!isFetching && error && (
        <div className="space-y-3 py-8 text-center">
          <p className="text-sm text-rose-600">{error?.data?.error || 'হাজিরা আনতে সমস্যা হয়েছে'}</p>
          {canEdit && error?.data?.needsSetting && <button type="button" className={primaryBtn} onClick={onOpenSettings}>বেতন সেটিং খুলুন</button>}
        </div>
      )}

      {!isFetching && !error && info?.needsRange && (
        <div className="space-y-3">
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            এই মাস কোন তারিখে শুরু ও শেষ তা নিজে থেকে বোঝা যাচ্ছে না (আরবি মাস বা দুই বছরের অর্থ বছর)। একবার লিখে দিন, পরে আর লাগবে না।
          </p>
          {canEdit && (
            <MonthRangeForm monthId={monthId} onDone={() => {}} />
          )}
        </div>
      )}

      {!isFetching && ready && (
        <div className="space-y-3">
          {editRange ? (
            <MonthRangeForm monthId={monthId} range={info.range} onDone={() => setEditRange(false)} onCancel={() => setEditRange(false)} />
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
              <span><b>{bnDate(info.range.StartDate)}</b> থেকে <b>{bnDate(info.range.EndDate)}</b> ({toBn(info.monthDays)} দিন)</span>
              {canEdit && (
                <button type="button" className="text-xs font-semibold text-indigo-700 underline underline-offset-2" onClick={() => setEditRange(true)}>তারিখ বদলান</button>
              )}
              <span>খাত: <b>{info.head.HeadName}</b></span>
              {info.holidays.length > 0 && <span>বন্ধ: {info.holidays.map((h) => h.Title).join(', ')}</span>}
            </div>
          )}

          {running && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              মাস এখনো শেষ হয়নি, {bnDate(info.today)} পর্যন্ত হাজিরা গোনা হয়েছে। মাস শেষে চূড়ান্ত করার আগে পাতাটি আবার খুলুন, তখন বাকি দিনও ধরা হবে।
            </p>
          )}
          {info.notTaken.length > 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {toBn(info.notTaken.length)} দিনে কোনো শিক্ষক উপস্থিত নেই, তাই হাজিরা নেওয়া হয়নি ধরে কারো টাকা কাটা হয়নি: {shortDates(info.notTaken)}। বন্ধ থাকলে বন্ধের তালিকায় যোগ করুন।
            </p>
          )}

          {rows.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">এই মাসের কোনো বেতনশীট নেই। আগে শিট তৈরি করুন।</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="w-10 px-3 py-2">
                      <input
                        type="checkbox"
                        aria-label="সব বাছুন"
                        disabled={!canEdit}
                        checked={allPicked}
                        onChange={(e) => setPicked(Object.fromEntries(drafts.map((r) => [r.SheetID, e.target.checked])))}
                      />
                    </th>
                    <th className="px-2 py-2 text-left">শিক্ষক</th>
                    <th className="px-2 py-2 text-right">মূল বেতন</th>
                    <th className="px-2 py-2 text-left">অনুপস্থিত</th>
                    <th className="px-2 py-2 text-center">ছুটি</th>
                    <th className="px-2 py-2 text-center">দেরি</th>
                    <th className="px-2 py-2 text-left">হাজিরা নেই</th>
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
                            disabled={locked || !canEdit}
                            checked={Boolean(picked[r.SheetID])}
                            onChange={(e) => setPicked((p) => ({ ...p, [r.SheetID]: e.target.checked }))}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <p className="font-semibold">{r.UserName}</p>
                          <p className="text-xs text-slate-500">
                            কোড {toBn(r.UserCode)}
                            {locked && ' · চূড়ান্ত, বদলাবে না'}
                          </p>
                          {!locked && r.HandTyped && (
                            <p className="text-xs font-medium text-amber-700">হাতে লেখা ৳ {bnAmount(r.CurrentAmount)} আছে, টিক দিলে বদলে যাবে</p>
                          )}
                          {r.CustomRate != null && <p className="text-xs text-indigo-700">{r.CustomRate > 0 ? `দিনে ৳ ${bnAmount(r.CustomRate)} (নিজের ঠিক করা)` : 'এই শিক্ষকের টাকা কাটা হয় না'}</p>}
                          {r.ManualDays && <p className="text-xs text-amber-700">দিন হাতে ঠিক করা, হাজিরায় {toBn(r.CutDays)} দিন</p>}
                          {!locked && r.CustomRate == null && r.BaseAmount <= 0 && <p className="text-xs font-medium text-amber-700">শিটে মূল বেতন ০</p>}
                        </td>
                        <td className="px-2 py-2 text-right whitespace-nowrap">{bnAmount(r.BaseAmount)}</td>
                        <td className="px-2 py-2">
                          {r.AbsentDates.length ? (
                            <>
                              <b>{toBn(r.AbsentDates.length)}</b>
                              <span className="block max-w-[170px] text-xs text-slate-500">{shortDates(r.AbsentDates)}</span>
                            </>
                          ) : '০'}
                        </td>
                        <td className="px-2 py-2 text-center">{toBn(r.LeaveDays)}</td>
                        <td className="px-2 py-2 text-center">{toBn(r.LateDates.length)}</td>
                        <td className="px-2 py-2">
                          {r.BlankDates.length ? (
                            <>
                              <b className="text-amber-700">{toBn(r.BlankDates.length)} {info.setting.BlankAsAbsent ? '(কাটা হবে)' : '(যাচাই করুন)'}</b>
                              <span className="block max-w-[190px] text-xs text-slate-500">{shortDates(r.BlankDates)}</span>
                            </>
                          ) : '০'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max={info.monthDays}
                            step="0.5"
                            aria-label={`${r.UserName} কর্তনের দিন`}
                            disabled={off || !canEdit}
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
        </div>
      )}
    </Modal>
  );
};
AbsenceCutModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  yearId: PropTypes.number,
  monthId: PropTypes.number,
  monthLabel: PropTypes.string,
  onOpenSettings: PropTypes.func,
  onApplied: PropTypes.func,
};
