import { useEffect, useMemo, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import bnBijoy2Unicode from '../../utils/conveter';

/* =====================================================================
   ✅ "যে শিক্ষার্থীর পড়া হয়নি" নির্বাচন (web)
   - react-hook-form এর value ই একমাত্র উৎস (আলাদা local state নেই),
     তাই reset / edit / class বদল — সব ক্ষেত্রে দেখানো আর পাঠানো একই থাকে
   - class বদলালে অন্য class এর ID নিজে থেকেই বাদ যায়
   - হিসাব: মোট = তালিকার শিক্ষার্থী, পড়া হয়নি = বাছাই করা, পড়া হয়েছে = বাকি
===================================================================== */

const bnNum = (n) => Number(n || 0).toLocaleString('bn-BD');

const safeName = (name, unicode) => {
  const text = name ? String(name) : '';
  if (!unicode || !text) return text;
  try {
    return bnBijoy2Unicode(text);
  } catch {
    return text;
  }
};

const initialOf = (name) => {
  const t = (name || '').trim();
  return t ? Array.from(t)[0] : '?';
};

const NotDoneStudentPicker = ({
  label = 'যে শিক্ষার্থীর পড়া হয়নি',
  registerKey = 'notDoneStudents',
  options = [], // [{ UserID, UserName, UserCode }]
  disabled = false,
  disabledText = 'আগে গ্রুপ বা শ্রেণি নির্বাচন করুন',
  loading = false,
  unicode = true,
}) => {
  const { watch, setValue } = useFormContext();
  const rawValue = watch(registerKey);
  const [search, setSearch] = useState('');

  // ✅ সব ID number হিসেবে, duplicate ছাড়া
  const selectedIds = useMemo(() => {
    const arr = Array.isArray(rawValue) ? rawValue : [];
    return [...new Set(arr.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  }, [rawValue]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  // ✅ দেখানোর জন্য তৈরি তালিকা (নাম unicode এ, খোঁজার জন্য ছোট হাতের লেখা)
  const students = useMemo(
    () =>
      (options || [])
        .filter((o) => o && o.UserID)
        .map((o) => {
          const name = safeName(o.UserName, unicode);
          const code = o.UserCode ? String(o.UserCode) : '';
          return {
            UserID: Number(o.UserID),
            name,
            code,
            searchText: `${name} ${code} ${o.UserName || ''}`.toLowerCase(),
          };
        }),
    [options, unicode]
  );

  const optionIdSet = useMemo(
    () => new Set(students.map((s) => s.UserID)),
    [students]
  );

  // ✅ class বদলালে বা তালিকা এলে — তালিকায় নেই এমন ID বাদ (ভুল হিসাব ঠেকাতে)
  useEffect(() => {
    if (loading || !students.length) return;
    const kept = selectedIds.filter((id) => optionIdSet.has(id));
    if (kept.length !== selectedIds.length) {
      setValue(registerKey, kept, { shouldDirty: true });
    }
  }, [loading, students.length, optionIdSet, selectedIds, registerKey, setValue]);

  // class বদলালে খোঁজার লেখাও মুছে যাক
  useEffect(() => {
    setSearch('');
  }, [optionIdSet]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.searchText.includes(q));
  }, [students, search]);

  // হিসাব — শুধু তালিকায় থাকা শিক্ষার্থী গোনা
  const total = students.length;
  const notDoneCount = students.filter((s) => selectedSet.has(s.UserID)).length;
  const doneCount = Math.max(0, total - notDoneCount);

  const commit = (ids) =>
    setValue(registerKey, ids, { shouldDirty: true, shouldValidate: true });

  const toggle = (id) => {
    if (disabled) return;
    commit(
      selectedSet.has(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );
  };

  // দেখানো (খোঁজা) সবাইকে যোগ
  const selectAllFiltered = () => {
    if (disabled) return;
    const add = filtered.map((s) => s.UserID).filter((id) => !selectedSet.has(id));
    if (add.length) commit([...selectedIds, ...add]);
  };

  const clearAll = () => {
    if (disabled) return;
    commit([]);
  };

  const selectedStudents = students.filter((s) => selectedSet.has(s.UserID));
  const allFilteredSelected =
    filtered.length > 0 && filtered.every((s) => selectedSet.has(s.UserID));

  return (
    <div className="w-full font-SolaimanLipi rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Header + হিসাব */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-rose-50 to-orange-50 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-5 rounded-full bg-rose-500" />
          <span className="font-bold text-[15px] text-gray-800">{label}</span>
        </div>

        {!disabled && total > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
              পড়া হয়নি: {bnNum(notDoneCount)} জন
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
              পড়া হয়েছে: {bnNum(doneCount)} জন
            </span>
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
              মোট: {bnNum(total)} জন
            </span>
          </div>
        )}
      </div>

      {disabled ? (
        <p className="px-4 py-6 text-center text-sm text-gray-400">{disabledText}</p>
      ) : loading ? (
        <p className="px-4 py-6 text-center text-sm text-gray-400">শিক্ষার্থী তালিকা লোড হচ্ছে...</p>
      ) : total === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-gray-400">এই শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি</p>
      ) : (
        <div className="p-3 space-y-3">
          {/* Search + বাটন */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="নাম বা কোড দিয়ে খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 h-[38px] px-3 border border-stroke rounded-lg outline-none focus:border-rose-400"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={selectAllFiltered}
                disabled={allFilteredSelected}
                className="h-[38px] px-3 rounded-lg text-[13px] font-semibold border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {search.trim() ? 'খোঁজা সবাই' : 'সবাই'}
              </button>
              <button
                type="button"
                onClick={clearAll}
                disabled={selectedIds.length === 0}
                className="h-[38px] px-3 rounded-lg text-[13px] font-semibold border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                সব বাদ
              </button>
            </div>
          </div>

          {/* বাছাই করা শিক্ষার্থী */}
          {selectedStudents.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedStudents.map((s) => (
                <span
                  key={s.UserID}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full text-[12px] font-medium bg-rose-100 text-rose-800 border border-rose-200"
                >
                  {s.name}
                  {s.code && <span className="text-rose-500">({s.code})</span>}
                  <button
                    type="button"
                    onClick={() => toggle(s.UserID)}
                    className="w-5 h-5 rounded-full flex items-center justify-center text-rose-600 hover:bg-rose-200"
                    title="বাদ দিন"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* শিক্ষার্থী তালিকা */}
          <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-100 divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-sm text-gray-400">কোনো শিক্ষার্থী মেলেনি</p>
            ) : (
              filtered.map((s) => {
                const checked = selectedSet.has(s.UserID);
                return (
                  <label
                    key={s.UserID}
                    className={`flex items-center gap-3 px-3 py-2 cursor-pointer select-none transition-colors ${checked ? 'bg-rose-50' : 'hover:bg-gray-50'
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(s.UserID)}
                      className="h-4 w-4 accent-rose-600 cursor-pointer"
                    />
                    <span
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[13px] font-bold ${checked ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                    >
                      {initialOf(s.name)}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className={`block truncate text-[14px] ${checked ? 'text-rose-800 font-semibold' : 'text-gray-800'
                          }`}
                      >
                        {s.name || '—'}
                      </span>
                      {s.code && (
                        <span className="block text-[11px] text-gray-500">কোড: {s.code}</span>
                      )}
                    </span>
                    {checked && (
                      <span className="text-[11px] font-semibold text-rose-600 whitespace-nowrap">পড়া হয়নি</span>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotDoneStudentPicker;
