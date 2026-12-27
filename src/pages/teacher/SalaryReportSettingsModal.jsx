// src/view/salaryReports/SalaryReportSettingsModal.jsx
// প্রতিটা রিপোর্টের কাগজের সেটিংস — ExamReportList এর মডালের মতো
// "এবার দেখান" = শুধু এই সেশনে, "সংরক্ষণ" = localStorage এ (পরের বারও থাকবে)
import { useEffect, useState } from 'react';
import {
  FONT_MAX,
  FONT_MIN,
  ORIENTATIONS,
  PAPERS,
  clamp,
  resetReportSettings,
  saveReportSettings,
  toBn,
} from '../../Data/salaryReportConfig';

const inputCls =
  'w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600';
const labelCls = 'block text-xs font-medium text-slate-600 mb-1';
const stepBtn =
  'h-10 w-10 shrink-0 rounded-lg border border-slate-300 bg-white text-lg font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed';

const Check = ({ checked, onChange, children }) => (
  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 cursor-pointer hover:bg-slate-50">
    <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-violet-600" />
    {children}
  </label>
);

// মডালে মান ঠিকঠাক সীমার মধ্যে রাখা
const tidy = (s) => ({
  ...s,
  fontSize: clamp(s.fontSize, FONT_MIN, FONT_MAX),
  marginMm: clamp(s.marginMm, 0, 30),
  attendanceCols: clamp(s.attendanceCols, 1, 4),
  attendanceDays: clamp(s.attendanceDays, 1, 31),
});

// picker: কোন কাগজের সেটিংস তা বাছার বোতাম (কাগজ খোলা না থাকলে "শুধু এবার" এর মানে নেই, তাই তখন লুকানো)
const SalaryReportSettingsModal = ({ open, onClose, report, settings, onApply, picker }) => {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);

  // মডাল খুললেই বর্তমান সেটিংস থেকে শুরু
  useEffect(() => {
    if (open) {
      setDraft(settings);
      setSaved(false);
    }
  }, [open, settings]);

  // Esc চাপলে বন্ধ
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !report) return null;

  const id = report.id;
  const change = (patch) => {
    setDraft((p) => ({ ...p, ...patch }));
    setSaved(false);
  };
  const fontSize = clamp(draft.fontSize, FONT_MIN, FONT_MAX);

  const handleApply = () => {
    onApply(tidy(draft));
    onClose();
  };
  const handleSave = () => {
    const next = tidy(draft);
    saveReportSettings(id, next);
    onApply(next);
    setSaved(true);
    onClose();
  };
  const handleReset = () => {
    const fresh = resetReportSettings(id);
    setDraft(fresh);
    onApply(fresh);
  };

  return (
    <div className="print:hidden fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/50 p-4" onMouseDown={onClose}>
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* হেডার */}
        <div className="sticky top-0 z-10 flex items-center gap-3 rounded-t-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 text-white">
          <div className="min-w-0">
            <h3 className="text-base font-bold">কাগজের সেটিংস</h3>
            <p className="truncate text-xs text-white/80">{report.name}</p>
          </div>
          <button type="button" onClick={onClose} className="ml-auto h-9 w-9 rounded-xl bg-white/15 text-xl leading-none hover:bg-white/25" title="বন্ধ">
            ×
          </button>
        </div>

        <div className="space-y-5 p-5">
          {picker}
          {/* সাধারণ */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelCls}>কাগজের মাপ</label>
              <select value={draft.paper} onChange={(e) => change({ paper: e.target.value })} className={inputCls}>
                {PAPERS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>দিক</label>
              <select value={draft.orientation} onChange={(e) => change({ orientation: e.target.value })} className={inputCls}>
                {ORIENTATIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>লেখার মাপ ({toBn(fontSize)} px)</label>
              <div className="flex items-center gap-2">
                <button type="button" className={stepBtn} disabled={fontSize <= FONT_MIN} onClick={() => change({ fontSize: fontSize - 1 })}>−</button>
                <input
                  type="range"
                  min={FONT_MIN}
                  max={FONT_MAX}
                  value={fontSize}
                  onChange={(e) => change({ fontSize: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
                <button type="button" className={stepBtn} disabled={fontSize >= FONT_MAX} onClick={() => change({ fontSize: fontSize + 1 })}>+</button>
              </div>
            </div>

            <div>
              <label className={labelCls}>কাগজের ধার (মিমি)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={draft.marginMm}
                onChange={(e) => change({ marginMm: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelCls}>শিরোনাম (ফাঁকা রাখলে আসল নাম)</label>
              <input
                type="text"
                value={draft.title ?? ''}
                placeholder={report.title}
                onChange={(e) => change({ title: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Check checked={draft.showLogo} onChange={(v) => change({ showLogo: v })}>লোগো দেখান</Check>
            <Check checked={draft.showWatermark} onChange={(v) => change({ showWatermark: v })}>জলছাপ (প্রিন্টে)</Check>
          </div>

          {/* রিপোর্ট ভেদে আলাদা অপশন */}
          {[1, 2].includes(id) && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3">
              <p className="mb-2 text-xs font-semibold text-violet-700">বেতনশীটের অপশন</p>
              <div className="flex flex-wrap gap-2">
                <Check checked={draft.carryDue} onChange={(v) => change({ carryDue: v })}>
                  আগের মাসের বাকি "বকেয়া প্রাপ্য" তে যোগ করুন
                </Check>
                <Check checked={draft.hideZeroHeads} onChange={(v) => change({ hideZeroHeads: v })}>
                  যে খাতে টাকা নেই সেই কলাম লুকান
                </Check>
              </div>
            </div>
          )}

          {['slip', 'teacher-gatepass', 'teacher-leave'].includes(id) && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3">
              <p className="mb-2 text-xs font-semibold text-violet-700">কপির অপশন</p>
              <label className={labelCls}>প্রতি পাতায় কপি</label>
              <select value={Number(draft.slipCopies ?? 2)} onChange={(e) => change({ slipCopies: Number(e.target.value) })} className={inputCls}>
                <option value={2}>২ কপি — শিক্ষকের কপি + অফিস কপি (A4 এর অর্ধেকে)</option>
                <option value={1}>১ কপি (A5 কাগজের জন্য ভালো)</option>
              </select>
            </div>
          )}

          {id === 4 && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3">
              <p className="mb-2 text-xs font-semibold text-violet-700">তালিকার অপশন</p>
              <Check checked={draft.showPhoto !== false} onChange={(v) => change({ showPhoto: v })}>ছবির কলাম দেখান</Check>
            </div>
          )}

          {id === 7 && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-violet-200 bg-violet-50/50 p-3 md:grid-cols-2">
              <div>
                <label className={labelCls}>এক পাতায় কয়জন উস্তাদ</label>
                <select value={draft.attendanceCols} onChange={(e) => change({ attendanceCols: Number(e.target.value) })} className={inputCls}>
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{toBn(n)} জন</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>দিনের সারি</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={draft.attendanceDays}
                  onChange={(e) => change({ attendanceDays: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          )}
        </div>

        {/* ফুটার */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">
          {saved && <span className="mr-auto text-xs font-medium text-emerald-700">সংরক্ষিত হয়েছে</span>}
          <button type="button" onClick={handleReset} className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
            আগের অবস্থায় ফেরান
          </button>
          {!picker && (
            <button type="button" onClick={handleApply} className="h-10 rounded-lg border border-violet-300 bg-violet-50 px-4 text-sm font-medium text-violet-700 hover:bg-violet-100">
              শুধু এবার দেখান
            </button>
          )}
          <button type="button" onClick={handleSave} className="h-10 rounded-lg bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-700">
            এই রিপোর্টের জন্য সংরক্ষণ
          </button>
        </div>
      </div>
    </div>
  );
};

export default SalaryReportSettingsModal;
