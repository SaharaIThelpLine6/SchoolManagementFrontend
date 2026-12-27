import { useMemo, useState } from 'react';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '../../Data/permissionModules';

/* ------------------------------------------------------------------ নিয়ম
   permission একটা সংখ্যা (bit যোগফল): দেখা ১, যোগ ২, এডিট ৪, ডিলিট ৮
   ইউজারের ক্ষমতা = তার নিজের বদল (own) থাকলে সেটা, না থাকলে পদবীর ক্ষমতা।
   পদবী নেই বা পদবীর ক্ষমতা এখনো ঠিক হয়নি (managed = false) হলে own-ই তার পুরো ক্ষমতা   */
export const ALL_BITS = PERMISSION_ACTIONS.reduce((sum, a) => sum | a.bit, 0);
const VIEW = 1;
const COLORS = ['#4F46E5', '#059669', '#0284C7', '#D97706', '#DB2777', '#7C3AED', '#475569'];

export const bn = (value) => String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const countBits = (mask) => PERMISSION_ACTIONS.filter((a) => mask & a.bit).length;

/** দেখা বন্ধ করলে বাকি সব বন্ধ, অন্য কিছু চালু করলে দেখা-ও চালু */
export const toggleBit = (mask, bit) => {
  if (mask & bit) return bit === VIEW ? 0 : mask & ~bit;
  return mask | bit | VIEW;
};

/** এই মাদরাসার database-এ যে কাজগুলো আছে শুধু সেগুলো; নতুন কোনো কাজ মডিউলে না থাকলে "অন্যান্য"-তে আসে */
const buildModules = (items) => {
  const known = new Set(PERMISSION_MODULES.flatMap((m) => m.items.map((i) => i.id)));
  const present = new Set(items.map((i) => i.id));
  return [
    ...PERMISSION_MODULES.map((m) => ({ ...m, items: m.items.filter((i) => present.has(i.id)) })),
    { id: 'other', name: 'অন্যান্য', items: items.filter((i) => !known.has(i.id)).map((i) => ({ id: i.id, name: i.name || `কাজ ${i.id}` })) },
  ].filter((m) => m.items.length);
};

const NONE = [];

/** একবারে একজন ইউজার বা একটা পদবীর বদল জমা থাকে, "সংরক্ষণ" চাপলে তবেই যায় */
const usePermissionDraft = (data) => {
  const items = data?.items ?? NONE;
  const modules = useMemo(() => buildModules(items), [items]);
  const roles = useMemo(
    () => (data?.designations ?? NONE).map((d, i) => ({ ...d, color: COLORS[i % COLORS.length] })),
    [data]
  );
  const users = data?.users ?? NONE;

  const [target, setTargetState] = useState({ type: 'role', id: null });
  const [draft, setDraft] = useState(null);

  const isUser = target.type === 'user';
  const list = isUser ? users : roles;
  const saved = list.find((x) => x.id === target.id) || list[0] || null;
  const current = saved && draft ? { ...saved, ...draft } : saved;
  const role = isUser ? roles.find((r) => r.id === current?.roleId) : current;
  const managed = isUser && Boolean(current?.managed);
  const locked = !current || (isUser && Boolean(current.locked));

  const baseOf = (id) => (managed ? role?.perms[id] ?? 0 : 0);
  const getMask = (id) => {
    if (!current) return 0;
    if (!isUser) return current.perms[id] ?? 0;
    return current.locked === 'owner' ? ALL_BITS : current.own[id] ?? baseOf(id);
  };
  /** ইউজারের এই কাজটা পদবী থেকে আলাদা কি না */
  const isOwn = (id) => managed && current.own[id] !== undefined;

  const patch = (changes) => setDraft((d) => ({ ...d, ...changes }));

  /** entries: [[permissionId, mask], ...] */
  const setMasks = (entries) => {
    if (locked) return;
    const field = isUser ? 'own' : 'perms';
    const next = { ...current[field] };
    entries.forEach(([id, mask]) => {
      if (managed && mask === baseOf(id)) delete next[id];
      else next[id] = mask;
    });
    patch({ [field]: next });
  };

  /** ক্ষমতা ঠিক করা আছে এমন পদবী দিলে সেটাই বসে; না থাকলে এখনকার ক্ষমতা যেমন আছে থাকে */
  const setUserRole = (roleId) => {
    const next = roles.find((r) => r.id === roleId);
    if (next?.configured) return patch({ roleId, managed: true, own: {} });
    return patch({ roleId, managed: false, own: Object.fromEntries(items.map((i) => [i.id, getMask(i.id)])) });
  };

  const differs = () => {
    const field = isUser ? 'own' : 'perms';
    if (isUser && draft.roleId !== undefined && draft.roleId !== saved.roleId) return true;
    const now = draft[field] ?? saved[field];
    return items.some(({ id }) =>
      managed ? now[id] !== saved[field][id] : (now[id] ?? 0) !== (saved[field][id] ?? 0)
    );
  };

  return {
    items,
    modules,
    roles,
    users,
    target,
    /** সংরক্ষণ না করা বদল থাকলে অন্যটায় যাওয়ার আগে পেজ নিজে আটকায় */
    setTarget: (next) => {
      setDraft(null);
      setTargetState(next);
    },
    current,
    role,
    managed,
    locked,
    getMask,
    isOwn,
    setMasks,
    setUserRole,
    dirty: Boolean(saved && draft) && differs(),
    discard: () => setDraft(null),
    resetToRole: () => patch({ own: {} }),
    ownCount: managed ? Object.keys(current.own).length : 0,
    usersOf: (roleId) => users.filter((u) => u.roleId === roleId),
  };
};

export default usePermissionDraft;
