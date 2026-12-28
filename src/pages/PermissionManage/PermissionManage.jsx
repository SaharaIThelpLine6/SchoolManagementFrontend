import { useState } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import {
  FiAlertCircle, FiArrowLeft, FiCheck, FiChevronDown, FiChevronRight, FiChevronUp, FiEdit2, FiEye, FiFilter, FiKey, FiLock,
  FiPlus, FiRotateCcw, FiSave, FiSearch, FiShield, FiSlash, FiUserPlus, FiUsers, FiX,
} from 'react-icons/fi';
import Loading from '../../components/Loading/Loading';
import { PERMISSION_ACTIONS } from '../../Data/permissionModules';
import {
  useGetPermissionManageQuery, useSaveDesignationPermissionMutation, useSaveUserPermissionMutation, useSyncPermissionsMutation,
} from '../../features/permission/permissionManageSlice';
import usePermissionDraft, { ALL_BITS, bn, needsDesignation, toggleBit } from './usePermissionDraft';
import DesignationModal from './DesignationModal';
import SaveRoleModal from './SaveRoleModal';
import { LoginModal, PasswordModal } from './LoginModals';

const GRID = 'md:grid md:grid-cols-[minmax(0,1fr)_repeat(4,58px)_36px] md:items-center';
const card = 'rounded-2xl border border-gray-200 bg-white';
const input =
  'h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100 disabled:text-gray-500';
const button =
  'inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[14px] font-bold transition active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40';
const lightBtn = `${button} border border-gray-300 bg-white text-gray-700 shadow-sm hover:border-indigo-300 hover:text-indigo-600 hover:shadow`;
const note = 'mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-[14px]';
const USERS_TYPE = 6;

const LOCKED_NOTE = {
  self: 'নিজের পারমিশন নিজে পরিবর্তন করা যায় না।',
  nologin: 'এই শিক্ষকের লগইন নেই। লগইন তৈরি করলে পদবীর পারমিশন সাথে সাথে বসে যাবে।',
};

const PRESETS = [
  { mask: 0, text: 'বন্ধ', Icon: FiSlash, tone: 'text-red-600', hover: 'hover:border-red-300 hover:bg-red-50', on: 'border-gray-600 bg-gray-600' },
  { mask: 1, text: 'শুধু দেখা', Icon: FiEye, tone: 'text-blue-600', hover: 'hover:border-blue-300 hover:bg-blue-50', on: 'border-blue-600 bg-blue-600' },
  { mask: ALL_BITS, text: 'সব', Icon: FiCheck, tone: 'text-emerald-600', hover: 'hover:border-emerald-300 hover:bg-emerald-50', on: 'border-emerald-700 bg-emerald-700' },
];

const initialOf = (name) => name.trim().replace(/^(মাওলানা|মুফতি|মোঃ|মোহাম্মদ|মুহাম্মদ|হাফেজ)\s+/, '').charAt(0).toUpperCase();

const Box = ({ on, some = false, disabled, onClick, label }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={some && !on ? 'mixed' : on}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <span
      className={`flex h-[22px] w-[22px] items-center justify-center rounded-md border-2 transition ${
        on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white group-hover:border-indigo-500'
      }`}
    >
      {on ? <FiCheck size={14} strokeWidth={3.5} /> : some ? <span className="h-[3px] w-2.5 rounded bg-indigo-600" /> : null}
    </span>
  </button>
);

Box.propTypes = {
  on: PropTypes.bool.isRequired,
  some: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
};

const Avatar = ({ text, color }) => (
  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold text-white" style={{ backgroundColor: color }}>
    {text}
  </span>
);

Avatar.propTypes = { text: PropTypes.node.isRequired, color: PropTypes.string.isRequired };

/** বন্ধ / শুধু দেখা / সব, আর পদবী থেকে আলাদা থাকলে "ডিফল্ট" */
const Presets = ({ label, isSame, onPick, onReset }) => (
  <span role="group" aria-label={label} className="inline-flex flex-wrap items-center gap-1.5">
    {onReset && (
      <button
        type="button"
        onClick={onReset}
        title="পদবীর পারমিশনে ফেরান"
        aria-label={`${label}: ডিফল্ট`}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-[13px] font-bold text-amber-800 shadow-sm transition hover:border-amber-500 hover:bg-amber-100 active:scale-95"
      >
        <FiRotateCcw size={15} /> <span className="xl:hidden 2xl:inline">ডিফল্ট</span>
      </button>
    )}
    {PRESETS.map(({ mask, text, Icon, tone, hover, on }) => {
      const active = isSame(mask);
      return (
        <button
          key={mask}
          type="button"
          aria-pressed={active}
          onClick={() => onPick(mask)}
          className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-[13px] font-bold shadow-sm transition active:scale-95 ${
            active ? `${on} text-white` : `border-gray-300 bg-white text-gray-700 hover:-translate-y-px hover:shadow ${hover}`
          }`}
        >
          <Icon size={15} className={active ? '' : tone} /> {text}
        </button>
      );
    })}
  </span>
);

Presets.propTypes = {
  label: PropTypes.string.isRequired,
  isSame: PropTypes.func.isRequired,
  onPick: PropTypes.func.isRequired,
  onReset: PropTypes.func,
};

const PermissionManage = () => {
  const { data, error, isLoading, isFetching, refetch } = useGetPermissionManageQuery(undefined, { refetchOnMountOrArgChange: true });
  const [saveRole, { isLoading: savingRole }] = useSaveDesignationPermissionMutation();
  const [saveUser, { isLoading: savingUser }] = useSaveUserPermissionMutation();
  const [syncUsers, { isLoading: syncing }] = useSyncPermissionsMutation();
  const saving = savingRole || savingUser || syncing;

  const p = usePermissionDraft(data);
  const { items, roles, users, target, current, role, locked, getMask, isOwn } = p;
  const isUser = target.type === 'user';
  const types = data?.creatableTypes ?? [];

  const [listSearch, setListSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [workSearch, setWorkSearch] = useState('');
  const [onlyOn, setOnlyOn] = useState(false);
  const [open, setOpen] = useState(['student']);
  const [showDetail, setShowDetail] = useState(false); // শুধু মোবাইলে: তালিকা না বিস্তারিত
  const [modal, setModal] = useState(null); // { name: 'login' | 'password' | 'designation' | 'confirm', initial }
  const closeModal = () => setModal(null);

  const query = workSearch.trim().toLowerCase();
  const filtering = Boolean(query) || onlyOn;
  const modules = p.modules
    .map((m) => ({
      ...m,
      shown: m.items.filter((i) => (!query || i.name.toLowerCase().includes(query) || m.name.includes(query)) && (!onlyOn || getMask(i.id) > 0)),
    }))
    .filter((m) => m.shown.length);

  const withLogin = users.filter((u) => u.locked !== 'nologin');
  const withoutLogin = users.filter((u) => u.locked === 'nologin');
  const find = listSearch.trim().toLowerCase();
  const matchesState = {
    '': () => true,
    active: (u) => u.active === true,
    inactive: (u) => u.active === false,
    nologin: (u) => u.locked === 'nologin',
  }[stateFilter];
  const shownUsers = users.filter(
    (u) =>
      (!find || `${u.name} ${u.login ?? ''} ${u.code ?? ''} ${bn(u.code ?? '')} ${u.post ?? ''}`.toLowerCase().includes(find)) &&
      (!roleFilter || String(u.roleId ?? 'none') === roleFilter) &&
      matchesState(u)
  );
  const shownRoles = roles.filter((r) => !find || r.name.toLowerCase().includes(find));

  const activeCount = items.filter((i) => getMask(i.id) > 0).length;
  const loginsOf = (roleId) => p.usersOf(roleId).filter((u) => u.locked !== 'nologin');
  const affected = isUser || !current ? [] : p.usersOf(current.id).filter((u) => !u.locked);
  const pending = users.filter((u) => u.pending && !u.locked);

  /** সংরক্ষণ না করা বদল থাকলে অন্য কিছু খোলে না */
  const whenClean = (fn) => (p.dirty ? toast.warn('আগে পরিবর্তনগুলো সংরক্ষণ বা বাতিল করুন') : fn());
  const select = (next) =>
    whenClean(() => {
      p.setTarget(next);
      setShowDetail(next.id !== null);
    });
  const switchTab = (type) =>
    whenClean(() => {
      setListSearch('');
      setWorkSearch('');
      setOnlyOn(false);
      p.setTarget({ type, id: null });
      setShowDetail(false);
    });
  const openModal = (name, initial = null) => whenClean(() => setModal({ name, initial }));
  const showCreated = (type) => (id) => {
    closeModal();
    setListSearch('');
    setRoleFilter('');
    setStateFilter('');
    p.setTarget({ type, id });
    setShowDetail(true);
  };

  const presetsFor = (label, list) => (
    <Presets
      label={label}
      isSame={(mask) => list.every((i) => getMask(i.id) === mask)}
      onPick={(mask) => p.setMasks(list.map((i) => [i.id, mask]))}
      onReset={list.some((i) => isOwn(i.id)) ? () => p.resetOwn(list) : undefined}
    />
  );
  const toggleColumn = (list, action) => {
    const on = list.every((i) => getMask(i.id) & action.bit);
    p.setMasks(
      list.map((i) => {
        const mask = getMask(i.id);
        return [i.id, Boolean(mask & action.bit) === !on ? mask : toggleBit(mask, action.bit)];
      })
    );
  };
  const toggleOpen = (id) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const allOpen = open.length > 2;

  const run = async (request, done) => {
    try {
      const result = await request.unwrap();
      p.discard();
      closeModal();
      toast.success(done(result));
    } catch (e) {
      toast.error(e?.data?.error || 'সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন');
    }
  };
  const sendRole = () => run(saveRole({ id: current.id, perms: current.perms }), (r) => `পদবীর ক্ষমতা সংরক্ষণ হয়েছে, ${bn(r.count)} জন ইউজার পেয়েছে`);
  const save = () => {
    if (!isUser) return affected.length ? setModal({ name: 'confirm' }) : sendRole();
    if (!current.login.trim()) return toast.warn('লগইন নাম খালি রাখা যাবে না');
    return run(saveUser(p.userChanges()), () => `${current.name}: সংরক্ষণ হয়েছে`);
  };
  const sync = (list) => run(syncUsers(list.map((u) => u.id)), (r) => `${bn(r.count)} জনের ক্ষমতা পদবীর সাথে মিলিয়ে দেওয়া হয়েছে`);

  if (isLoading) return <Loading />;
  if (!data) {
    return (
      <div className={`${card} font-SolaimanLipi flex flex-col items-center gap-3 px-5 py-16 text-center text-gray-800`} role="alert">
        <FiAlertCircle size={36} className="text-amber-500" />
        <p className="text-[17px] font-bold">{error?.data?.error || 'পারমিশনের তথ্য আনা যায়নি'}</p>
        <button type="button" disabled={isFetching} onClick={refetch} className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}>আবার চেষ্টা করুন</button>
      </div>
    );
  }

  const stats = [
    ['সক্রিয় / মোট লগইন', `${withLogin.filter((u) => u.active).length} / ${withLogin.length}`, FiUsers, 'bg-indigo-50 text-indigo-600'],
    ['মোট পদবী', roles.length, FiShield, 'bg-violet-50 text-violet-600'],
    ['মডিউল / কাজ', `${p.modules.length} / ${items.length}`, FiEye, 'bg-cyan-50 text-cyan-600'],
    [isUser ? 'এই ইউজারের চালু কাজ' : 'এই পদবীর চালু কাজ', activeCount, FiCheck, 'bg-emerald-50 text-emerald-600'],
  ];

  const userNote = () => {
    if (locked) return [LOCKED_NOTE[current.locked], 'bg-indigo-50 text-indigo-800'];
    if (!role) {
      return needsDesignation(current.typeId)
        ? ['এই ইউজারের পদবী নেই। পদবী বেছে দিলে তার পারমিশন নিজে থেকেই বসবে।', 'bg-amber-50 text-amber-900']
        : ['এই ভূমিকায় পদবী লাগে না, নিচে যে কাজগুলো চালু সেগুলোই করতে পারে।', 'bg-indigo-50 text-indigo-800'];
    }
    if (!p.managed) return [`"${role.name}" পদবীর পারমিশন এখনো ঠিক করা হয়নি, তাই এই ইউজারের আগের পারমিশনই চলছে।`, 'bg-sky-50 text-sky-900'];
    if (p.ownCount) return [`${bn(p.ownCount)}টা কাজ শুধু এই ইউজারের জন্য আলাদা, বাকি সব "${role.name}" পদবী থেকে আসছে।`, 'bg-amber-50 text-amber-900'];
    return [`সব পারমিশন "${role.name}" পদবী থেকে আসছে। এখানে কিছু পরিবর্তন করলে শুধু এই ইউজারের জন্য পরিবর্তন হবে।`, 'bg-indigo-50 text-indigo-800'];
  };
  const [noteText, noteTone] = !current
    ? ['', '']
    : isUser ? userNote() : ['এখানে পরিবর্তন করলে এই পদবীর সবার পরিবর্তন হবে, শুধু যেগুলো আলাদা করে দেওয়া আছে সেগুলো ছাড়া।', 'bg-indigo-50 text-indigo-800'];

  return (
    <div className="font-SolaimanLipi flex flex-col gap-4 pb-24 text-gray-800">
      {/* ------------------------------------------------ হেডার */}
      <header className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white">
            <FiShield size={24} />
          </span>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-white">ইউজার ও পারমিশন</h1>
            <p className="text-[14px] text-indigo-50">লগইন তৈরি, পদবী আর পারমিশন এক জায়গায়</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => openModal('designation')} className={`${button} flex-1 border border-white/40 bg-white/10 text-white hover:bg-white/20 md:flex-none`}>
            <FiPlus size={17} /> নতুন পদবী
          </button>
          {types.length > 0 && (
            <button type="button" onClick={() => openModal('login')} className={`${button} flex-1 bg-white text-indigo-700 hover:bg-indigo-50 md:flex-none`}>
              <FiPlus size={17} /> নতুন লগইন
            </button>
          )}
        </div>
      </header>

      {/* ------------------------------------------------ সারাংশ */}
      <section aria-label="সারাংশ" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value, Icon, tone]) => (
          <div key={label} className={`${card} flex items-center gap-3 px-4 py-3`}>
            <span className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex ${tone}`}><Icon size={20} /></span>
            <div className="min-w-0">
              <p className="text-[13px] leading-tight text-gray-500">{label}</p>
              <p className="text-[22px] font-bold leading-tight">{bn(value)}</p>
            </div>
          </div>
        ))}
      </section>

      {pending.length > 0 && !p.dirty && (
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[15px] text-amber-900">
          <span>{bn(pending.length)} জনের এখনকার ক্ষমতা পদবীর সাথে মেলে না। শিক্ষকের পদবী পরিবর্তন করলে বা পুরনো পেজ থেকে পরিবর্তন করলে এমন হয়।</span>
          <button type="button" disabled={saving} onClick={() => sync(pending)} className={`${button} bg-amber-500 text-white hover:bg-amber-600`}>
            <FiCheck /> সবাইকে মিলিয়ে দিন
          </button>
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* ------------------------------------------------ ইউজার / পদবী তালিকা */}
        <aside className={`${card} p-3 lg:sticky lg:top-4 lg:block ${showDetail ? 'hidden' : ''}`}>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1" role="tablist">
            {[['user', 'ইউজার', users.length], ['role', 'পদবী', roles.length]].map(([type, label, n]) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={target.type === type}
                onClick={() => target.type !== type && switchTab(type)}
                className={`rounded-lg py-2 text-[14px] font-bold transition ${target.type === type ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
              >
                {label} ({bn(n)})
              </button>
            ))}
          </div>

          <label className="relative mt-3 block">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder={isUser ? 'নাম, ইউজার কোড বা লগইন নাম' : 'পদবীর নাম'}
              aria-label={isUser ? 'ইউজার খুঁজুন' : 'পদবী খুঁজুন'}
              className={`${input} pl-9`}
            />
          </label>
          {isUser && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="পদবী দিয়ে বাছাই" className={input}>
                <option value="">সব পদবী</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                <option value="none">পদবী ছাড়া</option>
              </select>
              <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} aria-label="অবস্থা দিয়ে বাছাই" className={input}>
                <option value="">সব অবস্থা</option>
                <option value="active">সক্রিয়</option>
                <option value="inactive">নিষ্ক্রিয়</option>
                <option value="nologin">লগইন নেই</option>
              </select>
            </div>
          )}

          <ul className="mt-3 flex max-h-[65vh] flex-col gap-1.5 overflow-y-auto lg:max-h-[max(280px,calc(100vh-260px))]">
            {(isUser ? shownUsers : shownRoles).map((x) => {
              const r = isUser ? roles.find((y) => y.id === x.roleId) : x;
              const active = x.id === current?.id;
              const dim = isUser && x.active !== true;
              const own = isUser && x.managed ? Object.keys(x.own).length : 0;
              const onCount = isUser ? 0 : items.filter((i) => x.perms[i.id] > 0).length;
              const [tag, tone] = isUser
                ? x.locked === 'nologin' ? ['লগইন নেই', 'bg-gray-200 text-gray-700']
                  : x.active === false ? ['নিষ্ক্রিয়', 'bg-red-100 text-red-800']
                  : own ? [`${bn(own)}টা আলাদা`, 'bg-amber-100 text-amber-800'] : []
                : x.configured ? [`${bn(onCount)}টা কাজ`, 'bg-gray-100 text-gray-700'] : ['ঠিক করা হয়নি', 'bg-amber-100 text-amber-800'];
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-current={active}
                    onClick={() => (active ? setShowDetail(true) : select({ type: target.type, id: x.id }))}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${active ? 'border-indigo-500 bg-indigo-50' : 'border-transparent hover:bg-gray-50'}`}
                  >
                    <span className={dim ? 'opacity-50 grayscale' : ''}>
                      <Avatar color={r?.color ?? '#9CA3AF'} text={initialOf(x.name)} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[15px] font-bold leading-tight ${dim ? 'text-gray-500' : ''}`}>{x.name}</span>
                      <span className="block truncate text-[13px] leading-tight text-gray-500">
                        {!isUser ? `${bn(loginsOf(x.id).length)} জন ইউজার`
                          : r?.name ?? (x.typeId && x.typeId !== USERS_TYPE ? p.typeName(x.typeId) : 'পদবী ছাড়া')}
                      </span>
                    </span>
                    {tag && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[12px] font-bold ${tone}`}>{tag}</span>}
                  </button>
                </li>
              );
            })}
            {!(isUser ? shownUsers : shownRoles).length && <li className="py-8 text-center text-[14px] text-gray-500">কিছু পাওয়া যায়নি</li>}
          </ul>
        </aside>

        {/* ------------------------------------------------ বিস্তারিত */}
        <div className={`min-w-0 lg:block ${showDetail ? '' : 'hidden'}`}>
          <button type="button" onClick={() => whenClean(() => setShowDetail(false))} className={`${lightBtn} mb-3 lg:hidden`}>
            <FiArrowLeft /> তালিকায় ফিরুন
          </button>
          {!current ? (
            <section className={`${card} px-5 py-16 text-center text-[15px] text-gray-500`}>
              {isUser ? 'কোনো ইউজার নেই। ওপরের "নতুন লগইন" থেকে তৈরি করুন।' : 'কোনো পদবী নেই। ওপরের "নতুন পদবী" থেকে আগে পদবী তৈরি করুন।'}
            </section>
          ) : (
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar color={role?.color ?? '#9CA3AF'} text={initialOf(current.name)} />
                  <div className="min-w-0">
                    <h2 className="text-[18px] font-bold leading-tight">{current.name}</h2>
                    <p className="text-[13px] text-gray-500">
                      {isUser ? `ইউজার কোড ${bn(current.code ?? '-')}${current.post ? `, ${current.post}` : ''}` : `${bn(affected.length)} জন ইউজার এই পারমিশন পায়`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isUser && !locked && (
                    <>
                      {!current.self && <button type="button" role="switch" aria-checked={current.active} onClick={() => p.setActive(!current.active)} className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-[14px] font-bold">
                        <span className={`relative h-6 w-11 rounded-full transition ${current.active ? 'bg-emerald-600' : 'bg-gray-300'}`}>
                          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${current.active ? 'left-[22px]' : 'left-0.5'}`} />
                        </span>
                        {current.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </button>}
                      <button type="button" onClick={() => openModal('password', current)} className={lightBtn}><FiKey /> পাসওয়ার্ড পরিবর্তন করুন</button>
                    </>
                  )}
                  {isUser && current.locked === 'nologin' && types.length > 0 && (
                    <button type="button" onClick={() => openModal('login', current)} className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}><FiUserPlus /> লগইন তৈরি করুন</button>
                  )}
                  {!isUser && (
                    <button type="button" onClick={() => openModal('designation', current)} className={lightBtn}><FiEdit2 /> নাম পরিবর্তন করুন</button>
                  )}
                </div>
              </div>

              {isUser && current.locked !== 'nologin' && (
                <div className="grid gap-3 border-t border-gray-100 p-4 md:grid-cols-3">
                  <label className="text-[13px] font-bold">
                    লগইন নাম
                    <input value={current.login} disabled={locked} maxLength={25} autoComplete="off" onChange={(e) => p.setLogin(e.target.value)} className={`${input} mt-1 font-normal`} />
                  </label>
                  <label className="text-[13px] font-bold">
                    ব্যবহারকারীর ভূমিকা
                    <input value={p.typeName(current.typeId)} disabled className={`${input} mt-1 font-normal`} />
                  </label>
                  <label className="text-[13px] font-bold">
                    পদবী
                    <select value={current.roleId ?? ''} disabled={locked} onChange={(e) => p.setUserRole(e.target.value ? Number(e.target.value) : null)} className={`${input} mt-1 font-normal`}>
                      <option value="" disabled={needsDesignation(current.typeId) && p.savedRoleId !== null}>পদবী ছাড়া</option>
                      {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </label>
                </div>
              )}

              <p className={`${note} ${noteTone}`}>
                <span className="flex items-center gap-2">{locked && <FiLock className="shrink-0" />} {noteText}</span>
              </p>
              {isUser && !locked && current.pending && !p.dirty && (
                <p className={`${note} bg-amber-50 text-amber-900`}>
                  নিচের ক্ষমতাগুলো এই ইউজারের ওপর এখনো চালু হয়নি।
                  <button type="button" disabled={saving} onClick={() => sync([current])} className={`${button} bg-amber-500 text-white hover:bg-amber-600`}><FiCheck /> চালু করুন</button>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 p-4">
                <label className="relative block min-w-[200px] flex-1">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={workSearch} onChange={(e) => setWorkSearch(e.target.value)} placeholder="কাজ খুঁজুন, যেমন: ফি গ্রহন" aria-label="কাজ খুঁজুন" className={`${input} pl-9 pr-9`} />
                  {workSearch && (
                    <button type="button" aria-label="খোঁজা মুছুন" onClick={() => setWorkSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700"><FiX /></button>
                  )}
                </label>
                <button type="button" aria-pressed={onlyOn} onClick={() => setOnlyOn((v) => !v)} className={onlyOn ? `${button} border border-indigo-600 bg-indigo-50 text-indigo-700` : lightBtn}>
                  <FiFilter /> শুধু চালুগুলো
                </button>
                <button type="button" onClick={() => setOpen(allOpen ? [] : p.modules.map((m) => m.id))} className={lightBtn}>
                  {allOpen ? <><FiChevronUp /> সব গুটান</> : <><FiChevronDown /> সব খুলুন</>}
                </button>
              </div>

              {!locked && !filtering && (
                <div className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-indigo-800">
                  <b className="text-[15px]">সব {bn(items.length)}টা কাজ একসাথে</b>
                  {presetsFor('সব কাজ', items)}
                </div>
              )}

              <div className={`sticky top-0 z-10 mx-4 mb-2 hidden rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-center text-[13px] font-bold text-gray-500 ${GRID}`}>
                <span className="text-left">কাজ</span>
                {PERMISSION_ACTIONS.map((a) => <span key={a.key}>{a.label}</span>)}
                <span />
              </div>

              <div className="flex flex-col gap-3 px-4 pb-4">
                {modules.map((m) => {
                  const isOpen = filtering || open.includes(m.id);
                  const on = m.items.filter((i) => getMask(i.id) > 0).length;
                  return (
                    <article key={m.id} className="overflow-hidden rounded-xl border border-gray-200">
                      <div className={`bg-[#F3F5FF] px-3 py-2 transition hover:bg-[#EAEEFF] ${GRID}`}>
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 md:pr-4">
                          <button type="button" aria-expanded={isOpen} onClick={() => toggleOpen(m.id)} className="flex min-h-[36px] min-w-0 items-center gap-2 text-left">
                            <FiChevronRight size={18} className={`shrink-0 text-indigo-500 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                            <span className="text-[16px] font-bold text-indigo-800">{m.name}</span>
                            <span className="shrink-0 text-[13px] text-gray-500">{bn(on)}/{bn(m.items.length)}</span>
                            <span className="hidden h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-indigo-100 2xl:block">
                              <span className="block h-full rounded-full bg-indigo-500" style={{ width: `${(on / m.items.length) * 100}%` }} />
                            </span>
                          </button>
                          {!locked && !filtering && presetsFor(m.name, m.items)}
                        </div>
                        {PERMISSION_ACTIONS.map((a) => {
                          const n = m.shown.filter((i) => getMask(i.id) & a.bit).length;
                          return (
                            <span key={a.key} className="hidden justify-center md:flex">
                              <Box on={n === m.shown.length} some={n > 0} disabled={locked} onClick={() => toggleColumn(m.shown, a)} label={`${m.name}: সবগুলোর ${a.label}`} />
                            </span>
                          );
                        })}
                        <span className="hidden md:block" />
                      </div>

                      {isOpen && m.shown.map((item) => {
                        const mask = getMask(item.id);
                        const own = isOwn(item.id);
                        return (
                          <div key={item.id} className={`relative border-t border-gray-100 px-3 py-1.5 hover:bg-[#FAFBFF] md:pl-9 ${own ? 'bg-amber-50/50' : ''} ${GRID}`}>
                            <div className="flex min-h-[32px] items-center gap-2 pr-10 text-[15px] md:pr-2">
                              <span>{item.name}</span>
                              {own && <span className="shrink-0 rounded-full bg-amber-100 px-2 text-[12px] font-bold text-amber-800">আলাদা</span>}
                            </div>
                            <div className="grid grid-cols-4 gap-1 md:contents">
                              {PERMISSION_ACTIONS.map((a) => (
                                <span key={a.key} className="flex flex-col items-center text-[12px] text-gray-500">
                                  <Box on={Boolean(mask & a.bit)} disabled={locked} onClick={() => p.setMasks([[item.id, toggleBit(mask, a.bit)]])} label={`${item.name}: ${a.label}`} />
                                  <span className="md:hidden">{a.label}</span>
                                </span>
                              ))}
                            </div>
                            <span className="absolute right-2 top-1.5 md:static">
                              {own && !locked && (
                                <button type="button" onClick={() => p.resetOwn([item])} title="পদবীর মতো করুন" aria-label={`${item.name}: পদবীর মতো করুন`} className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-700 hover:bg-amber-100">
                                  <FiRotateCcw size={16} />
                                </button>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </article>
                  );
                })}
                {!modules.length && <p className="py-12 text-center text-[15px] text-gray-500">এই নামে বা এই বাছাইয়ে কোনো কাজ নেই</p>}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* ------------------------------------------------ সংরক্ষণ বার */}
      {p.dirty && (
        <div role="status" className="sticky bottom-3 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-[0_-4px_24px_rgba(17,24,39,.16)]">
          <span className="text-[15px]">
            <b>সংরক্ষণ করা হয়নি</b>{' '}
            <span className="hidden text-[14px] text-gray-500 sm:inline">
              {isUser ? `${current.name}: সংরক্ষণ করলে তবেই চালু হবে` : `"${current.name}" পদবীর ${bn(affected.length)} জনের ওপর বসবে`}
            </span>
          </span>
          <span className="flex gap-2">
            <button type="button" disabled={saving} onClick={p.discard} className={lightBtn}>বাতিল</button>
            <button type="button" disabled={saving} onClick={save} className={`${button} bg-indigo-600 text-white shadow hover:bg-indigo-700`}>
              <FiSave /> {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ'}
            </button>
          </span>
        </div>
      )}

      {modal?.name === 'designation' && (
        <DesignationModal roles={roles} countOf={(id) => p.usersOf(id).length} initial={modal.initial} onClose={closeModal} onCreated={showCreated('role')} />
      )}
      {modal?.name === 'login' && (
        <LoginModal people={withoutLogin} roles={roles} modules={p.modules} types={types} typeName={p.typeName} initial={modal.initial} onClose={closeModal} onCreated={showCreated('user')} />
      )}
      {modal?.name === 'password' && <PasswordModal user={modal.initial} onClose={closeModal} />}
      {modal?.name === 'confirm' && <SaveRoleModal role={current} users={affected} saving={savingRole} onClose={closeModal} onConfirm={sendRole} />}
    </div>
  );
};

export default PermissionManage;
