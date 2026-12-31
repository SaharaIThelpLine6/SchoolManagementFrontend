import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { FiCheck, FiCopy, FiFileText, FiGrid, FiImage, FiList, FiMove, FiPrinter, FiSave, FiTrash2 } from 'react-icons/fi';
import { MdQrCode2 } from 'react-icons/md';
import ModalHeader from '../PermissionManage/ModalHeader';
import { permissionsDataList } from '../../Data/permissions';
import { usePermission } from '../../hooks/usePermission';
import { CARD_COLORS } from '../TeacherIdCard/IdCardTemplates';
import { useAddReportTemplateMutation, useUpdateReportTemplateMutation, useUploadCardImageMutation } from '../../features/reports/reportQuerySlice';
import StudentCard, { Scaled } from './StudentCard';
import { PRINT_LAYOUTS } from './CardPrint';
import { CUSTOM_PARTS, DESIGNS, QR_KINDS, QR_SIZES, bn, colorsOf, fieldMax, isPlaced, kindOf, makeOptions, partsFrom, pickBackground, storeBackgrounds } from './cardOptions';

const input =
  'mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[14px] font-normal text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const label = 'block text-[13px] font-semibold text-gray-600';
const SIDES = [
  { id: 'front', name: 'সামনের দিক' },
  { id: 'back', name: 'পেছনের দিক' },
];

const Heading = ({ children }) => <h4 className="mb-2 text-[14px] font-bold text-gray-800">{children}</h4>;
Heading.propTypes = { children: PropTypes.node };

/** একটার মধ্যে একটা বাছাইয়ের বোতাম */
const Choice = ({ on, onClick, name, note, disabled }) => (
  <button
    type="button"
    aria-pressed={on}
    disabled={disabled}
    onClick={onClick}
    className={`rounded-lg border-2 px-3 py-2 text-left transition disabled:opacity-40 ${on ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'}`}
  >
    <span className={`block text-[14px] font-bold ${on ? 'text-indigo-700' : 'text-gray-700'}`}>{name}</span>
    {note && <span className="block text-[12px] leading-snug text-gray-500">{note}</span>}
  </button>
);
Choice.propTypes = { on: PropTypes.bool, onClick: PropTypes.func, name: PropTypes.string, note: PropTypes.string, disabled: PropTypes.bool };

const Switch = ({ on, onChange, children }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onChange(!on)}
    className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-left text-[14px] text-gray-800"
  >
    {children}
    <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? 'bg-indigo-600' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
    </span>
  </button>
);
Switch.propTypes = { on: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired, children: PropTypes.node };

const Slider = ({ name, value, min, max, step = 0.5, onChange }) => (
  <label className="grid grid-cols-[88px_1fr_52px] items-center gap-2 text-[13px] text-gray-600">
    {name}
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-indigo-600" />
    <span className="text-right text-gray-800">{bn(value)} মিমি</span>
  </label>
);
Slider.propTypes = {
  name: PropTypes.string, value: PropTypes.number, min: PropTypes.number, max: PropTypes.number, step: PropTypes.number, onChange: PropTypes.func,
};

const designsFor = (kind) =>
  DESIGNS.map((d) => ({ ...d, options: kindOf(kind).ready.find((t) => t.options.design === d.id)?.options ?? makeOptions({ design: d.id }, kind) }));

/** ডিজাইনের ছোট ছবির তালিকা */
const DesignGrid = memo(({ kind, value, onPick, inst, schoolCode }) => (
  <div className="flex flex-wrap gap-2.5">
    {designsFor(kind).map((d) => (
      <button
        key={d.id}
        type="button"
        aria-pressed={value === d.id}
        onClick={() => onPick(d.id, d.options)}
        className={`flex w-[92px] flex-col items-center gap-1.5 rounded-xl border-2 p-1.5 transition ${value === d.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300 hover:shadow'}`}
      >
        <Scaled scale={0.35}>
          <StudentCard side="front" student={kindOf(kind).sample} inst={inst} options={d.options} schoolCode={schoolCode} />
        </Scaled>
        <span className={`text-center text-[12.5px] font-bold leading-tight ${value === d.id ? 'text-indigo-700' : 'text-gray-700'}`}>{d.name}</span>
      </button>
    ))}
  </div>
));
DesignGrid.displayName = 'DesignGrid';
DesignGrid.propTypes = { kind: PropTypes.string, value: PropTypes.string, onPick: PropTypes.func, inst: PropTypes.object, schoolCode: PropTypes.string };

/** টেমপ্লেট তৈরি ও বদলানোর modal; onUse(template) = এই টেমপ্লেট দিয়ে কার্ড হবে */
const TemplateModal = ({ template, student, inst, schoolCode, onUse, onDelete, onClose }) => {
  const [draft, setDraft] = useState(template.options);
  const [name, setName] = useState(template.TemplateID || template.isNew ? template.name : '');
  const [tab, setTab] = useState('design');
  const [part, setPart] = useState({ side: 'front', id: 'name' });
  const [add, { isLoading: adding }] = useAddReportTemplateMutation();
  const [update, { isLoading: updating }] = useUpdateReportTemplateMutation();
  const [uploadImage, { isLoading: uploading }] = useUploadCardImageMutation();
  const saving = adding || updating || uploading;
  const nameRef = useRef(null);

  const kind = kindOf(draft.kind);
  const { hasPermission } = usePermission();
  const permissionId = draft.kind === 'teacher' ? permissionsDataList.teacher_id_card : permissionsDataList.student_id_card;
  const canInsert = hasPermission(permissionId, 'insert');
  const canSave = template.TemplateID ? hasPermission(permissionId, 'edit') : canInsert;
  const custom = draft.design === 'custom';
  const placed = isPlaced(draft.design);
  /* নতুন ডিজাইনে সেই ডিজাইনের রং ও সাজ আসে; লেখা, তথ্য ও QR আগের মতোই থাকে */
  const pickDesign = useRef((design, options) =>
    setDraft((d) => (d.design === design ? d : { ...d, design, color: isPlaced(design) ? options.color : d.color, parts: partsFrom(design) }))
  ).current;
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const setIn = (group, key, value) => setDraft((d) => ({ ...d, [group]: { ...d[group], [key]: value } }));
  const setPartValue = (side, id, change) =>
    setDraft((d) => ({
      ...d,
      parts: { ...d.parts, [side]: { ...d.parts[side], [id]: { ...d.parts[side][id], ...change } } },
    }));

  const dirty = JSON.stringify(draft) !== JSON.stringify(template.options);
  const close = async () => {
    if (saving) return;
    if (dirty) {
      const { isConfirmed } = await Swal.fire({
        icon: 'question',
        title: 'সেভ না করে বন্ধ করবেন?',
        text: 'যা পরিবর্তন করেছেন তা থাকবে না।',
        showCancelButton: true,
        confirmButtonText: 'হ্যাঁ, বন্ধ করুন',
        cancelButtonText: 'না, ফিরে যান',
      });
      if (!isConfirmed) return;
    }
    onClose();
  };
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !Swal.isVisible() && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const save = async (asCopy) => {
    const TemplateName = name.trim();
    if (!TemplateName) {
      toast.warn('টেমপ্লেটের একটা নাম দিন');
      nameRef.current?.focus();
      return;
    }
    let stored;
    try {
      stored = await storeBackgrounds(draft, (file) => uploadImage(file).unwrap());
    } catch {
      toast.error('কার্ডের ছবি আপলোড হয়নি, তাই টেমপ্লেট সেভ করা হয়নি। আবার চেষ্টা করুন');
      return;
    }
    const body = { TemplateName, ReportType: kind.type, Title: draft.title, Columns: stored };
    try {
      const isUpdate = template.TemplateID && !asCopy;
      const saved = isUpdate ? await update({ TemplateID: template.TemplateID, ...body }).unwrap() : await add(body).unwrap();
      toast.success(isUpdate ? 'টেমপ্লেট পরিবর্তন হয়েছে' : 'নতুন টেমপ্লেট সেভ হয়েছে');
      onUse({ key: `t${saved.TemplateID}`, TemplateID: saved.TemplateID, name: TemplateName, options: { ...stored, bg: draft.bg } });
      onClose();
    } catch (error) {
      const text = { 403: 'টেমপ্লেট সেভ করার অনুমতি নেই', 413: 'ছবির মাপ বেশি, ছোট ছবি দিন' }[error?.originalStatus ?? error?.status];
      toast.error(text || 'টেমপ্লেট সেভ হয়নি, আবার চেষ্টা করুন');
    }
  };

  const setBackground = (side, url) =>
    setDraft((d) => ({ ...d, bg: { ...d.bg, [side]: url }, bgKey: { ...d.bgKey, [side]: '' } }));
  const upload = async (side, file) => {
    if (!file) return;
    try {
      const url = await pickBackground(file);
      setBackground(side, url);
    } catch (error) {
      toast.error(error.message);
    }
  };

  /* নিজের ডিজাইনে অংশ টেনে সরানো */
  const dragOn = (side) => (e, id) => {
    e.preventDefault();
    setPart({ side, id });
    setTab('arrange');
    const mm = 54 / e.currentTarget.closest('.tic-card').getBoundingClientRect().width;
    const from = { x: e.clientX, y: e.clientY, part: draft.parts[side][id] };
    const half = (v) => Math.round(v * 2) / 2;
    const move = (ev) =>
      setPartValue(side, id, {
        x: Math.min(54, Math.max(0, half(from.part.x + (ev.clientX - from.x) * mm))),
        y: Math.min(83, Math.max(0, half(from.part.y + (ev.clientY - from.y) * mm))),
      });
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  const tabs = [
    { id: 'design', name: 'ডিজাইন', Icon: FiGrid },
    ...(placed ? [{ id: 'arrange', name: 'সাজানো', Icon: FiMove }] : []),
    { id: 'fields', name: 'তথ্য', Icon: FiList },
    { id: 'qr', name: 'QR কোড', Icon: MdQrCode2 },
    { id: 'text', name: 'লেখা', Icon: FiFileText },
    { id: 'print', name: 'প্রিন্ট', Icon: FiPrinter },
  ];
  const count = (side) => Object.values(draft.fields).filter((v) => v === side).length;
  const active = draft.parts[part.side]?.[part.id];
  const cardArgs = { student, inst, options: draft, schoolCode };

  return createPortal(
    <div
      className="sic-fade font-SolaimanLipi fixed inset-0 z-[1050] flex items-center justify-center bg-gray-900/60 p-2 sm:p-5"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="sic-modal-title" className="sic-rise flex h-full max-h-[780px] w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl">
        <ModalHeader
          id="sic-modal-title"
          title={template.TemplateID ? 'টেমপ্লেট সেটিং' : 'নতুন টেমপ্লেট তৈরি'}
          text="যা পরিবর্তন করবেন, পাশের নমুনায় সঙ্গে সঙ্গে দেখা যাবে"
          disabled={saving}
          onClose={close}
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          {/* ---------------------------------------- নমুনা */}
          <div className="order-first flex shrink-0 items-start [justify-content:safe_center] gap-4 overflow-x-auto bg-gray-100 p-4 lg:order-last lg:items-center lg:p-6">
            {SIDES.map(({ id, name: sideName }) => (
              <div key={id} className={`transition-opacity duration-300 ${id === 'back' && !draft.back ? 'opacity-30' : ''}`}>
                <p className="mb-2 text-center text-[13px] font-bold text-gray-600">{sideName}{id === 'back' && !draft.back && ' (বন্ধ)'}</p>
                <Scaled scale={1.08}>
                  <StudentCard side={id} {...cardArgs} onPartDown={placed ? dragOn(id) : undefined} activePart={placed && tab === 'arrange' && part.side === id ? part.id : undefined} />
                </Scaled>
              </div>
            ))}
          </div>

          {/* ---------------------------------------- সেটিং */}
          <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
            <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b border-gray-200 px-3 pt-2">
              {tabs.map(({ id, name: tabName, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[14px] font-bold transition ${tab === id ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                >
                  <Icon size={16} /> {tabName}
                </button>
              ))}
            </div>

            <div key={tab} role="tabpanel" className="sic-fade flex flex-col gap-5 p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              {tab === 'design' && (
                <>
                  <div>
                    <Heading>ডিজাইন</Heading>
                    <DesignGrid kind={draft.kind} value={draft.design} onPick={pickDesign} inst={inst} schoolCode={schoolCode} />
                    {placed && <p className="mt-2 text-[13px] text-gray-500">লেখার রং, মাপ ও জায়গা ‘সাজানো’ থেকে ঠিক করুন।</p>}
                  </div>
                  {!placed && <div>
                    <Heading>রং</Heading>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {CARD_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.name}
                          aria-label={c.name}
                          aria-pressed={draft.color === c.id}
                          onClick={() => set('color', c.id)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-white ring-offset-2 transition ${draft.color === c.id ? 'ring-2 ring-gray-800' : 'hover:scale-110'}`}
                          style={{ background: `linear-gradient(135deg, ${c.c}, ${c.c2})` }}
                        >
                          {draft.color === c.id && <FiCheck strokeWidth={3} />}
                        </button>
                      ))}
                      <label className={`flex items-center gap-2 rounded-lg border-2 px-2 py-1 text-[13px] font-semibold ${draft.color.startsWith('#') ? 'border-indigo-600 text-indigo-700' : 'border-gray-200 text-gray-600'}`}>
                        নিজের রং
                        <input type="color" value={colorsOf(draft.color).c.toLowerCase()} onChange={(e) => set('color', e.target.value)} className="h-7 w-9 cursor-pointer border-0 bg-transparent p-0" />
                      </label>
                    </div>
                  </div>}
                  {custom && (
                    <div>
                      <Heading>কার্ডের ছবি</Heading>
                      <div className="grid grid-cols-2 gap-3">
                        {SIDES.map(({ id, name: sideName }) => (
                          <div key={id} className="rounded-xl border border-gray-200 p-3">
                            <p className="mb-2 text-[13px] font-semibold text-gray-600">{sideName}</p>
                            <div className="flex flex-wrap gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-[13px] font-bold text-indigo-700 transition focus-within:ring-2 focus-within:ring-indigo-400 hover:bg-indigo-100">
                                <FiImage /> {draft.bg[id] || draft.bgKey[id] ? 'ছবি পরিবর্তন' : 'ছবি দিন'}
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  className="sr-only"
                                  onChange={(e) => {
                                    upload(id, e.target.files?.[0]);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {(draft.bg[id] || draft.bgKey[id]) && (
                                <button type="button" onClick={() => setBackground(id, '')} className="rounded-lg px-2 text-[13px] font-bold text-rose-600 hover:bg-rose-50">
                                  মুছুন
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-[13px] text-gray-500">খাড়া ছবি দিন, মাপ ৫৪ × ৮৫.৬ মিমি (১২৭৬ × ২০২৩ পিক্সেল হলে সবচেয়ে ভালো)। ৫ MB পর্যন্ত ছবি পুরো মানে থাকে। নাম, ছবি ও QR-এর জায়গা ফাঁকা রাখুন।</p>
                    </div>
                  )}
                </>
              )}

              {tab === 'arrange' && placed && (
                <>
                  <p className="rounded-lg bg-indigo-50 px-3 py-2 text-[13px] text-indigo-800">নমুনার ওপর যেকোনো অংশ ধরে টেনে সরান, অথবা নিচ থেকে বেছে মাপ ঠিক করুন।</p>
                  {SIDES.map(({ id: side, name: sideName }) => (
                    <div key={side}>
                      <Heading>{sideName}</Heading>
                      <div className="flex flex-wrap gap-2">
                        {CUSTOM_PARTS[side].map((p) => {
                          const on = part.side === side && part.id === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setPart({ side, id: p.id })}
                              className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 hover:border-indigo-400'} ${!on && !draft.parts[side][p.id].on ? 'text-gray-400 line-through' : ''}`}
                            >
                              {p.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {active && (
                    <div className="flex flex-col gap-2 rounded-xl border border-gray-200 p-3">
                      <Switch on={active.on} onChange={(v) => setPartValue(part.side, part.id, { on: v })}>
                        <b>{CUSTOM_PARTS[part.side].find((p) => p.id === part.id).name} দেখাবে</b>
                      </Switch>
                      <Slider name="ডানে-বামে" value={active.x} min={0} max={54} onChange={(x) => setPartValue(part.side, part.id, { x })} />
                      <Slider name="ওপর-নিচে" value={active.y} min={0} max={83} onChange={(y) => setPartValue(part.side, part.id, { y })} />
                      <Slider name="চওড়া" value={active.w} min={part.id === 'qr' ? 9 : 5} max={part.id === 'qr' ? 30 : 54} onChange={(w) => setPartValue(part.side, part.id, { w })} />
                      {active.size && <Slider name="লেখার মাপ" value={active.size} min={1.8} max={7} step={0.1} onChange={(size) => setPartValue(part.side, part.id, { size })} />}
                      {active.color && (
                        <label className="flex items-center gap-3 text-[13px] text-gray-600">
                          লেখার রং
                          <input type="color" value={active.color} onChange={(e) => setPartValue(part.side, part.id, { color: e.target.value })} className="h-8 w-12 cursor-pointer rounded border border-gray-200 bg-white p-0.5" />
                        </label>
                      )}
                      {part.id === 'photo' && <Switch on={draft.round} onChange={(v) => set('round', v)}>গোল ছবি</Switch>}
                    </div>
                  )}
                </>
              )}

              {tab === 'fields' && (
                <div>
                  <Heading>কোন তথ্য কোথায় থাকবে</Heading>
                  <p className="mb-3 text-[13px] text-gray-500">
                    সামনে {bn(count('front'))}/{bn(fieldMax(draft, 'front'))}টি, পেছনে {bn(count('back'))}/{bn(fieldMax(draft, 'back'))}টি। নাম, ছবি ও {kind.role} সব সময় সামনে থাকে। তথ্যের নামে ক্লিক করে সেটাও বদলানো যায়।
                  </p>
                  {SIDES.some(({ id }) => count(id) > fieldMax(draft, id)) && (
                    <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-800">এই ডিজাইনে এতগুলো তথ্য ধরে না, বাড়তিগুলো কার্ডে দেখাবে না।</p>
                  )}
                  <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                    {kind.fields.map((f) => (
                      <li key={f.id} className="flex items-center justify-between gap-3 px-3 py-2">
                        <input
                          value={draft.labels[f.id] ?? f.name}
                          maxLength={20}
                          aria-label={`${f.name}: কার্ডে যে নাম থাকবে`}
                          onChange={(e) => setIn('labels', f.id, e.target.value)}
                          className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-[14px] font-semibold outline-none hover:border-gray-200 focus:border-indigo-400"
                        />
                        <span className="flex rounded-lg bg-gray-100 p-0.5" role="group" aria-label={f.name}>
                          {[['front', 'সামনে'], ['back', 'পেছনে'], ['off', 'বন্ধ']].map(([id, text]) => {
                            const on = draft.fields[f.id] === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                aria-pressed={on}
                                disabled={!on && id !== 'off' && count(id) >= fieldMax(draft, id)}
                                onClick={() => setIn('fields', f.id, id)}
                                className={`rounded-md px-3 py-1 text-[13px] font-bold transition disabled:opacity-30 ${on ? (id === 'off' ? 'bg-gray-500 text-white' : 'bg-indigo-600 text-white shadow') : 'text-gray-600 hover:text-gray-900'}`}
                              >
                                {text}
                              </button>
                            );
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tab === 'qr' && (
                <>
                  <div className="rounded-xl border border-gray-200 px-3 py-1.5">
                    <Switch on={draft.qr.front} onChange={(v) => setIn('qr', 'front', v)}>সামনের দিকে QR কোড</Switch>
                    <Switch on={draft.qr.back} onChange={(v) => setIn('qr', 'back', v)}>পেছনের দিকে QR কোড</Switch>
                  </div>
                  <div>
                    <Heading>স্ক্যান করলে কী হবে</Heading>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {QR_KINDS.map((k) => (
                        <Choice key={k.id} on={draft.qr.kind === k.id} onClick={() => setIn('qr', 'kind', k.id)} name={k.name} note={k.note} />
                      ))}
                    </div>
                    {draft.qr.kind === 'link' && (
                      <label className={`${label} mt-3`}>
                        লিংক
                        <input type="url" maxLength={200} value={draft.qr.link} placeholder="https://" onChange={(e) => setIn('qr', 'link', e.target.value)} className={input} />
                      </label>
                    )}
                    {draft.qr.kind !== 'attendance' && (
                      <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-800">এই QR দিয়ে Teacher app-এ হাজিরা নেওয়া যাবে না।</p>
                    )}
                  </div>
                  {placed ? (
                    <button type="button" onClick={() => { setPart({ side: draft.qr.front ? 'front' : 'back', id: 'qr' }); setTab('arrange'); }} className="inline-flex items-center gap-2 self-start rounded-lg bg-indigo-50 px-4 py-2 text-[14px] font-bold text-indigo-700 hover:bg-indigo-100">
                      <FiMove /> QR-এর জায়গা ও মাপ ঠিক করুন
                    </button>
                  ) : (
                    <div>
                      <Heading>QR-এর মাপ</Heading>
                      <div className="grid grid-cols-3 gap-2">
                        {QR_SIZES.map((s) => (
                          <Choice key={s.id} on={draft.qr.size === s.id} onClick={() => setIn('qr', 'size', s.id)} name={s.name} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {tab === 'text' && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={label}>
                      প্রতিষ্ঠানের নাম
                      <input value={draft.instName} maxLength={100} placeholder={inst.name} onChange={(e) => set('instName', e.target.value)} className={input} />
                    </label>
                    <label className={label}>
                      ঠিকানা
                      <input value={draft.instAddress} maxLength={120} placeholder={inst.address} onChange={(e) => set('instAddress', e.target.value)} className={input} />
                    </label>
                    {!placed && (
                      <label className={label}>
                        কার্ডের শিরোনাম
                        <input value={draft.title} maxLength={30} onChange={(e) => set('title', e.target.value)} className={input} />
                      </label>
                    )}
                    <label className={label}>
                      স্বাক্ষরের নিচে
                      <input value={draft.signLabel} maxLength={20} onChange={(e) => set('signLabel', e.target.value)} className={input} />
                    </label>
                    <label className={label}>
                      মেয়াদ (ঐচ্ছিক)
                      <input type="date" value={draft.validTill} onChange={(e) => set('validTill', e.target.value)} className={input} />
                    </label>
                  </div>
                  <label className={label}>
                    পেছনের লেখা
                    <textarea rows={3} maxLength={140} value={draft.backNote} onChange={(e) => set('backNote', e.target.value)} className={`${input} h-auto py-2`} />
                  </label>
                  <Switch on={draft.contact} onChange={(v) => set('contact', v)}>পেছনে মাদরাসার ফোন, ইমেইল ও ওয়েবসাইট</Switch>
                </>
              )}

              {tab === 'print' && (
                <>
                  <div className="rounded-xl border border-gray-200 px-3 py-1.5">
                    <Switch on={draft.back} onChange={(v) => set('back', v)}>পেছনের দিকও প্রিন্ট হবে</Switch>
                  </div>
                  <div>
                    <Heading>প্রিন্টের ধরন</Heading>
                    <div className="grid gap-2">
                      {PRINT_LAYOUTS.map((l) => (
                        <Choice key={l.id} on={draft.layout === l.id} disabled={l.id === 'pair' && !draft.back} onClick={() => set('layout', l.id)} name={l.name} note={l.note} />
                      ))}
                    </div>
                  </div>
                  <p className="rounded-lg bg-indigo-50 px-3 py-2 text-[13px] leading-relaxed text-indigo-800">
                    প্রিন্টের সময় Margins: None আর Background graphics চালু রাখুন।
                    {draft.back && draft.layout === 'duplex' && ' দুই পিঠের জন্য "Print on both sides" চালু করে "Flip on long edge" দিন।'}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ---------------------------------------- নিচের বোতাম */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-gray-200 px-4 py-3">
          <input
            ref={nameRef}
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder="টেমপ্লেটের নাম"
            aria-label="টেমপ্লেটের নাম"
            className={`${input} !mt-0 min-w-[180px] flex-1`}
          />
          {template.TemplateID && (
            <>
              {hasPermission(permissionId, 'delete') && (
                <button type="button" disabled={saving} onClick={() => onDelete(template)} aria-label="টেমপ্লেট মুছুন" title="টেমপ্লেট মুছুন" className="flex h-10 w-10 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50">
                  <FiTrash2 size={18} />
                </button>
              )}
              {canInsert && (
                <button type="button" disabled={saving} onClick={() => save(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-4 text-[14px] font-bold text-gray-700 transition hover:bg-gray-50">
                  <FiCopy /> নতুন হিসেবে সেভ
                </button>
              )}
            </>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              onUse({ ...template, key: template.isNew ? 'draft' : template.key, options: draft });
              onClose();
            }}
            className="h-10 rounded-lg border border-gray-300 px-4 text-[14px] font-bold text-gray-700 transition hover:bg-gray-50"
          >
            শুধু এবার ব্যবহার
          </button>
          {canSave && (
            <button type="button" disabled={saving} onClick={() => save(false)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-6 text-[14px] font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60">
              <FiSave /> {saving ? 'সেভ হচ্ছে…' : 'সেভ করুন'}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
TemplateModal.propTypes = {
  template: PropTypes.object.isRequired,
  student: PropTypes.object.isRequired,
  inst: PropTypes.object.isRequired,
  schoolCode: PropTypes.string,
  onUse: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default TemplateModal;
