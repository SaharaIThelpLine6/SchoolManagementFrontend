// SalaryIncrementPage.jsx: মূল বেতন বাড়ানো (এক বা অনেক জনের) ও প্রত্যেকের ইতিহাস
import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { DataTable } from './DataTable';
import { salaryAlert } from './salaryAlert';
import { bnDate, bnMoney, toBn, todayIso } from '../../Data/salaryReportConfig';
import {
  useCreateIncrementsMutation,
  useGetIncrementsQuery,
  useGetIncrementSummaryQuery,
} from '../../features/teachers/teachersSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

const inputCls =
  'w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const labelCls = 'block text-xs font-medium text-slate-700 mb-1';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';

const HistoryModal = ({ teacher, onClose }) => {
  const { data, error, isLoading } = useGetIncrementsQuery({ UserID: teacher.UserID });
  const rows = data?.data ?? [];
  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`${teacher.UserName} এর বেতনের ইতিহাস`}
      subtitle={`কোড ${toBn(teacher.UserCode ?? '')}`}
      size="4xl"
      footer={<button type="button" className={plainBtn} onClick={onClose}>বন্ধ করুন</button>}
    >
      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>
      ) : error ? (
        <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'ইতিহাস আনতে সমস্যা হয়েছে'}</p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">এখনো কোনো বদল লেখা হয়নি</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left">তারিখ</th>
                <th className="px-3 py-2 text-left">খাত</th>
                <th className="px-3 py-2 text-right">আগে</th>
                <th className="px-3 py-2 text-right">পরে</th>
                <th className="px-3 py-2 text-right">পার্থক্য</th>
                <th className="px-3 py-2 text-left">মন্তব্য</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...rows].reverse().map((r) => {
                const diff = r.NewAmount - r.OldAmount;
                return (
                  <tr key={r.IncrementID}>
                    <td className="px-3 py-2 whitespace-nowrap">{bnDate(r.EffectiveDate)}</td>
                    <td className="px-3 py-2">{r.HeadName}</td>
                    <td className="px-3 py-2 text-right">{bnMoney(r.OldAmount)}</td>
                    <td className="px-3 py-2 text-right font-semibold">{bnMoney(r.NewAmount)}</td>
                    <td className={`px-3 py-2 text-right whitespace-nowrap ${diff < 0 ? 'text-red-600' : 'text-emerald-700'}`}>{diff > 0 ? '+' : ''}{bnMoney(diff)}</td>
                    <td className="px-3 py-2 text-slate-600">{r.Remarks || (r.Source === 'EDIT' ? 'বেতন নির্ধারণ পাতা থেকে' : '')}</td>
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
HistoryModal.propTypes = { teacher: PropTypes.object.isRequired, onClose: PropTypes.func.isRequired };

export const SalaryIncrementPage = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.salary_setup, 'insert');
  const { data, error, isLoading } = useGetIncrementSummaryQuery();
  const [createIncrements, { isLoading: saving }] = useCreateIncrementsMutation();
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState({});
  const [mode, setMode] = useState('AMOUNT');
  const [value, setValue] = useState('');
  const [date, setDate] = useState(todayIso());
  const [remarks, setRemarks] = useState('');
  const [openTeacher, setOpenTeacher] = useState(null);

  const rows = useMemo(() => data?.data?.rows ?? [], [data]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.UserName ?? ''} ${r.UserCode ?? ''}`.toLowerCase().includes(q));
  }, [rows, search]);

  const v = Number(value);
  const okValue = v > 0 && (mode === 'AMOUNT' || v <= 100);
  // backend এর মতো: শতাংশের টাকা পূর্ণ টাকায় রাউন্ড
  const addOf = (r) => (okValue && r.Base > 0 ? (mode === 'PERCENT' ? Math.round((r.Base * v) / 100) : v) : 0);
  const chosen = rows.filter((r) => picked[r.UserID] && r.Base > 0);
  const total = chosen.reduce((a, r) => a + addOf(r), 0);
  const future = date > todayIso();
  const selectable = shown.filter((r) => r.Base > 0);
  const allPicked = selectable.length > 0 && selectable.every((r) => picked[r.UserID]);

  const apply = async () => {
    const yes = await salaryAlert.confirm({
      title: 'বেতন বাড়াবেন?',
      text: `${toBn(chosen.length)} জনের মূল বেতন বাড়বে, মাসে মোট ${bnMoney(total)} টাকা।`,
    });
    if (!yes) return;
    try {
      const res = await createIncrements({
        UserIDs: chosen.map((r) => r.UserID), Mode: mode, Value: v, EffectiveDate: date, Remarks: remarks.trim(),
      }).unwrap();
      setPicked({});
      setValue('');
      setRemarks('');
      salaryAlert.success(`${toBn(res?.updated ?? 0)} জনের মূল বেতন বেড়েছে`);
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-4 py-4 text-white shadow-lg sm:px-5">
        <h3 className="text-base font-bold leading-tight sm:text-[20px]">বেতন বৃদ্ধি</h3>
        <p className="text-xs text-white/80 sm:text-sm">মূল বেতন বাড়লে বেতন নির্ধারণে সাথে সাথে বসে, মূল বেতনের শতাংশে থাকা খাতও বাড়ে</p>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-white py-12 text-center text-sm text-rose-600">{error?.data?.error || 'তথ্য আনতে সমস্যা হয়েছে'}</p>
      ) : (
        <>
          {canAdd && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelCls} htmlFor="inc-mode">কীভাবে বাড়বে</label>
                  <select id="inc-mode" className={inputCls} value={mode} onChange={(e) => setMode(e.target.value)}>
                    <option value="AMOUNT">নির্দিষ্ট টাকা</option>
                    <option value="PERCENT">মূল বেতনের শতাংশ (%)</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="inc-value">{mode === 'PERCENT' ? 'কত শতাংশ' : 'কত টাকা'}</label>
                  <input id="inc-value" type="number" min="0" step="0.01" className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="inc-date">কোন তারিখ থেকে</label>
                  <input id="inc-date" type="date" max={todayIso()} className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="inc-remarks">মন্তব্য (ঐচ্ছিক)</label>
                  <input id="inc-remarks" className={inputCls} maxLength={250} placeholder="যেমন: বার্ষিক বৃদ্ধি" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`text-xs ${future ? 'text-red-600' : 'text-slate-500'}`}>
                  {future
                    ? 'আগামী তারিখ দেওয়া যাবে না, কারণ বেতন সাথে সাথে বদলায়'
                    : 'আগে তৈরি খসড়া শিটে নতুন বেতন আনতে মাসিক বেতন পাতায় “বেতন নির্ধারণ আপডেট করুন” চাপুন। পুরনো তারিখ দিলে আগের মাসের বকেয়া নিজে থেকে যোগ হয় না।'}
                </p>
                <button type="button" className={primaryBtn} disabled={!chosen.length || !okValue || !date || future || saving} onClick={apply}>
                  {saving ? '…' : `${toBn(chosen.length)} জনের বেতন বাড়ান`}
                </button>
              </div>
            </div>
          )}

          <DataTable
            isLoading={isLoading}
            isEmpty={shown.length === 0}
            emptyTitle="কোনো শিক্ষক পাওয়া যায়নি"
            searchQuery={search}
            onSearchChange={setSearch}
            searchPlaceholder="নাম বা কোড দিয়ে খুঁজুন"
          >
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="সবাইকে বাছুন"
                      disabled={!canAdd}
                      checked={allPicked}
                      onChange={(e) => setPicked((p) => ({ ...p, ...Object.fromEntries(selectable.map((r) => [r.UserID, e.target.checked])) }))}
                    />
                  </th>
                  <th className="px-3 py-3 text-left">শিক্ষক</th>
                  <th className="px-3 py-3 text-right">এখন মূল বেতন</th>
                  <th className="px-3 py-3 text-right">নতুন মূল বেতন</th>
                  <th className="px-3 py-3 text-left">শেষ বদল</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => {
                  const add = picked[r.UserID] ? addOf(r) : 0;
                  return (
                    <tr key={r.UserID}>
                      <td className="px-4 py-2.5 text-center">
                        <input
                          type="checkbox"
                          aria-label={`${r.UserName} বাছুন`}
                          disabled={!canAdd || r.Base <= 0}
                          checked={Boolean(picked[r.UserID]) && r.Base > 0}
                          onChange={(e) => setPicked((p) => ({ ...p, [r.UserID]: e.target.checked }))}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-800">{r.UserName}</p>
                        <p className="text-xs text-slate-500">কোড {toBn(r.UserCode ?? '')}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right">{r.Base > 0 ? bnMoney(r.Base) : <span className="text-xs text-amber-700">বেতন নির্ধারণে দেওয়া নেই</span>}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-700">{add > 0 ? bnMoney(r.Base + add) : ''}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {r.Last ? `${bnDate(r.Last.Date)}: ${bnMoney(r.Last.OldAmount)} থেকে ${bnMoney(r.Last.NewAmount)}` : '-'}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                          onClick={() => setOpenTeacher(r)}
                        >
                          ইতিহাস
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DataTable>
        </>
      )}
      {openTeacher && <HistoryModal teacher={openTeacher} onClose={() => setOpenTeacher(null)} />}
    </div>
  );
};
