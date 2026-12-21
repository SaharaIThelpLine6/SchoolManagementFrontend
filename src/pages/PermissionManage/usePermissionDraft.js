import { useMemo, useState } from 'react';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '../../Data/permissionModules';

/* ------------------------------------------------------------------ নিয়ম
   permission একটা সংখ্যা (bit যোগফল): দেখা ১, যোগ ২, এডিট ৪, ডিলিট ৮, প্রিন্ট ১৬
   ইউজারের ক্ষমতা = তার নিজের বদল (own) থাকলে সেটা, না থাকলে রোলের ক্ষমতা   */
export const ALL_BITS = PERMISSION_ACTIONS.reduce((sum, a) => sum | a.bit, 0);
const VIEW = 1;
export const ALL_ITEMS = PERMISSION_MODULES.flatMap((m) => m.items);

export const bn = (value) => String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const countBits = (mask) => PERMISSION_ACTIONS.filter((a) => mask & a.bit).length;

/** দেখা বন্ধ করলে বাকি সব বন্ধ, অন্য কিছু চালু করলে দেখা-ও চালু */
export const toggleBit = (mask, bit) => {
  if (mask & bit) return bit === VIEW ? 0 : mask & ~bit;
  return mask | bit | VIEW;
};

/* ---------------------------------------------------------- নমুনা ডাটা
   TODO: backend তৈরি হলে এই অংশ মুছে RTK Query থেকে roles ও users আসবে */
const grant = (moduleIds, mask) =>
  Object.fromEntries(
    PERMISSION_MODULES.filter((m) => moduleIds.includes(m.id)).flatMap((m) => m.items.map((i) => [i.id, mask]))
  );
const everything = grant(PERMISSION_MODULES.map((m) => m.id), ALL_BITS);

const DEMO_ROLES = [
  { id: 1, name: 'মুহতামিম', note: 'সব ক্ষমতা, বদলানো যায় না', color: '#7C3AED', locked: true, perms: everything },
  {
    id: 2, name: 'নাযেমে তালিমাত', note: 'শিক্ষা, পরীক্ষা ও ফলাফল', color: '#4F46E5',
    perms: { ...grant(['general'], 1), ...grant(['student', 'attendance', 'talimat'], 23), ...grant(['exam', 'board', 'result'], 31) },
  },
  {
    id: 3, name: 'হিসাবরক্ষক', note: 'ফি, হিসাব ও বেতন', color: '#059669',
    perms: { ...grant(['student'], 1), ...grant(['fee', 'accounts', 'donor'], 23), ...grant(['teacher'], 17) },
  },
  {
    id: 4, name: 'শিক্ষক', note: 'হাজিরা ও নম্বর এন্ট্রি', color: '#0284C7',
    perms: { ...grant(['attendance', 'talimat'], 3), 33: 7, 35: 17, 36: 17, 9: 1 },
  },
  { id: 5, name: 'দারুল ইকামা', note: 'ছাত্রাবাস ও খাবার', color: '#D97706', perms: { ...grant(['hostel'], 31), 22: 23, 72: 17 } },
];

const DEMO_USERS = [
  { id: 101, name: 'নমুনা ইউজার ১', login: 'demo1', post: 'মুহতামিম', roleId: 1, own: {} },
  { id: 102, name: 'নমুনা ইউজার ২', login: 'demo2', post: 'নাযেমে তালিমাত', roleId: 2, own: {} },
  { id: 103, name: 'নমুনা ইউজার ৩', login: 'demo3', post: 'হিসাবরক্ষক', roleId: 3, own: { 46: 31, 82: 0 } },
  { id: 104, name: 'নমুনা ইউজার ৪', login: 'demo4', post: 'সহকারী শিক্ষক', roleId: 4, own: {} },
  { id: 105, name: 'নমুনা ইউজার ৫', login: 'demo5', post: 'সহকারী শিক্ষক', roleId: 4, own: { 31: 17 } },
  { id: 106, name: 'নমুনা ইউজার ৬', login: 'demo6', post: 'হোস্টেল সুপার', roleId: 5, own: {} },
  { id: 107, name: 'নমুনা ইউজার ৭', login: 'demo7', post: 'অফিস সহকারী', roleId: null, own: { 3: 3, 9: 17 } },
];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const maskOf = (perms, id) => perms?.[id] ?? 0;

/** ইউজার/রোলের সব বদল আগে এখানে জমা থাকে, "সংরক্ষণ" চাপলে একসাথে যাবে */
const usePermissionDraft = () => {
  const [saved, setSaved] = useState({ roles: DEMO_ROLES, users: DEMO_USERS });
  const [draft, setDraft] = useState(saved);
  const [target, setTarget] = useState({ type: 'user', id: 103 });

  const { roles, users } = draft;
  const list = target.type === 'user' ? users : roles;
  const current = list.find((x) => x.id === target.id) || list[0];
  const role = target.type === 'user' ? roles.find((r) => r.id === current.roleId) : current;
  const locked = Boolean(role?.locked);

  const getMask = (id) =>
    target.type === 'user' ? current.own[id] ?? maskOf(role?.perms, id) : maskOf(current.perms, id);
  /** ইউজারের এই কাজটা রোল থেকে আলাদা কি না */
  const isOwn = (id) => target.type === 'user' && Boolean(role) && current.own[id] !== undefined;

  const patchCurrent = (changes) =>
    setDraft((d) => {
      const key = target.type === 'user' ? 'users' : 'roles';
      return { ...d, [key]: d[key].map((x) => (x.id === current.id ? { ...x, ...changes } : x)) };
    });

  /** entries: [[permissionId, mask], ...] */
  const setMasks = (entries) => {
    if (locked) return;
    const field = target.type === 'user' ? 'own' : 'perms';
    const next = { ...current[field] };
    entries.forEach(([id, mask]) => {
      const base = target.type === 'user' ? maskOf(role?.perms, id) : 0;
      if (mask === base) delete next[id];
      else next[id] = mask;
    });
    patchCurrent({ [field]: next });
  };

  const addRole = ({ name, note, color, copyFrom }) => {
    const id = Math.max(...roles.map((r) => r.id)) + 1;
    const source = roles.find((r) => r.id === Number(copyFrom));
    const created = { id, name, note, color, perms: { ...source?.perms } };
    setDraft((d) => ({ ...d, roles: [...d.roles, created] }));
    setTarget({ type: 'role', id });
  };

  const removeRole = () => {
    setDraft((d) => ({ ...d, roles: d.roles.filter((r) => r.id !== current.id) }));
    setTarget({ type: 'role', id: roles[0].id });
  };

  const changed = useMemo(() => {
    const diff = (now, old) => now.filter((x) => !same(x, old.find((o) => o.id === x.id))).length;
    const removed = saved.roles.filter((r) => !draft.roles.some((x) => x.id === r.id)).length;
    return diff(draft.users, saved.users) + diff(draft.roles, saved.roles) + removed;
  }, [draft, saved]);

  const discard = () => {
    setDraft(saved);
    if (target.type === 'role' && !saved.roles.some((r) => r.id === target.id)) {
      setTarget({ type: 'role', id: saved.roles[0].id });
    }
  };

  return {
    roles,
    users,
    target,
    setTarget,
    current,
    role,
    locked,
    getMask,
    isOwn,
    setMasks,
    changed,
    discard,
    addRole,
    removeRole,
    setUserRole: (roleId) => patchCurrent({ roleId, own: {} }),
    resetToRole: () => patchCurrent({ own: {} }),
    ownCount: target.type === 'user' && role ? Object.keys(current.own).length : 0,
    usersOf: (roleId) => users.filter((u) => u.roleId === roleId).length,
    // TODO: backend তৈরি হলে এখানে API কল বসবে
    save: () => setSaved(draft),
  };
};

export default usePermissionDraft;
