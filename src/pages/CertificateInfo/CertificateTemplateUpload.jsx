import { useEffect, useMemo, useRef, useState } from 'react';

import { ScaledCertificate } from './CertificateFace';
import {
  CERT_PAPER_ORDER,
  CERT_PAPERS,
  OFFSET_KEYS,
  OFFSET_LIMIT,
  OVERLAY_KEY,
  ZERO_OFFSETS,
  buildAssetUrl,
  buildUploadedTemplate,
  checkUploadFile,
  formatBytes,
  formatSize,
  getCertDir,
  getCertUI,
  getDemoRow,
  getOffsetLabel,
  getUploadSpec,
  getUploadUI,
  sanitizeDesign,
  uploadErrorText,
} from '../../Data/certificateConfig';

/** একটা ঘরের উপর-নিচ: বোতাম (১px), স্লাইডার আর সংখ্যা */
const ZoneRow = ({ label, value, onChange, t }) => {
  const v = Number(value) || 0;
  const btn =
    'h-7 w-7 shrink-0 rounded-md border border-gray-300 bg-white text-[14px] leading-none text-gray-600 hover:bg-gray-100';
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-gray-700">{label}</span>
        <span className={`text-[12px] tabular-nums ${v === 0 ? 'text-gray-400' : 'font-bold text-indigo-700'}`}>
          {t('offsetHint')(v)}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2" dir="ltr">
        <button type="button" className={btn} title={t('up')} onClick={() => onChange(v - 1)}>↑</button>
        <input
          type="range"
          min={-OFFSET_LIMIT}
          max={OFFSET_LIMIT}
          step={1}
          value={v}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-indigo-600"
        />
        <button type="button" className={btn} title={t('down')} onClick={() => onChange(v + 1)}>↓</button>
        <input
          type="number"
          min={-OFFSET_LIMIT}
          max={OFFSET_LIMIT}
          value={v}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-14 shrink-0 rounded-md border border-gray-300 px-1.5 py-1 text-center text-[13px] tabular-nums"
        />
      </div>
    </div>
  );
};

/**
 * নিজের সার্টিফিকেট ডিজাইন — নতুন আপলোড বা জমা ডিজাইনের ঘর ঠিক করা।
 *
 *   ১) কাগজ বাছা (নতুন আপলোডে) → ছবির অনুপাত সেই কাগজের মতো হতে হয়
 *   ২) ছবি বাছা → ধরণ, আকার, অনুপাত যাচাই; না মিললে নেওয়াই হয় না
 *   ৩) প্রিভিউ → আসল CertificateFace এ আঁকা, ছাপাতেও হুবহু তাই
 *   ৪) চারটি ঘর উপর-নিচ + "ছাপা কাগজের উপর ছাপা"
 *
 * `record` দিলে সম্পাদনার মোড — ছবি বদলায় না, শুধু ঘরগুলো সংরক্ষণ হয়।
 */
const CertificateTemplateUpload = ({
  open,
  paperId: initialPaper = 'A4P',
  lang = 'bn',
  setup,
  inst,
  apiUrl,
  record = null,
  onClose,
  onUpload, // async (FormData) => void
  onSaveDesign, // async (id, design) => void
}) => {
  const t = (key) => getUploadUI(key, lang);
  const dir = getCertDir(lang);
  const editing = Boolean(record?.id);

  const inputRef = useRef(null);
  const urlRef = useRef('');

  const [paperId, setPaperId] = useState(initialPaper);
  const [file, setFile] = useState(null);
  const [imgUrl, setImgUrl] = useState('');
  const [imgSize, setImgSize] = useState(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [offsets, setOffsets] = useState(ZERO_OFFSETS);
  const [overlay, setOverlay] = useState(false);
  const [simPrint, setSimPrint] = useState(false);

  // বন্ধ হলে সব মুছি — পরেরবার খুললে আগের ছবি পড়ে থাকে না
  useEffect(() => {
    if (open) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    setFile(null);
    setImgUrl('');
    setImgSize(null);
    setTitle('');
    setError('');
    setBusy(false);
    setOffsets(ZERO_OFFSETS);
    setOverlay(false);
    setSimPrint(false);
  }, [open]);

  // খোলার সময়: নতুন আপলোডে চালু কাগজ, সম্পাদনায় রেকর্ডের মান —
  // রেন্ডারের সময়েই বসাই, যাতে প্রথম ফ্রেমে শূন্য দেখিয়ে লাফ না দেয়
  const [loadedKey, setLoadedKey] = useState(null);
  const openKey = open ? (editing ? `e_${record.id}` : `n_${initialPaper}`) : null;
  if (openKey && loadedKey !== openKey) {
    setLoadedKey(openKey);
    if (editing) {
      const d = sanitizeDesign(record.design || {});
      setPaperId(record.paper || initialPaper);
      setOffsets({
        headerOffsetY: d.headerOffsetY,
        titleOffsetY: d.titleOffsetY,
        bodyOffsetY: d.bodyOffsetY,
        signOffsetY: d.signOffsetY,
      });
      setOverlay(d[OVERLAY_KEY]);
      setTitle(record.title || '');
    } else {
      setPaperId(initialPaper);
    }
  }
  if (!open && loadedKey !== null) setLoadedKey(null);

  // Esc = বন্ধ (আপলোড চলাকালীন নয়)
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  const spec = getUploadSpec(paperId);
  const previewUrl = imgUrl || (editing ? buildAssetUrl(record.file, apiUrl) : '');

  const pickFile = (picked, forPaper = paperId) => {
    setError('');
    if (!picked) return;
    const url = URL.createObjectURL(picked);
    const img = new Image();
    img.onload = () => {
      const size = { w: img.naturalWidth, h: img.naturalHeight };
      const res = checkUploadFile(picked, size, forPaper);
      if (!res.ok) {
        URL.revokeObjectURL(url);
        setError(uploadErrorText(res.code, forPaper, lang, size));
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
      setError(uploadErrorText('unreadable', forPaper, lang));
      if (inputRef.current) inputRef.current.value = '';
    };
    img.src = url;
  };

  // কাগজ বদলালে আগের ছবিটা আর মেলে না — মুছে দিই
  const changePaper = (id) => {
    if (id === paperId) return;
    setPaperId(id);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    setFile(null);
    setImgUrl('');
    setImgSize(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const template = useMemo(
    () =>
      buildUploadedTemplate(
        { id: 'preview', paper: paperId, title: title || 'preview', design: { ...offsets, [OVERLAY_KEY]: overlay } },
        { image: previewUrl },
        apiUrl
      ),
    [paperId, title, previewUrl, offsets, overlay, apiUrl]
  );

  const demoRow = useMemo(() => getDemoRow(lang), [lang]);

  const handleSubmit = async () => {
    const design = sanitizeDesign({ ...offsets, [OVERLAY_KEY]: overlay });
    setBusy(true);
    setError('');
    try {
      if (editing) {
        await onSaveDesign?.(record.id, design);
      } else {
        if (!file) {
          setError(t('errNoFile'));
          setBusy(false);
          return;
        }
        const form = new FormData();
        form.append('file', file);
        form.append('paper', paperId);
        form.append('title', title.trim().slice(0, 40));
        form.append('design', JSON.stringify(design));
        await onUpload?.(form);
      }
      onClose?.();
    } catch (err) {
      setError(err?.data?.error || err?.message || t('errUpload'));
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  const previewW = paperId === 'A4P' ? 380 : 520;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/60 p-4 hidden_in_print"
      onClick={() => !busy && onClose?.()}
    >
      <div
        className="my-6 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        dir={dir}
        onClick={(e) => e.stopPropagation()}
      >
        {/* হেডার */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
          <h3 className="text-[18px] font-bold">
            {editing ? t('editTitle') : t('uploadTitle')}{' '}
            <span className="text-gray-400">({CERT_PAPERS[paperId]?.label?.[lang] || paperId})</span>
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

        <div className="overflow-y-auto px-4 py-5 sm:px-6">
          {editing ? null : (
            <>
              {/* কাগজ */}
              <div className="mb-3 flex flex-wrap items-center gap-2" dir="ltr">
                {CERT_PAPER_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => changePaper(id)}
                    className={`rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition ${paperId === id
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    {CERT_PAPERS[id].label[lang] || id}
                  </button>
                ))}
              </div>

              {/* মাপের নিয়ম — ছবি বাছার আগেই */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3">
                <p className="text-[14px] font-bold text-indigo-900">{t('sizeRule')}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-indigo-900/80">
                  {t('sizeRuleText')(formatSize(spec.width, spec.height, lang), formatBytes(spec.maxBytes, lang))}
                </p>
                {imgSize ? (
                  <p className="mt-1.5 text-[13px] font-bold text-green-700">
                    ✓ {t('yourSize')}: {formatSize(imgSize.w, imgSize.h, lang)}
                  </p>
                ) : null}
              </div>
            </>
          )}

          {error ? (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-[13px] font-medium text-red-700">
              {error}
            </p>
          ) : null}

          {editing ? null : (
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-lg border-2 border-indigo-500 bg-white px-5 py-2 text-[14px] font-bold text-indigo-700 transition hover:bg-indigo-50"
              >
                {previewUrl ? t('changeFile') : t('pickFile')}
              </button>
              <label className="min-w-[200px] flex-1">
                <span className="mb-1 block text-[12px] text-gray-500">{t('designName')}</span>
                <input
                  type="text"
                  value={title}
                  maxLength={40}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-[14px]"
                />
              </label>
            </div>
          )}

          {!previewUrl ? (
            <div className="mt-6 flex h-[220px] items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50">
              <p className="text-[14px] text-gray-500">{t('pickFile')}</p>
            </div>
          ) : (
            <div className="mt-5 lg:flex lg:items-start lg:gap-6">
              <style>{'.cert-print-sim .cert-paper-only{visibility:hidden !important}'}</style>

              {/* বাঁ — প্রিভিউ (স্লাইডার নাড়ালেও জায়গায় থাকে) */}
              <div className="lg:sticky lg:top-0 lg:shrink-0">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px] font-bold text-gray-700">
                    {simPrint ? getCertUI('previewPrint', lang) : t('preview')}
                  </p>
                  {overlay ? (
                    <div className="flex overflow-hidden rounded-md border border-gray-300">
                      {[false, true].map((on) => (
                        <button
                          key={String(on)}
                          type="button"
                          onClick={() => setSimPrint(on)}
                          className={`px-3 py-1 text-[12px] font-medium ${simPrint === on ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                          {getCertUI(on ? 'previewPrint' : 'previewDesign', lang)}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className={`mx-auto rounded border border-gray-300 shadow-sm ${overlay && simPrint ? 'cert-print-sim' : ''}`}>
                  <ScaledCertificate
                    width={previewW}
                    template={template}
                    paperId={paperId}
                    lang={lang}
                    row={demoRow}
                    setup={setup}
                    inst={inst}
                  />
                </div>
                <p className="mt-2 text-center text-[12px] text-gray-500">{t('previewNote')}</p>
              </div>

              {/* ডান — ছাপা কাগজ + ঘর সরানো */}
              <div className="mt-5 lg:mt-0 lg:min-w-0 lg:flex-1">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={overlay}
                    onChange={(e) => {
                      setOverlay(e.target.checked);
                      if (!e.target.checked) setSimPrint(false);
                    }}
                    className="mt-[3px] h-4 w-4 shrink-0 cursor-pointer accent-amber-600"
                  />
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold text-amber-900">{t('overlayTitle')}</span>
                    <span className="mt-0.5 block text-[13px] font-medium text-amber-900/90">{t('overlayLabel')}</span>
                    <span className="mt-1 block text-[12px] leading-relaxed text-amber-900/70">{t('overlayNote')}</span>
                  </span>
                </label>

                <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-bold text-gray-800">{getUploadUI('editTitle', lang)}</p>
                    <button
                      type="button"
                      disabled={OFFSET_KEYS.every((k) => !offsets[k])}
                      onClick={() => setOffsets(ZERO_OFFSETS)}
                      className="rounded-md border border-gray-300 bg-white px-3 py-1 text-[12px] text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ⟲ {t('resetAll')}
                    </button>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{t('adjustNote')}</p>
                  <div className="mt-2 divide-y divide-gray-200">
                    {OFFSET_KEYS.map((key) => (
                      <ZoneRow
                        key={key}
                        t={t}
                        label={getOffsetLabel(key, lang)}
                        value={offsets[key]}
                        onChange={(v) =>
                          setOffsets((prev) => ({
                            ...prev,
                            [key]: Math.max(-OFFSET_LIMIT, Math.min(OFFSET_LIMIT, Math.round(Number(v) || 0))),
                          }))
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ফুটার */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => onClose?.()}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-[14px] text-gray-700 hover:bg-gray-100 disabled:opacity-60"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            disabled={(!editing && !file) || busy}
            onClick={handleSubmit}
            className="rounded-lg bg-indigo-600 px-6 py-2 text-[14px] font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {editing ? (busy ? t('saving') : t('save')) : busy ? t('uploading') : t('upload')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplateUpload;