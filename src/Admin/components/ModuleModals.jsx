// অ্যাডমিন: মডিউল তৈরি/সম্পাদনা ও মুছার modal
import { useState } from 'react';
import PropTypes from 'prop-types';
import ModalShell from '../../components/modules/ModalShell';
import { Svg, Switch } from '../../components/modules/ModuleCard';
import { audiences, icons, P, priceTypes, themes, themeSwatch } from '../../components/modules/moduleData';

/* ───────────── মডাল সহায়ক ───────────── */
const inputCls =
  'w-full rounded-xl border-0 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400';

const Field = ({ label, children }) => (
  <div>
    <label className="mb-1.5 block text-xs font-bold text-slate-600">{label}</label>
    {children}
  </div>
);

/* ───────────── নতুন / সম্পাদনা মডাল ───────────── */
const emptyForm = {
  title: '',
  audience: 'both',
  theme: 'orange',
  icon: 'star',
  version: 'v1.0.0',
  price: 0,
  priceType: 'monthly',
  defaultEnabled: false,
  features: [''],
};

export const ModuleFormModal = ({ module, onClose, onSubmit, isSaving }) => {
  const isEdit = !!module;
  const [form, setForm] = useState(
    module ? { ...module, features: [...module.features] } : emptyForm
  );
  const [error, setError] = useState('');

  const t = themes[form.theme] || themes.orange;
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const setFeature = (i, value) =>
    setForm((f) => ({ ...f, features: f.features.map((x, idx) => (idx === i ? value : x)) }));
  const addFeature = () => setForm((f) => ({ ...f, features: [...f.features, ''] }));
  const removeFeature = (i) =>
    setForm((f) => ({
      ...f,
      features: f.features.length > 1 ? f.features.filter((_, idx) => idx !== i) : [''],
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    const features = form.features.map((x) => x.trim()).filter(Boolean);

    if (!title) return setError('মডিউলের নাম দিন।');
    if (features.length === 0) return setError('কমপক্ষে একটি বৈশিষ্ট্য লিখুন।');
    if (Number(form.price) < 0) return setError('সঠিক মূল্য দিন।');

    onSubmit({
      ...form,
      title,
      version: form.version.trim() || 'v1.0.0',
      price: Number(form.price) || 0,
      features,
    });
  };

  return (
    <ModalShell onClose={onClose}>
      {/* হেডার — নির্বাচিত থিম ও আইকনের লাইভ প্রিভিউ */}
      <div className="relative shrink-0 overflow-hidden border-b border-slate-100 font-SolaimanLipi">
        <div className={`h-1.5 bg-gradient-to-r ${t.bar}`} />
        <div className={`absolute inset-x-0 top-1.5 h-24 bg-gradient-to-b ${t.glow} to-transparent`} />
        <div className="relative flex items-center gap-3.5 px-6 py-5">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ring-white/50 transition-all duration-300 ${t.tile}`}
          >
            <Svg paths={(icons[form.icon] || icons.star).paths} className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-800">
              {isEdit ? 'মডিউল সম্পাদনা' : 'নতুন মডিউল তৈরি করুন'}
            </h3>
            <p className="truncate text-xs text-slate-500">{form.title.trim() || 'মডিউলের নাম এখানে দেখাবে'}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Svg paths={P.close} className="h-5 w-5" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]">
          <Field label="মডিউলের নাম *">
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                set('title', e.target.value);
                setError('');
              }}
              placeholder="যেমন: লাইব্রেরি মডিউল"
              maxLength={50}
              className={inputCls}
              autoFocus
            />
          </Field>

          <Field label="কোন অ্যাপের জন্য">
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(audiences).map(([key, a]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('audience', key)}
                  className={`rounded-xl px-2 py-2.5 text-xs font-semibold ring-1 ring-inset transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${form.audience === key
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-400'
                    : 'bg-slate-50 text-slate-500 ring-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
            {form.audience === 'admin' && (
              <p className="mt-1.5 text-xs text-slate-500">
                মাদ্রাসা এই মডিউল তালিকায় দেখবে না, কিনতে বা চালু/বন্ধ করতেও পারবে না। “মাদ্রাসার অনুমতি” ট্যাব থেকে আপনি চালু করবেন।
              </p>
            )}
          </Field>

          <Field label="রঙের থিম">
            <div className="flex flex-wrap gap-2.5">
              {Object.keys(themes).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('theme', key)}
                  aria-label={key}
                  aria-pressed={form.theme === key}
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${themeSwatch[key]} text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${form.theme === key
                    ? 'scale-110 ring-2 ring-slate-800 ring-offset-2'
                    : 'opacity-80 hover:scale-105 hover:opacity-100'
                    }`}
                >
                  {form.theme === key && <Svg paths={P.check} className="h-4 w-4" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </Field>

          <Field label="আইকন">
            <div className="grid grid-cols-6 gap-2">
              {Object.entries(icons).map(([key, ic]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('icon', key)}
                  title={ic.label}
                  aria-label={ic.label}
                  aria-pressed={form.icon === key}
                  className={`flex h-11 items-center justify-center rounded-xl ring-1 ring-inset transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${form.icon === key
                    ? 'bg-emerald-50 text-emerald-600 ring-emerald-400'
                    : 'bg-slate-50 text-slate-500 ring-slate-200 hover:bg-slate-100'
                    }`}
                >
                  <Svg paths={ic.paths} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="সংস্করণ">
              <input
                type="text"
                value={form.version}
                onChange={(e) => set('version', e.target.value)}
                placeholder="v1.0.0"
                maxLength={20}
                className={inputCls}
              />
            </Field>
            <Field label="মূল্য (৳), ০ হলে ফ্রি">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => {
                  set('price', e.target.value);
                  setError('');
                }}
                className={inputCls}
              />
            </Field>
            <Field label="মূল্যের ধরন">
              <select
                value={form.priceType}
                onChange={(e) => set('priceType', e.target.value)}
                className={inputCls}
              >
                {Object.entries(priceTypes).map(([key, type]) => (
                  <option key={key} value={key}>{type.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-3 ring-1 ring-inset ring-slate-200">
            <div>
              <p className="text-sm font-semibold text-slate-700">সব মাদ্রাসায় অনুমতি থাকবে</p>
              <p className="text-xs text-slate-500">
                যেসব মাদ্রাসার জন্য আলাদা করে অনুমতি ঠিক করা হয়েছে, সেগুলো এতে বদলাবে না।
              </p>
            </div>
            <Switch
              checked={form.defaultEnabled}
              onChange={(value) => set('defaultEnabled', value)}
              label="সব মাদ্রাসায় অনুমতি থাকবে"
            />
          </div>

          <Field label="মডিউল বৈশিষ্ট্য *">
            <div className="space-y-2">
              {form.features.map((f, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
                  <input
                    type="text"
                    value={f}
                    onChange={(e) => {
                      setFeature(i, e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                    placeholder={`বৈশিষ্ট্য ${(i + 1).toLocaleString('bn-BD')}`}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(i)}
                    aria-label="বৈশিষ্ট্য মুছুন"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Svg paths={P.close} className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addFeature}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Svg paths={P.plus} className="h-3.5 w-3.5" strokeWidth={2.5} />
              আরেকটি বৈশিষ্ট্য যোগ করুন
            </button>
          </Field>
        </div>

        {/* ফুটার */}
        <div className="shrink-0 border-t border-slate-100 px-6 pb-5 pt-4">
          {error && (
            <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 ring-1 ring-inset ring-rose-100">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`flex-[2] rounded-2xl bg-gradient-to-b px-5 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${t.btn} ${t.focus}`}
            >
              {isEdit ? 'আপডেট করুন' : 'মডিউল তৈরি করুন'}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
};

/* ───────────── মুছে ফেলার নিশ্চিতকরণ ───────────── */
export const DeleteModal = ({ module, onClose, onConfirm, isDeleting }) => (
  <ModalShell onClose={onClose} maxWidth="max-w-sm">
    <div className="px-6 pb-5 pt-7 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-inset ring-rose-100">
        <Svg paths={P.trash} className="h-7 w-7" />
      </div>
      <h3 className="text-base font-bold text-slate-800">মডিউল মুছে ফেলবেন?</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
        “{module.title}” ও সব মাদ্রাসায় এর অনুমতির সেটিং স্থায়ীভাবে মুছে যাবে। এটি আর ফেরানো যাবে না।
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
        >
          বাতিল
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="disabled:cursor-not-allowed disabled:opacity-60 flex-1 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-600 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(244,63,94,0.75)] transition hover:from-rose-600 hover:to-rose-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
        >
          হ্যাঁ, মুছুন
        </button>
      </div>
    </div>
  </ModalShell>
);

Field.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node };

ModuleFormModal.propTypes = {
  module: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  isSaving: PropTypes.bool,
};

DeleteModal.propTypes = {
  module: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  isDeleting: PropTypes.bool,
};
