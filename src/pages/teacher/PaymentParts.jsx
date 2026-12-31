// PaymentParts.jsx — বেতন পরিশোধ পেজের সহায়ক অংশ
// স্ট্যাটাস ব্যাজ, বিস্তারিত ড্রয়ার, এডিট মডাল, বাতিল মডাল
import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from './Modal';
import { MoneyInput } from './MoneyInput';
import { formatDate, formatMoney, toBengaliDigits } from '../../utils/format';
import { useGetPaymentBreakdownQuery, useUpdatePaymentMutation } from '../../features/teachers/teachersSlice';
import {
  useGetGeneralLedgersByCAIDQuery,
  useGetSubLedgersByGLIDQuery,
} from '../../features/feeCollection/feeCollectionSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

const asArray = (v) => (Array.isArray(v) ? v : Array.isArray(v?.data) ? v.data : []);
const n = (v) => Number(v) || 0;

/* ---------------- স্ট্যাটাস ---------------- */
// বাতিল > অপেক্ষমাণ > সফল (বাতিল হলে আগের স্ট্যাটাস যাই হোক, বাতিলই দেখাবে)
export const paymentStateOf = (p) => (p?.isReversed ? 'REVERSED' : p?.status === 'PENDING' ? 'PENDING' : 'APPROVED');

const STATE_UI = {
  PENDING: { label: 'অপেক্ষমাণ', cls: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
  APPROVED: { label: 'সফল', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
  REVERSED: { label: 'বাতিল', cls: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500' },
};

export const PaymentStatusPill = ({ payment }) => {
  const ui = STATE_UI[paymentStateOf(payment)];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-full border whitespace-nowrap ${ui.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ui.dot}`} />
      {ui.label}
    </span>
  );
};

/* ---------------- বিস্তারিত ড্রয়ার ---------------- */
const InfoRow = ({ label, children }) => (
  <div className="flex items-start justify-between gap-3 py-1.5 text-sm">
    <span className="text-slate-500 shrink-0">{label}</span>
    <span className="text-right font-medium text-slate-800 min-w-0 break-words">{children}</span>
  </div>
);

export const PaymentDetailDrawer = ({ payment, onClose, onReceipt, onEdit, onDelete, onApprove, onReverse, busy }) => {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission(permissionsDataList.teacher_salary, 'edit');
  const canDelete = hasPermission(permissionsDataList.teacher_salary, 'delete');
  const paymentId = payment?.paymentId;
  const { data, isFetching, isError } = useGetPaymentBreakdownQuery(paymentId, { skip: !paymentId });
  const months = data?.data?.months ?? [];
  const state = paymentStateOf(payment);

  if (!payment) return null;

  return (
    <Modal
      isOpen={Boolean(payment)}
      onClose={onClose}
      title={`রশিদ ${payment.receiptNo}`}
      subtitle={`${payment.userName || `ID: ${payment.userId}`}${payment.userCode ? ` · কোড ${toBengaliDigits(payment.userCode)}` : ''}`}
      size="4xl" // max-w-4xl; ৫xl চাইলে শুধু এখানে বদলান
      footer={
        // অ্যাকশন বাটন ফুটারে: বডি স্ক্রল করলেও সবসময় দেখা যাবে
        <div className="flex w-full flex-wrap gap-2 justify-end">
          <button type="button" onClick={onClose} className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            বন্ধ করুন
          </button>
          {/* অনুমোদনের আগে রশিদ/প্রিন্ট নয় */}
          {state !== 'PENDING' && (
            <button type="button" onClick={() => onReceipt(payment)} className="px-3 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100">
              রশিদ দেখুন
            </button>
          )}
          {state === 'PENDING' && (
            <>
              {canEdit && (
                <button type="button" disabled={busy} onClick={() => onEdit(payment)} className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50">
                  এডিট
                </button>
              )}
              {canDelete && (
                <button type="button" disabled={busy} onClick={() => onDelete(payment)} className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50">
                  ডিলিট
                </button>
              )}
              {canEdit && (
                <button type="button" disabled={busy} onClick={() => onApprove(payment)} className="px-3 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                  অনুমোদন দিন
                </button>
              )}
            </>
          )}
          {canEdit && state === 'APPROVED' && (
            <button type="button" disabled={busy} onClick={() => onReverse(payment)} className="px-3 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50">
              পেমেন্ট বাতিল
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* সারাংশ + তথ্য পাশাপাশি (মোবাইলে নিচে নিচে) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 p-4">
          <div className="flex items-center justify-between gap-2">
            <PaymentStatusPill payment={payment} />
            <span className="text-xs text-slate-500">{formatDate(payment.paymentDate)}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-indigo-700">{formatMoney(payment.totalAmount)}</p>
          {payment.inWord && <p className="text-xs text-slate-600 mt-0.5">{payment.inWord}</p>}
        </div>

        {state === 'PENDING' && (
          <p className="sm:col-span-2 sm:order-last rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
            এই পেমেন্ট অনুমোদনের অপেক্ষায়। অনুমোদনের আগে এডিট বা ডিলিট করা যাবে, অনুমোদনের পর শুধু বাতিল করা যাবে।
          </p>
        )}
        {state === 'REVERSED' && (
          <p className="sm:col-span-2 sm:order-last rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            বাতিল করা হয়েছে{payment.reverseReason ? ` — কারণ: ${payment.reverseReason}` : ''}
          </p>
        )}

        {/* তথ্য */}
        <div className="rounded-lg border border-slate-200 px-3 divide-y divide-slate-100">
          <InfoRow label="অ্যাকাউন্টের ধরণ">{payment.glName || '—'}</InfoRow>
          <InfoRow label="অ্যাকাউন্ট">{payment.slName || '—'}</InfoRow>
          {payment.note && <InfoRow label="নোট">{payment.note}</InfoRow>}
          <InfoRow label="তৈরি করেছেন">{payment.createdByName || '—'}</InfoRow>
          {payment.updatedByName && <InfoRow label="সর্বশেষ এডিট">{payment.updatedByName}</InfoRow>}
          {payment.approvedByName && (
            <InfoRow label="অনুমোদন">
              {payment.approvedByName}
              {payment.approvedAt ? ` · ${formatDate(String(payment.approvedAt).slice(0, 10))}` : ''}
            </InfoRow>
          )}
          {payment.reversedByName && <InfoRow label="বাতিল করেছেন">{payment.reversedByName}</InfoRow>}
        </div>
        </div>

        {/* মাস + খাতভিত্তিক হিসাব */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 mb-2">মাসভিত্তিক হিসাব</h4>
          {isFetching ? (
            <div className="py-6 text-center text-xs text-slate-500 border border-dashed rounded-lg">লোড হচ্ছে...</div>
          ) : isError ? (
            <div className="py-6 text-center text-xs text-red-600 border border-dashed rounded-lg">বিস্তারিত আনতে সমস্যা হয়েছে</div>
          ) : (
            <div className="space-y-3">
              {months.map((m) => {
                const earnings = m.Heads.filter((h) => h.HeadType === 'EARNING' && n(h.Amount) !== 0);
                const deductions = m.Heads.filter((h) => h.HeadType !== 'EARNING' && n(h.Amount) !== 0);
                return (
                  <div key={m.MonthID} className="rounded-lg border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-2 border-b border-slate-200">
                      <span className="text-sm font-semibold text-slate-800">
                        {m.MonthName} {m.YearValue ? toBengaliDigits(m.YearValue) : ''}
                      </span>
                      <span className="text-sm font-bold text-indigo-700">{formatMoney(m.ThisPayment)}</span>
                    </div>

                    {!m.HasSheet ? (
                      <p className="px-3 py-2 text-xs text-slate-500">এই মাসের বেতনশীট পাওয়া যায়নি</p>
                    ) : (
                      <div className="px-3 py-2 text-xs">
                        {/* বাম: আয়ের খাত, ডান: কর্তন (মোবাইলে নিচে নিচে) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                        <div className="space-y-1">
                        {earnings.map((h) => (
                          <div key={h.HeadID} className="flex justify-between gap-2">
                            <span className="text-slate-700">
                              {h.HeadName}
                              {h.Remarks && <span className="text-amber-700"> ({h.Remarks})</span>}
                            </span>
                            <span className="font-mono-num text-emerald-700">{formatMoney(h.Amount)}</span>
                          </div>
                        ))}
                        </div>
                        <div className="space-y-1 sm:border-l sm:border-slate-100 sm:pl-6">
                        {deductions.length === 0 && <p className="text-slate-400">কোনো কর্তন নেই</p>}
                        {deductions.map((h) => (
                          <div key={h.HeadID} className="flex justify-between gap-2">
                            <span className="text-slate-700">
                              {h.HeadName}
                              {h.Remarks && <span className="text-amber-700"> ({h.Remarks})</span>}
                            </span>
                            <span className="font-mono-num text-red-600">−{formatMoney(h.Amount)}</span>
                          </div>
                        ))}
                        </div>
                        </div>

                        <div className="mt-1.5 pt-1.5 border-t border-dashed border-slate-200 space-y-1">
                          <div className="flex justify-between font-semibold text-slate-800">
                            <span>নিট বেতন</span>
                            <span className="font-mono-num">{formatMoney(m.NetAmount)}</span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>অনুমোদিত পরিশোধ</span>
                            <span className="font-mono-num">{formatMoney(m.ApprovedPaid)}</span>
                          </div>
                          {n(m.PendingPaid) > 0 && (
                            <div className="flex justify-between text-amber-700">
                              <span>অপেক্ষমাণ পরিশোধ</span>
                              <span className="font-mono-num">{formatMoney(m.PendingPaid)}</span>
                            </div>
                          )}
                          <div className={`flex justify-between font-semibold ${n(m.DueAmount) > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                            <span>বাকি</span>
                            <span className="font-mono-num">{formatMoney(Math.max(0, n(m.DueAmount)))}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </Modal>
  );
};

/* ---------------- এডিট মডাল (শুধু অপেক্ষমাণ) ---------------- */
// বিদ্যমান মাসগুলোর টাকা, তারিখ, অ্যাকাউন্ট আর নোট বদলানো যায়।
// নতুন মাস যোগ করতে হলে পেমেন্ট ডিলিট করে নতুন পেমেন্ট দিন।
export const EditPaymentModal = ({ payment, onClose, onSaved }) => {
  const [date, setDate] = useState('');
  const [glid, setGlid] = useState('');
  const [slid, setSlid] = useState('');
  const [note, setNote] = useState('');
  const [amounts, setAmounts] = useState({}); // { monthId: number }
  const [error, setError] = useState('');

  const [updatePayment, { isLoading }] = useUpdatePaymentMutation();
  const { data: glRes } = useGetGeneralLedgersByCAIDQuery(undefined, { skip: !payment });
  const gls = useMemo(() => asArray(glRes), [glRes]);
  const { data: slRes } = useGetSubLedgersByGLIDQuery(glid, { skip: !glid });
  const sls = useMemo(() => asArray(slRes), [slRes]);

  // পেমেন্ট বদলালে ফর্ম নতুন করে ভরাট
  useEffect(() => {
    if (!payment) return;
    setDate(payment.paymentDate || '');
    setGlid(payment.glid ? String(payment.glid) : '');
    setSlid(payment.slid ? String(payment.slid) : '');
    setNote(payment.note || '');
    setAmounts(Object.fromEntries((payment.details ?? []).map((d) => [d.monthId, n(d.amount)])));
    setError('');
  }, [payment]);

  if (!payment) return null;

  const total = Object.values(amounts).reduce((a, v) => a + n(v), 0);

  const handleSave = async () => {
    if (!date) return setError('তারিখ দিন');
    if (!glid || !slid) return setError('অ্যাকাউন্টের ধরণ এবং অ্যাকাউন্ট নির্বাচন করুন');
    if (total <= 0) return setError('অন্তত একটি মাসে টাকা দিন');
    setError('');
    try {
      await updatePayment({
        paymentId: payment.paymentId,
        PaymentDate: date,
        GLID: Number(glid),
        SLID: Number(slid),
        Note: note.trim() || null,
        // ০ টাকার মাস ব্যাকএন্ডে বাদ যায়
        Details: (payment.details ?? []).map((d) => ({ YearID: d.yearId, MonthID: d.monthId, Amount: n(amounts[d.monthId]) })),
      }).unwrap();
      onSaved?.();
    } catch (err) {
      setError(err?.data?.error ?? 'এডিট সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  return (
    <Modal
      isOpen={Boolean(payment)}
      onClose={() => !isLoading && onClose()}
      title="পেমেন্ট এডিট"
      subtitle={`${payment.receiptNo} · ${payment.userName || `ID: ${payment.userId}`}`}
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <p className="text-sm">
            মোট: <b className="text-indigo-700">{formatMoney(total)}</b>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50">
              বাতিল
            </button>
            <button type="button" onClick={handleSave} disabled={isLoading} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
              {isLoading ? '...' : 'সংরক্ষণ'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">তারিখ</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full h-10 px-3 text-sm border rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">অ্যাকাউন্টের ধরণ</label>
            <select
              value={glid}
              onChange={(e) => {
                setGlid(e.target.value);
                setSlid('');
              }}
              className="w-full h-10 px-3 text-sm border rounded-lg"
            >
              <option value="">-- নির্বাচন করুন --</option>
              {gls.map((g) => {
                const id = g.GLID ?? g.glId ?? g.id;
                return <option key={id} value={id}>{g.GlName ?? g.glName ?? g.name}</option>;
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">অ্যাকাউন্ট</label>
            <select value={slid} onChange={(e) => setSlid(e.target.value)} disabled={!glid} className="w-full h-10 px-3 text-sm border rounded-lg disabled:bg-slate-100">
              <option value="">-- নির্বাচন করুন --</option>
              {sls.map((s) => {
                const id = s.SLID ?? s.slId ?? s.id;
                return <option key={id} value={id}>{s.SlName ?? s.slName ?? s.name}</option>;
              })}
            </select>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="text-left font-semibold px-3 py-2">মাস</th>
                <th className="text-right font-semibold px-3 py-2">পরিমাণ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(payment.details ?? []).map((d) => (
                <tr key={d.monthId}>
                  <td className="px-3 py-2">
                    {d.monthName} {d.year ? toBengaliDigits(d.year) : ''}
                  </td>
                  <td className="px-3 py-1.5 w-44">
                    <MoneyInput compact value={amounts[d.monthId] ?? 0} onChange={(v) => setAmounts((a) => ({ ...a, [d.monthId]: n(v) }))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500">
          কোনো মাস বাদ দিতে টাকা ০ করুন। নতুন মাস যোগ করতে হলে এই পেমেন্ট ডিলিট করে নতুন পেমেন্ট দিন। বাকির বেশি দিলে সংরক্ষণ হবে না।
        </p>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">নোট</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} className="w-full px-3 py-2 text-sm border rounded-lg" />
        </div>

        {error && <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error}</p>}
      </div>
    </Modal>
  );
};

/* ---------------- বাতিল মডাল (শুধু অনুমোদিত) ---------------- */
export const ReversePaymentModal = ({ payment, onClose, onConfirm, busy }) => {
  const [reason, setReason] = useState('');
  useEffect(() => setReason(''), [payment]);
  if (!payment) return null;

  return (
    <Modal
      isOpen={Boolean(payment)}
      onClose={() => !busy && onClose()}
      title="পেমেন্ট বাতিল"
      subtitle={`${payment.receiptNo} · ${formatMoney(payment.totalAmount)}`}
      size="md"
      footer={
        <div className="flex w-full justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50">
            ফিরে যান
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason.trim())}
            disabled={busy || !reason.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? '...' : 'বাতিল নিশ্চিত করুন'}
          </button>
        </div>
      }
    >
      <div className="space-y-2">
        <p className="text-xs text-slate-600">
          বাতিল করলে এই টাকা আর পরিশোধিত হিসেবে গণনা হবে না, ওই মাসগুলোর বাকি আবার বেড়ে যাবে। রেকর্ড ইতিহাসে থেকে যাবে, আর আগের অবস্থায় ফেরানো যাবে না।
        </p>
        <label className="block text-xs font-medium text-slate-700">বাতিলের কারণ (আবশ্যক)</label>
        <textarea autoFocus value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} className="w-full px-3 py-2 text-sm border rounded-lg" placeholder="যেমন: ভুল শিক্ষকের নামে পেমেন্ট হয়েছিল" />
      </div>
    </Modal>
  );
};
