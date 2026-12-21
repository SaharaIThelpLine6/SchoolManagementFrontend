import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Buffer } from 'buffer';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FiCheck, FiCreditCard, FiLock, FiPrinter, FiSearch, FiSettings, FiX } from 'react-icons/fi';
import { setPageName } from '../../features/auth/authSlice';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import { useGetDesignationQuery, useGetTeacherIdCardListQuery } from '../../features/teachers/teachersSlice';
import { getSchoolCode } from '../StudentCardQr';
import { CARD_COLORS, CARD_TEMPLATES, CardBack, CardFront } from './IdCardTemplates';

/* শুধু অ্যাডমিন: Owner, Project Administrator, Project Moderator, Reseller, Users Admin */
const canUseTeacherIdCard = (permissionType) => [1, 2, 3, 4, 5].includes(Number(permissionType));

const SETTINGS_KEY = 'teacherIdCardSettings';
const PER_SHEET = 9; // A4 খাড়া: ৩ × ৩
const PER_PAIR_SHEET = 5; // A4 আড়াআড়ি: এক সারিতে ৫ জন, প্রত্যেকের সামনে উপরে-পেছন নিচে
const DEFAULTS = {
  template: 'royal',
  color: 'indigo',
  title: 'শিক্ষক পরিচয়পত্র',
  signLabel: 'মুহতামিম',
  validTill: '',
  backNote: 'এই কার্ডটি প্রতিষ্ঠানের সম্পত্তি। কোথাও পাওয়া গেলে নিচের ঠিকানায় ফেরত দেওয়ার অনুরোধ রইল।',
  back: true,
  layout: 'pair', // pair = সামনে-পেছন একসাথে (কাগজ কম), duplex = আলাদা পাতায় (দুই পিঠে প্রিন্ট)
  show: { qr: true, blood: true, mobile: true, joining: false },
};

const loadSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    return { ...DEFAULTS, ...saved, show: { ...DEFAULTS.show, ...saved.show } };
  } catch {
    return DEFAULTS;
  }
};

const imageSource = (value) => {
  if (typeof value === 'string') return value;
  const bytes = value?.data ?? value;
  return Array.isArray(bytes) && bytes.length ? `data:image/png;base64,${Buffer.from(bytes).toString('base64')}` : '';
};

const bn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const chunk = (list, size) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

/** পেছনের পাতা: দুই পিঠে প্রিন্টে কার্ড মিলাতে প্রতি সারি উল্টো ক্রমে */
const mirrorRows = (cards) => {
  const padded = [...cards, ...Array(PER_SHEET - cards.length).fill(null)];
  return chunk(padded, 3).flatMap((row) => row.reverse());
};

/** সব ছবি লোড হওয়া পর্যন্ত অপেক্ষা (সর্বোচ্চ ৫ সেকেন্ড), নাহলে ছবি ছাড়া প্রিন্ট হতে পারে */
const waitForImages = (root) =>
  Promise.race([
    Promise.all(
      [...root.querySelectorAll('img')].map((img) =>
        img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; })
      )
    ),
    new Promise((r) => setTimeout(r, 5000)),
  ]);

const field =
  'h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const card = 'rounded-2xl border border-gray-200 bg-white';

const Toggle = ({ on, onChange, children }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onChange(!on)}
    className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-left text-[14px]"
  >
    {children}
    <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? 'bg-indigo-600' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
    </span>
  </button>
);
Toggle.propTypes = { on: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired, children: PropTypes.node };

const TeacherIdCard = ({ pageTitle }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const allowed = canUseTeacherIdCard(user?.permissionType);

  const [settings, setSettings] = useState(loadSettings);
  const [dnid, setDnid] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [previewId, setPreviewId] = useState(null);
  const [printing, setPrinting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const printRef = useRef(null);

  const { data: teachers = [], isLoading, isError } = useGetTeacherIdCardListQuery({}, { skip: !allowed });
  const { data: designations = [] } = useGetDesignationQuery(undefined, { skip: !allowed });
  const { data: info } = useGetInstitutionInfoQuery(undefined, { skip: !allowed });
  const schoolCode = getSchoolCode();

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (!showSettings) return undefined;
    const close = (e) => e.key === 'Escape' && setShowSettings(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [showSettings]);

  const inst = useMemo(
    () => ({
      name: info?.InstitutionName || 'প্রতিষ্ঠানের নাম',
      arabicName: info?.AraInstitutionName || '',
      address: info?.Address || '',
      phone: info?.ContactNumber || '',
      email: info?.Email || '',
      website: info?.Website || '',
      logo: imageSource(info?.Logo),
      sign: imageSource(info?.SignaturePrincipal),
    }),
    [info]
  );

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter(
      (t) =>
        (!dnid || String(t.DNID) === dnid) &&
        (!q || `${t.UserName} ${t.UserCode} ${t.Mobile1 ?? ''} ${t.Designation ?? ''}`.toLowerCase().includes(q))
    );
  }, [teachers, dnid, search]);

  const picked = teachers.filter((t) => selected.includes(t.UserID));
  const preview = teachers.find((t) => t.UserID === previewId) || picked[0] || shown[0];
  const allShownOn = shown.length > 0 && shown.every((t) => selected.includes(t.UserID));

  const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const setShow = (key, value) => setSettings((s) => ({ ...s, show: { ...s.show, [key]: value } }));
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAllShown = () =>
    setSelected((s) =>
      allShownOn ? s.filter((id) => !shown.some((t) => t.UserID === id)) : [...new Set([...s, ...shown.map((t) => t.UserID)])]
    );

  const print = async () => {
    if (!picked.length) return toast.warn('আগে অন্তত একজন শিক্ষক বাছাই করুন');
    setPrinting(true);
  };

  // print portal তৈরি হলে ছবি লোডের অপেক্ষা করে প্রিন্ট
  useEffect(() => {
    if (!printing || !printRef.current) return undefined;
    let cancelled = false;
    const done = () => {
      document.body.classList.remove('tic-printing');
      setPrinting(false);
    };
    window.addEventListener('afterprint', done, { once: true });
    waitForImages(printRef.current).then(() => {
      if (cancelled) return;
      document.body.classList.add('tic-printing');
      window.print();
    });
    return () => {
      cancelled = true;
      window.removeEventListener('afterprint', done);
      document.body.classList.remove('tic-printing');
    };
  }, [printing]);

  if (!allowed) {
    return (
      <div className="font-SolaimanLipi flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
        <FiLock size={34} className="text-gray-400" />
        <h2 className="text-[19px] font-bold text-gray-800">এই পাতা শুধু অ্যাডমিনের জন্য</h2>
        <p className="text-[15px] text-gray-500">শিক্ষকের আইডি কার্ড তৈরি করতে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।</p>
      </div>
    );
  }

  const cardArgs = { inst, options: settings, schoolCode };
  const previewCards = preview ? (
    <div className="flex justify-center gap-3 overflow-x-auto rounded-xl bg-gray-100 p-4">
      <div className="h-[calc(85.6mm*0.82)] w-[calc(54mm*0.82)] shrink-0">
        <div style={{ transform: 'scale(0.82)', transformOrigin: 'top left' }} className="shadow-lg">
          <CardFront teacher={preview} {...cardArgs} />
        </div>
      </div>
      {settings.back && (
        <div className="h-[calc(85.6mm*0.82)] w-[calc(54mm*0.82)] shrink-0">
          <div style={{ transform: 'scale(0.82)', transformOrigin: 'top left' }} className="shadow-lg">
            <CardBack teacher={preview} {...cardArgs} />
          </div>
        </div>
      )}
    </div>
  ) : (
    <p className="py-10 text-center text-gray-400">শিক্ষক বাছাই করলে এখানে কার্ড দেখাবে</p>
  );
  const pairMode = settings.back && settings.layout !== 'duplex';
  const sheets = chunk(picked, pairMode ? PER_PAIR_SHEET : PER_SHEET);

  return (
    <div className="font-SolaimanLipi flex flex-col gap-4 text-gray-800">
      {/* ------------------------------------------------ হেডার */}
      <header className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white">
            <FiCreditCard size={24} />
          </span>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-white">শিক্ষকের আইডি কার্ড</h1>
            <p className="text-[14px] text-indigo-50">শিক্ষক বাছাই করুন, সেটিং থেকে ডিজাইন ঠিক করুন, তারপর প্রিন্ট করুন</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-white/15 px-3 py-2 text-[14px] text-white">
            বাছাই <b className="text-[17px]">{bn(picked.length)}</b> জন
          </span>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="কার্ডের সেটিং"
            title="কার্ডের সেটিং"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-white/40 bg-white/15 text-white transition hover:bg-white/25"
          >
            <FiSettings size={19} />
          </button>
          <button
            type="button"
            onClick={print}
            disabled={printing}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-[14px] font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
          >
            <FiPrinter size={17} /> {printing ? 'প্রস্তুত হচ্ছে…' : 'প্রিন্ট করুন'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* ------------------------------------------------ শিক্ষকের তালিকা */}
        <section className={`${card} min-w-0`}>
          <div className="flex flex-col gap-2 border-b border-gray-100 p-4 md:flex-row">
            <label className="relative block flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম, কোড বা মোবাইল দিয়ে খুঁজুন"
                aria-label="শিক্ষক খুঁজুন"
                className={`${field} pl-9`}
              />
            </label>
            <select value={dnid} onChange={(e) => setDnid(e.target.value)} aria-label="পদবী" className={`${field} md:w-56`}>
              <option value="">সকল পদবী</option>
              {designations.map((d) => (
                <option key={d.DNID} value={d.DNID}>
                  {d.Designation}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]">
            <button type="button" onClick={toggleAllShown} disabled={!shown.length} className="flex items-center gap-2 font-semibold text-indigo-700 disabled:opacity-40">
              <span className={`flex h-5 w-5 items-center justify-center rounded border-2 ${allShownOn ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300'}`}>
                {allShownOn && <FiCheck size={13} strokeWidth={3.5} />}
              </span>
              {allShownOn ? 'সব বাদ দিন' : 'সব বাছাই করুন'}
            </button>
            <span className="text-gray-500">
              {bn(shown.length)} জন শিক্ষক
              {selected.length > 0 && (
                <button type="button" onClick={() => setSelected([])} className="ml-3 font-semibold text-rose-600">
                  বাছাই মুছুন
                </button>
              )}
            </span>
          </div>

          <ul className="grid max-h-[640px] gap-2 overflow-y-auto px-4 pb-4 sm:grid-cols-2">
            {isLoading && <li className="col-span-full py-12 text-center text-gray-400">লোড হচ্ছে…</li>}
            {isError && <li className="col-span-full py-12 text-center text-rose-500">শিক্ষকের তালিকা আনা যায়নি</li>}
            {!isLoading && !isError && !shown.length && (
              <li className="col-span-full py-12 text-center text-gray-400">কোনো শিক্ষক পাওয়া যায়নি</li>
            )}
            {shown.map((t) => {
              const on = selected.includes(t.UserID);
              return (
                <li key={t.UserID}>
                  <div
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                      on ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`${t.UserName} বাছাই`}
                      onClick={() => toggle(t.UserID)}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                        on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {on && <FiCheck size={15} strokeWidth={3.5} />}
                    </button>
                    {t.Photo ? (
                      <img src={t.Photo} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[17px] font-bold text-indigo-700">
                        {(t.UserName || '?').trim().charAt(0)}
                      </span>
                    )}
                    <button type="button" onClick={() => setPreviewId(t.UserID)} className="min-w-0 flex-1 text-left" title="নমুনায় দেখুন">
                      <span className="block truncate text-[15px] font-bold">{t.UserName}</span>
                      <span className="block truncate text-[13px] text-gray-500">
                        {bn(t.UserCode)} · {t.Designation || 'পদবী নেই'}
                      </span>
                    </button>
                    {!t.Photo && <span className="shrink-0 rounded-full bg-amber-100 px-2 text-[12px] font-bold text-amber-800">ছবি নেই</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ------------------------------------------------ নমুনা ও ডিজাইন */}
        <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-4">
          <section className={`${card} p-4`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[16px] font-bold">নমুনা</h2>
              <button type="button" onClick={() => setShowSettings(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-[13px] font-bold text-indigo-700 hover:bg-indigo-100">
                <FiSettings /> ডিজাইন বদলান
              </button>
            </div>
            {previewCards}
          </section>
        </aside>
      </div>

      {/* ------------------------------------------------ কার্ডের সেটিং */}
      {showSettings &&
        createPortal(
          <div
            className="font-SolaimanLipi fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900/50 p-3 sm:p-6"
            onMouseDown={(e) => e.target === e.currentTarget && setShowSettings(false)}
          >
            <div role="dialog" aria-modal="true" aria-label="কার্ডের সেটিং" className="flex max-h-full w-full max-w-[920px] flex-col overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl">
              <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-3.5 text-white">
                <h3 className="flex items-center gap-2 text-[18px] font-bold">
                  <FiSettings /> কার্ডের সেটিং
                </h3>
                <button type="button" onClick={() => setShowSettings(false)} aria-label="বন্ধ করুন" className="rounded-lg p-2 hover:bg-white/20">
                  <FiX size={20} />
                </button>
              </div>
              <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-5 overflow-y-auto overflow-x-hidden p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_auto]">
                <div className="flex min-w-0 flex-col gap-4">
                  <div>
                    <h3 className="mb-2 text-[14px] font-bold">ডিজাইন</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {CARD_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          aria-pressed={settings.template === tpl.id}
                          onClick={() => set('template', tpl.id)}
                          className={`rounded-lg border-2 py-2 text-[14px] font-bold transition ${
                            settings.template === tpl.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-indigo-300'
                          }`}
                        >
                          {tpl.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[14px] font-bold">রং</h3>
                    <div className="flex flex-wrap gap-2">
                      {CARD_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.name}
                          aria-label={c.name}
                          aria-pressed={settings.color === c.id}
                          onClick={() => set('color', c.id)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-white ring-offset-2 ${settings.color === c.id ? 'ring-2 ring-gray-800' : ''}`}
                          style={{ background: `linear-gradient(135deg, ${c.c}, ${c.c2})` }}
                        >
                          {settings.color === c.id && <FiCheck strokeWidth={3} />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[13px] font-semibold text-gray-600">
                    <label>
                      কার্ডের শিরোনাম
                      <input value={settings.title} maxLength={30} onChange={(e) => set('title', e.target.value)} className={`${field} mt-1`} />
                    </label>
                    <label>
                      স্বাক্ষরের নিচে
                      <input value={settings.signLabel} maxLength={20} onChange={(e) => set('signLabel', e.target.value)} className={`${field} mt-1`} />
                    </label>
                    <label className="col-span-2">
                      মেয়াদ (ঐচ্ছিক)
                      <span className="relative mt-1 block">
                        <input type="date" value={settings.validTill} onChange={(e) => set('validTill', e.target.value)} className={field} />
                        {settings.validTill && (
                          <button type="button" aria-label="মেয়াদ মুছুন" onClick={() => set('validTill', '')} className="absolute right-9 top-1/2 -translate-y-1/2 p-1 text-gray-400">
                            <FiX />
                          </button>
                        )}
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-col border-t border-gray-100 pt-2">
                    <Toggle on={settings.show.qr} onChange={(v) => setShow('qr', v)}>QR কোড (অ্যাপে হাজিরার জন্য)</Toggle>
                    <Toggle on={settings.show.blood} onChange={(v) => setShow('blood', v)}>রক্তের গ্রুপ</Toggle>
                    <Toggle on={settings.show.mobile} onChange={(v) => setShow('mobile', v)}>মোবাইল নম্বর</Toggle>
                    <Toggle on={settings.show.joining} onChange={(v) => setShow('joining', v)}>যোগদানের তারিখ</Toggle>
                    <Toggle on={settings.back} onChange={(v) => set('back', v)}>পেছনের দিকও প্রিন্ট হবে</Toggle>
                  </div>

                  {settings.back && (
                    <div>
                      <h3 className="mb-2 text-[14px] font-bold">প্রিন্টের ধরন</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ['pair', 'একসাথে', 'এক পাতায় ৫ জন, কাগজ কম'],
                          ['duplex', 'আলাদা পাতায়', 'এক পাতায় ৯ জন, দুই পিঠে'],
                        ].map(([id, name, note]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={(settings.layout || 'pair') === id}
                            onClick={() => set('layout', id)}
                            className={`rounded-lg border-2 px-2 py-2 text-left transition ${
                              (settings.layout || 'pair') === id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
                            }`}
                          >
                            <span className="block text-[14px] font-bold text-gray-800">{name}</span>
                            <span className="block text-[12px] text-gray-500">{note}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {settings.back && (
                    <label className="text-[13px] font-semibold text-gray-600">
                      পেছনের লেখা
                      <textarea
                        rows={2}
                        maxLength={140}
                        value={settings.backNote}
                        onChange={(e) => set('backNote', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-[14px] font-normal outline-none focus:border-indigo-500"
                      />
                    </label>
                  )}
                  <p className="rounded-lg bg-indigo-50 px-3 py-2 text-[13px] text-indigo-800">
                    প্রিন্টের সময় Margins: None আর Background graphics চালু রাখুন।
                  </p>
                </div>
                <div className="flex min-w-0 flex-col gap-2 md:sticky md:top-0 md:self-start">
                  <h4 className="text-[14px] font-bold">নমুনা</h4>
                  {previewCards}
                </div>
              </div>
              <div className="flex justify-end border-t border-gray-100 px-5 py-3">
                <button type="button" onClick={() => setShowSettings(false)} className="rounded-lg bg-indigo-600 px-6 py-2.5 text-[14px] font-bold text-white hover:bg-indigo-700">
                  ঠিক আছে
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ------------------------------------------------ প্রিন্টের পাতা */}
      {printing &&
        createPortal(
          <div id="teacher-id-card-print" ref={printRef}>
            <style>{`@media print { @page { size: A4 ${pairMode ? 'landscape' : 'portrait'}; margin: 0; } }`}</style>
            {pairMode && sheets.map((cards, i) => (
              <div key={`p${i}`} className="tic-sheet tic-sheet--pair">
                <div className="tic-sheet__grid">
                  {cards.map((t) => (
                    <div key={t.UserID} className="tic-pair">
                      <CardFront teacher={t} {...cardArgs} />
                      <CardBack teacher={t} {...cardArgs} />
                    </div>
                  ))}
                </div>
                <div className="tic-sheet__label">দাগ ধরে কাটুন, উপরেরটা সামনের দিক আর নিচেরটা পেছনের দিক · পাতা {bn(i + 1)}</div>
              </div>
            ))}
            {!pairMode && sheets.map((cards, i) => (
              <Fragment key={`f${i}`}>
                <div className="tic-sheet">
                  <div className="tic-sheet__grid">
                    {cards.map((t) => (
                      <div key={t.UserID} className="tic-sheet__cell">
                        <CardFront teacher={t} {...cardArgs} />
                      </div>
                    ))}
                  </div>
                  <div className="tic-sheet__label">সামনের দিক · পাতা {bn(i + 1)}</div>
                </div>
                {settings.back && (
                  <div className="tic-sheet">
                    <div className="tic-sheet__grid">
                      {mirrorRows(cards).map((t, k) =>
                        t ? (
                          <div key={t.UserID} className="tic-sheet__cell">
                            <CardBack teacher={t} {...cardArgs} />
                          </div>
                        ) : (
                          <div key={`e${k}`} className="tic-sheet__cell tic-sheet__cell--empty" />
                        )
                      )}
                    </div>
                    <div className="tic-sheet__label">পেছনের দিক · পাতা {bn(i + 1)}</div>
                  </div>
                )}
              </Fragment>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

TeacherIdCard.propTypes = { pageTitle: PropTypes.string };

export default TeacherIdCard;
