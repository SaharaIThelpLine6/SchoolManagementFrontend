// TeacherLoanPage.jsx: শিক্ষকের অগ্রিম / ঋণ
// বেতন থেকে কাটা কিস্তি আসে চূড়ান্ত বেতনশীট থেকে; এখানে ঋণ দেওয়া ও নগদ ফেরত লেখা হয়
import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { skipToken } from '@reduxjs/toolkit/query';
import { Modal } from './Modal';
import { DataTable } from './DataTable';
import { FundHeadModal } from './FundHeadModal';
import { salaryAlert } from './salaryAlert';
import { bnDate, bnMoney, monthStartIso, toBn, todayIso } from '../../Data/salaryReportConfig';
import {
  useGetLoanSummaryQuery,
  useGetLoanLedgerQuery,
  useSaveLoanSettingMutation,
  useCreateLoanTransactionMutation,
  useUpdateLoanTransactionMutation,
  useDeleteLoanTransactionMutation,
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
const TYPE_LABEL = { LOAN: 'ঋণ দেওয়া', REPAY: 'নগদ ফেরত', SHEET: 'বেতন থেকে কিস্তি' };

/* ---------- ঋণ দেওয়া / নগদ ফেরত / কিস্তি বদলানো ---------- */
// mode: 'LOAN' | 'REPAY' | 'EDIT' (EDIT এ loan = খাতার সারি)
const LoanForm = ({ mode, loan, userId, balance, onDone }) => {
  const isEdit = mode === 'EDIT';
  const isRepay = mode === 'REPAY';
  const [date, setDate] = useState(todayIso());
  const [amount, setAmount] = useState(isEdit ? String(loan.Given) : '');
  const [installment, setInstallment] = useState(isEdit ? String(loan.Installment) : '');
  const [start, setStart] = useState(isEdit ? loan.StartDate : monthStartIso());
  const [remarks, setRemarks] = useState('');
  const [createTxn, { isLoading: creating }] = useCreateLoanTransactionMutation();
  const [updateTxn, { isLoading: updating }] = useUpdateLoanTransactionMutation();
  const value = Number(amount);
  const monthly = Number(installment);
  const over = isRepay && value > balance;
  const tooBig = !isRepay && monthly > value;
  const left = isEdit ? loan.Remaining : value;
  const months = !isRepay && monthly > 0 && left > 0 && !tooBig ? Math.ceil(left / monthly) : 0;
  const ready = value > 0 && date && !over && (isRepay || (monthly > 0 && !tooBig && start));

  const save = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) await updateTxn({ loanId: loan.LoanID, Installment: monthly, StartDate: start }).unwrap();
      else {
        await createTxn({
          UserID: userId,
          TxnType: mode,
          TxnDate: date,
          Amount: value,
          Remarks: remarks.trim(),
          ...(isRepay ? {} : { Installment: monthly, StartDate: start }),
        }).unwrap();
      }
      onDone();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <form onSubmit={save} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-sm font-semibold text-slate-800">{isEdit ? 'কিস্তি বদলান' : isRepay ? 'নগদ ফেরত' : 'নতুন ঋণ'}</p>
      <div className={`grid grid-cols-1 gap-3 ${isRepay || isEdit ? 'sm:grid-cols-2' : 'sm:grid-cols-4'}`}>
        {!isEdit && (
          <>
            <div>
              <label className={labelCls} htmlFor="loan-date">{isRepay ? 'ফেরতের তারিখ' : 'দেওয়ার তারিখ'}</label>
              <input id="loan-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={labelCls} htmlFor="loan-amount">টাকা</label>
              <input id="loan-amount" type="number" min="0" step="0.01" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </>
        )}
        {!isRepay && (
          <>
            <div>
              <label className={labelCls} htmlFor="loan-installment">মাসিক কিস্তি</label>
              <input id="loan-installment" type="number" min="0" step="0.01" className={inputCls} value={installment} onChange={(e) => setInstallment(e.target.value)} />
            </div>
            <div>
              <label className={labelCls} htmlFor="loan-start">কবে থেকে কাটবে</label>
              <input id="loan-start" type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
          </>
        )}
      </div>
      {!isEdit && (
        <div>
          <label className={labelCls} htmlFor="loan-remarks">মন্তব্য (ঐচ্ছিক)</label>
          <input id="loan-remarks" className={inputCls} maxLength={250} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs ${over || tooBig ? 'text-red-600' : 'text-slate-500'}`}>
          {isRepay
            ? `সর্বোচ্চ ${bnMoney(Math.max(0, balance))} টাকা ফেরত নেওয়া যাবে`
            : tooBig
              ? 'কিস্তি ঋণের টাকার চেয়ে বেশি হতে পারবে না'
              : months > 0
                ? `এই কিস্তিতে শোধ হতে ${toBn(months)} মাস লাগবে`
                : ''}
        </p>
        <div className="flex gap-2">
          <button type="button" className={plainBtn} onClick={onDone}>বাতিল</button>
          <button type="submit" className={primaryBtn} disabled={!ready || creating || updating}>{creating || updating ? '…' : 'সংরক্ষণ'}</button>
        </div>
      </div>
    </form>
  );
};
LoanForm.propTypes = {
  mode: PropTypes.oneOf(['LOAN', 'REPAY', 'EDIT']).isRequired,
  loan: PropTypes.object,
  userId: PropTypes.number,
  balance: PropTypes.number,
  onDone: PropTypes.func.isRequired,
};

/* ---------- একজনের খাতা ---------- */
const LedgerModal = ({ teacher, onClose }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_loan, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_loan, 'edit');
  const canDelete = hasPermission(permissionsDataList.teacher_loan, 'delete');
  const { data, error, isLoading } = useGetLoanLedgerQuery(teacher ? { UserID: teacher.UserID } : skipToken);
  const [deleteTxn] = useDeleteLoanTransactionMutation();
  const [form, setForm] = useState(null); // { mode, loan }
  const entries = data?.data?.entries ?? [];
  const totals = data?.data?.totals;

  const remove = async (e) => {
    const yes = await salaryAlert.confirm({ title: 'এন্ট্রি মুছবেন?', text: `${TYPE_LABEL[e.Type]}: ${bnMoney(e.Given || e.Paid)} টাকা`, danger: true });
    if (!yes) return;
    try {
      await deleteTxn(e.LoanID).unwrap();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`${teacher.UserName} এর ঋণের খাতা`}
      subtitle={`কোড ${toBn(teacher.UserCode ?? '')}`}
      size="5xl"
      footer={<button type="button" className={plainBtn} onClick={onClose}>বন্ধ করুন</button>}
    >
      {isLoading && <p className="py-8 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>}
      {error && <p className="py-8 text-center text-sm text-rose-600">{error?.data?.error || 'খাতা আনতে সমস্যা হয়েছে'}</p>}
      {totals && !error && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              এখন বাকি: <b className={`text-lg ${balanceCls(totals.Balance)}`}>৳ {bnMoney(totals.Balance)}</b>
            </p>
            {!form && (
              <div className="flex gap-2">
                {canAdd && totals.Balance > 0 && <button type="button" className={plainBtn} onClick={() => setForm({ mode: 'REPAY' })}>নগদ ফেরত</button>}
                {canAdd && (
                  <button type="button" className={primaryBtn} onClick={() => setForm({ mode: 'LOAN' })}>+ নতুন ঋণ</button>
                )}
              </div>
            )}
          </div>
          {totals.Balance < 0 && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              ঋণের চেয়ে বেশি টাকা কাটা হয়েছে। বেতনশীটে ঋণের ঘরে হাতে বেশি লেখা হয়ে থাকতে পারে।
            </p>
          )}
          {form && (
            <LoanForm
              key={`${form.mode}-${form.loan?.LoanID ?? ''}`}
              mode={form.mode}
              loan={form.loan}
              userId={teacher.UserID}
              balance={totals.Balance}
              onDone={() => setForm(null)}
            />
          )}
          {entries.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">এই শিক্ষকের কোনো ঋণ নেই</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left">তারিখ</th>
                    <th className="px-3 py-2 text-left">বিবরণ</th>
                    <th className="px-3 py-2 text-right">ঋণ</th>
                    <th className="px-3 py-2 text-right">ফেরত</th>
                    <th className="px-3 py-2 text-right">বাকি</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((e) => (
                    <tr key={e.Key}>
                      <td className="px-3 py-2 whitespace-nowrap">{bnDate(e.Date)}</td>
                      <td className="px-3 py-2">
                        {TYPE_LABEL[e.Type]}{e.Label ? ` (${toBn(e.Label)})` : ''}
                        {e.Type === 'LOAN' && (
                          <p className="text-xs text-slate-500">
                            {e.Remaining > 0
                              ? `মাসে ${bnMoney(e.Installment)}, ${bnDate(e.StartDate)} থেকে, এই ঋণে বাকি ${bnMoney(e.Remaining)}`
                              : 'শোধ হয়ে গেছে'}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{e.Given ? bnMoney(e.Given) : ''}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{e.Paid ? bnMoney(e.Paid) : ''}</td>
                      <td className={`px-3 py-2 text-right font-semibold whitespace-nowrap ${balanceCls(e.Balance)}`}>{bnMoney(e.Balance)}</td>
                      <td className="px-3 py-2">
                        {e.LoanID && (
                          <div className="flex justify-end gap-2">
                            {canEdit && e.Type === 'LOAN' && e.Remaining > 0 && (
                              <button type="button" className={`${smallBtn} border-slate-300 text-slate-700 hover:bg-slate-50`} onClick={() => setForm({ mode: 'EDIT', loan: e })}>কিস্তি বদলান</button>
                            )}
                            {canDelete && (
                              <button type="button" className={`${smallBtn} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`} onClick={() => remove(e)}>মুছুন</button>
                            )}
                          </div>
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
export const TeacherLoanPage = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_loan, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_loan, 'edit');
  const { data, error, isLoading } = useGetLoanSummaryQuery();
  const [saveSetting, { isLoading: savingHead }] = useSaveLoanSettingMutation();
  const [search, setSearch] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [openTeacher, setOpenTeacher] = useState(null);
  const [headOpen, setHeadOpen] = useState(false);

  const head = data?.data?.head ?? null;
  const rows = useMemo(() => data?.data?.rows ?? [], [data]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => (!onlyDue || r.Balance > 0) && (!q || `${r.UserName ?? ''} ${r.UserCode ?? ''}`.toLowerCase().includes(q)));
  }, [rows, search, onlyDue]);
  const sum = (key) => rows.reduce((a, r) => a + Number(r[key] || 0), 0);
  const cards = [['মোট ঋণ', 'Loan'], ['বেতন থেকে ফেরত', 'FromSalary'], ['নগদ ফেরত', 'Cash'], ['এখন বাকি', 'Balance']];

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-4 py-4 text-white shadow-lg sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold leading-tight sm:text-[20px]">শিক্ষকের অগ্রিম / ঋণ</h3>
            <p className="text-xs text-white/80 sm:text-sm">মাসিক বেতন পাতা থেকে কিস্তি আনলে খসড়া শিটে বসবে</p>
          </div>
          {canEdit && data && !error && (
            <button type="button" onClick={() => setHeadOpen(true)} className="rounded-lg border border-white/30 bg-white/20 px-3 py-2 text-sm font-medium hover:bg-white/30">
              {head ? `খাত: ${head.HeadName}` : 'কিস্তির খাত বাছুন'}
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
          <p className="text-sm text-slate-600">কোন কর্তন খাতে ঋণের কিস্তি কাটবে তা একবার ঠিক করে দিন।</p>
          {canEdit && (
            <button type="button" className={`${primaryBtn} mt-4`} onClick={() => setHeadOpen(true)}>কিস্তির খাত বাছুন</button>
          )}
        </div>
      ) : (
        <DataTable
          isLoading={isLoading}
          isEmpty={shown.length === 0}
          emptyTitle={onlyDue ? 'কারো কাছে ঋণ বাকি নেই' : 'কোনো শিক্ষক পাওয়া যায়নি'}
          searchQuery={search}
          onSearchChange={setSearch}
          searchPlaceholder="নাম বা কোড দিয়ে খুঁজুন"
          toolbarRight={
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={onlyDue} onChange={(e) => setOnlyDue(e.target.checked)} /> শুধু যাদের বাকি আছে
            </label>
          }
        >
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left">শিক্ষক</th>
                {cards.map(([label, key]) => <th key={key} className="px-3 py-3 text-right">{label}</th>)}
                <th className="px-3 py-3 text-right">মাসিক কিস্তি</th>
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
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.Loan)}</td>
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.FromSalary)}</td>
                  <td className="px-3 py-2.5 text-right">{bnMoney(r.Cash)}</td>
                  <td className={`px-3 py-2.5 text-right font-bold ${balanceCls(r.Balance)}`}>{bnMoney(r.Balance)}</td>
                  <td className="px-3 py-2.5 text-right">{r.Installment ? bnMoney(r.Installment) : '-'}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button type="button" className={`${smallBtn} border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100`} onClick={() => setOpenTeacher(r)}>
                      {r.HasEntry || !canAdd ? 'খাতা দেখুন' : 'ঋণ দিন'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTable>
      )}

      {headOpen && (
        <FundHeadModal
          title="ঋণের কিস্তির খাত"
          subtitle="বেতনশীটের কোন কর্তন খাতে কিস্তি কাটবে"
          hint="তালিকায় না থাকলে আগে “বেতনের খাত নির্ধারণ” পাতায় “অগ্রিম/ঋণ কর্তন” নামে একটি কর্তন খাত তৈরি করুন। খাতটা কারো বেতন নির্ধারণে রাখবেন না।"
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
