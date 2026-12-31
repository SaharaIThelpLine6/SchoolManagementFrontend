// ProvidentFundPage.jsx: শিক্ষকের ভবিষ্যৎ তহবিল (PF), শুধু শিক্ষকের নিজের অংশ
// জমা আসে চূড়ান্ত বেতনশীটের PF খাত থেকে; এখানে শুধু আগের জমা ও উত্তোলন লেখা হয়
import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { skipToken } from '@reduxjs/toolkit/query';
import { Modal } from './Modal';
import { DataTable } from './DataTable';
import { FundHeadModal } from './FundHeadModal';
import { salaryAlert } from './salaryAlert';
import { bnDate, bnMoney, toBn, todayIso } from '../../Data/salaryReportConfig';
import {
  useGetPfSummaryQuery,
  useGetPfLedgerQuery,
  useSavePfSettingMutation,
  useCreatePfTransactionMutation,
  useDeletePfTransactionMutation,
} from '../../features/teachers/teachersSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

const inputCls =
  'w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const labelCls = 'block text-xs font-medium text-slate-700 mb-1';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const smallBtn = 'rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap';
const errorOf = (err) => err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে';
const balanceCls = (n) => (Number(n) < 0 ? 'text-red-600' : 'text-slate-900');
const TYPE_LABEL = { SHEET: 'বেতন থেকে জমা', OPENING: 'আগের জমা', WITHDRAW: 'উত্তোলন' };

/* ---------- আগের জমা / উত্তোলন ---------- */
const EntryForm = ({ userId, balance, hasOpening, onDone, onCancel }) => {
  const [type, setType] = useState('WITHDRAW');
  const [date, setDate] = useState(todayIso());
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [createTxn, { isLoading }] = useCreatePfTransactionMutation();
  const value = Number(amount);
  const over = type === 'WITHDRAW' && value > balance;

  const save = async (e) => {
    e.preventDefault();
    if (type === 'WITHDRAW') {
      const yes = await salaryAlert.confirm({ title: 'উত্তোলন লিখবেন?', text: `${bnMoney(value)} টাকা PF থেকে কমে যাবে` });
      if (!yes) return;
    }
    try {
      await createTxn({ UserID: userId, TxnType: type, TxnDate: date, Amount: value, Remarks: remarks.trim() }).unwrap();
      onDone();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <form onSubmit={save} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls} htmlFor="pf-type">ধরন</label>
          <select id="pf-type" className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="WITHDRAW">উত্তোলন</option>
            <option value="OPENING" disabled={hasOpening}>আগের জমা{hasOpening ? ' (দেওয়া আছে)' : ''}</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-date">তারিখ</label>
          <input id="pf-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className={labelCls} htmlFor="pf-amount">টাকা</label>
          <input id="pf-amount" type="number" min="0" step="0.01" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="pf-remarks">মন্তব্য (ঐচ্ছিক)</label>
        <input id="pf-remarks" className={inputCls} maxLength={250} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs ${over ? 'text-red-600' : 'text-slate-500'}`}>
          {type === 'OPENING'
            ? 'এই সফটওয়্যারে PF শুরুর আগে শিক্ষকের যত টাকা জমা ছিল, একবারই দেওয়া যায়।'
            : `সর্বোচ্চ ${bnMoney(Math.max(0, balance))} টাকা তোলা যাবে`}
        </p>
        <div className="flex gap-2">
          <button type="button" className={plainBtn} onClick={onCancel}>বাতিল</button>
          <button type="submit" className={primaryBtn} disabled={isLoading || !(value > 0) || over || !date}>{isLoading ? '…' : 'সংরক্ষণ'}</button>
        </div>
      </div>
    </form>
  );
};
EntryForm.propTypes = {
  userId: PropTypes.number, balance: PropTypes.number, hasOpening: PropTypes.bool, onDone: PropTypes.func, onCancel: PropTypes.func,
};

/* ---------- একজনের খাতা ---------- */
const LedgerModal = ({ teacher, onClose }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.provident_fund, 'insert');
  const canDelete = hasPermission(permissionsDataList.provident_fund, 'delete');
  const { data, error, isLoading } = useGetPfLedgerQuery(teacher ? { UserID: teacher.UserID } : skipToken);
  const [deleteTxn] = useDeletePfTransactionMutation();
  const [adding, setAdding] = useState(false);
  const entries = data?.data?.entries ?? [];
  const totals = data?.data?.totals;

  const remove = async (e) => {
    const yes = await salaryAlert.confirm({ title: 'এন্ট্রি মুছবেন?', text: `${TYPE_LABEL[e.Type]}: ${bnMoney(e.In || e.Out)} টাকা`, danger: true });
    if (!yes) return;
    try {
      await deleteTxn(e.PFID).unwrap();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`${teacher.UserName} এর PF খাতা`}
      subtitle={`কোড ${toBn(teacher.UserCode ?? '')}`}
      size="4xl"
      footer={<button type="button" className={plainBtn} onClick={onClose}>বন্ধ করুন</button>}
    >
      {isLoading && <p className="py-8 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>}
      {error && <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'খাতা আনতে সমস্যা হয়েছে'}</p>}
      {totals && !error && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              বর্তমান স্থিতি: <b className={`text-lg ${balanceCls(totals.Balance)}`}>৳ {bnMoney(totals.Balance)}</b>
            </p>
            {canAdd && !adding && <button type="button" className={primaryBtn} onClick={() => setAdding(true)}>+ উত্তোলন / আগের জমা</button>}
          </div>
          {totals.Balance < 0 && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              জমার চেয়ে বেশি তোলা দেখাচ্ছে। উত্তোলনের পরে কোনো চূড়ান্ত শিট খসড়ায় ফেরানো হয়ে থাকতে পারে।
            </p>
          )}
          {adding && (
            <EntryForm
              userId={teacher.UserID}
              balance={totals.Balance}
              hasOpening={entries.some((e) => e.Type === 'OPENING')}
              onDone={() => setAdding(false)}
              onCancel={() => setAdding(false)}
            />
          )}
          {entries.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
              এখনো কোনো জমা নেই। PF কাটা বেতনশীট চূড়ান্ত হলে এখানে আসবে।
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left">তারিখ</th>
                    <th className="px-3 py-2 text-left">বিবরণ</th>
                    <th className="px-3 py-2 text-right">জমা</th>
                    <th className="px-3 py-2 text-right">উত্তোলন</th>
                    <th className="px-3 py-2 text-right">স্থিতি</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((e) => (
                    <tr key={e.Key}>
                      <td className="px-3 py-2 whitespace-nowrap">{bnDate(e.Date)}</td>
                      <td className="px-3 py-2">{TYPE_LABEL[e.Type]}{e.Label ? ` (${toBn(e.Label)})` : ''}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{e.In ? bnMoney(e.In) : ''}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{e.Out ? bnMoney(e.Out) : ''}</td>
                      <td className={`px-3 py-2 text-right font-semibold whitespace-nowrap ${balanceCls(e.Balance)}`}>{bnMoney(e.Balance)}</td>
                      <td className="px-3 py-2 text-right">
                        {canDelete && e.PFID && (
                          <button type="button" className={`${smallBtn} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`} onClick={() => remove(e)}>মুছুন</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
LedgerModal.propTypes = { teacher: PropTypes.object.isRequired, onClose: PropTypes.func.isRequired };

/* ---------- পাতা ---------- */
export const ProvidentFundPage = () => {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission(permissionsDataList.provident_fund, 'edit');
  const { data, error, isLoading } = useGetPfSummaryQuery();
  const [saveSetting, { isLoading: savingHead }] = useSavePfSettingMutation();
  const [search, setSearch] = useState('');
  const [openTeacher, setOpenTeacher] = useState(null);
  const [headOpen, setHeadOpen] = useState(false);

  const head = data?.data?.head ?? null;
  const rows = useMemo(() => data?.data?.rows ?? [], [data]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.UserName ?? ''} ${r.UserCode ?? ''}`.toLowerCase().includes(q)) : rows;
  }, [rows, search]);
  const sum = (key) => rows.reduce((a, r) => a + Number(r[key] || 0), 0);
  const cards = [['আগের জমা', 'Opening'], ['বেতন থেকে জমা', 'Deposit'], ['উত্তোলন', 'Withdraw'], ['মোট স্থিতি', 'Balance']];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-4 py-4 text-white shadow-lg sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold leading-tight sm:text-[20px]">ভবিষ্যৎ তহবিল (PF)</h3>
            <p className="text-xs text-white/80 sm:text-sm">চূড়ান্ত বেতনশীট থেকে জমা নিজে থেকে আসে</p>
          </div>
          {canEdit && data && !error && (
            <button type="button" onClick={() => setHeadOpen(true)} className="rounded-lg border border-white/30 bg-white/20 px-3 py-2 text-sm font-medium hover:bg-white/30">
              {head ? `খাত: ${head.HeadName}` : 'PF এর খাত বাছুন'}
            </button>
          )}
        </div>
        {head && (
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {cards.map(([label, key]) => (
              <div key={key} className="rounded-lg bg-white/15 px-3 py-2">
                <p className="text-xs text-white/80">{label}</p>
                <p className="text-base font-bold sm:text-lg">৳ {bnMoney(sum(key))}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-white py-12 text-center text-sm text-rose-600">{error?.data?.error || 'তথ্য আনতে সমস্যা হয়েছে'}</p>
      ) : !isLoading && !head ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <p className="text-sm text-slate-600">কোন কর্তন খাতটা PF তা একবার ঠিক করে দিন, তারপর হিসাব দেখাবে।</p>
          {canEdit && (
            <button type="button" className={`${primaryBtn} mt-4`} onClick={() => setHeadOpen(true)}>PF এর খাত বাছুন</button>
          )}
        </div>
      ) : (
        <DataTable
          isLoading={isLoading}
          isEmpty={shown.length === 0}
          emptyTitle="কোনো শিক্ষক পাওয়া যায়নি"
          searchQuery={search}
          onSearchChange={setSearch}
          searchPlaceholder="নাম বা কোড দিয়ে খুঁজুন"
        >
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left">শিক্ষক</th>
                {cards.map(([label, key]) => <th key={key} className="px-3 py-3 text-right">{key === 'Balance' ? 'স্থিতি' : label}</th>)}
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((r) => (
                <tr key={r.UserID}>
                  <td className="px-4 py-2.5">
                    <p className="font-semibold text-slate-800">{r.UserName}</p>
                    <p className="text-xs text-slate-500">কোড {toBn(r.UserCode ?? '')}{r.IsActive ? '' : ' · নিষ্ক্রিয়'}</p>
                  </td>
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.Opening)}</td>
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.Deposit)}</td>
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.Withdraw)}</td>
                  <td className={`px-3 py-2.5 text-right font-bold ${balanceCls(r.Balance)}`}>{bnMoney(r.Balance)}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button type="button" className={`${smallBtn} border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100`} onClick={() => setOpenTeacher(r)}>খাতা দেখুন</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTable>
      )}

      {headOpen && (
        <FundHeadModal
          title="PF এর খাত"
          subtitle="কোন কর্তন খাতের টাকা ভবিষ্যৎ তহবিলে জমা হবে"
          hint="তালিকায় PF না থাকলে খাতটা “বেতন” ধরনের হয়ে আছে, তাতে টাকা কাটার বদলে যোগ হয়। বেতনের খাত পাতায় গিয়ে ধরন “কর্তন” করুন।"
          currentId={head?.HeadID}
          saving={savingHead}
          onSave={(HeadID) => saveSetting({ HeadID }).unwrap()}
          onClose={() => setHeadOpen(false)}
        />
      )}
      {openTeacher && <LedgerModal teacher={openTeacher} onClose={() => setOpenTeacher(null)} />}
    </div>
  );
};
