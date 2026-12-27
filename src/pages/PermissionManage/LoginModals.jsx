import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { FiCheck, FiEye, FiEyeOff, FiSearch } from 'react-icons/fi';
import { useChangeLoginPasswordMutation, useCreateLoginMutation } from '../../features/permission/permissionManageSlice';
import ModalHeader from './ModalHeader';
import { bn, needsDesignation } from './usePermissionDraft';

const USERS = 6;
const MIN_PASSWORD = 4;

const STRENGTHS = [
  { name: 'Normal', bar: 'from-rose-400 to-red-500', badge: 'bg-red-50', text: 'text-red-700' },
  { name: 'Medium', bar: 'from-amber-300 to-amber-500', badge: 'bg-amber-50', text: 'text-amber-700' },
  { name: 'High', bar: 'from-emerald-400 to-emerald-600', badge: 'bg-emerald-50', text: 'text-emerald-700' },
];
/** ০ Normal, ১ Medium, ২ High; শুধু দেখানোর জন্য, Normal হলেও লগইন তৈরি হয় */
const strengthOf = (password) => {
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((r) => r.test(password)).length;
  if (password.length >= 8 && kinds >= 3) return 2;
  return password.length >= 6 && kinds >= 2 ? 1 : 0;
};
/** bar কতটা ভরবে: প্রতিটা ধাপের নিজের এক-তৃতীয়াংশ, লেখা বাড়লে একটু একটু করে এগোয় */
const progressOf = (password, level) => {
  if (level === 2) return Math.min(100, 76 + (password.length - 8) * 6);
  return level === 1 ? Math.min(66, 42 + (password.length - 6) * 6) : Math.min(33, 6 + password.length * 4);
};

const field =
  'h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-[15px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100 disabled:text-gray-500';
const label = 'mb-1 block text-[14px] font-semibold';

const passwordError = (password, again) => {
  if (password.length < MIN_PASSWORD) return `পাসওয়ার্ড কমপক্ষে ${bn(MIN_PASSWORD)} অক্ষরের দিন`;
  return password === again ? '' : 'দুইবারের পাসওয়ার্ড মেলেনি';
};

/** একই জায়গায় একটাই বার্তা থাকে, বারবার চাপলে জমে না */
const showError = (message) => {
  if (toast.isActive('login-form')) toast.update('login-form', { render: message, type: 'error', autoClose: 4000 });
  else toast.error(message, { toastId: 'login-form', autoClose: 4000 });
};

const Shell = ({ title, text, action, saving, onClose, onSubmit, children }) => {
  useEffect(() => {
    const close = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose, saving]);

  return createPortal(
    <div
      className="font-SolaimanLipi fixed inset-0 z-[9990] flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <form
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!saving) onSubmit();
        }}
        className="flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl"
      >
        <ModalHeader id="login-modal-title" title={title} text={text} disabled={saving} onClose={onClose} />
        <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 px-5 py-3.5">
          <button type="button" onClick={onClose} disabled={saving} className="h-10 rounded-lg border border-gray-300 bg-white px-5 text-[14px] font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40">বাতিল</button>
          <button type="submit" disabled={saving} className="h-10 rounded-lg bg-indigo-600 px-5 text-[14px] font-bold text-white hover:bg-indigo-700 disabled:opacity-40">
            {saving ? 'সংরক্ষণ হচ্ছে...' : action}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

Shell.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  action: PropTypes.string.isRequired,
  saving: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

const PasswordFields = ({ password, again, onPassword, onAgain }) => {
  const [visible, setVisible] = useState(false);
  const level = strengthOf(password);
  const strength = STRENGTHS[level];
  return (
    <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
      <div>
        <label htmlFor="login-password" className={label}>পাসওয়ার্ড</label>
        <span className="relative block">
          <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => onPassword(e.target.value)} className={`${field} pr-11`} />
          <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'} className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-gray-500 hover:text-indigo-600">
            {visible ? <FiEyeOff /> : <FiEye />}
          </button>
        </span>
      </div>
      <div>
        <label htmlFor="login-password-again" className={label}>আবার লিখুন</label>
        <input id="login-password-again" type={visible ? 'text' : 'password'} autoComplete="new-password" value={again} onChange={(e) => onAgain(e.target.value)} className={field} />
      </div>
      {password && (
        <div role="status" className="sm:col-span-2">
          <div className="flex items-center gap-3">
            <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-gray-200 shadow-inner">
              <span
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r transition-[width] duration-500 ease-out motion-reduce:transition-none ${strength.bar}`}
                style={{ width: `${progressOf(password, level)}%` }}
              />
            </span>
            <b className={`min-w-[74px] rounded-full px-3 py-0.5 text-center text-[13px] transition-colors duration-300 ${strength.badge} ${strength.text}`}>{strength.name}</b>
          </div>
          {level < 2 && <p className="mt-1 text-[13px] text-gray-500">আরও শক্ত করতে ৮ অক্ষর বা বেশি দিন, সাথে বড় হাতের অক্ষর, ছোট হাতের অক্ষর ও সংখ্যা মেশান।</p>}
        </div>
      )}
    </div>
  );
};

PasswordFields.propTypes = {
  password: PropTypes.string.isRequired,
  again: PropTypes.string.isRequired,
  onPassword: PropTypes.func.isRequired,
  onAgain: PropTypes.func.isRequired,
};

export const PasswordModal = ({ user, onClose }) => {
  const [change, { isLoading }] = useChangeLoginPasswordMutation();
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');

  const submit = async () => {
    const problem = passwordError(password, again);
    if (problem) return showError(problem);
    try {
      await change({ id: user.id, password }).unwrap();
      toast.success(`${user.name}: পাসওয়ার্ড পরিবর্তন করা হয়েছে`);
      return onClose();
    } catch (e) {
      return showError(e?.data?.error || 'পাসওয়ার্ড পরিবর্তন করা যায়নি, আবার চেষ্টা করুন');
    }
  };

  return (
    <Shell title="পাসওয়ার্ড পরিবর্তন করুন" text="নতুন পাসওয়ার্ড দুইবার লিখুন, সংরক্ষণ করলেই চালু হবে" action="পাসওয়ার্ড পরিবর্তন করুন" saving={isLoading} onClose={onClose} onSubmit={submit}>
      <p className="text-[15px] text-gray-600"><b className="text-gray-800">{user.name}</b>, লগইন নাম: {user.login}</p>
      <PasswordFields password={password} again={again} onPassword={setPassword} onAgain={setAgain} />
    </Shell>
  );
};

PasswordModal.propTypes = { user: PropTypes.object.isRequired, onClose: PropTypes.func.isRequired };

/** তৈরি হলে কোন কোন কাজ চালু হবে, আগেই দেখায় */
const Preview = ({ typeId, role, modules }) => {
  const needsRole = needsDesignation(typeId);
  const allOn = !needsRole || (typeId !== USERS && role && !role.configured);
  const groups = role ? modules.map((m) => [m.name, m.items.filter((i) => role.perms[i.id] > 0).length]).filter(([, n]) => n) : [];
  const total = groups.reduce((sum, [, n]) => sum + n, 0);
  let title = `তৈরি হলেই এই ${bn(total)}টা কাজের পারমিশন বসে যাবে`;
  let text = '';
  if (!needsRole) [title, text] = ['সব পারমিশন চালু হয়ে তৈরি হবে', 'এই ভূমিকার পদবী লাগে না, পরে চাইলে কমানো যাবে।'];
  else if (!role) [title, text] = ['পদবী বেছে নিন', 'এই ভূমিকার লগইন পদবী ছাড়া তৈরি করা যায় না।'];
  else if (allOn) [title, text] = ['সব পারমিশন চালু হয়ে তৈরি হবে', `"${role.name}" পদবীর পারমিশন এখনো ঠিক করা হয়নি। পরে ঠিক করলে সেটাই বসবে।`];
  else if (!total) [title, text] = [`"${role.name}" পদবীতে কোনো কাজ চালু নেই`, 'আগে পদবীর পারমিশন ঠিক করে নিন, অথবা তৈরির পর এই ইউজারকে আলাদা করে দিন।'];

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
      <p className="text-[15px] font-bold">{title}</p>
      {text && <p className="text-[14px] text-gray-600">{text}</p>}
      {!allOn && groups.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {groups.map(([name, n]) => (
            <span key={name} className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[13px] font-semibold text-indigo-800">{name} {bn(n)}</span>
          ))}
        </div>
      )}
    </div>
  );
};

Preview.propTypes = { typeId: PropTypes.number.isRequired, role: PropTypes.object, modules: PropTypes.array.isRequired };

/** যার লগইন নেই তাকে বেছে লগইন তৈরি; তার পদবীর পারমিশন সাথে সাথে বসে */
export const LoginModal = ({ people, roles, modules, types, typeName, initial = null, onClose, onCreated }) => {
  const [create, { isLoading }] = useCreateLoginMutation();
  const [person, setPerson] = useState(initial);
  const [search, setSearch] = useState('');
  const [typeId, setTypeId] = useState(types.includes(USERS) ? USERS : types[0]);
  const [roleId, setRoleId] = useState(initial?.teacherRoleId ?? null);
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');

  const needsRole = needsDesignation(typeId);
  const find = search.trim().toLowerCase();
  const shown = people.filter((u) => !find || `${u.name} ${u.code ?? ''} ${bn(u.code ?? '')} ${u.post ?? ''}`.toLowerCase().includes(find));

  const pick = (u) => {
    setPerson(u);
    setRoleId(u?.teacherRoleId ?? null);
  };

  const submit = async () => {
    const name = loginName.trim();
    if (!person) return showError('কার লগইন, আগে বেছে নিন');
    if (needsRole && !roleId) return showError('পদবী বেছে নিন');
    if (!name) return showError('লগইন নাম দিন');
    if (/\s/.test(name)) return showError('লগইন নামে ফাঁকা জায়গা দেওয়া যাবে না');
    const problem = passwordError(password, again);
    if (problem) return showError(problem);
    try {
      await create({ userId: person.id, loginName: name, password, typeId, roleId: needsRole ? roleId : null }).unwrap();
      toast.success(`${person.name}: লগইন তৈরি হয়েছে`);
      return onCreated(person.id);
    } catch (e) {
      return showError(e?.data?.error || 'লগইন তৈরি করা যায়নি, আবার চেষ্টা করুন');
    }
  };

  return (
    <Shell title="নতুন লগইন" text="একজনকে বেছে নিন, তারপর ভূমিকা, পদবী, লগইন নাম ও পাসওয়ার্ড দিন" action="লগইন তৈরি করুন" saving={isLoading} onClose={onClose} onSubmit={submit}>
      <div>
        <span className={label}>কার লগইন</span>
        {person ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2">
            <span className="min-w-0">
              <b className="block truncate text-[15px]">{person.name}</b>
              <span className="block truncate text-[13px] text-gray-600">ইউজার কোড {bn(person.code ?? '')}{person.post ? `, ${person.post}` : ''}</span>
            </span>
            <button type="button" onClick={() => pick(null)} className="h-9 shrink-0 rounded-lg bg-white px-3 text-[13px] font-bold text-indigo-700 hover:bg-indigo-100">পরিবর্তন করুন</button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-300">
            <span className="relative block border-b border-gray-200">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} aria-label="শিক্ষক বা স্টাফ খুঁজুন" placeholder="নাম বা ইউজার কোড দিয়ে খুঁজুন" className="h-11 w-full pl-9 pr-3 text-[15px] outline-none" />
            </span>
            <ul className="max-h-[190px] overflow-y-auto p-1">
              {shown.map((u) => (
                <li key={u.id}>
                  <button type="button" onClick={() => pick(u)} className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[15px] hover:bg-indigo-50">
                    <span className="truncate font-semibold">{u.name}</span>
                    <span className="shrink-0 text-[13px] text-gray-500">{u.post ? `${u.post}, ` : ''}ইউজার কোড {bn(u.code ?? '')}</span>
                  </button>
                </li>
              ))}
              {!shown.length && (
                <li className="px-3 py-6 text-center text-[14px] text-gray-500">{people.length ? 'কিছু পাওয়া যায়নি' : 'লগইন ছাড়া কোনো শিক্ষক বা স্টাফ নেই'}</li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="login-type" className={label}>ব্যবহারকারীর ভূমিকা</label>
          <select id="login-type" value={typeId} disabled={types.length < 2} onChange={(e) => setTypeId(Number(e.target.value))} className={field}>
            {types.map((t) => <option key={t} value={t}>{typeName(t)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="login-role" className={label}>পদবী {needsRole && <span className="text-rose-600">*</span>}</label>
          <select id="login-role" value={needsRole ? roleId ?? '' : ''} disabled={!needsRole} onChange={(e) => setRoleId(e.target.value ? Number(e.target.value) : null)} className={field}>
            <option value="">{needsRole ? 'পদবী বেছে নিন' : 'পদবী লাগে না'}</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="login-name" className={label}>লগইন নাম</label>
        <input id="login-name" value={loginName} maxLength={25} autoComplete="off" onChange={(e) => setLoginName(e.target.value)} placeholder="যেমন abdullah" className={field} />
      </div>
      <PasswordFields password={password} again={again} onPassword={setPassword} onAgain={setAgain} />
      <Preview typeId={typeId} role={needsRole ? roles.find((r) => r.id === roleId) : undefined} modules={modules} />
      <p className="flex items-center gap-2 text-[13px] text-gray-500"><FiCheck className="shrink-0 text-emerald-600" /> পাসওয়ার্ডটা লিখে রাখুন, তৈরির পর আর দেখা যাবে না।</p>
    </Shell>
  );
};

LoginModal.propTypes = {
  people: PropTypes.arrayOf(PropTypes.object).isRequired,
  roles: PropTypes.arrayOf(PropTypes.object).isRequired,
  modules: PropTypes.array.isRequired,
  types: PropTypes.arrayOf(PropTypes.number).isRequired,
  typeName: PropTypes.func.isRequired,
  initial: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onCreated: PropTypes.func.isRequired,
};
