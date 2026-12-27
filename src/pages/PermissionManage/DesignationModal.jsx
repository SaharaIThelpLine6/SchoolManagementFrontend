import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { FiEdit2, FiPlus, FiSave, FiX } from 'react-icons/fi';
import { useCreateDesignationMutation, useUpdateDesignationMutation } from '../../features/teachers/teachersSlice';
import { bn } from './usePermissionDraft';

/** পদবী তৈরি, নাম এডিট ও তালিকা; পারমিশন পেজ থেকে বের হতে হয় না */
const DesignationModal = ({ roles, countOf, onClose, onSaved }) => {
  const [create, { isLoading: creating }] = useCreateDesignationMutation();
  const [update, { isLoading: updating }] = useUpdateDesignationMutation();
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const input = useRef(null);

  const saving = creating || updating;
  const clean = name.trim().replace(/\s+/g, ' ');
  const exists = roles.some((r) => r.id !== editing?.id && r.name.toLowerCase() === clean.toLowerCase());
  const unchanged = editing?.name === clean;

  useEffect(() => {
    const close = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose, saving]);

  const open = (role) => {
    setEditing(role);
    setName(role?.name ?? '');
    input.current?.focus();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!clean || exists || unchanged || saving) return;
    try {
      if (editing) await update({ DNID: editing.id, Designation: clean }).unwrap();
      else await create({ Designation: clean, SL: Math.max(0, ...roles.map((r) => Number(r.sl) || 0)) + 1 }).unwrap();
      toast.success(editing ? 'পদবীর নাম বদলানো হয়েছে' : 'নতুন পদবী তৈরি হয়েছে');
      open(null);
      onSaved();
    } catch (error) {
      toast.error(error?.data?.error || 'পদবী সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন');
    }
  };

  return createPortal(
    <div
      className="font-SolaimanLipi fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="designation-title" className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 id="designation-title" className="text-[19px] font-bold">পদবী</h3>
          <button type="button" onClick={onClose} disabled={saving} aria-label="বন্ধ করুন" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={submit} className={`px-5 py-4 ${editing ? 'bg-amber-50' : 'bg-indigo-50/60'}`}>
          <label htmlFor="designation-name" className="text-[14px] font-semibold">
            {editing ? `"${editing.name}" এর নাম বদলান` : 'নতুন পদবীর নাম'}
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input
              id="designation-name"
              ref={input}
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              placeholder="যেমন হিসাবরক্ষক"
              className="h-11 w-full min-w-0 shrink-0 sm:w-auto sm:flex-1 sm:shrink rounded-lg border border-gray-200 bg-white px-3 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="flex gap-2">
              {editing && (
                <button type="button" disabled={saving} onClick={() => open(null)} className="h-11 rounded-lg bg-white px-4 text-[14px] font-bold text-gray-700 hover:bg-gray-100">বাতিল</button>
              )}
              <button
                type="submit"
                disabled={!clean || exists || unchanged || saving}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-5 text-[14px] font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {editing ? <FiSave /> : <FiPlus />} {saving ? 'সংরক্ষণ হচ্ছে...' : editing ? 'সংরক্ষণ' : 'তৈরি করুন'}
              </button>
            </div>
          </div>
          {exists && <p className="mt-1 text-[13px] text-rose-600" role="alert">এই নামে পদবী আছে, অন্য নাম দিন।</p>}
        </form>

        <div className="overflow-y-auto px-5 py-4">
          <table className="w-full border-separate border-spacing-0fb  overflow-hidden rounded-xl border border-gray-200 text-[15px]">
            <thead>
              <tr className="bg-gray-50 text-[13px] text-gray-500">
                <th className="w-14 px-3 py-2.5 text-center font-semibold">ক্রম</th>
                <th className="px-3 py-2.5 text-left font-semibold">পদবী</th>
                <th className="px-3 py-2.5 text-center font-semibold">জন</th>
                <th className="hidden px-3 py-2.5 text-center font-semibold sm:table-cell">ক্ষমতা</th>
                <th className="w-20 px-3 py-2.5 text-center font-semibold">এডিট</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r, i) => (
                <tr key={r.id} className={editing?.id === r.id ? 'bg-amber-50' : 'hover:bg-gray-50'}>
                  <td className="border-t border-gray-100 px-3 py-2.5 text-center text-gray-500">{bn(i + 1)}</td>
                  <td className="border-t border-gray-100 px-3 py-2.5 font-bold">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />
                      {r.name}
                    </span>
                  </td>
                  <td className="border-t border-gray-100 px-3 py-2.5 text-center">{bn(countOf(r.id))}</td>
                  <td className="hidden border-t border-gray-100 px-3 py-2.5 text-center sm:table-cell">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-bold ${r.configured ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
                      {r.configured ? 'ঠিক করা আছে' : 'ঠিক করা হয়নি'}
                    </span>
                  </td>
                  <td className="border-t border-gray-100 px-3 py-2.5 text-center">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => open(r)}
                      aria-label={`${r.name} এডিট`}
                      title="এডিট"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
                    >
                      <FiEdit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!roles.length && (
                <tr><td colSpan={5} className="border-t border-gray-100 px-3 py-10 text-center text-gray-500">এখনো কোনো পদবী নেই, ওপরে নাম লিখে তৈরি করুন</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>,
    document.body
  );
};

DesignationModal.propTypes = {
  roles: PropTypes.arrayOf(PropTypes.object).isRequired,
  countOf: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

export default DesignationModal;
