// SalarySettingsModal.jsx: বেতন সেটিং (অনুপস্থিতি কর্তনের নিয়ম) ও বন্ধের তালিকা
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { bnAmount, bnDate, toBn } from '../../Data/salaryReportConfig';
import {
  useGetSalarySettingsQuery,
  useSaveSalarySettingsMutation,
  useGetSalaryHolidaysQuery,
  useCreateSalaryHolidayMutation,
  useUpdateSalaryHolidayMutation,
  useDeleteSalaryHolidayMutation,
  useGetAbsentRatesQuery,
  useSaveAbsentRatesMutation,
  useGetStructuresQuery,
} from '../../features/teachers/teachersSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

// JS এর getDay(): 0 = রবি ... 6 = শনি; সপ্তাহ শনিবার থেকে দেখাই
const WEEK = [
  { id: 6, name: 'শনি' }, { id: 0, name: 'রবি' }, { id: 1, name: 'সোম' }, { id: 2, name: 'মঙ্গল' },
  { id: 3, name: 'বুধ' }, { id: 4, name: 'বৃহঃ' }, { id: 5, name: 'শুক্র' },
];
const inputCls =
  'w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const labelCls = 'block text-xs font-medium text-slate-700 mb-1';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const errorOf = (err) => err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে';

const Toggle = ({ checked, onChange, title, hint }) => (
  <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
    <span>
      <span className="block text-sm font-semibold text-slate-800">{title}</span>
      <span className="block text-xs text-slate-500">{hint}</span>
    </span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
    <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-indigo-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-300" />
  </label>
);
Toggle.propTypes = { checked: PropTypes.bool, onChange: PropTypes.func, title: PropTypes.string, hint: PropTypes.string };

// "১ দিনের টাকা" ট্যাব আপাতত লুকানো; আবার দেখাতে true করুন
const SHOW_DAY_RATE = false;

const EMPTY_HOLIDAY = { id: null, Title: '', StartDate: '', EndDate: '' };

const HolidayList = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_payroll, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_payroll, 'edit');
  const canDelete = hasPermission(permissionsDataList.teacher_payroll, 'delete');
  const { data, isLoading, error } = useGetSalaryHolidaysQuery();
  const [createHoliday, { isLoading: creating }] = useCreateSalaryHolidayMutation();
  const [updateHoliday, { isLoading: updating }] = useUpdateSalaryHolidayMutation();
  const [deleteHoliday] = useDeleteSalaryHolidayMutation();
  const [form, setForm] = useState(EMPTY_HOLIDAY);
  const rows = data?.data ?? [];
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    const body = { Title: form.Title.trim(), StartDate: form.StartDate, EndDate: form.EndDate || form.StartDate };
    try {
      if (form.id) await updateHoliday({ holidayId: form.id, ...body }).unwrap();
      else await createHoliday(body).unwrap();
      setForm(EMPTY_HOLIDAY);
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  const remove = async (row) => {
    const yes = await salaryAlert.confirm({ title: 'বন্ধটি মুছবেন?', text: `${row.Title} তালিকা থেকে মুছে যাবে` });
    if (!yes) return;
    try {
      await deleteHoliday(row.HolidayID).unwrap();
      if (form.id === row.HolidayID) setForm(EMPTY_HOLIDAY);
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  if (error) return <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'তালিকা আনতে সমস্যা হয়েছে'}</p>;

  return (
    <div className="space-y-4">
      {(form.id ? canEdit : canAdd) && (
        <form onSubmit={save} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_150px_150px_auto] sm:items-end">
          <div>
            <label className={labelCls} htmlFor="holiday-title">বন্ধের নাম</label>
            <input id="holiday-title" className={inputCls} value={form.Title} maxLength={100} onChange={set('Title')} placeholder="যেমন: ঈদুল আযহা" />
          </div>
          <div>
            <label className={labelCls} htmlFor="holiday-from">শুরু</label>
            <input id="holiday-from" type="date" className={inputCls} value={form.StartDate} onChange={set('StartDate')} />
          </div>
          <div>
            <label className={labelCls} htmlFor="holiday-to">শেষ (এক দিন হলে খালি)</label>
            <input id="holiday-to" type="date" className={inputCls} value={form.EndDate} min={form.StartDate} onChange={set('EndDate')} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className={`${primaryBtn} h-10 whitespace-nowrap`} disabled={creating || updating || !form.Title.trim() || !form.StartDate}>
              {form.id ? 'আপডেট' : 'যোগ করুন'}
            </button>
            {form.id && <button type="button" className={`${plainBtn} h-10`} onClick={() => setForm(EMPTY_HOLIDAY)}>বাতিল</button>}
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="py-6 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
          এখনো কোনো বন্ধ যোগ করা হয়নি। এই তালিকার দিনে কারো বেতন কাটা হবে না।
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {rows.map((h) => (
            <li key={h.HolidayID} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{h.Title}</p>
                <p className="text-xs text-slate-500">
                  {bnDate(h.StartDate)}{h.EndDate !== h.StartDate ? ` থেকে ${bnDate(h.EndDate)}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {canEdit && (
                  <button
                    type="button"
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    onClick={() => setForm({ id: h.HolidayID, Title: h.Title, StartDate: h.StartDate, EndDate: h.EndDate })}
                  >
                    এডিট
                  </button>
                )}
                {canDelete && (
                  <button type="button" className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100" onClick={() => remove(h)}>
                    মুছুন
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const SalaryHolidayModal = ({ isOpen, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="বন্ধের তালিকা"
    subtitle="এই তালিকার দিনে কারো বেতন কাটা হবে না"
    size="3xl"
    footer={<button type="button" className={plainBtn} onClick={onClose}>বন্ধ করুন</button>}
  >
    <HolidayList />
  </Modal>
);
SalaryHolidayModal.propTypes = { isOpen: PropTypes.bool, onClose: PropTypes.func.isRequired };

// শিক্ষকভেদে ১ দিনের কর্তন; খালি = মূল বেতন থেকে, ০ = কাটবে না
const RateTab = ({ onSaved }) => {
  const { data, isLoading, error } = useGetAbsentRatesQuery();
  const [saveRates, { isLoading: saving }] = useSaveAbsentRatesMutation();
  const [edits, setEdits] = useState({}); // UserID -> লেখা
  const [fill, setFill] = useState('');
  const [search, setSearch] = useState('');
  const rows = useMemo(() => data?.data ?? [], [data]);
  const savedText = (r) => (r.DayRate === null ? '' : String(r.DayRate));
  const textOf = (r) => edits[r.UserID] ?? savedText(r);
  const changed = rows.filter((r) => textOf(r) !== savedText(r));
  const bad = changed.some((r) => textOf(r) !== '' && !(Number(textOf(r)) >= 0));
  const q = search.trim().toLowerCase();
  const shown = rows.filter((r) => !q || `${r.UserName ?? ''} ${r.UserCode ?? ''}`.toLowerCase().includes(q));

  const save = async () => {
    try {
      await saveRates({ Items: changed.map((r) => ({ UserID: r.UserID, DayRate: textOf(r) === '' ? null : Number(textOf(r)) })) }).unwrap();
      setEdits({});
      onSaved?.();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  if (error) return <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'তালিকা আনতে সমস্যা হয়েছে'}</p>;
  if (isLoading) return <p className="py-8 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>;
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
        ১ দিন অনুপস্থিত থাকলে কত টাকা কাটবে তা লিখুন। <b>খালি</b> রাখলে মূল বেতন ÷ মাসের দিন ধরে হিসাব হবে, <b>০</b> দিলে ওই শিক্ষকের টাকা কাটবে না।
      </p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <input aria-label="শিক্ষক খুঁজুন" className={`${inputCls} sm:w-56`} placeholder="নাম বা কোড দিয়ে খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex gap-2">
          <input id="rate-fill" type="number" min="0" step="0.01" aria-label="খালি ঘরের টাকা" className={`${inputCls} w-28`} placeholder="টাকা" value={fill} onChange={(e) => setFill(e.target.value)} />
          <button
            type="button"
            className={`${plainBtn} h-10 whitespace-nowrap`}
            disabled={fill === '' || !(Number(fill) >= 0)}
            onClick={() => setEdits((p) => ({ ...p, ...Object.fromEntries(shown.filter((r) => textOf(r) === '').map((r) => [r.UserID, fill])) }))}
          >
            খালি ঘরে বসান
          </button>
        </div>
      </div>
      <div className="max-h-[45vh] overflow-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
            <tr>
              <th className="px-3 py-2 text-left">শিক্ষক</th>
              <th className="px-3 py-2 text-right">মূল বেতন</th>
              <th className="px-3 py-2 text-right">১ দিনের কর্তন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((r) => (
              <tr key={r.UserID}>
                <td className="px-3 py-2">
                  <p className="font-semibold text-slate-800">{r.UserName}</p>
                  <p className="text-xs text-slate-500">কোড {toBn(r.UserCode ?? '')}</p>
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">{bnAmount(r.Base)}</td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label={`${r.UserName} এর ১ দিনের কর্তন`}
                    placeholder="মূল বেতন থেকে"
                    className="h-9 w-36 rounded-lg border border-slate-300 bg-white px-2 text-right text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    value={textOf(r)}
                    onChange={(e) => setEdits((p) => ({ ...p, [r.UserID]: e.target.value }))}
                  />
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={3} className="py-8 text-center text-slate-500">কোনো শিক্ষক পাওয়া যায়নি</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-3">
        {changed.length > 0 && <span className="text-xs text-slate-500">{toBn(changed.length)} জনের টাকা বদলেছে</span>}
        <button type="button" className={primaryBtn} disabled={!changed.length || bad || saving} onClick={save}>{saving ? '…' : 'টাকা সংরক্ষণ'}</button>
      </div>
    </div>
  );
};
RateTab.propTypes = { onSaved: PropTypes.func };

export const SalarySettingsModal = ({ isOpen, onClose, heads, onSaved }) => {
  const [tab, setTab] = useState('rule');
  const [form, setForm] = useState(null);
  const { data, error, isFetching } = useGetSalarySettingsQuery(undefined, { skip: !isOpen });
  const { data: structureRes } = useGetStructuresQuery(undefined, { skip: !isOpen });
  const [saveSettings, { isLoading: saving }] = useSaveSalarySettingsMutation();

  useEffect(() => {
    if (isOpen && data?.data) setForm(data.data);
  }, [isOpen, data]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const toggleDay = (id) =>
    setForm((f) => ({
      ...f,
      WeeklyOffDays: f.WeeklyOffDays.includes(id) ? f.WeeklyOffDays.filter((d) => d !== id) : [...f.WeeklyOffDays, id],
    }));
  const cutHeads = heads.filter((h) => h.headType === 'DEDUCTION' && h.isActive);

  // বাছা খাতে যাদের কাঠামোতে টাকা আছে; সংরক্ষণ দিলে তা শূন্য হবে
  const inStructure = form?.AbsentCutOn && form.AbsentHeadID
    ? (structureRes?.data ?? []).filter((s) => Number(s.HeadID) === Number(form.AbsentHeadID) && Number(s.Amount) > 0).length
    : 0;

  const save = async () => {
    try {
      const res = await saveSettings({
        ...form,
        FreeAbsentDays: Number(form.FreeAbsentDays) || 0,
        LateDaysPerAbsent: Number(form.LateDaysPerAbsent) || 0,
      }).unwrap();
      onSaved?.();
      onClose();
      const cleared = (res?.cleared ?? []).filter((c) => c.Amount > 0);
      if (cleared.length) {
        salaryAlert.warning(
          `এখন থেকে হাজিরা দেখে কাটবে। আগে বেতন নির্ধারণে ছিল:\n${cleared.map((c) => `${c.UserName}: ৳ ${bnAmount(c.Amount)}`).join('\n')}`,
          'বেতন নির্ধারণের টাকা শূন্য করা হয়েছে'
        );
      }
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  const tabCls = (id) =>
    `flex-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${tab === id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="বেতন সেটিং"
      subtitle="অনুপস্থিতি কর্তনের নিয়ম"
      size="3xl"
      footer={
        <>
          <button type="button" className={plainBtn} onClick={onClose} disabled={saving}>বন্ধ করুন</button>
          {tab === 'rule' && (
            <button type="button" className={primaryBtn} onClick={save} disabled={saving || !form || (form.AbsentCutOn && !form.AbsentHeadID)}>
              {saving ? 'সংরক্ষণ হচ্ছে…' : 'সংরক্ষণ'}
            </button>
          )}
        </>
      }
    >
      {SHOW_DAY_RATE && (
        <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1">
          <button type="button" className={tabCls('rule')} onClick={() => setTab('rule')}>কর্তনের নিয়ম</button>
          <button type="button" className={tabCls('rate')} onClick={() => setTab('rate')}>১ দিনের টাকা</button>
        </div>
      )}

      {tab === 'rate' && <RateTab onSaved={onSaved} />}

      {tab === 'rule' && error && (
        <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'সেটিং আনতে সমস্যা হয়েছে'}</p>
      )}
      {tab === 'rule' && !error && !form && isFetching && (
        <p className="py-8 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>
      )}
      {tab === 'rule' && !error && form && (
        <div className="space-y-4">
          <Toggle
            checked={form.AbsentCutOn}
            onChange={(v) => set('AbsentCutOn', v)}
            title="অনুপস্থিতি কর্তন চালু"
            hint="চালু থাকলে হাজিরা দেখে খসড়া বেতন শিটে টাকা নিজে থেকে কাটবে। চূড়ান্ত করার আগে দেখে নিতে ও বদলাতে পারবেন।"
          />

          <div>
            <label className={labelCls} htmlFor="absent-head">কোন খাতে কর্তন বসবে</label>
            <select id="absent-head" className={inputCls} value={form.AbsentHeadID ?? ''} onChange={(e) => set('AbsentHeadID', Number(e.target.value) || null)}>
              <option value="">খাত বাছুন</option>
              {cutHeads.map((h) => <option key={h.headId} value={h.headId}>{h.headName}</option>)}
            </select>
            {inStructure > 0 && (
              <p className="mt-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                {toBn(inStructure)} জনের বেতন নির্ধারণে এই খাতে টাকা লেখা আছে। সংরক্ষণ দিলে সেগুলো শূন্য হয়ে যাবে, তারপর শুধু হাজিরা দেখে কাটবে।
              </p>
            )}
            {cutHeads.length === 0 && (
              <p className="mt-1 text-xs text-amber-700">কোনো কর্তন খাত নেই। আগে বেতনের খাত পাতায় &quot;অনুপস্থিতি কর্তন&quot; নামে একটি কর্তন খাত তৈরি করুন।</p>
            )}
          </div>

          <div>
            <p className={labelCls}>সাপ্তাহিক বন্ধ (এক বা একাধিক দিন)</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {WEEK.map((d) => {
                const on = form.WeeklyOffDays.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleDay(d.id)}
                    className={`h-10 rounded-lg border text-sm font-semibold transition-colors ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="free-days">মাসে কয় দিন অনুপস্থিতি মাফ</label>
              <input id="free-days" type="number" min="0" max="31" className={inputCls} value={form.FreeAbsentDays} onChange={(e) => set('FreeAbsentDays', e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">০ দিলে কোনো দিন মাফ নেই</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="late-days">কয় দিন দেরিতে ১ দিন অনুপস্থিত</label>
              <input id="late-days" type="number" min="0" max="31" className={inputCls} value={form.LateDaysPerAbsent} onChange={(e) => set('LateDaysPerAbsent', e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">০ দিলে দেরির জন্য টাকা কাটবে না</p>
            </div>
          </div>

          <Toggle
            checked={form.BlankAsAbsent}
            onChange={(v) => set('BlankAsAbsent', v)}
            title="হাজিরা না থাকা দিন অনুপস্থিত ধরা হবে"
            hint="মেশিনে হাজিরা হলে অনুপস্থিত দিনটা ফাঁকা থাকে, তখন এটা চালু করুন। বন্ধ থাকলে ফাঁকা দিন শুধু যাচাইয়ের জন্য দেখাবে।"
          />

          <p className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
            হিসাব: মূল বেতন ÷ মাসের মোট দিন × কর্তনের দিন। যেমন {toBn('15000')} ÷ {toBn(30)} × {toBn(2)} = {toBn('1000')} টাকা। সাপ্তাহিক বন্ধ, তালিকার বন্ধ ও ছুটির দিন কাটা হয় না।{SHOW_DAY_RATE && ' নিজের মতো টাকা দিতে চাইলে “১ দিনের টাকা” ট্যাবে লিখুন।'}
          </p>
        </div>
      )}
    </Modal>
  );
};
SalarySettingsModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  heads: PropTypes.array.isRequired,
  onSaved: PropTypes.func,
};
