import { useEffect, useMemo, useRef, useState } from 'react';

import { AdmissionFormPage, ScaledBox, PAPER_ONLY_CLASS } from './AdmissionFormSheet';
import {
  DEFAULT_DESIGN,
  DEMO_REPORT,
  DEMO_STUDENT,
  DESIGN_LIMITS,
  UPLOAD_SPEC,
  buildAssetUrl,
  buildUploadedTemplate,
  checkUploadFile,
  formatBytes,
  formatSize,
  sanitizeDesign,
} from '../../Data/admissionFormTemplateConfig';

const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const SLIDERS = [
  { key: 'marginTop', label: 'উপরের ফাঁকা জায়গা', hint: 'ডিজাইনের ব্যানার/হেডারের নিচ থেকে লেখা শুরু হবে' },
  { key: 'marginBottom', label: 'নিচের ফাঁকা জায়গা', hint: 'ডিজাইনের ফুটারের উপরে লেখা শেষ হবে' },
  { key: 'marginX', label: 'দুই পাশের ফাঁকা জায়গা', hint: 'ডিজাইনের পাশের বর্ডার/নকশা থেকে দূরত্ব' },
];

const SliderRow = ({ label, hint, value, min, max, onChange }) => (
  <div className="py-2.5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[13px] font-medium text-gray-700">{label}</span>
      <span className="text-[12px] tabular-nums font-bold text-blue-700">{bn(value)} px</span>
    </div>
    <p className="text-[11px] text-gray-500">{hint}</p>
    <div className="mt-1.5 flex items-center gap-2" dir="ltr">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 2))}
        className="h-7 w-7 shrink-0 rounded-[6px] border border-gray-300 bg-white text-[14px] leading-none text-gray-600 hover:bg-gray-100"
      >
        −
      </button>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 flex-1 cursor-pointer accent-blue-600"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 2))}
        className="h-7 w-7 shrink-0 rounded-[6px] border border-gray-300 bg-white text-[14px] leading-none text-gray-600 hover:bg-gray-100"
      >
        +
      </button>
    </div>
  </div>
);

const Toggle = ({ checked, onChange, title, note, tone = 'amber' }) => {
  const c =
    tone === 'amber'
      ? 'border-amber-200 bg-amber-50/60 text-amber-900 accent-amber-600'
      : 'border-indigo-200 bg-indigo-50/60 text-indigo-900 accent-indigo-600';
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 ${c}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-[3px] h-4 w-4 shrink-0 cursor-pointer"
      />
      <span className="min-w-0">
        <span className="block text-[14px] font-bold">{title}</span>
        <span className="mt-0.5 block text-[12px] leading-relaxed opacity-80">{note}</span>
      </span>
    </label>
  );
};

/**
 * ভর্তি ফরমের নিজের ডিজাইন — আপলোড ও ঘর ঠিক করা।
 *
 * ১) A4 অনুপাতের ছবি বাছা (যেমন ২৪৮০ × ৩৫০৮) — অনুপাত না মিললে নেওয়াই হয় না
 * ২) বাঁয়ে আসল ফরম কম্পোনেন্টেই প্রিভিউ — যা দেখা যায় ছাপাতেও তাই
 * ৩) ডানে উপর/নিচ/পাশের ফাঁকা জায়গা, প্রতিষ্ঠানের নাম লিখবে কি না,
 *    আর ছাপা কাগজের উপর ছাপা
 *
 * `record` দিলে সম্পাদনার মোড — নতুন ছবি লাগে না।
 */
const AdmissionTemplateUpload = ({
  open,
  record = null,
  apiUrl,
  institution,
  logoSrc,
  residentials,
  formSettings,
  setup,
  onClose,
  onUpload, // async (FormData) => void
  onSave, // async (id, design, title) => void
}) => {
  const editing = Boolean(record?.id);
  const inputRef = useRef(null);
  const urlRef = useRef('');

  const [file, setFile] = useState(null);
  const [imgUrl, setImgUrl] = useState('');
  const [imgSize, setImgSize] = useState(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [simPrint, setSimPrint] = useState(false);

  // পপআপ বন্ধ হলে সব মুছে ফেলি
  useEffect(() => {
    if (open) return;
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = '';
    }
    setFile(null);
    setImgUrl('');
    setImgSize(null);
    setTitle('');
    setError('');
    setBusy(false);
    setDesign(DEFAULT_DESIGN);
    setSimPrint(false);
  }, [open]);

  // সম্পাদনার মোডে জমা মানগুলো — রেন্ডারের সময়েই, একবার
  const [loadedId, setLoadedId] = useState(null);
  if (open && editing && loadedId !== record.id) {
    setLoadedId(record.id);
    setDesign(sanitizeDesign(record.design));
    setTitle(record.title || '');
    setError('');
  }
  if (!open && loadedId !== null) setLoadedId(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  const previewUrl = imgUrl || (editing ? buildAssetUrl(record.file, apiUrl) : '');

  const template = useMemo(
    () =>
      buildUploadedTemplate({ id: 'preview', title: title || 'preview' }, { image: previewUrl, design }),
    [title, previewUrl, design]
  );

  const report = useMemo(() => ({ ...DEMO_REPORT, formSettings }), [formSettings]);

  const setKey = (key, value) => setDesign((d) => sanitizeDesign({ ...d, [key]: value }));

  const handleFile = (picked) => {
    setError('');
    if (!picked) return;
    const url = URL.createObjectURL(picked);
    const img = new Image();
    img.onload = () => {
      const size = { w: img.naturalWidth, h: img.naturalHeight };
      const err = checkUploadFile(picked, size);
      if (err) {
        URL.revokeObjectURL(url);
        setError(err);
        if (inputRef.current) inputRef.current.value = '';
        return;
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url;
      setFile(picked);
      setImgUrl(url);
      setImgSize(size);
      if (!title.trim()) setTitle(picked.name.replace(/\.[^.]+$/, '').slice(0, 40));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('ছবিটি পড়া যায়নি');
      if (inputRef.current) inputRef.current.value = '';
    };
    img.src = url;
  };

  const handleSubmit = async () => {
    setBusy(true);
    setError('');
    try {
      if (editing) {
        await onSave?.(record.id, sanitizeDesign(design), title.trim().slice(0, 40));
      } else {
        if (!file) {
          setError('আগে ছবিটি বাছুন');
          setBusy(false);
          return;
        }
        const form = new FormData();
        form.append('file', file);
        form.append('title', title.trim().slice(0, 40));
        form.append('design', JSON.stringify(sanitizeDesign(design)));
        await onUpload?.(form);
      }
      onClose?.();
    } catch (err) {
      setError(err?.data?.error || err?.message || 'সংরক্ষণ করা যায়নি');
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center bg-black/60 p-4 overflow-y-auto print:hidden"
      onClick={() => !busy && onClose?.()}
    >
      <div
        className="bg-white rounded-xl w-full max-w-5xl my-6 flex flex-col max-h-[92vh] overflow-hidden shadow-2xl font-SolaimanLipi"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ------------------------------------------------ হেডার */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h3 className="text-[18px] font-bold">
            {editing ? 'ডিজাইনের ঘর ঠিক করুন' : 'ভর্তি ফরমের নিজের ডিজাইন আপলোড'}{' '}
            <span className="text-gray-400">(A4)</span>
          </h3>
          <button
            type="button"
            className="text-[26px] leading-none text-gray-500 hover:text-gray-800"
            onClick={() => !busy && onClose?.()}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto px-4 sm:px-6 py-5">
          {editing ? null : (
            <div className="rounded-[10px] border border-blue-200 bg-blue-50/60 px-4 py-3">
              <p className="text-[14px] font-bold text-blue-900">ছবির মাপ</p>
              <p className="mt-1 text-[13px] leading-relaxed text-blue-900/80">
                A4 খাড়া (Portrait) অনুপাতের ছবি দিন — যেমন{' '}
                <b>{formatSize(UPLOAD_SPEC.suggestW, UPLOAD_SPEC.suggestH)} পিক্সেল</b> (Canva তে “A4 Document”)।
                কমপক্ষে {bn(UPLOAD_SPEC.minWidth)} পিক্সেল চওড়া, সর্বোচ্চ {formatBytes(UPLOAD_SPEC.maxBytes)}, PNG বা JPG।
                ডিজাইনের মাঝখানটা ফাঁকা রাখুন — সেখানে ফরমের লেখা বসবে।
              </p>
              {imgSize ? (
                <p className="mt-1.5 text-[13px] font-bold text-green-700">
                  ✓ আপনার ছবির মাপ: {formatSize(imgSize.w, imgSize.h)}
                </p>
              ) : null}
            </div>
          )}

          {error ? (
            <p className="mt-3 rounded-[8px] border border-red-200 bg-red-50 px-4 py-2 text-[13px] font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-end gap-3">
            {editing ? null : (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-[8px] border-2 border-blue-500 bg-white px-5 py-2 text-[14px] font-bold text-blue-700 hover:bg-blue-50 transition"
                >
                  {previewUrl ? 'ছবি পরিবর্তন' : 'ছবি বাছুন'}
                </button>
              </>
            )}
            <label className="flex-1 min-w-[200px]">
              <span className="block text-[12px] text-gray-500 mb-1">ডিজাইনের নাম</span>
              <input
                type="text"
                value={title}
                maxLength={40}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-[8px] border border-gray-300 px-3 py-2 text-[14px]"
              />
            </label>
          </div>

          {!previewUrl ? (
            <div className="mt-6 flex h-[220px] items-center justify-center rounded-[10px] border-2 border-dashed border-gray-300 bg-gray-50">
              <p className="text-[14px] text-gray-500">ডিজাইনের ছবি বাছুন</p>
            </div>
          ) : (
            <div className="mt-5 lg:flex lg:items-start lg:gap-6">
              <style>{`.afm-print-sim .${PAPER_ONLY_CLASS}{display:none !important}`}</style>

              {/* ---------------------------- বাঁ পাশ — প্রিভিউ */}
              <div className="lg:shrink-0 lg:sticky lg:top-0">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px] font-bold text-gray-700">
                    {simPrint ? 'যা ছাপা হবে' : 'প্রিভিউ — ছাপাতেও হুবহু এমনই আসবে'}
                  </p>
                  {design.overlayPrint ? (
                    <div className="flex overflow-hidden rounded-[7px] border border-gray-300">
                      {[
                        { on: false, label: 'ডিজাইনসহ' },
                        { on: true, label: 'যা ছাপা হবে' },
                      ].map((opt) => (
                        <button
                          key={String(opt.on)}
                          type="button"
                          onClick={() => setSimPrint(opt.on)}
                          className={`px-3 py-1 text-[12px] font-medium transition ${
                            simPrint === opt.on ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div
                  className={`mx-auto overflow-hidden rounded-[4px] border border-gray-300 shadow-sm ${
                    design.overlayPrint && simPrint ? 'afm-print-sim' : ''
                  }`}
                  style={{ width: 400 }}
                >
                  <ScaledBox width={400}>
                    <AdmissionFormPage
                      template={template}
                      student={DEMO_STUDENT}
                      report={report}
                      institution={institution}
                      logoSrc={logoSrc}
                      residentials={residentials}
                      setup={setup}
                    />
                  </ScaledBox>
                </div>
                <p className="mt-2 text-center text-[12px] text-gray-500">
                  লেখা পাতার চেয়ে বড় হলে নিজে থেকেই ছোট হয়ে এক পাতায় আঁটবে।
                </p>
              </div>

              {/* ---------------------------- ডান পাশ — ঘর ঠিক করা */}
              <div className="mt-5 lg:mt-0 lg:flex-1 lg:min-w-0 space-y-4">
                <Toggle
                  tone="indigo"
                  checked={design.showHeader}
                  onChange={(v) => setKey('showHeader', v)}
                  title="প্রতিষ্ঠানের নাম, ঠিকানা ও লোগো অ্যাপ লিখবে"
                  note="আপনার ডিজাইনে আগে থেকেই প্রতিষ্ঠানের নাম/লোগো থাকলে টিক তুলে দিন — তখন শুধু ফরমের লেখাগুলো বসবে।"
                />

                <Toggle
                  checked={design.overlayPrint}
                  onChange={(v) => {
                    setKey('overlayPrint', v);
                    if (!v) setSimPrint(false);
                  }}
                  title="ছাপা কাগজের উপর ছাপা"
                  note="প্রেস থেকে ডিজাইন ছাপানো কাগজ প্রিন্টারে দিলে এটা চালু করুন। তখন ডিজাইনের ছবিটা ছাপা হবে না — শুধু লেখাগুলো বসবে।"
                />

                <div className="rounded-[10px] border border-gray-200 bg-gray-50/70 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-bold text-gray-800">লেখার জায়গা ঠিক করুন</p>
                    <button
                      type="button"
                      onClick={() =>
                        setDesign((d) => ({
                          ...d,
                          marginTop: DEFAULT_DESIGN.marginTop,
                          marginBottom: DEFAULT_DESIGN.marginBottom,
                          marginX: DEFAULT_DESIGN.marginX,
                        }))
                      }
                      className="rounded-[6px] border border-gray-300 bg-white px-3 py-1 text-[12px] text-gray-600 hover:bg-gray-100"
                    >
                      ⟲ আগের মতো
                    </button>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-gray-500">
                    স্লাইডার নাড়ালে বাঁ পাশের প্রিভিউতে সাথে সাথেই দেখা যাবে।
                  </p>
                  <div className="mt-1 divide-y divide-gray-200">
                    {SLIDERS.map((s) => (
                      <SliderRow
                        key={s.key}
                        label={s.label}
                        hint={s.hint}
                        value={design[s.key]}
                        min={DESIGN_LIMITS[s.key][0]}
                        max={DESIGN_LIMITS[s.key][1]}
                        onChange={(v) => setKey(s.key, v)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------ ফুটার */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => onClose?.()}
            className="rounded-[8px] border border-gray-300 bg-white px-5 py-2 text-[14px] text-gray-700 hover:bg-gray-100 disabled:opacity-60"
          >
            বাতিল
          </button>
          <button
            type="button"
            disabled={(!editing && !file) || busy}
            onClick={handleSubmit}
            className="rounded-[8px] bg-blue-600 px-6 py-2 text-[14px] font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? (editing ? 'সংরক্ষণ হচ্ছে...' : 'আপলোড হচ্ছে...') : editing ? 'সংরক্ষণ করুন' : 'আপলোড করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdmissionTemplateUpload;
