// TeacherLeaveModals.jsx: ছুটির ফর্ম, অনুমোদন/বাতিল ও ছুটির ধরন
import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Select from 'react-select';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { bnDate, toBn, todayIso } from '../../Data/salaryReportConfig';
import {
  useGetLeaveTeachersQuery,
  useSaveTeacherLeaveMutation,
  useDecideTeacherLeaveMutation,
  useGetTeacherLeaveTypesQuery,
  useSaveTeacherLeaveTypeMutation,
  useDeleteTeacherLeaveTypeMutation,
} from '../../features/teachers/teacherLeaveSlice';

const inputCls =
  'w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const labelCls = 'block text-xs font-medium text-slate-700 mb-1';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';
const errorOf = (err) => err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে';

export const leaveDays = (from, to) => (from && to && to >= from ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1 : 0);
// "17:15" -> "বিকাল ৫:১৫" (টিচার অ্যাপের মতো)
export const bnTime = (hhmm) => {
  const [h, m] = String(hhmm ?? '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '';
  const part = h >= 4 && h < 12 ? 'সকাল' : h >= 12 && h < 15 ? 'দুপুর' : h >= 15 && h < 19 ? 'বিকাল' : 'রাত';
  return `${part} ${toBn(`${h % 12 || 12}:${String(m).padStart(2, '0')}`)}`;
};
export const leavePeriod = (r) =>
  r.IsGatePass
    ? `${bnDate(r.FromDate)}, ${bnTime(r.FromTime)} থেকে ${bnTime(r.ToTime)}`
    : r.FromDate === r.ToDate
      ? bnDate(r.FromDate)
      : `${bnDate(r.FromDate)} থেকে ${bnDate(r.ToDate)}`;

// অনুমোদন বা বাতিলের পর জানানোর কথা; না থাকলে খালি
export const leaveNotes = (res, approved) => {
  const notes = [];
  if (res?.presentDays?.length) notes.push(`এই দিনগুলোতে উপস্থিত লেখা আছে, তাই ছুটি বসেনি: ${res.presentDays.map(bnDate).join(', ')}`);
  if (res?.finalMonths?.length) {
    notes.push(`${res.finalMonths.map(toBn).join(', ')} এর বেতন শিট চূড়ান্ত হয়ে গেছে। হাজিরায় ছুটি ${approved ? 'বসেছে' : 'উঠে গেছে'}, কিন্তু ওই শিটের টাকা বদলায়নি।`);
  }
  return notes.join('\n\n');
};

/* ---------- আবেদন / সরাসরি ছুটি / বদলানো ---------- */
// direct: অ্যাডমিন শিক্ষকের হয়ে লিখছেন, সাথে সাথে অনুমোদিত হয়
export const LeaveFormModal = ({ row, direct, onClose }) => {
  const [form, setForm] = useState({
    UserID: null,
    IsGatePass: Boolean(row?.IsGatePass),
    LeaveTypeID: row?.LeaveTypeID ?? '',
    FromDate: row?.FromDate ?? todayIso(),
    ToDate: row?.ToDate ?? todayIso(),
    FromTime: row?.FromTime ?? '',
    ToTime: row?.ToTime ?? '',
    Reason: row?.Reason ?? '',
  });
  const { data: typeRes } = useGetTeacherLeaveTypesQuery();
  const { data: teacherRes, isLoading: loadingTeachers } = useGetLeaveTeachersQuery(undefined, { skip: !direct });
  const [saveLeave, { isLoading: saving }] = useSaveTeacherLeaveMutation();
  const types = typeRes?.data ?? [];
  const teachers = useMemo(
    () => (teacherRes?.data ?? []).map((t) => ({ value: t.UserID, label: `${t.UserName} (${toBn(t.UserCode ?? '')})`, search: `${t.UserName} ${t.UserCode}` })),
    [teacherRes]
  );
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setFrom = (e) => setForm((f) => ({ ...f, FromDate: e.target.value, ToDate: f.ToDate < e.target.value ? e.target.value : f.ToDate }));
  const days = leaveDays(form.FromDate, form.ToDate);
  const badTime = form.IsGatePass && form.FromTime && form.ToTime && form.ToTime <= form.FromTime;
  const ready =
    form.Reason.trim() && form.FromDate && (!direct || form.UserID) && (form.IsGatePass ? form.FromTime && form.ToTime && !badTime : days > 0);

  const save = async (e) => {
    e.preventDefault();
    const { UserID, ...body } = form;
    try {
      const res = await saveLeave({ ...body, LeaveID: row?.LeaveID, ...(direct ? { UserID } : {}) }).unwrap();
      onClose();
      const notes = direct ? leaveNotes(res, true) : '';
      if (notes) salaryAlert.warning(notes, 'ছুটি দেওয়া হয়েছে');
      else salaryAlert.toast(direct ? 'ছুটি দেওয়া হয়েছে' : row ? 'আবেদন বদলানো হয়েছে' : 'আবেদন জমা হয়েছে');
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  const kindCls = (on) => `flex-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${on ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={direct ? 'শিক্ষককে ছুটি দিন' : row ? 'আবেদন বদলান' : 'ছুটির আবেদন'}
      subtitle={direct ? 'এখান থেকে দিলে সাথে সাথে অনুমোদিত হবে' : 'অ্যাডমিন অনুমোদন দিলে ছুটি কার্যকর হবে'}
      size="xl"
      footer={
        <>
          <button type="button" className={plainBtn} onClick={onClose} disabled={saving}>বন্ধ করুন</button>
          <button type="submit" form="leave-form" className={primaryBtn} disabled={!ready || saving}>
            {saving ? 'সংরক্ষণ হচ্ছে…' : direct ? 'ছুটি দিন' : row ? 'সংরক্ষণ' : 'আবেদন করুন'}
          </button>
        </>
      }
    >
      <form id="leave-form" onSubmit={save} className="space-y-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button type="button" aria-pressed={!form.IsGatePass} className={kindCls(!form.IsGatePass)} onClick={() => setForm((f) => ({ ...f, IsGatePass: false }))}>পুরো দিনের ছুটি</button>
          <button type="button" aria-pressed={form.IsGatePass} className={kindCls(form.IsGatePass)} onClick={() => setForm((f) => ({ ...f, IsGatePass: true }))}>গেইটপাশ (কয়েক ঘণ্টা)</button>
        </div>
        {direct && (
          <div>
            <label className={labelCls} htmlFor="leave-teacher">শিক্ষক</label>
            <Select
              inputId="leave-teacher"
              options={teachers}
              isLoading={loadingTeachers}
              value={teachers.find((t) => t.value === form.UserID) ?? null}
              onChange={(t) => setForm((f) => ({ ...f, UserID: t?.value ?? null }))}
              filterOption={(o, q) => o.data.search.toLowerCase().includes(q.trim().toLowerCase())}
              placeholder="নাম বা কোড লিখে বাছুন"
              noOptionsMessage={() => 'কোনো শিক্ষক পাওয়া যায়নি'}
              menuPortalTarget={document.body}
              styles={{ menuPortal: (b) => ({ ...b, zIndex: 60 }), control: (b) => ({ ...b, minHeight: 40, borderRadius: 8, fontSize: 14 }), menu: (b) => ({ ...b, fontSize: 14 }) }}
            />
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className={form.IsGatePass ? 'sm:col-span-2' : ''}>
            <label className={labelCls} htmlFor="leave-from">{form.IsGatePass ? 'তারিখ' : 'কবে থেকে'}</label>
            <input id="leave-from" type="date" className={inputCls} value={form.FromDate} onChange={setFrom} />
          </div>
          {form.IsGatePass ? (
            <>
              <div>
                <label className={labelCls} htmlFor="leave-out">কখন বের হবেন</label>
                <input id="leave-out" type="time" className={inputCls} value={form.FromTime} onChange={set('FromTime')} />
              </div>
              <div>
                <label className={labelCls} htmlFor="leave-in">কখন ফিরবেন</label>
                <input id="leave-in" type="time" className={inputCls} value={form.ToTime} onChange={set('ToTime')} />
              </div>
            </>
          ) : (
            <div>
              <label className={labelCls} htmlFor="leave-to">কবে পর্যন্ত</label>
              <input id="leave-to" type="date" className={inputCls} value={form.ToDate} min={form.FromDate} onChange={set('ToDate')} />
            </div>
          )}
        </div>
        {badTime && <p className="text-xs text-red-600">ফেরার সময় বের হওয়ার সময়ের পরে হতে হবে</p>}
        <p className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
          {form.IsGatePass ? 'গেইটপাশে হাজিরা বদলায় না।' : `মোট ${toBn(days)} দিন। অনুমোদন হলে হাজিরায় এই দিনগুলোতে ছুটি বসবে, বেতন কাটবে না।`}
        </p>
        {types.length > 0 && (
          <div>
            <label className={labelCls} htmlFor="leave-type">ছুটির ধরন (ঐচ্ছিক)</label>
            <select id="leave-type" className={inputCls} value={form.LeaveTypeID} onChange={set('LeaveTypeID')}>
              <option value="">ধরন বাছুন</option>
              {types.map((t) => <option key={t.LeaveTypeID} value={t.LeaveTypeID}>{t.TypeName}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className={labelCls} htmlFor="leave-reason">কারণ</label>
          <textarea id="leave-reason" rows={3} maxLength={500} className={`${inputCls} h-auto py-2`} value={form.Reason} onChange={set('Reason')} />
        </div>
      </form>
    </Modal>
  );
};
LeaveFormModal.propTypes = { row: PropTypes.object, direct: PropTypes.bool, onClose: PropTypes.func.isRequired };

/* ---------- অনুমোদন / বাতিল ---------- */
export const LeaveDecisionModal = ({ row, status, onClose }) => {
  const [note, setNote] = useState('');
  const [decide, { isLoading: saving }] = useDecideTeacherLeaveMutation();
  const approve = status === 'APPROVED';

  const save = async () => {
    try {
      const res = await decide({ LeaveID: row.LeaveID, Status: status, Note: note.trim() }).unwrap();
      onClose();
      const done = approve ? 'অনুমোদন দেওয়া হয়েছে' : 'বাতিল করা হয়েছে';
      const notes = leaveNotes(res, approve);
      if (notes) salaryAlert.warning(notes, done);
      else salaryAlert.toast(done);
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={approve ? 'ছুটি অনুমোদন করবেন?' : 'ছুটি বাতিল করবেন?'}
      subtitle={`${row.UserName}, কোড ${toBn(row.UserCode ?? '')}`}
      size="lg"
      footer={
        <>
          <button type="button" className={plainBtn} onClick={onClose} disabled={saving}>ফিরে যান</button>
          <button
            type="button"
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg disabled:opacity-50 ${approve ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
            onClick={save}
            disabled={saving}
          >
            {saving ? '…' : approve ? 'অনুমোদন দিন' : 'বাতিল করুন'}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-slate-700">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <p className="font-semibold text-slate-900">{leavePeriod(row)}{row.IsGatePass ? '' : ` (${toBn(row.Days)} দিন)`}</p>
          <p className="mt-1 whitespace-pre-wrap break-words">{row.Reason}</p>
        </div>
        {!row.IsGatePass && approve && <p>হাজিরায় এই দিনগুলোতে ছুটি বসবে।</p>}
        {!row.IsGatePass && !approve && row.Status === 'APPROVED' && <p>হাজিরা থেকে ছুটি উঠে যাবে, আগে যা ছিল তা ফিরে আসবে।</p>}
        <div>
          <label className={labelCls} htmlFor="leave-note">{approve ? 'মন্তব্য (ঐচ্ছিক)' : 'কেন বাতিল (ঐচ্ছিক, শিক্ষক দেখবেন)'}</label>
          <input id="leave-note" className={inputCls} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
};
LeaveDecisionModal.propTypes = { row: PropTypes.object.isRequired, status: PropTypes.oneOf(['APPROVED', 'REJECTED']).isRequired, onClose: PropTypes.func.isRequired };

/* ---------- ছুটির ধরন ---------- */
export const LeaveTypeModal = ({ onClose }) => {
  const { data, error, isLoading } = useGetTeacherLeaveTypesQuery();
  const [saveType, { isLoading: saving }] = useSaveTeacherLeaveTypeMutation();
  const [deleteType] = useDeleteTeacherLeaveTypeMutation();
  const [form, setForm] = useState({ LeaveTypeID: null, TypeName: '' });
  const rows = data?.data ?? [];
  const clear = () => setForm({ LeaveTypeID: null, TypeName: '' });

  const save = async (e) => {
    e.preventDefault();
    try {
      await saveType({ ...form, TypeName: form.TypeName.trim() }).unwrap();
      clear();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };
  const remove = async (t) => {
    if (!(await salaryAlert.confirm({ title: 'ধরনটি মুছবেন?', text: t.TypeName, danger: true }))) return;
    try {
      await deleteType(t.LeaveTypeID).unwrap();
      if (form.LeaveTypeID === t.LeaveTypeID) clear();
    } catch (err) {
      salaryAlert.error(errorOf(err));
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="ছুটির ধরন" subtitle="যেমন: অসুস্থতা, পারিবারিক কাজ" size="lg" footer={<button type="button" className={plainBtn} onClick={onClose}>বন্ধ করুন</button>}>
      <form onSubmit={save} className="mb-3 flex gap-2">
        <input aria-label="ধরনের নাম" className={inputCls} maxLength={100} placeholder="ধরনের নাম" value={form.TypeName} onChange={(e) => setForm((f) => ({ ...f, TypeName: e.target.value }))} />
        <button type="submit" className={`${primaryBtn} whitespace-nowrap`} disabled={saving || !form.TypeName.trim()}>{form.LeaveTypeID ? 'আপডেট' : 'যোগ করুন'}</button>
        {form.LeaveTypeID && <button type="button" className={plainBtn} onClick={clear}>বাতিল</button>}
      </form>
      {error ? (
        <p className="py-6 text-center text-sm text-rose-600">{error?.data?.error || 'তথ্য আনতে সমস্যা হয়েছে'}</p>
      ) : isLoading ? (
        <p className="py-6 text-center text-sm text-slate-500">তথ্য আনা হচ্ছে…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500">এখনো কোনো ধরন নেই</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {rows.map((t) => (
            <li key={t.LeaveTypeID} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0 break-words text-sm font-medium text-slate-800">{t.TypeName}</span>
              <span className="flex shrink-0 gap-2">
                <button type="button" className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50" onClick={() => setForm(t)}>এডিট</button>
                <button type="button" className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100" onClick={() => remove(t)}>মুছুন</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
};
LeaveTypeModal.propTypes = { onClose: PropTypes.func.isRequired };
