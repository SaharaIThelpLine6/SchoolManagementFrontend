import { useEffect, useState } from 'react';

import { AdmissionFormPage, ScaledBox } from './AdmissionFormSheet';
import { DEFAULT_SETUP, FORM_W, SETUP_LIMITS, sanitizeSetup } from '../../Data/admissionFormTemplateConfig';

const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const PX_PER_CM = 96 / 2.54;

/** ফরমের px → ছাপা কাগজে কত সেন্টিমিটার (A5 এ পুরো ফরম ছোট হয়, তাই কাগজ লাগে) */
export const toPaperCm = (px, paper) =>
  bn(((px * (paper.w / FORM_W)) / PX_PER_CM).toFixed(1));

export const HEADER_MODE_OPTIONS = [
  { value: 'show', label: 'সাধারণ', title: 'সাধারণ ছাপা', note: 'সাদা কাগজের জন্য। প্রতিষ্ঠানের নাম, ঠিকানা ও লোগোসহ পুরো ডিজাইন ছাপা হবে।' },
  { value: 'pad', label: 'প্যাডে', title: 'প্যাডে ছাপা', note: 'মাদ্রাসার ছাপানো প্যাডের জন্য। হেডার, বর্ডার ও ব্যাকগ্রাউন্ড ছাপা হবে না, উপরে প্যাডের জায়গা ফাঁকা থাকবে।' },
];

const HEADER_PARTS = [
  { key: 'showLogo', label: 'লোগো' },
  { key: 'showName', label: 'প্রতিষ্ঠানের নাম' },
  { key: 'showAddress', label: 'ঠিকানা' },
  { key: 'showPhone', label: 'মোবাইল নম্বর' },
];

const GAPS = [
  { key: 'gapInfo', label: 'বিগত ও বর্তমান তথ্য' },
  { key: 'gapApply', label: 'আবেদনের লেখা' },
  { key: 'gapStudent', label: 'শিক্ষার্থীর তথ্য ও ঠিকানা' },
  { key: 'gapGuardian', label: 'অভিভাবকের অংশ' },
  { key: 'gapResult', label: 'পরীক্ষার ফলাফল' },
  { key: 'gapSign', label: 'অভিভাবকের স্বাক্ষর' },
  { key: 'gapOffice', label: 'অফিসের অংশ' },
];

const stepBtn =
  'h-7 w-7 shrink-0 rounded-md border border-gray-300 bg-white text-[15px] leading-none text-gray-700 hover:bg-gray-100 disabled:opacity-40';

const Slider = ({ label, hint, name, draft, onChange, unit = 'px', step = 1, format }) => {
  const [min, max, def] = SETUP_LIMITS[name];
  const value = draft[name];
  const set = (v) => onChange(name, Math.max(min, Math.min(max, v)));
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-gray-700">{label}</span>
        <span className="flex items-center gap-2">
          {value !== def ? (
            <button type="button" onClick={() => set(def)} className="text-[11px] font-semibold text-gray-500 hover:text-indigo-700 hover:underline">
              আগের মতো
            </button>
          ) : null}
          <span className="min-w-[52px] text-right text-[12px] font-bold tabular-nums text-indigo-700">
            {format ? format(value) : `${bn(value)}${unit === '%' ? '%' : ` ${unit}`}`}
          </span>
        </span>
      </div>
      {hint ? <p className="text-[11px] text-gray-500">{hint}</p> : null}
      <div className="mt-1.5 flex items-center gap-2">
        <button type="button" aria-label={`${label} কমান`} disabled={value <= min} onClick={() => set(value - step)} className={stepBtn}>−</button>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-indigo-600"
        />
        <button type="button" aria-label={`${label} বাড়ান`} disabled={value >= max} onClick={() => set(value + step)} className={stepBtn}>+</button>
      </div>
    </div>
  );
};

const Group = ({ title, hint, children }) => (
  <section className="rounded-xl border border-gray-200 bg-white px-4 py-3">
    <h4 className="mb-0 text-[15px] font-bold text-gray-800">{title}</h4>
    {hint ? <p className="mt-0.5 text-[12px] leading-relaxed text-gray-500">{hint}</p> : null}
    <div className="mt-2">{children}</div>
  </section>
);

/**
 * ফরম সেটিং — বাঁয়ে সরাসরি প্রিভিউ, ডানে হেডার, লেখার মাপ ও অবস্থান।
 * বদলগুলো draft এ থাকে; "সংরক্ষণ করুন" চাপলে তবেই ফরমে বসে ও সার্ভারে জমা হয়।
 */
const AdmissionFormSettings = ({
  open,
  onClose,
  setup,
  onSave, // async (setup) => void
  template,
  paper,
  student,
  report,
  institution,
  logoSrc,
  residentials,
}) => {
  const [draft, setDraft] = useState(setup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // প্রতিবার খোলার সময় জমা সেটিং থেকে শুরু
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(setup);
      setError('');
    }
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const setKey = (key, value) => setDraft((d) => sanitizeSetup({ ...d, [key]: value }));
  const pad = draft.headerMode === 'pad';
  const slider = { draft, onChange: setKey };

  const handleSave = async () => {
    setBusy(true);
    setError('');
    try {
      await onSave(draft);
      onClose();
    } catch (err) {
      setError(err?.data?.error || 'সেটিং সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-3 print:hidden sm:p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ফরম সেটিং"
        className="flex max-h-[calc(100dvh-32px)] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-gray-50 font-SolaimanLipi shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-3.5">
          <div>
            <h3 className="mb-0 text-[18px] font-bold text-gray-800">ফরম সেটিং</h3>
            <p className="text-[12px] text-gray-500">হেডার, লেখার মাপ ও অবস্থান। সব ডিজাইনেই এই সেটিং চলবে।</p>
          </div>
          <button type="button" onClick={() => !busy && onClose()} aria-label="বন্ধ করুন" className="text-[26px] leading-none text-gray-500 hover:text-gray-800">
            ×
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:overflow-hidden">
          {/* ---------------------------------------- প্রিভিউ */}
          <div className="px-4 py-4 sm:px-5 lg:overflow-y-auto">
            <p className="mb-2 text-[13px] font-bold text-gray-700">
              প্রিভিউ <span className="font-medium text-gray-500">· {template.title} · {paper.label}</span>
            </p>
            {/* পুরো পাতাটা একসাথে দেখা যায়, তাই পর্দার উচ্চতা ধরে প্রস্থ */}
            <div className="mx-auto w-full border border-gray-300 bg-white shadow-sm" style={{ maxWidth: 'clamp(300px, calc((94vh - 210px) * 0.7068), 640px)' }}>
              <ScaledBox>
                <AdmissionFormPage
                  template={template}
                  student={student}
                  report={report}
                  institution={institution}
                  logoSrc={logoSrc}
                  residentials={residentials}
                  setup={draft}
                />
              </ScaledBox>
            </div>
          </div>

          {/* ---------------------------------------- সেটিং */}
          <div className="space-y-3 px-4 pb-5 pt-1 sm:px-5 lg:overflow-y-auto lg:py-4">
            <Group title="ছাপার ধরন">
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="ছাপার ধরন">
                {HEADER_MODE_OPTIONS.map((o) => {
                  const on = draft.headerMode === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setKey('headerMode', o.value)}
                      className={`flex flex-col justify-start rounded-lg border-2 px-3 py-2 text-left transition ${
                        on ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'
                      }`}
                    >
                      <span className={`block text-[13px] font-bold ${on ? 'text-indigo-700' : 'text-gray-800'}`}>{o.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-gray-600">{o.note}</span>
                    </button>
                  );
                })}
              </div>

              {draft.headerMode === 'show' && !template.showHeader ? (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                  এই আপলোড করা ডিজাইনে হেডার বন্ধ রাখা আছে। চালু করতে ডিজাইনের কার্ডে ✎ চাপুন।
                </p>
              ) : null}

              {draft.headerMode === 'show' && template.showHeader ? (
                <>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {HEADER_PARTS.map((p) => (
                      <label key={p.key} className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-50">
                        <input type="checkbox" checked={draft[p.key]} onChange={(e) => setKey(p.key, e.target.checked)} className="h-4 w-4 accent-indigo-600" />
                        <span className="text-[13px] font-semibold text-gray-700">{p.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-1 divide-y divide-gray-100">
                    <Slider {...slider} name="nameSize" label="প্রতিষ্ঠানের নামের মাপ" />
                    <Slider {...slider} name="addressSize" label="ঠিকানা ও মোবাইলের মাপ" />
                  </div>
                </>
              ) : null}

              {pad ? (
                <div className="mt-1 divide-y divide-gray-100">
                  <Slider
                    {...slider}
                    name="padTop"
                    label="প্যাডের উপরে ফাঁকা জায়গা"
                    hint="স্কেল দিয়ে প্যাডের হেডার মেপে এখানে সেই সেন্টিমিটার দিন"
                    step={2}
                    format={(v) => `${toPaperCm(v, paper)} সেমি`}
                  />
                  <Slider
                    {...slider}
                    name="padBottom"
                    label="প্যাডের নিচে ফাঁকা জায়গা"
                    hint="প্যাডের নিচে ঠিকানা বা নকশা থাকলে"
                    step={2}
                    format={(v) => `${toPaperCm(v, paper)} সেমি`}
                  />
                </div>
              ) : null}
            </Group>

            <Group title="লেখার মাপ" hint="লেখা এক পাতায় না আঁটলে পুরো ফরম নিজে থেকেই একটু ছোট হয়ে যায়।">
              <div className="divide-y divide-gray-100">
                <Slider {...slider} name="zoom" label="পুরো ফরম ছোট-বড়" unit="%" step={5} hint="বড় করা যায় যতক্ষণ পাতায় জায়গা থাকে" />
                <Slider {...slider} name="titleSize" label="শিরোনাম (ভর্তির ফরম, পরীক্ষার নাম)" />
                <Slider {...slider} name="infoSize" label="শিক্ষার্থীর তথ্য ও ঠিকানা" />
                <Slider {...slider} name="tableSize" label="নম্বরের টেবিল" />
                <Slider {...slider} name="textSize" label="বাকি সব লেখা" />
              </div>
            </Group>

            <Group title="পুরো লেখা উপরে-নিচে ও পাশে">
              <div className="divide-y divide-gray-100">
                {pad ? null : (
                  <>
                    <Slider {...slider} name="shiftTop" label="উপর থেকে নামান" step={2} />
                    <Slider {...slider} name="shiftBottom" label="নিচে জায়গা রাখুন" step={2} />
                  </>
                )}
                <Slider {...slider} name="shiftX" label="দুই পাশে জায়গা রাখুন" step={2} />
              </div>
            </Group>

            <Group title="একেকটা অংশ উপরে-নিচে" hint="বাড়ালে ওই অংশ ও তার নিচের সব লেখা নামবে, কমালে উঠবে।">
              <div className="divide-y divide-gray-100">
                {GAPS.map((g) => (
                  <Slider key={g.key} {...slider} name={g.key} label={g.label} step={2} />
                ))}
              </div>
            </Group>
          </div>
        </div>

        <div className="shrink-0 border-t border-gray-200 bg-white px-5 py-3">
          {error ? <p role="alert" className="mb-2 text-[13px] font-semibold text-red-600">{error}</p> : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" disabled={busy} onClick={() => setDraft(DEFAULT_SETUP)} className="rounded-lg px-3 py-2 text-[13px] font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-60">
              সব আগের মতো
            </button>
            <div className="flex gap-2">
              <button type="button" disabled={busy} onClick={onClose} className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-[14px] text-gray-700 hover:bg-gray-100 disabled:opacity-60">
                বাতিল
              </button>
              <button type="button" disabled={busy} onClick={handleSave} className="rounded-lg bg-indigo-600 px-6 py-2 text-[14px] font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
                {busy ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmissionFormSettings;
