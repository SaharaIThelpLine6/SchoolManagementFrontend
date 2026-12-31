// DesignationQuickManager.jsx
// ✅ শিক্ষক তৈরি/এডিট ফর্মের ভেতর থেকেই পদবী দেখা, নতুন তৈরি ও এডিট (sub modal)
// - সব পদবী তালিকায় (ক্রমিক অনুযায়ী), খোঁজা যায়
// - নতুন তৈরি করলে নিজে থেকেই শিক্ষকের ফর্মে বাছাই হয়ে যায় (onSelect)
// - "বাছাই করুন" দিয়ে যেকোনো পদবী ফর্মে বসানো যায়
// - একই RTK cache (Designation tag) — বন্ধ করলে ফর্মের ড্রপডাউনে নতুন তালিকা আসে
// - মুছে ফেলা ইচ্ছে করে রাখা হয়নি (শিক্ষকের সাথে যুক্ত পদবী মুছলে সমস্যা) — সেটা পদবী পেজে
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';
import {
  useCreateDesignationMutation,
  useGetDesignationQuery,
  useUpdateDesignationMutation,
} from '../../features/teachers/teachersSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const Icon = {
  plus: (cls = 'h-4 w-4') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  edit: (cls = 'h-4 w-4') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  ),
  check: (cls = 'h-4 w-4') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ),
  close: (cls = 'h-4 w-4') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  search: (cls = 'h-4 w-4') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  ),
  badge: (cls = 'h-5 w-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M15 8h3M15 12h3M6 16h12" />
    </svg>
  ),
};

/** ➕ বোতাম — শিক্ষক ফর্মে পদবীর পাশে */
export const DesignationAddButton = ({ onClick, title = 'পদবী তৈরি / এডিট করুন' }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    aria-label={title}
    className="inline-flex h-6 items-center gap-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 pl-1.5 pr-2.5 text-[11px] font-semibold text-white shadow-sm ring-1 ring-indigo-300/50 transition hover:from-indigo-700 hover:to-violet-700 hover:shadow focus:outline-none focus:ring-2 focus:ring-indigo-400"
  >
    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/25">{Icon.plus('h-3 w-3')}</span>
    নতুন
  </button>
);

const DesignationQuickManager = ({ open, onClose, onSelect, selectedId }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_designation, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_designation, 'edit');
  const { data: list = [], isLoading, isFetching, refetch } = useGetDesignationQuery(undefined, { skip: !open });
  const [createDesignation, { isLoading: isCreating }] = useCreateDesignationMutation();
  const [updateDesignation, { isLoading: isUpdating }] = useUpdateDesignationMutation();

  const [newName, setNewName] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const newInputRef = useRef(null);

  // খোলার সময় পরিষ্কার + নতুন পদবীর ঘরে ফোকাস
  useEffect(() => {
    if (!open) return;
    setNewName('');
    setSearch('');
    setEditId(null);
    setTimeout(() => newInputRef.current?.focus(), 50);
  }, [open]);

  // Esc দিয়ে বন্ধ (এডিট চলাকালীন Esc = এডিট বাতিল)
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (editId) setEditId(null);
      else onClose?.();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, editId, onClose]);

  const sorted = useMemo(
    () => [...(Array.isArray(list) ? list : [])].sort((a, b) => (Number(a.SL) || 0) - (Number(b.SL) || 0)),
    [list]
  );
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? sorted.filter((d) => String(d.Designation || '').toLowerCase().includes(q)) : sorted;
  }, [sorted, search]);

  const exists = (name, exceptId = null) =>
    sorted.some((d) => d.DNID !== exceptId && String(d.Designation || '').trim().toLowerCase() === name.trim().toLowerCase());

  const toast = (title, icon = 'success') =>
    Swal.fire({ toast: true, position: 'top-end', icon, title, showConfirmButton: false, timer: 2000, timerProgressBar: true });

  const handleCreate = async (e) => {
    e?.preventDefault?.();
    const name = newName.trim();
    if (!name) return newInputRef.current?.focus();
    if (exists(name)) return Swal.fire({ icon: 'warning', title: 'এই নামে পদবী আগে থেকেই আছে' });
    try {
      const maxSerial = sorted.reduce((max, d) => Math.max(max, Number(d.SL) || 0), 0);
      const res = await createDesignation({ Designation: name, SL: maxSerial + 1 }).unwrap();
      setNewName('');
      toast('নতুন পদবী তৈরি হয়েছে');
      // নতুন পদবী শিক্ষকের ফর্মে বাছাই — response এ DNID না থাকলে তালিকা থেকে নাম দিয়ে খুঁজে
      let newId = res?.DNID ?? res?.data?.DNID;
      if (!newId) {
        const fresh = await refetch();
        const found = (fresh?.data || []).find((d) => String(d.Designation || '').trim() === name);
        newId = found?.DNID;
      }
      if (newId) onSelect?.(newId);
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'পদবী তৈরি করা যায়নি', text: err?.data?.error || err?.data?.message || '' });
    }
  };

  const startEdit = (d) => {
    setEditId(d.DNID);
    setEditName(d.Designation || '');
  };

  const handleUpdate = async () => {
    const name = editName.trim();
    if (!name) return;
    if (exists(name, editId)) return Swal.fire({ icon: 'warning', title: 'এই নামে পদবী আগে থেকেই আছে' });
    try {
      await updateDesignation({ DNID: editId, Designation: name }).unwrap();
      setEditId(null);
      toast('পদবী আপডেট হয়েছে');
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'আপডেট করা যায়নি', text: err?.data?.error || err?.data?.message || '' });
    }
  };

  if (!open) return null;

  return createPortal(
    // data-select-portal: শিক্ষক modal-এর ClickOutside এটাকে "ভেতরে" ধরে — sub modal-এ ক্লিকে মূল modal বন্ধ হবে না
    <div data-select-portal="true" className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      {/* পেছনের ছায়া */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
        {/* হেডার */}
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">{Icon.badge()}</span>
            <div>
              <h3 className="text-[16px] font-bold leading-tight">পদবী ব্যবস্থাপনা</h3>
              <p className="text-[12px] text-white/80">মোট {toBn(sorted.length)} টি পদবী · তৈরি, এডিট ও বাছাই</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition hover:bg-white/30"
          >
            {Icon.close()}
          </button>
        </div>

        {/* নতুন পদবী */}
        {canAdd && (
          <form onSubmit={handleCreate} className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
            <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">নতুন পদবী</label>
            <div className="flex gap-2">
              <input
                ref={newInputRef}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="যেমন: সহকারী শিক্ষক"
                maxLength={100}
                className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-[14px] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="submit"
                disabled={isCreating || !newName.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-[13px] font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCreating ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  Icon.plus()
                )}
                তৈরি করুন
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">তৈরি করলে শিক্ষকের ফর্মে এই পদবীটা নিজে থেকেই বাছাই হয়ে যাবে।</p>
          </form>
        )}

        {/* খোঁজা */}
        <div className="px-5 pt-3">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{Icon.search()}</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="পদবী খুঁজুন..."
              className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-[13px] outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {/* তালিকা */}
        <div className="min-h-[120px] flex-1 overflow-y-auto px-5 py-3">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400">
              {Icon.badge('h-8 w-8')}
              <p className="mt-2 text-[13px]">{search ? 'এই নামে কোনো পদবী নেই' : 'এখনো কোনো পদবী নেই — উপরে তৈরি করুন'}</p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {shown.map((d, i) => {
                const isSelected = String(d.DNID) === String(selectedId ?? '');
                const isEditing = editId === d.DNID;
                return (
                  <li
                    key={d.DNID}
                    className={`group flex items-center gap-3 rounded-lg border px-3 py-2 transition ${
                      isSelected ? 'border-indigo-300 bg-indigo-50/70' : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[12px] font-bold text-slate-600">
                      {toBn(d.SL ?? i + 1)}
                    </span>

                    {isEditing ? (
                      <>
                        <input
                          autoFocus
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleUpdate();
                            }
                          }}
                          maxLength={100}
                          className="h-8 flex-1 rounded-md border border-indigo-300 px-2.5 text-[14px] outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                        <button
                          type="button"
                          onClick={handleUpdate}
                          disabled={isUpdating || !editName.trim()}
                          title="সংরক্ষণ"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {isUpdating ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : Icon.check()}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditId(null)}
                          title="বাতিল"
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50"
                        >
                          {Icon.close()}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 truncate text-[14px] font-medium text-slate-800">{d.Designation}</span>
                        {isSelected && (
                          <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">বাছাই করা</span>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => startEdit(d)}
                            title="এডিট"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50"
                          >
                            {Icon.edit()}
                          </button>
                        )}
                        {!isSelected && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelect?.(d.DNID);
                              onClose?.();
                            }}
                            className="h-8 rounded-md bg-slate-800 px-3 text-[12px] font-semibold text-white transition hover:bg-slate-900"
                          >
                            বাছাই করুন
                          </button>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {isFetching && !isLoading && <p className="mt-2 text-center text-[11px] text-slate-400">হালনাগাদ হচ্ছে…</p>}
        </div>

        {/* ফুটার */}
        <div className="flex justify-end border-t border-slate-100 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-300 bg-white px-5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DesignationQuickManager;
