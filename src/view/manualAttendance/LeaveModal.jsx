// ম্যানুয়াল হাজিরা → ছুটি: ছুটির ধরণ, সম্পর্ক, মন্তব্য আর এই পিরিয়ড / সারাদিন।
// ছাত্র, সেশন, শ্রেণী, তারিখ ও সময় নিজে থেকেই বসে। এখানে ডাটাবেসে কিছু যায় না — পেজের "সেভ করুন" চাপলে যায়।
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { useGetStudentRelationsQuery } from '../../features/settings/settingsQuerySlice';
import { toBnDisplay } from '../deviceTimeSettings/timeUtils';

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 text-[15px] text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

const LeaveModal = ({ student, initial, types, period, day, onClose, onSubmit }) => {
  const { data: relations = [] } = useGetStudentRelationsQuery();
  const [form, setForm] = useState({
    VacationID: initial?.VacationID ? String(initial.VacationID) : '',
    GuardianID: initial?.GuardianID ? String(initial.GuardianID) : '',
    Comment: initial?.Comment || '',
    scope: initial?.scope || 'period',
  });
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      VacationID: Number(form.VacationID),
      GuardianID: Number(form.GuardianID),
      Comment: form.Comment.trim(),
      scope: form.scope,
    });
  };

  const scopes = [
    { key: 'period', label: 'শুধু এই পিরিয়ড', hint: period },
    { key: 'all', label: 'সব পিরিয়ড (সারাদিন)', hint: day },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-slate-900/50 font-SolaimanLipi sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="শিক্ষার্থীর ছুটির তথ্য"
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
      >
        <h4 className="text-[18px] font-bold text-slate-800">শিক্ষার্থীর ছুটির তথ্য</h4>
        <p className="mt-0.5 text-sm text-slate-500">
          {student.UserName} · কোড {student.UserCode}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {scopes.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={form.scope === s.key}
              onClick={() => setForm((prev) => ({ ...prev, scope: s.key }))}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                form.scope === s.key ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              <span className="block text-[15px] font-semibold">{s.label}</span>
              <span className={`block text-[12px] ${form.scope === s.key ? 'text-violet-100' : 'text-slate-500'}`}>
                {toBnDisplay(s.hint.from)} – {toBnDisplay(s.hint.to)}
              </span>
            </button>
          ))}
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          ছুটির ধরণ <span className="text-red-500">*</span>
          <select required value={form.VacationID} onChange={set('VacationID')} className={`${FIELD} mt-1 h-11`}>
            <option value="">নির্বাচন করুন</option>
            {types.map((t) => (
              <option key={t.ID} value={String(t.ID)}>
                {t.VacationList}
              </option>
            ))}
          </select>
        </label>
        {types.length === 0 && (
          <p className="mt-1 text-[13px] text-amber-700">কোনো ছুটির ধরণ নেই — আগে &quot;ছুটির ধরণ&quot; পেজ থেকে যোগ করুন।</p>
        )}

        <label className="mt-3 block text-sm font-medium text-slate-700">
          সম্পর্ক <span className="text-red-500">*</span>
          <select required value={form.GuardianID} onChange={set('GuardianID')} className={`${FIELD} mt-1 h-11`}>
            <option value="">নির্বাচন করুন</option>
            {relations.map((r) => (
              <option key={r.RelationID} value={String(r.RelationID)}>
                {r.RelationName}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-3 block text-sm font-medium text-slate-700">
          মন্তব্য
          <textarea rows={2} maxLength={200} value={form.Comment} onChange={set('Comment')} className={`${FIELD} mt-1 py-2`} />
        </label>

        <p className="mt-3 text-[13px] text-slate-500">পেজের নিচের &quot;সেভ করুন&quot; চাপলে হাজিরার সাথে ছুটির তালিকাতেও সেভ হবে।</p>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onClose} className="h-12 flex-1 rounded-xl bg-slate-100 font-semibold text-slate-700 hover:bg-slate-200">
            বাতিল
          </button>
          <button type="submit" className="h-12 flex-1 rounded-xl bg-violet-600 font-semibold text-white hover:bg-violet-700">
            ছুটি দিন
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

const TIME_RANGE = PropTypes.shape({ from: PropTypes.string, to: PropTypes.string });

LeaveModal.propTypes = {
  student: PropTypes.object.isRequired,
  initial: PropTypes.object,
  types: PropTypes.array.isRequired,
  period: TIME_RANGE.isRequired,
  day: TIME_RANGE.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default LeaveModal;
