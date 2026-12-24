import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';

import Loading from '../components/Loading/Loading';
import { permissionsDataList } from '../Data/permissions';
import { setPageName } from '../features/auth/authSlice';
import {
  useCreateClassMutation,
  useDeleteClassMutation,
  useGetClassListQuery,
  useReorderClassesMutation,
  useReorderSubClassesMutation,
  useUpdateClassMutation,
} from '../features/class/classQuerySlice';
import {
  useDeleteSubclassMutation,
  useGetSubclassesQuery,
  usePostSubClassMutation,
  useUpdateSubClassMutation,
} from '../features/session/sessionSlice';
import { useGetAllUserPermissionsQuery } from '../features/permission/permissionSlice';

/* ═══════════════════════════════════════════════════════════════════
   মেইন ক্লাস ও সেকশন — এক পাতায়
   • বাঁয়ে মেইন ক্লাস, ডানে নির্বাচিত ক্লাসের সেকশন/গ্রুপ
   • ড্র্যাগ করে ক্রম বদল (ক্লাস ও সেকশন দুটোই) — সাথে সাথে সংরক্ষণ
   • ঘরের ভিতরেই নতুন তৈরি / নাম বদল / ডিলিট
   ═══════════════════════════════════════════════════════════════════ */

const LS_SELECTED = 'classSectionManager.selectedClass';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
});

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : Number.MAX_SAFE_INTEGER);
const errorText = (err, fallback) => err?.data?.message || err?.data?.error || err?.error || fallback;

/* ---------------------------------------------------------- আইকন */
const Icon = ({ d, size = 16, className = '', strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {[].concat(d).map((p) => (
      <path key={p} d={p} />
    ))}
  </svg>
);
const I = {
  grip: ['M9 5h.01', 'M9 12h.01', 'M9 19h.01', 'M15 5h.01', 'M15 12h.01', 'M15 19h.01'],
  plus: ['M12 5v14', 'M5 12h14'],
  edit: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'],
  check: ['M20 6 9 17l-5-5'],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  chevron: ['m9 18 6-6-6-6'],
  layers: ['m12 2 10 5-10 5L2 7Z', 'm2 17 10 5 10-5', 'm2 12 10 5 10-5'],
};

/* ---------------------------------------------------------- অনুমতি */
const usePermissions = () => {
  const { data } = useGetAllUserPermissionsQuery();
  return useCallback(
    (permissionId, type) => {
      const row = (data?.data || []).find((p) => p.PermissionListID === permissionId);
      if (!row) return false;
      return Boolean(
        { view: row.PermissionView, insert: row.PermissionInsert, edit: row.PermissionEdit, delete: row.PermissionDelete }[type]
      );
    },
    [data]
  );
};

/* ---------------------------------------------------------- ঘরের ভিতরের ফরম */
const InlineEditor = ({ initial = {}, placeholders, onSave, onCancel, saving, autoFocus = true }) => {
  const [values, setValues] = useState({ bn: initial.bn || '', en: initial.en || '', ar: initial.ar || '' });
  const [showMore, setShowMore] = useState(Boolean(initial.en || initial.ar));
  const firstRef = useRef(null);

  useEffect(() => {
    if (autoFocus) firstRef.current?.focus();
  }, [autoFocus]);

  const canSave = values.bn.trim().length > 0 && !saving;
  const submit = () => {
    if (canSave) onSave({ bn: values.bn.trim(), en: values.en.trim(), ar: values.ar.trim() });
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };
  const input =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3">
      <div className="flex items-center gap-2">
        <input
          ref={firstRef}
          className={input}
          value={values.bn}
          placeholder={placeholders.bn}
          onChange={(e) => setValues((v) => ({ ...v, bn: e.target.value }))}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          onClick={submit}
          disabled={!canSave}
          title="সংরক্ষণ (Enter)"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Icon d={I.check} />}
        </button>
        <button
          type="button"
          onClick={onCancel}
          title="বাতিল (Esc)"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100"
        >
          <Icon d={I.close} />
        </button>
      </div>
      {showMore ? (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input
            className={input}
            value={values.en}
            placeholder={placeholders.en}
            onChange={(e) => setValues((v) => ({ ...v, en: e.target.value }))}
            onKeyDown={onKeyDown}
          />
          <input
            className={`${input} text-right`}
            dir="rtl"
            value={values.ar}
            placeholder={placeholders.ar}
            onChange={(e) => setValues((v) => ({ ...v, ar: e.target.value }))}
            onKeyDown={onKeyDown}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowMore(true)}
          className="mt-2 text-[12px] font-medium text-sky-600 hover:underline"
        >
          + ইংরেজি / আরবি নাম
        </button>
      )}
    </div>
  );
};

/* ---------------------------------------------------------- ড্র্যাগযোগ্য সারি */
const SortableRow = ({ id, disabled, children }) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 20 : 'auto',
  };
  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      disabled={disabled}
      title={disabled ? 'খোঁজার সময় ক্রম বদলানো যাবে না' : 'টেনে ক্রম বদলান'}
      onClick={(e) => e.stopPropagation()}
      className={`flex h-8 w-6 shrink-0 items-center justify-center rounded-md text-slate-300 transition ${
        disabled ? 'cursor-not-allowed opacity-40' : 'cursor-grab hover:bg-slate-100 hover:text-slate-500 active:cursor-grabbing'
      }`}
    >
      <Icon d={I.grip} size={16} strokeWidth={3} />
    </button>
  );
  return (
    <div ref={setNodeRef} style={style}>
      {children({ handle, isDragging })}
    </div>
  );
};

const IconButton = ({ title, onClick, tone = 'slate', children }) => (
  <button
    type="button"
    title={title}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
      tone === 'red' ? 'text-slate-400 hover:bg-rose-50 hover:text-rose-500' : 'text-slate-400 hover:bg-sky-50 hover:text-sky-600'
    }`}
  >
    {children}
  </button>
);

const SearchBox = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Icon d={I.search} size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-[14px] outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
    />
    {value ? (
      <button
        type="button"
        onClick={() => onChange('')}
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100"
      >
        <Icon d={I.close} size={14} />
      </button>
    ) : null}
  </div>
);

const CountBadge = ({ n }) => (
  <span className="flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-sky-50 px-2 text-[13px] font-semibold text-sky-600">
    {n}
  </span>
);

const AddButton = ({ onClick, label = 'Add' }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-[14px] font-medium text-white shadow-sm shadow-sky-200 transition hover:bg-sky-600"
  >
    <Icon d={I.plus} size={16} />
    {label}
  </button>
);

/* ═══════════════════════════════════════════════════════════════════ */
const ClassSectionManager = ({ pageTitle }) => {
  const dispatch = useDispatch();
  const can = usePermissions();

  const { data: classData = [], isLoading: classLoading, isError: classError, refetch: refetchClasses } =
    useGetClassListQuery();
  const { data: subData, isLoading: subLoading, isError: subError, refetch: refetchSubs } = useGetSubclassesQuery();

  const [createClass] = useCreateClassMutation();
  const [updateClass] = useUpdateClassMutation();
  const [deleteClass] = useDeleteClassMutation();
  const [reorderClasses] = useReorderClassesMutation();
  const [postSubClass] = usePostSubClassMutation();
  const [updateSubClass] = useUpdateSubClassMutation();
  const [deleteSubclass] = useDeleteSubclassMutation();
  const [reorderSubClasses] = useReorderSubClassesMutation();

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  /* ----------------------------------------------- লোকাল ক্রম (ড্র্যাগে সাথে সাথে বদলায়) */
  const [classes, setClasses] = useState([]);
  const [subsByClass, setSubsByClass] = useState(new Map());

  useEffect(() => {
    setClasses([...classData].sort((a, b) => num(a.Serial) - num(b.Serial) || a.ClassID - b.ClassID));
  }, [classData]);

  useEffect(() => {
    const map = new Map();
    for (const s of subData?.subClasses || []) {
      const key = Number(s.ClassID);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    }
    for (const list of map.values()) {
      list.sort((a, b) => num(a.CGSL) - num(b.CGSL) || num(a.Serial) - num(b.Serial) || a.SubClassID - b.SubClassID);
    }
    setSubsByClass(map);
  }, [subData]);

  const refreshAll = useCallback(() => Promise.all([refetchClasses(), refetchSubs()]), [refetchClasses, refetchSubs]);

  /* ----------------------------------------------- নির্বাচিত ক্লাস */
  const [selectedId, setSelectedId] = useState(() => Number(localStorage.getItem(LS_SELECTED)) || null);
  useEffect(() => {
    if (!classes.length) return;
    if (!classes.some((c) => c.ClassID === selectedId)) setSelectedId(classes[0].ClassID);
  }, [classes, selectedId]);
  useEffect(() => {
    if (selectedId) localStorage.setItem(LS_SELECTED, String(selectedId));
  }, [selectedId]);

  // ডানের সেকশন প্যানেল — বড় স্ক্রিনে sticky থাকে, তাই নিচের ক্লাসে ক্লিক করলেও
  // সেকশন চোখের সামনেই দেখা যায়। ছোট স্ক্রিনে (প্যানেল নিচে) ক্লিক করলে সেখানে স্ক্রল হয়।
  const sectionPanelRef = useRef(null);
  const selectClass = (id) => {
    setSelectedId(id);
    const el = sectionPanelRef.current;
    if (!el) return;
    el.scrollTop = 0;
    if (window.matchMedia('(max-width: 1023px)').matches) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedClass = classes.find((c) => c.ClassID === selectedId) || null;
  const sections = useMemo(() => subsByClass.get(Number(selectedId)) || [], [subsByClass, selectedId]);

  /* ----------------------------------------------- খোঁজা */
  const [classSearch, setClassSearch] = useState('');
  const [sectionSearch, setSectionSearch] = useState('');
  useEffect(() => setSectionSearch(''), [selectedId]);

  const match = (q, ...fields) => {
    const s = q.trim().toLowerCase();
    return !s || fields.some((f) => String(f || '').toLowerCase().includes(s));
  };
  const visibleClasses = classes.filter((c) => match(classSearch, c.ClassName, c.EnglishClass, c.ArabicClass));
  const visibleSections = sections.filter((s) => match(sectionSearch, s.SubClass, s.SubClassEng, s.SubClassAra));

  /* ----------------------------------------------- সংরক্ষণের অবস্থা */
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
  const savedTimer = useRef(null);
  const track = async (fn) => {
    clearTimeout(savedTimer.current);
    setSaveState('saving');
    try {
      const out = await fn();
      setSaveState('saved');
      savedTimer.current = setTimeout(() => setSaveState('idle'), 2500);
      return out;
    } catch (err) {
      setSaveState('error');
      throw err;
    }
  };
  useEffect(() => () => clearTimeout(savedTimer.current), []);

  /* ----------------------------------------------- ড্র্যাগ */
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const canEditClass = can(permissionsDataList.class, 'edit');
  const canAddClass = can(permissionsDataList.class, 'insert');
  const canDeleteClass = can(permissionsDataList.class, 'delete');
  const canEditSection = can(permissionsDataList.sub_class, 'edit');
  const canAddSection = can(permissionsDataList.sub_class, 'insert');
  const canDeleteSection = can(permissionsDataList.sub_class, 'delete');

  const onClassDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const before = classes;
    const from = classes.findIndex((c) => c.ClassID === active.id);
    const to = classes.findIndex((c) => c.ClassID === over.id);
    const next = arrayMove(classes, from, to);
    setClasses(next);
    try {
      await track(() => reorderClasses(next.map((c) => c.ClassID)).unwrap());
      refetchSubs();
    } catch (err) {
      setClasses(before);
      Toast.fire({ icon: 'error', title: errorText(err, 'ক্রম সংরক্ষণ হয়নি') });
    }
  };

  const onSectionDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id || !selectedId) return;
    const before = sections;
    const from = sections.findIndex((s) => s.SubClassID === active.id);
    const to = sections.findIndex((s) => s.SubClassID === over.id);
    const next = arrayMove(sections, from, to);
    setSubsByClass((m) => new Map(m).set(Number(selectedId), next));
    try {
      await track(() => reorderSubClasses({ ClassID: selectedId, order: next.map((s) => s.SubClassID) }).unwrap());
      refetchSubs();
    } catch (err) {
      setSubsByClass((m) => new Map(m).set(Number(selectedId), before));
      Toast.fire({ icon: 'error', title: errorText(err, 'ক্রম সংরক্ষণ হয়নি') });
    }
  };

  /* ----------------------------------------------- তৈরি / বদল / ডিলিট */
  const [editing, setEditing] = useState(null); // { kind: 'class'|'section', id: number|'new' }
  const [busy, setBusy] = useState(false);
  const isEditing = (kind, id) => editing?.kind === kind && editing?.id === id;

  const saveClass = async (id, { bn, en, ar }) => {
    setBusy(true);
    try {
      if (id === 'new') {
        const res = await track(() => createClass({ ClassName: bn, EnglishClass: en, ArabicClass: ar }).unwrap());
        await refreshAll();
        const newId = res?.data?.createdClass?.ClassID;
        if (newId) setSelectedId(newId);
        Toast.fire({ icon: 'success', title: 'ক্লাস তৈরি হয়েছে' });
      } else {
        await track(() => updateClass({ id, data: { ClassName: bn, EnglishClass: en, ArabicClass: ar } }).unwrap());
        await refreshAll();
        Toast.fire({ icon: 'success', title: 'ক্লাস আপডেট হয়েছে' });
      }
      setEditing(null);
    } catch (err) {
      Toast.fire({ icon: 'error', title: errorText(err, 'সংরক্ষণ হয়নি') });
    } finally {
      setBusy(false);
    }
  };

  const saveSection = async (id, { bn, en, ar }) => {
    if (!selectedId) return;
    setBusy(true);
    try {
      if (id === 'new') {
        const res = await track(() =>
          postSubClass({ ClassID: selectedId, SubClass: bn, SubClassEng: en, SubClassAra: ar, CGSL: sections.length + 1 }).unwrap()
        );
        const newId = res?.data?.class?.SubClassID;
        // নতুনটা এই ক্লাসের শেষে — সাথে পুরো অ্যাপের Serial ও ঠিক হয়
        if (newId) {
          await reorderSubClasses({ ClassID: selectedId, order: [...sections.map((s) => s.SubClassID), newId] }).unwrap();
        }
        await refreshAll();
        Toast.fire({ icon: 'success', title: 'সেকশন তৈরি হয়েছে' });
      } else {
        await track(() => updateSubClass({ id, data: { SubClass: bn, SubClassEng: en, SubClassAra: ar } }).unwrap());
        await refreshAll();
        Toast.fire({ icon: 'success', title: 'সেকশন আপডেট হয়েছে' });
      }
      setEditing(null);
    } catch (err) {
      Toast.fire({ icon: 'error', title: errorText(err, 'সংরক্ষণ হয়নি') });
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (title, text) =>
    Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'হ্যাঁ, ডিলিট করুন',
      cancelButtonText: 'বাতিল',
      width: 420,
    });

  const removeClass = async (c) => {
    const count = (subsByClass.get(c.ClassID) || []).length;
    const ok = await confirmDelete(
      `"${c.ClassName}" ডিলিট করবেন?`,
      count ? `এর ${count} টি সেকশনও ডিলিট হবে। শিক্ষার্থী ভর্তি থাকলে ডিলিট হবে না।` : 'এটি আর ফেরত আনা যাবে না।'
    );
    if (!ok.isConfirmed) return;
    try {
      await track(() => deleteClass(c.ClassID).unwrap());
      await refreshAll();
      Toast.fire({ icon: 'success', title: 'ক্লাস ডিলিট হয়েছে' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'ডিলিট হয়নি', text: errorText(err, 'আবার চেষ্টা করুন'), width: 420 });
    }
  };

  const removeSection = async (s) => {
    const ok = await confirmDelete(`"${s.SubClass}" ডিলিট করবেন?`, 'শিক্ষার্থী ভর্তি বা রেজাল্ট থাকলে ডিলিট হবে না।');
    if (!ok.isConfirmed) return;
    try {
      await track(() => deleteSubclass(s.SubClassID).unwrap());
      await refreshAll();
      Toast.fire({ icon: 'success', title: 'সেকশন ডিলিট হয়েছে' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'ডিলিট হয়নি', text: errorText(err, 'আবার চেষ্টা করুন'), width: 420 });
    }
  };

  /* ----------------------------------------------- রেন্ডার */
  if (classLoading || subLoading) return <Loading />;
  if (classError || subError) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-rose-500 shadow-sm">
        ডেটা লোড হয়নি।{' '}
        <button type="button" className="font-semibold underline" onClick={refreshAll}>
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const placeholders = {
    class: { bn: 'ক্লাসের নাম (বাংলা) *', en: 'English name', ar: 'الاسم العربي' },
    section: { bn: 'গ্রুপ/সেকশনের নাম (বাংলা) *', en: 'English name', ar: 'الاسم العربي' },
  };
  const subtitle = (...names) => names.filter((n) => n && String(n).trim() && String(n).trim() !== '0').join(' · ');

  const saveChip = {
    idle: { dot: 'bg-emerald-500', text: 'পরিবর্তন সাথে সাথে সংরক্ষিত হয়' },
    saving: { dot: 'bg-amber-400 animate-pulse', text: 'সংরক্ষণ হচ্ছে…' },
    saved: { dot: 'bg-emerald-500', text: 'সংরক্ষিত হয়েছে' },
    error: { dot: 'bg-rose-500', text: 'সংরক্ষণ হয়নি' },
  }[saveState];

  return (
    <div className="font-default min-h-full bg-[#f4f7fa] p-3 sm:p-6">
      {/* ---------------- শিরোনাম */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold text-sky-600">ক্লাস ব্যবস্থাপনা</p>
          <h1 className="mt-1 text-[26px] font-bold leading-tight text-slate-900 sm:text-[30px]">মেইন ক্লাস ও গ্রুপ ক্লাস</h1>
          <p className="mt-1 text-[14px] text-slate-500">একটি মেইন ক্লাস নির্বাচন করে তার গ্রুপ বা সেকশন পরিচালনা করুন। ক্রম বদলাতে বাঁয়ের ⋮⋮ ধরে টানুন।</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] text-slate-600 shadow-sm">
          <span className={`h-2 w-2 rounded-full ${saveChip.dot}`} />
          {saveChip.text}
        </div>
      </div>

      <div className="grid grid-cols-1 rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 lg:grid-cols-[minmax(300px,400px)_1fr]">
        {/* ═════════════ মেইন ক্লাস */}
        <section className="border-b border-slate-100 p-5 lg:border-b-0 lg:border-r">
          <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-sky-500 pb-3">
            <h2 className="text-[19px] font-bold text-slate-900">মেইন ক্লাস</h2>
            <div className="flex items-center gap-2">
              <CountBadge n={classes.length} />
              {canAddClass ? (
                <button
                  type="button"
                  title="নতুন মেইন ক্লাস"
                  onClick={() => setEditing({ kind: 'class', id: 'new' })}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-white transition hover:bg-sky-600"
                >
                  <Icon d={I.plus} size={16} />
                </button>
              ) : null}
            </div>
          </div>

          {classes.length > 6 ? (
            <div className="mb-3">
              <SearchBox value={classSearch} onChange={setClassSearch} placeholder="ক্লাস খুঁজুন…" />
            </div>
          ) : null}

          {isEditing('class', 'new') ? (
            <div className="mb-3">
              <InlineEditor
                placeholders={placeholders.class}
                saving={busy}
                onSave={(v) => saveClass('new', v)}
                onCancel={() => setEditing(null)}
              />
              <p className="mt-1.5 px-1 text-[12px] text-slate-400">একই নামে একটি সেকশনও নিজে থেকে তৈরি হবে।</p>
            </div>
          ) : null}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={onClassDragEnd}
          >
            <SortableContext items={visibleClasses.filter((c) => !isEditing('class', c.ClassID)).map((c) => c.ClassID)} strategy={verticalListSortingStrategy}>
              <div className="space-y-1.5">
                {visibleClasses.map((c) => {
                  const active = c.ClassID === selectedId;
                  const count = (subsByClass.get(c.ClassID) || []).length;
                  if (isEditing('class', c.ClassID)) {
                    return (
                      <InlineEditor
                        key={c.ClassID}
                        initial={{ bn: c.ClassName, en: c.EnglishClass, ar: c.ArabicClass === '0' ? '' : c.ArabicClass }}
                        placeholders={placeholders.class}
                        saving={busy}
                        onSave={(v) => saveClass(c.ClassID, v)}
                        onCancel={() => setEditing(null)}
                      />
                    );
                  }
                  return (
                    <SortableRow key={c.ClassID} id={c.ClassID} disabled={!canEditClass || Boolean(classSearch)}>
                      {({ handle, isDragging }) => (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => selectClass(c.ClassID)}
                          onKeyDown={(e) => (e.key === 'Enter' ? selectClass(c.ClassID) : null)}
                          className={`group flex items-center gap-1.5 rounded-xl border py-2 pl-1.5 pr-2 transition ${
                            active
                              ? 'border-sky-200 bg-sky-50'
                              : 'border-transparent hover:border-slate-100 hover:bg-slate-50'
                          } ${isDragging ? 'border-sky-300 bg-white shadow-lg ring-2 ring-sky-100' : ''}`}
                        >
                          {canEditClass ? handle : <span className="w-2" />}
                          <div className="min-w-0 flex-1">
                            <p className={`truncate text-[16px] ${active ? 'font-semibold text-sky-700' : 'text-slate-800'}`}>
                              {c.ClassName}
                            </p>
                            {subtitle(c.EnglishClass) ? (
                              <p className="truncate text-[12px] text-slate-400">{subtitle(c.EnglishClass)}</p>
                            ) : null}
                          </div>
                          <div className="flex items-center opacity-100 transition lg:opacity-0 lg:group-hover:opacity-100">
                            {canEditClass ? (
                              <IconButton title="নাম বদলান" onClick={() => setEditing({ kind: 'class', id: c.ClassID })}>
                                <Icon d={I.edit} size={15} />
                              </IconButton>
                            ) : null}
                            {canDeleteClass ? (
                              <IconButton title="ডিলিট" tone="red" onClick={() => removeClass(c)}>
                                <Icon d={I.trash} size={15} />
                              </IconButton>
                            ) : null}
                          </div>
                          <span
                            title={`${count} টি সেকশন`}
                            className={`min-w-[24px] rounded-md px-1.5 text-center text-[12px] font-semibold ${
                              active ? 'bg-white text-sky-600' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {count}
                          </span>
                          <Icon d={I.chevron} size={15} className={active ? 'text-sky-500' : 'text-slate-300'} />
                        </div>
                      )}
                    </SortableRow>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

          {!visibleClasses.length && !isEditing('class', 'new') ? (
            <p className="py-10 text-center text-[14px] text-slate-400">
              {classSearch ? 'কোনো ক্লাস মেলেনি' : 'এখনো কোনো ক্লাস নেই'}
            </p>
          ) : null}
        </section>

        {/* ═════════════ গ্রুপ / সেকশন */}
        <section
          ref={sectionPanelRef}
          className="scroll-mt-4 rounded-b-2xl bg-white p-5 lg:sticky lg:top-2 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-bl-none lg:rounded-r-2xl"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-sky-500 pb-3">
            <h2 className="min-w-0 truncate text-[19px] font-bold text-slate-900">
              {selectedClass ? `${selectedClass.ClassName} — গ্রুপ / সেকশন` : 'গ্রুপ / সেকশন'}
            </h2>
            <div className="flex items-center gap-2">
              <CountBadge n={sections.length} />
              {canAddSection && selectedClass ? (
                <AddButton onClick={() => setEditing({ kind: 'section', id: 'new' })} />
              ) : null}
            </div>
          </div>

          {!selectedClass ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Icon d={I.layers} size={40} strokeWidth={1.5} />
              <p className="mt-3 text-[14px]">বাঁয়ের তালিকা থেকে একটি মেইন ক্লাস নির্বাচন করুন</p>
            </div>
          ) : (
            <>
              <div className="mb-3">
                <SearchBox value={sectionSearch} onChange={setSectionSearch} placeholder="গ্রুপ বা সেকশনের নাম খুঁজুন…" />
              </div>

              {isEditing('section', 'new') ? (
                <div className="mb-3">
                  <InlineEditor
                    placeholders={placeholders.section}
                    saving={busy}
                    onSave={(v) => saveSection('new', v)}
                    onCancel={() => setEditing(null)}
                  />
                </div>
              ) : null}

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                onDragEnd={onSectionDragEnd}
              >
                <SortableContext items={visibleSections.filter((s) => !isEditing('section', s.SubClassID)).map((s) => s.SubClassID)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2.5">
                    {visibleSections.map((s) => {
                      const position = sections.findIndex((x) => x.SubClassID === s.SubClassID) + 1;
                      if (isEditing('section', s.SubClassID)) {
                        return (
                          <InlineEditor
                            key={s.SubClassID}
                            initial={{ bn: s.SubClass, en: s.SubClassEng, ar: s.SubClassAra }}
                            placeholders={placeholders.section}
                            saving={busy}
                            onSave={(v) => saveSection(s.SubClassID, v)}
                            onCancel={() => setEditing(null)}
                          />
                        );
                      }
                      return (
                        <SortableRow
                          key={s.SubClassID}
                          id={s.SubClassID}
                          disabled={!canEditSection || Boolean(sectionSearch)}
                        >
                          {({ handle, isDragging }) => (
                            <div
                              className={`group flex items-center gap-3 rounded-xl border bg-white py-3 pl-2 pr-3 transition ${
                                isDragging
                                  ? 'border-sky-300 shadow-lg ring-2 ring-sky-100'
                                  : 'border-slate-200/80 hover:border-sky-200 hover:shadow-sm'
                              }`}
                            >
                              {canEditSection ? handle : null}
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[13px] font-semibold text-slate-500">
                                {position}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[15px] text-slate-800">{s.SubClass}</p>
                                {subtitle(s.SubClassEng, s.SubClassAra) ? (
                                  <p className="truncate text-[12px] text-slate-400">{subtitle(s.SubClassEng, s.SubClassAra)}</p>
                                ) : null}
                              </div>
                              <div className="flex items-center gap-0.5">
                                {canEditSection ? (
                                  <IconButton title="নাম বদলান" onClick={() => setEditing({ kind: 'section', id: s.SubClassID })}>
                                    <Icon d={I.edit} size={15} />
                                  </IconButton>
                                ) : null}
                                {canDeleteSection ? (
                                  <IconButton title="ডিলিট" tone="red" onClick={() => removeSection(s)}>
                                    <Icon d={I.close} size={16} />
                                  </IconButton>
                                ) : null}
                              </div>
                            </div>
                          )}
                        </SortableRow>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>

              {!visibleSections.length && !isEditing('section', 'new') ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-slate-400">
                  <Icon d={I.layers} size={32} strokeWidth={1.5} />
                  <p className="mt-2 text-[14px]">{sectionSearch ? 'কোনো সেকশন মেলেনি' : 'এই ক্লাসে এখনো কোনো সেকশন নেই'}</p>
                  {!sectionSearch && canAddSection ? (
                    <button
                      type="button"
                      onClick={() => setEditing({ kind: 'section', id: 'new' })}
                      className="mt-3 text-[13px] font-semibold text-sky-600 hover:underline"
                    >
                      + প্রথম সেকশন যোগ করুন
                    </button>
                  ) : null}
                </div>
              ) : null}

              <p className="mt-4 text-[12.5px] text-slate-400">
                নতুন রো যোগ করতে Add বাটনে ক্লিক করুন। নাম লিখে Enter চাপলেই সংরক্ষিত হবে, Esc চাপলে বাতিল। ক্রম বদলালে
                সব রিপোর্ট ও ড্রপডাউনে নতুন ক্রম দেখাবে।
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default ClassSectionManager;
