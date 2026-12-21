import { useState } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import {
  FiCheck, FiChevronDown, FiEye, FiLock, FiPlus, FiRotateCcw, FiSave, FiSearch, FiShield, FiTrash2, FiUsers, FiX,
} from 'react-icons/fi';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '../../Data/permissionModules';
import usePermissionDraft, { ALL_BITS, ALL_ITEMS, bn, countBits, toggleBit } from './usePermissionDraft';
import NewRoleModal from './NewRoleModal';

const GRID = 'sm:grid sm:grid-cols-[minmax(0,1fr)_repeat(5,64px)_44px] sm:items-center';
const card = 'rounded-2xl border border-gray-200 bg-white';
const softBtn =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';

const Box = ({ on, some = false, disabled, onClick, label }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={some && !on ? 'mixed' : on}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 ${
      on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white hover:border-indigo-400'
    }`}
  >
    {on ? <FiCheck size={15} strokeWidth={3.5} /> : some ? <span className="h-[3px] w-3 rounded bg-indigo-500" /> : null}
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
  <span
    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold text-white"
    style={{ backgroundColor: color }}
  >
    {text}
  </span>
);

Avatar.propTypes = { text: PropTypes.node.isRequired, color: PropTypes.string.isRequired };

const PermissionManage = () => {
  const p = usePermissionDraft();
  const { roles, users, target, current, role, locked, getMask, isOwn } = p;
  const isUser = target.type === 'user';

  const [listSearch, setListSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [workSearch, setWorkSearch] = useState('');
  const [onlyOn, setOnlyOn] = useState(false);
  const [open, setOpen] = useState(['student', 'fee']);
  const [showNewRole, setShowNewRole] = useState(false);

  const query = workSearch.trim();
  const modules = PERMISSION_MODULES.map((m) => ({
    ...m,
    shown: m.items.filter(
      (i) => (!query || i.name.includes(query) || m.name.includes(query)) && (!onlyOn || getMask(i.id) > 0)
    ),
  })).filter((m) => m.shown.length);

  const activeCount = ALL_ITEMS.filter((i) => getMask(i.id) > 0).length;
  const find = listSearch.trim().toLowerCase();
  const shownUsers = users.filter(
    (u) =>
      (!find || `${u.name} ${u.login} ${u.post}`.toLowerCase().includes(find)) &&
      (!roleFilter || String(u.roleId ?? 'none') === roleFilter)
  );
  const shownRoles = roles.filter((r) => !find || r.name.toLowerCase().includes(find));

  const switchTab = (type) => {
    setListSearch('');
    p.setTarget({ type, id: type === 'user' ? users[0].id : roles[1]?.id ?? roles[0].id });
  };

  const setAll = (items, mask) => p.setMasks(items.map((i) => [i.id, mask]));
  const toggleColumn = (items, action) => {
    const on = items.every((i) => getMask(i.id) & action.bit);
    p.setMasks(
      items.map((i) => {
        const mask = getMask(i.id);
        return [i.id, Boolean(mask & action.bit) === !on ? mask : toggleBit(mask, action.bit)];
      })
    );
  };
  const toggleOpen = (id) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  const save = () => {
    p.save();
    toast.info('এটা নমুনা পাতা, database-এ কিছু সংরক্ষণ হয়নি।');
  };

  const stats = [
    ['মোট ইউজার', users.length, FiUsers, 'bg-indigo-50 text-indigo-600'],
    ['মোট রোল', roles.length, FiShield, 'bg-violet-50 text-violet-600'],
    ['মডিউল / কাজ', `${PERMISSION_MODULES.length} / ${ALL_ITEMS.length}`, FiEye, 'bg-cyan-50 text-cyan-600'],
    [isUser ? 'এই ইউজারের চালু কাজ' : 'এই রোলের চালু কাজ', activeCount, FiCheck, 'bg-emerald-50 text-emerald-600'],
  ];

  return (
    <div className="font-SolaimanLipi flex flex-col gap-4 pb-24 text-gray-800">
      {/* ------------------------------------------------ হেডার */}
      <header className="relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white">
            <FiShield size={24} />
          </span>
          <div>
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[22px] font-bold leading-tight text-white">
              পারমিশন ব্যবস্থাপনা
              <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[12px] font-bold text-amber-950">নমুনা ডাটা</span>
            </h1>
            <p className="text-[14px] text-indigo-50">রোল ধরে ক্ষমতা দিন, দরকারে একজনের জন্য আলাদা করুন</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowNewRole(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-[14px] font-bold text-indigo-700 transition hover:bg-indigo-50"
        >
          <FiPlus size={17} /> নতুন রোল
        </button>
      </header>

      {/* ------------------------------------------------ সারাংশ */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value, Icon, tone]) => (
          <div key={label} className={`${card} flex items-center gap-3 px-4 py-3`}>
            <span className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex ${tone}`}>
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] leading-tight text-gray-500">{label}</p>
              <p className="text-[22px] font-bold leading-tight">{bn(value)}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* ------------------------------------------------ ইউজার / রোল তালিকা */}
        <aside className={`${card} p-3 lg:sticky lg:top-4`}>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1" role="tablist">
            {[['user', 'ইউজার'], ['role', 'রোল']].map(([type, label]) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={target.type === type}
                onClick={() => target.type !== type && switchTab(type)}
                className={`rounded-lg py-2 text-[14px] font-bold transition ${
                  target.type === type ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="relative mt-3 block">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder={isUser ? 'নাম বা পদবী দিয়ে খুঁজুন' : 'রোল খুঁজুন'}
              aria-label={isUser ? 'ইউজার খুঁজুন' : 'রোল খুঁজুন'}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          {isUser && (
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="রোল দিয়ে বাছাই"
              className="mt-2 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[14px] outline-none focus:border-indigo-500"
            >
              <option value="">সকল রোল</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              <option value="none">রোল ছাড়া</option>
            </select>
          )}

          <ul className="mt-3 flex max-h-[260px] flex-col gap-1.5 overflow-y-auto lg:max-h-[560px]">
            {(isUser ? shownUsers : shownRoles).map((x) => {
              const r = isUser ? roles.find((y) => y.id === x.roleId) : x;
              const active = x.id === current.id;
              const own = isUser && r ? Object.keys(x.own).length : 0;
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => p.setTarget({ type: target.type, id: x.id })}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      active ? 'border-indigo-500 bg-indigo-50' : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <Avatar
                      color={r?.color ?? '#9CA3AF'}
                      text={isUser ? x.name.trim().slice(-1) : x.locked ? <FiLock size={16} /> : <FiShield size={17} />}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold leading-tight">{x.name}</span>
                      <span className="block truncate text-[13px] leading-tight text-gray-500">
                        {isUser ? r?.name ?? 'রোল দেওয়া নেই' : `${bn(p.usersOf(x.id))} জন ইউজার`}
                      </span>
                    </span>
                    {own > 0 && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[12px] font-bold text-amber-800" title="রোল থেকে আলাদা কাজ">
                        {bn(own)} আলাদা
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
            {!(isUser ? shownUsers : shownRoles).length && (
              <li className="py-8 text-center text-[14px] text-gray-400">কিছু পাওয়া যায়নি</li>
            )}
          </ul>
        </aside>

        {/* ------------------------------------------------ কাজের তালিকা */}
        <section className={`${card} min-w-0`}>
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar color={role?.color ?? '#9CA3AF'} text={isUser ? current.name.trim().slice(-1) : <FiShield size={17} />} />
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-bold leading-tight">{current.name}</h2>
                <p className="truncate text-[13px] text-gray-500">{isUser ? current.post : current.note || 'বিবরণ নেই'}</p>
              </div>
            </div>
            {isUser ? (
              <label className="flex items-center gap-2 text-[14px] font-semibold">
                রোল
                <select
                  value={current.roleId ?? ''}
                  onChange={(e) => p.setUserRole(e.target.value ? Number(e.target.value) : null)}
                  className="h-10 min-w-[170px] flex-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-[14px] font-bold text-indigo-800 outline-none focus:border-indigo-500"
                >
                  <option value="">রোল ছাড়া</option>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
            ) : (
              !locked && (
                <button
                  type="button"
                  onClick={p.removeRole}
                  disabled={p.usersOf(current.id) > 0}
                  title={p.usersOf(current.id) > 0 ? 'এই রোলে ইউজার আছে, আগে তাদের রোল বদলান' : 'রোল মুছুন'}
                  className={`${softBtn} bg-rose-50 text-rose-600 hover:bg-rose-100`}
                >
                  <FiTrash2 /> রোল মুছুন
                </button>
              )
            )}
          </div>

          {locked && (
            <p className="mx-4 mt-4 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-[14px] text-violet-800">
              <FiLock className="shrink-0" /> এই রোলের সব ক্ষমতা সব সময় চালু থাকে, বদলানো যায় না।
            </p>
          )}
          {p.ownCount > 0 && (
            <p className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[14px] text-amber-900">
              {bn(p.ownCount)}টি কাজ &ldquo;{role.name}&rdquo; রোল থেকে আলাদা
              <button type="button" onClick={p.resetToRole} className={`${softBtn} bg-white text-amber-900 hover:bg-amber-100`}>
                <FiRotateCcw /> রোলের মতো করুন
              </button>
            </p>
          )}

          <div className="flex flex-col gap-2 p-4 xl:flex-row xl:items-center">
            <label className="relative block flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={workSearch}
                onChange={(e) => setWorkSearch(e.target.value)}
                placeholder="কাজ বা মডিউল খুঁজুন, যেমন রুটিন"
                aria-label="কাজ খুঁজুন"
                className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-9 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {workSearch && (
                <button type="button" aria-label="খোঁজা মুছুন" onClick={() => setWorkSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700">
                  <FiX />
                </button>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={onlyOn}
                onClick={() => setOnlyOn((v) => !v)}
                className={`${softBtn} h-10 ${onlyOn ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                শুধু চালু
              </button>
              <button
                type="button"
                onClick={() => setOpen(open.length ? [] : PERMISSION_MODULES.map((m) => m.id))}
                className={`${softBtn} h-10 bg-gray-100 text-gray-700 hover:bg-gray-200`}
              >
                {open.length ? 'সব গুটান' : 'সব খুলুন'}
              </button>
              <button type="button" disabled={locked} onClick={() => setAll(ALL_ITEMS, ALL_BITS)} className={`${softBtn} h-10 bg-indigo-50 text-indigo-700 hover:bg-indigo-100`}>
                সব দিন
              </button>
              <button type="button" disabled={locked} onClick={() => setAll(ALL_ITEMS, 0)} className={`${softBtn} h-10 bg-rose-50 text-rose-600 hover:bg-rose-100`}>
                সব মুছুন
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4">
            {modules.map((m) => {
              const isOpen = Boolean(query) || open.includes(m.id);
              const on = m.items.filter((i) => getMask(i.id) > 0).length;
              return (
                <article key={m.id} className="overflow-hidden rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 bg-indigo-50/70 px-3 py-2.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleOpen(m.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <FiChevronDown className={`shrink-0 text-indigo-500 transition-transform ${isOpen ? '' : '-rotate-90'}`} size={19} />
                      <span className="text-[16px] font-bold text-indigo-800">{m.name}</span>
                      <span className="shrink-0 text-[13px] text-gray-500">{bn(on)}/{bn(m.items.length)}</span>
                      <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-indigo-100 md:block">
                        <span className="block h-full rounded-full bg-indigo-500" style={{ width: `${(on / m.items.length) * 100}%` }} />
                      </span>
                    </button>
                    <button type="button" disabled={locked} onClick={() => setAll(m.items, 0)} className={`${softBtn} bg-white text-gray-600 hover:bg-gray-100`}>মুছুন</button>
                    <button type="button" disabled={locked} onClick={() => setAll(m.items, ALL_BITS)} className={`${softBtn} bg-white text-indigo-700 hover:bg-indigo-100`}>সব দিন</button>
                  </div>

                  {isOpen && (
                    <div>
                      <div className={`hidden border-b border-gray-100 px-3 py-2 text-[13px] font-semibold text-gray-500 ${GRID}`}>
                        <span>কাজ</span>
                        {PERMISSION_ACTIONS.map((a) => {
                          const n = m.shown.filter((i) => getMask(i.id) & a.bit).length;
                          return (
                            <span key={a.key} className="flex flex-col items-center gap-1">
                              {a.label}
                              <Box
                                on={n === m.shown.length}
                                some={n > 0}
                                disabled={locked}
                                onClick={() => toggleColumn(m.shown, a)}
                                label={`${m.name}: সবগুলোর ${a.label}`}
                              />
                            </span>
                          );
                        })}
                        <span className="text-center">সব</span>
                      </div>
                      {m.shown.map((item) => {
                        const mask = getMask(item.id);
                        const full = mask === ALL_BITS;
                        return (
                          <div key={item.id} className={`border-b border-gray-100 px-3 py-2.5 last:border-0 hover:bg-gray-50 ${GRID}`}>
                            <div className="flex items-center gap-2 pr-2 text-[15px] font-semibold">
                              <span>{item.name}</span>
                              {isOwn(item.id) && (
                                <span className="shrink-0 rounded-full bg-amber-100 px-2 text-[12px] font-bold text-amber-800">আলাদা</span>
                              )}
                            </div>
                            <div className="mt-2 grid grid-cols-5 gap-1 sm:mt-0 sm:contents">
                              {PERMISSION_ACTIONS.map((a) => (
                                <span key={a.key} className="flex flex-col items-center gap-1 text-[12px] text-gray-500">
                                  <Box
                                    on={Boolean(mask & a.bit)}
                                    disabled={locked}
                                    onClick={() => p.setMasks([[item.id, toggleBit(mask, a.bit)]])}
                                    label={`${item.name}: ${a.label}`}
                                  />
                                  <span className="sm:hidden">{a.label}</span>
                                </span>
                              ))}
                            </div>
                            <span className="hidden justify-center sm:flex">
                              <Box
                                on={full}
                                some={countBits(mask) > 0}
                                disabled={locked}
                                onClick={() => p.setMasks([[item.id, full ? 0 : ALL_BITS]])}
                                label={`${item.name}: সব`}
                              />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
            {!modules.length && <p className="py-12 text-center text-[15px] text-gray-400">এই খোঁজে কোনো কাজ পাওয়া যায়নি</p>}
          </div>
        </section>
      </div>

      {/* ------------------------------------------------ সংরক্ষণ বার */}
      {p.changed > 0 && (
        <div className="sticky bottom-4 z-30 mx-auto flex w-full max-w-[640px] flex-wrap items-center justify-between gap-3 rounded-2xl bg-gray-900 px-4 py-3 text-white shadow-xl" role="status">
          <span className="text-[15px]">{bn(p.changed)}টি ইউজার/রোলের বদল সংরক্ষণ হয়নি</span>
          <span className="flex gap-2">
            <button type="button" onClick={p.discard} className={`${softBtn} h-10 bg-white/10 text-white hover:bg-white/20`}>বাতিল</button>
            <button type="button" onClick={save} className={`${softBtn} h-10 bg-emerald-500 px-4 text-white hover:bg-emerald-600`}>
              <FiSave /> সব সংরক্ষণ
            </button>
          </span>
        </div>
      )}

      {showNewRole && <NewRoleModal roles={roles} onClose={() => setShowNewRole(false)} onCreate={p.addRole} />}
    </div>
  );
};

export default PermissionManage;
