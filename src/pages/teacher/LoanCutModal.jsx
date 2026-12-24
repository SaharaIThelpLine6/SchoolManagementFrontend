// LoanCutModal.jsx: এই মাসের ঋণের কিস্তি দেখা ও খসড়া শিটে বসানো
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { bnAmount, toBn } from '../../Data/salaryReportConfig';
import { useApplyLoanCutMutation, useGetLoanCutQuery } from '../../features/teachers/teachersSlice';

const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const LoanCutModal = ({ isOpen, onClose, yearId, monthId, monthLabel, onApplied }) => {
  const { data, error, isFetching } = useGetLoanCutQuery(
    { YearID: yearId, MonthID: monthId },
    { skip: !isOpen || !yearId || !monthId, refetchOnMountOrArgChange: true }
  );
  const [applyCut, { isLoading: applying }] = useApplyLoanCutMutation();
  const [amounts, setAmounts] = useState({}); // SheetID -> কিস্তি (লেখা)
  const [picked, setPicked] = useState({});
  const rows = useMemo(() => data?.data?.rows ?? [], [data]);

  useEffect(() => {
    if (!isOpen) return;
    setAmounts(Object.fromEntries(rows.map((r) => [r.SheetID, String(r.Suggested)])));
    // শিটে আলাদা টাকা লেখা থাকলে টিক থাকে না, না হলে ভুলে বদলে যেত
    setPicked(
      Object.fromEntries(
        rows.map((r) => [r.SheetID, r.Status === 'DRAFT' && r.Suggested > 0 && (r.CurrentAmount === 0 || r.CurrentAmount === r.Suggested)])
      )
    );
  }, [isOpen, rows]);

  const problemOf = (r) => {
    const v = Number(amounts[r.SheetID]);
    if (amounts[r.SheetID] === '' || !(v >= 0)) return 'টাকা দিন';
    if (v > r.Available) return 'বাকির চেয়ে বেশি';
    if (v > r.NetBefore) return 'বেতনের চেয়ে বেশি';
    return '';
  };
  const chosen = rows.filter((r) => r.Status === 'DRAFT' && picked[r.SheetID]);
  const total = round2(chosen.reduce((a, r) => a + (problemOf(r) ? 0 : Number(amounts[r.SheetID])), 0));
  const hasBad = chosen.some(problemOf);

  const apply = async () => {
    const yes = await salaryAlert.confirm({ title: 'কিস্তি বসাবেন?', text: `${toBn(chosen.length)} জনের খসড়া শিটে মোট ${bnAmount(total)} টাকা কিস্তি বসবে।` });
    if (!yes) return;
    try {
      const res = await applyCut({
        YearID: yearId,
        MonthID: monthId,
        Items: chosen.map((r) => ({ SheetID: r.SheetID, Amount: Number(amounts[r.SheetID]) })),
      }).unwrap();
      const skipped = res?.skipped ?? [];
      onApplied?.(`${toBn(res?.updated ?? 0)} টি শিটে ঋণের কিস্তি বসানো হয়েছে`);
      if (skipped.length) {
        salaryAlert.error(`${toBn(skipped.length)} টি শিট বাদ গেছে:\n${skipped.map((s) => `${s.UserName}: ${toBn(s.Reason)}`).join('\n')}`);
      }
      onClose();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'কিস্তি বসাতে সমস্যা হয়েছে');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !applying && onClose()}
      title="ঋণের কিস্তি"
      subtitle={monthLabel}
      size="4xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">{rows.length > 0 && !error && <>মোট কিস্তি <b>৳ {bnAmount(total)}</b></>}</p>
          <div className="flex gap-2">
            <button type="button" className={plainBtn} onClick={onClose} disabled={applying}>বাতিল</button>
            <button type="button" className={primaryBtn} onClick={apply} disabled={Boolean(error) || isFetching || applying || hasBad || chosen.length === 0}>
              {applying ? 'বসানো হচ্ছে…' : `${toBn(chosen.length)} জনের শিটে বসান`}
            </button>
          </div>
        </div>
      }
    >
      {isFetching && <p className="py-10 text-center text-sm text-slate-500">হিসাব আনা হচ্ছে…</p>}
      {!isFetching && error && <p className="py-10 text-center text-sm text-rose-600">{error?.data?.error || 'হিসাব আনতে সমস্যা হয়েছে'}</p>}
      {!isFetching && !error && rows.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">এই মাসের শিটে থাকা কোনো শিক্ষকের ঋণ বাকি নেই</p>
      )}
      {!isFetching && !error && rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="w-10 px-3 py-2" />
                <th className="px-2 py-2 text-left">শিক্ষক</th>
                <th className="px-2 py-2 text-right">কিস্তির আগে নিট বেতন</th>
                <th className="px-2 py-2 text-right">ঋণ বাকি</th>
                <th className="px-3 py-2 text-right">এই মাসের কিস্তি</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => {
                const locked = r.Status !== 'DRAFT';
                const off = locked || !picked[r.SheetID];
                const problem = off ? '' : problemOf(r);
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
                      <p className="text-xs text-slate-500">কোড {toBn(r.UserCode)}{locked && ' · চূড়ান্ত, বদলাবে না'}</p>
                      {!locked && r.CurrentAmount > 0 && r.CurrentAmount !== r.Suggested && (
                        <p className="text-xs font-medium text-amber-700">শিটে এখন ৳ {bnAmount(r.CurrentAmount)} আছে, টিক দিলে বদলে যাবে</p>
                      )}
                      {!locked && r.Suggested === 0 && r.Available > 0 && <p className="text-xs text-slate-500">কিস্তি কাটা এখনো শুরু হয়নি</p>}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">{bnAmount(r.NetBefore)}</td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">{bnAmount(r.Available)}</td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        aria-label={`${r.UserName} কিস্তি`}
                        disabled={off}
                        value={off && r.CurrentAmount > 0 ? r.CurrentAmount : amounts[r.SheetID] ?? ''}
                        onChange={(e) => setAmounts((a) => ({ ...a, [r.SheetID]: e.target.value }))}
                        className={`h-9 w-28 rounded-lg border bg-white px-2 text-right text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100 ${problem ? 'border-red-500' : 'border-slate-300'}`}
                      />
                      {problem && <p className="mt-0.5 text-xs text-red-600">{problem}</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
};
LoanCutModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  yearId: PropTypes.number,
  monthId: PropTypes.number,
  monthLabel: PropTypes.string,
  onApplied: PropTypes.func,
};
