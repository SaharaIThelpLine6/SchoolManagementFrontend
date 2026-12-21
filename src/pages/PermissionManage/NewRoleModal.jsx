import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { FiCheck, FiX } from 'react-icons/fi';

const COLORS = ['#4F46E5', '#059669', '#0284C7', '#D97706', '#DB2777', '#475569'];
const field =
  'mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-[15px] font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

const NewRoleModal = ({ roles, onClose, onCreate }) => {
  const [form, setForm] = useState({ name: '', note: '', color: COLORS[0], copyFrom: '' });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const name = form.name.trim();
  const exists = roles.some((r) => r.name.trim() === name);

  useEffect(() => {
    const close = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (!name || exists) return;
    onCreate({ ...form, name, note: form.note.trim() });
    onClose();
  };

  return createPortal(
    <div
      className="font-SolaimanLipi fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="নতুন রোল" className="w-full max-w-[460px] rounded-2xl bg-white p-5 text-gray-800 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[19px] font-bold">নতুন রোল</h3>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <FiX size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4 text-[14px] font-semibold">
          <label>
            রোলের নাম
            <input autoFocus value={form.name} onChange={set('name')} maxLength={40} placeholder="যেমন পরীক্ষা নিয়ন্ত্রক" className={field} />
            {exists && <span className="mt-1 block text-[13px] text-rose-600">এই নামে রোল আছে, অন্য নাম দিন।</span>}
          </label>
          <label>
            বিবরণ
            <input value={form.note} onChange={set('note')} maxLength={80} placeholder="এই রোলের কাজ কী" className={field} />
          </label>
          <label>
            কোন রোলের ক্ষমতা কপি হবে
            <select value={form.copyFrom} onChange={set('copyFrom')} className={field}>
              <option value="">খালি থেকে শুরু</option>
              {roles.filter((r) => !r.locked).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <div>
            রং
            <div className="mt-2 flex gap-2">
              {COLORS.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`রং ${i + 1}`}
                  aria-pressed={form.color === c}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: c }}
                >
                  {form.color === c && <FiCheck strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg bg-gray-100 px-5 py-2.5 text-[14px] font-bold text-gray-700 hover:bg-gray-200">বাতিল</button>
          <button type="submit" disabled={!name || exists} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-indigo-700 disabled:opacity-40">রোল বানান</button>
        </div>
      </form>
    </div>,
    document.body
  );
};

NewRoleModal.propTypes = {
  roles: PropTypes.arrayOf(PropTypes.object).isRequired,
  onClose: PropTypes.func.isRequired,
  onCreate: PropTypes.func.isRequired,
};

export default NewRoleModal;
