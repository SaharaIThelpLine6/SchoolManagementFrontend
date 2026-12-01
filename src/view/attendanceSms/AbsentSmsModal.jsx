// লাইভ হাজিরা → "অনুপস্থিত এসএমএস" পপআপ: হাজিরার ধরন (সুইচ) বেছে আজকের অনুপস্থিতদের এসএমএস
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import SvgIcon from '../../components/icons/SvgIcon';
import { useGetSmsAbsentSwitchesQuery } from '../../features/attendance/attendanceSlice';
import { errorText, toBnDisplay, toHHMM } from '../deviceTimeSettings/timeUtils';
import AbsentSmsPanel from './AbsentSmsPanel';

const EMPTY = [];

const AbsentSmsModal = ({ onClose }) => {
  const { data, isLoading, error } = useGetSmsAbsentSwitchesQuery(undefined, { refetchOnMountOrArgChange: true });
  const switches = data?.data || EMPTY;
  const [switchId, setSwitchId] = useState(null);
  const sw = switches.find((s) => s.SwitchID === switchId) || null;

  // সুইচ একটাই থাকলে সেটিই নির্বাচিত
  useEffect(() => {
    if (!switchId && switches.length === 1) setSwitchId(switches[0].SwitchID);
  }, [switches, switchId]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const showShift = new Set(switches.map((s) => s.ShiftID)).size > 1;

  return (
    <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="অনুপস্থিত এসএমএস"
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white font-default shadow-2xl"
      >
        <header className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <SvgIcon name="SubSms" size={18} className="text-red-600" />
            <h4 className="font-SolaimanLipi text-[17px] font-bold text-slate-800">আজকের অনুপস্থিতদের এসএমএস</h4>
          </div>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100">
            <SvgIcon name="FiX" size={16} />
          </button>
        </header>

        <div className="border-b border-slate-100 px-4 py-3">
          {isLoading && <p className="text-sm text-slate-500">লোড হচ্ছে...</p>}
          {error && <p className="text-sm text-red-700">{errorText(error, 'তথ্য আনা যায়নি।')}</p>}
          {data && !data.enabled && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              অনুপস্থিত এসএমএস বন্ধ করা আছে — &quot;হাজিরা এসএমএস সেটিংস&quot; পেজ থেকে চালু করুন।
            </p>
          )}
          {data && data.enabled && switches.length === 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              কোনো সুইচে &quot;অনুপস্থিত হলে&quot; মেসেজ সেভ করা নেই — &quot;হাজিরা এসএমএস সেটিংস&quot; পেজে লিখে সেভ করুন।
            </p>
          )}
          {data?.enabled && switches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">হাজিরার ধরন:</span>
              {switches.map((s) => {
                const active = s.SwitchID === switchId;
                return (
                  <button
                    key={s.SwitchID}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSwitchId(s.SwitchID)}
                    className={`rounded-xl border px-3 py-1.5 text-left transition ${
                      active ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="block font-SolaimanLipi text-sm font-bold text-slate-800">
                      {s.TypeNameBangla || `সুইচ ${s.SwitchID}`}
                      {showShift && <span className="font-normal text-slate-500"> · {s.ShiftNameBangla}</span>}
                    </span>
                    {s.EndTime && <span className="block text-[11px] text-slate-500">শেষ {toBnDisplay(toHHMM(s.EndTime))}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {data?.enabled && sw && <AbsentSmsPanel key={sw.SwitchID} sw={sw} />}
        {data?.enabled && switches.length > 1 && !sw && (
          <p className="p-8 text-center text-sm text-slate-500">উপরে হাজিরার ধরন নির্বাচন করুন।</p>
        )}
      </div>
    </div>
  );
};

AbsentSmsModal.propTypes = {
  onClose: PropTypes.func.isRequired,
};

export default AbsentSmsModal;
