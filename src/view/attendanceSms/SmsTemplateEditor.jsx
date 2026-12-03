// হাজিরা এসএমএস → একটি সুইচের মেসেজ (সময়মতো / দেরিতে), placeholder সহ, লাইভ প্রিভিউ
import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import SvgIcon from '../../components/icons/SvgIcon';
import { useSaveAttendanceSmsTemplateMutation } from '../../features/attendance/attendanceSlice';
import { errorText, toBnDigits, toBnDisplay, toHHMM } from '../deviceTimeSettings/timeUtils';
import {
  DEFAULT_ABSENT,
  DEFAULT_LATE,
  DEFAULT_ON_TIME,
  PLACEHOLDERS,
  SMS_MAX,
  renderSms,
  sampleVars,
  smsCount,
  unknownPlaceholders,
} from './smsText';

const MessageBox = ({ id, label, hint, value, onChange, onFocus, textareaRef, preview, placeholder }) => {
  const count = smsCount(preview);
  const unknown = unknownPlaceholders(value);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-SolaimanLipi text-[15px] font-bold text-slate-800">
          {label}
        </label>
        <span className="text-xs text-slate-500">{hint}</span>
      </div>
      <textarea
        id={id}
        ref={textareaRef}
        rows={3}
        maxLength={SMS_MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 font-SolaimanLipi text-[15px] leading-relaxed text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
      {unknown.length > 0 && (
        <p className="text-xs text-red-600">
          অজানা placeholder: {unknown.map((k) => `{${k}}`).join(', ')} — এগুলো মেসেজে যেমন আছে তেমনই যাবে।
        </p>
      )}
      {preview && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-800">প্রিভিউ (নমুনা তথ্য দিয়ে)</span>
            <span className={`tabular-nums ${count.parts > 2 ? 'font-semibold text-amber-700' : 'text-emerald-700'}`}>
              প্রায় {toBnDigits(count.length)} অক্ষর · {toBnDigits(count.parts)} টি এসএমএস
            </span>
          </div>
          <p className="whitespace-pre-wrap font-SolaimanLipi text-[15px] text-slate-800">{preview}</p>
        </div>
      )}
    </div>
  );
};

MessageBox.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onFocus: PropTypes.func,
  textareaRef: PropTypes.object,
  preview: PropTypes.string,
  placeholder: PropTypes.string,
};

const SmsTemplateEditor = ({ sw, shiftName }) => {
  const [onTime, setOnTime] = useState(sw.OnTimeMessage || '');
  const [late, setLate] = useState(sw.LateMessage || '');
  const [absent, setAbsent] = useState(sw.AbsentMessage || '');
  const onTimeRef = useRef(null);
  const lateRef = useRef(null);
  const absentRef = useRef(null);
  const lastFocused = useRef('onTime');
  const [saveTemplate, { isLoading: isSaving }] = useSaveAttendanceSmsTemplateMutation();

  const enabled = Boolean(sw.OnTimeMessage || sw.AbsentMessage);
  const dirty =
    onTime.trim() !== (sw.OnTimeMessage || '').trim() ||
    late.trim() !== (sw.LateMessage || '').trim() ||
    absent.trim() !== (sw.AbsentMessage || '').trim();
  const boxes = {
    onTime: [onTimeRef, onTime, setOnTime],
    late: [lateRef, late, setLate],
    absent: [absentRef, absent, setAbsent],
  };

  // placeholder বোতাম: যে বক্সে শেষবার কার্সর ছিল, কার্সরের জায়গায় বসে
  const insert = (key) => {
    const [ref, value, setter] = boxes[lastFocused.current] || boxes.onTime;
    const el = ref.current;
    const token = `{${key}}`;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = (value.slice(0, start) + token + value.slice(end)).slice(0, SMS_MAX);
    setter(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const save = async () => {
    if (!onTime.trim() && late.trim()) {
      toast.error('দেরির মেসেজের আগে সময়মতো উপস্থিতির মেসেজ লিখুন');
      return;
    }
    try {
      const res = await saveTemplate({
        ShiftID: sw.ShiftID,
        SwitchID: sw.SwitchID,
        OnTimeMessage: onTime,
        LateMessage: late,
        AbsentMessage: absent,
      }).unwrap();
      toast.success(res?.message || 'সেভ হয়েছে');
    } catch (error) {
      toast.error(errorText(error, 'সেভ করা যায়নি'));
    }
  };

  const turnOff = async () => {
    const confirmation = await Swal.fire({
      icon: 'warning',
      title: `${sw.TypeNameBangla || 'এই সুইচ'}-এর এসএমএস বন্ধ করবেন?`,
      text: 'তিনটি মেসেজই মুছে যাবে, এই সুইচে আর কাউকে এসএমএস যাবে না। ইউজারদের চালু/বন্ধ তালিকা যেমন আছে থাকবে।',
      showCancelButton: true,
      confirmButtonText: 'বন্ধ করুন',
      cancelButtonText: 'বাতিল',
      confirmButtonColor: '#dc2626',
    });
    if (!confirmation.isConfirmed) return;
    try {
      await saveTemplate({ ShiftID: sw.ShiftID, SwitchID: sw.SwitchID, OnTimeMessage: '', LateMessage: '', AbsentMessage: '' }).unwrap();
      setOnTime('');
      setLate('');
      setAbsent('');
      toast.success('এসএমএস বন্ধ করা হয়েছে');
    } catch (error) {
      toast.error(errorText(error, 'বন্ধ করা যায়নি'));
    }
  };

  const useSample = () => {
    if (!onTime.trim()) setOnTime(DEFAULT_ON_TIME);
    if (!late.trim()) setLate(DEFAULT_LATE);
    if (!absent.trim()) setAbsent(DEFAULT_ABSENT);
  };

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
            enabled ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-slate-200'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${enabled ? 'bg-emerald-500' : 'bg-slate-400'}`} />
          {enabled ? 'এই সুইচে এসএমএস চালু' : 'এই সুইচে এসএমএস বন্ধ'}
        </span>
        {!onTime.trim() && !late.trim() && !absent.trim() && (
          <button type="button" onClick={useSample} className="text-sm font-semibold text-blue-600 hover:underline">
            নমুনা মেসেজ বসান
          </button>
        )}
      </div>

      <div>
        <p className="mb-1.5 text-xs text-slate-500">ক্লিক করলে কার্সরের জায়গায় বসবে — পাঠানোর সময় আসল তথ্য দিয়ে বদলে যাবে:</p>
        <div className="flex flex-wrap gap-1.5">
          {PLACEHOLDERS.map((p) => (
            <button
              key={p.key}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(p.key)}
              className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs text-blue-700 hover:bg-blue-100"
            >
              <span className="font-mono">{`{${p.key}}`}</span> <span className="font-SolaimanLipi">{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <MessageBox
        id={`sms-on-time-${sw.SwitchID}`}
        label="সময়মতো উপস্থিত হলে"
        hint="খালি রাখলে হাজিরার এসএমএস যাবে না"
        value={onTime}
        onChange={setOnTime}
        onFocus={() => (lastFocused.current = 'onTime')}
        textareaRef={onTimeRef}
        preview={renderSms(onTime, sampleVars(sw, shiftName, 'onTime'))}
        placeholder={DEFAULT_ON_TIME}
      />

      <MessageBox
        id={`sms-late-${sw.SwitchID}`}
        label="দেরিতে উপস্থিত হলে"
        hint={sw.StartLate ? `দেরির সময়সীমা ${toBnDisplay(toHHMM(sw.StartLate))} · খালি রাখলে উপরের মেসেজই যাবে` : 'খালি রাখলে উপরের মেসেজই যাবে'}
        value={late}
        onChange={setLate}
        onFocus={() => (lastFocused.current = 'late')}
        textareaRef={lateRef}
        preview={renderSms(late, sampleVars(sw, shiftName, 'late'))}
        placeholder={DEFAULT_LATE}
      />

      <MessageBox
        id={`sms-absent-${sw.SwitchID}`}
        label="অনুপস্থিত হলে"
        hint="নিচের 'আজকের অনুপস্থিত' থেকে বাটন চাপলে যায় · {time} ও {late} এখানে খালি থাকে"
        value={absent}
        onChange={setAbsent}
        onFocus={() => (lastFocused.current = 'absent')}
        textareaRef={absentRef}
        preview={renderSms(absent, sampleVars(sw, shiftName, 'absent'))}
        placeholder={DEFAULT_ABSENT}
      />

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
        {enabled && (
          <button
            type="button"
            onClick={turnOff}
            disabled={isSaving}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
          >
            এসএমএস বন্ধ করুন
          </button>
        )}
        <button
          type="button"
          onClick={save}
          disabled={isSaving || !dirty}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SvgIcon name="TbCheck" size={15} />
          {isSaving ? 'সেভ হচ্ছে...' : 'মেসেজ সেভ করুন'}
        </button>
      </div>
    </div>
  );
};

SmsTemplateEditor.propTypes = {
  sw: PropTypes.object.isRequired,
  shiftName: PropTypes.string,
};

export default SmsTemplateEditor;
