import { useEffect, useRef } from 'react';

import { AdmissionFormPage, ScaledBox } from './AdmissionFormSheet';
import { DEMO_STUDENT, UPLOAD_SPEC, formatBytes, formatSize } from '../../Data/admissionFormTemplateConfig';

/** ডিজাইনের ছোট ছবি — আসল ফরম কম্পোনেন্টই, নমুনা তথ্য দিয়ে */
export const TemplateThumb = ({ template, preview, width }) => (
  <ScaledBox width={width}>
    <AdmissionFormPage
      template={template}
      student={DEMO_STUDENT}
      report={preview.report}
      institution={preview.institution}
      logoSrc={preview.logoSrc}
      residentials={preview.residentials}
    />
  </ScaledBox>
);

const EditIcon = () => (
  <svg className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
  </svg>
);

const CheckIcon = () => (
  <svg className="h-[13px] w-[13px]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const THUMB_W = 96;

/* ---------------------------------------------------------------------------
   ডিজাইনের সারি — কোনো ট্যাব নেই, সব এক সারিতে:
   [+ নিজের ডিজাইন] → আপনার আপলোড করা ডিজাইন → তৈরি ডিজাইন।
   আপলোড করা ডিজাইনের কার্ডেই ✎ (ঘর ঠিক করা) আর × (মুছে ফেলা)।
--------------------------------------------------------------------------- */
export const DesignRow = ({ templates, activeId, onPick, onUpload, onEdit, onDelete, preview }) => {
  const trackRef = useRef(null);
  const scrollBy = (step) => trackRef.current?.scrollBy({ left: step * 360, behavior: 'smooth' });
  const arrow =
    'absolute top-[76px] z-10 hidden sm:flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-[20px] leading-none text-gray-600 shadow-md hover:bg-gray-50 transition';

  return (
    <div className="relative sm:px-10">
      <button type="button" className={`${arrow} left-0`} onClick={() => scrollBy(-1)} aria-label="আগের">
        ‹
      </button>

      <div ref={trackRef} className="flex items-start gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1">
        {/* ---- নিজের ডিজাইন আপলোড */}
        <button
          type="button"
          onClick={onUpload}
          className="group flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 px-2 text-center transition hover:border-indigo-500 hover:bg-indigo-50"
          style={{ width: THUMB_W + 16, height: Math.round((THUMB_W * 1122) / 793) + 12 }}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-[22px] leading-none text-white shadow transition group-hover:scale-110">
            +
          </span>
          <span className="text-[13px] font-bold leading-tight text-indigo-700">নিজের ডিজাইন</span>
          <span className="text-[11px] leading-tight text-gray-500">A4 ছবি আপলোড</span>
        </button>

        {templates.map((tpl) => {
          const on = String(activeId) === String(tpl.id);
          return (
            <div key={tpl.id} className="relative shrink-0" style={{ width: THUMB_W + 16 }}>
              <button
                type="button"
                onClick={() => onPick(tpl)}
                title={tpl.title}
                className={`w-full rounded-xl border-2 bg-white p-1.5 transition ${
                  on ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="relative overflow-hidden rounded-lg border border-gray-100">
                  <TemplateThumb template={tpl} preview={preview} width={THUMB_W} />
                  {tpl.uploaded ? (
                    <span className="absolute bottom-1 left-1 rounded-full bg-indigo-600 px-1.5 py-[1px] text-[10px] font-semibold text-white">
                      আপনার
                    </span>
                  ) : null}
                </div>
                <p className={`mt-1 truncate text-center text-[12px] ${on ? 'font-bold text-indigo-700' : 'font-medium text-gray-700'}`}>
                  {tpl.title}
                </p>
              </button>

              {on ? (
                <span className="pointer-events-none absolute left-0 top-0 flex h-6 w-6 -translate-x-1/3 -translate-y-1/3 items-center justify-center rounded-full bg-indigo-600 text-white shadow">
                  <CheckIcon />
                </span>
              ) : null}

              {tpl.uploaded ? (
                <div className="absolute right-2.5 top-2.5 flex flex-col gap-1">
                  <button
                    type="button"
                    title="ঘর ঠিক করুন"
                    onClick={() => onEdit(tpl)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-indigo-600 shadow hover:bg-indigo-600 hover:text-white transition"
                  >
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    title="মুছুন"
                    onClick={() => onDelete(tpl)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-[16px] leading-none text-red-600 shadow hover:bg-red-600 hover:text-white transition"
                  >
                    ×
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <button type="button" className={`${arrow} right-0`} onClick={() => scrollBy(1)} aria-label="পরের">
        ›
      </button>
    </div>
  );
};

/* ---------------------------------------------------------------------------
   সব ডিজাইনের পপআপ — বড় থাম্বনেইল, আপলোডের কার্ড, নিজের ডিজাইনে
   সম্পাদনা (✎) ও মুছে ফেলা (×)
--------------------------------------------------------------------------- */
export const TemplateGalleryModal = ({
  open,
  onClose,
  templates,
  activeId,
  onPick,
  onUpload,
  onEdit,
  onDelete,
  preview,
  disableEsc,
}) => {
  useEffect(() => {
    if (!open || disableEsc) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, disableEsc, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center bg-black/50 p-4 overflow-y-auto print:hidden"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl w-full max-w-5xl my-6 flex flex-col max-h-[90vh] overflow-hidden shadow-2xl font-SolaimanLipi"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h3 className="text-[18px] font-bold">ভর্তি ফরমের ডিজাইন বাছাই</h3>
          <button
            type="button"
            className="text-[26px] leading-none text-gray-500 hover:text-gray-800"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto px-4 sm:px-6 py-5">
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            <button
              type="button"
              onClick={onUpload}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-3 text-center transition hover:border-indigo-500 hover:bg-indigo-50"
              style={{ minHeight: 240 }}
            >
              <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-indigo-600 text-[24px] leading-none text-white shadow-md">
                +
              </span>
              <span className="text-[14px] font-bold text-indigo-700">নিজের ডিজাইন আপলোড</span>
              <span className="text-[11px] leading-snug text-gray-600 font-medium">
                A4 · যেমন {formatSize(UPLOAD_SPEC.suggestW, UPLOAD_SPEC.suggestH)} px
                <br />
                {formatBytes(UPLOAD_SPEC.maxBytes)} · PNG/JPG
              </span>
            </button>

            {templates.map((tpl) => {
              const on = String(activeId) === String(tpl.id);
              return (
                <div key={tpl.id} className="relative min-w-0">
                  <button
                    type="button"
                    onClick={() => onPick(tpl)}
                    className={`w-full rounded-xl border-2 p-2 transition min-w-0 ${
                      on ? 'border-indigo-600 shadow-lg bg-indigo-50/20' : 'border-gray-200 hover:border-indigo-300 bg-white'
                    }`}
                  >
                    <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
                      <TemplateThumb template={tpl} preview={preview} />
                    </div>
                    <p className="mt-2 text-center text-[14px] font-semibold text-gray-800 truncate">{tpl.title}</p>
                    {tpl.uploaded ? (
                      <p className="text-center text-[11px] font-medium text-indigo-600">
                        আপলোড করা{tpl.overlay ? ' · ছাপা কাগজে' : ''}
                      </p>
                    ) : null}
                  </button>

                  {tpl.uploaded ? (
                    <>
                      <button
                        type="button"
                        title="মুছুন"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(tpl);
                        }}
                        className="absolute right-1 top-1 flex h-[28px] w-[28px] items-center justify-center rounded-full bg-white/90 text-[18px] leading-none text-red-600 shadow hover:bg-red-600 hover:text-white transition"
                      >
                        ×
                      </button>
                      <button
                        type="button"
                        title="ঘর ঠিক করুন"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(tpl);
                        }}
                        className="absolute left-1 top-1 flex h-[28px] w-[28px] items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow hover:bg-indigo-600 hover:text-white transition"
                      >
                        <EditIcon />
                      </button>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
