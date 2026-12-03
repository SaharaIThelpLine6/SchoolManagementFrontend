// হাজিরা এসএমএস সেটিংস → অনুপস্থিত এসএমএস চালু/বন্ধ + সাপ্তাহিক ছুটি
// পাঠানো হয় "লাইভ হাজিরা" পেজ থেকে (AbsentSmsModal)
import { toast } from 'react-toastify';
import { useGetSmsAbsentSettingsQuery, useSetSmsAbsentSettingsMutation } from '../../features/attendance/attendanceSlice';
import { errorText } from '../deviceTimeSettings/timeUtils';

const EMPTY = [];
const DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

const AbsentSmsSettings = () => {
  const { data, isLoading } = useGetSmsAbsentSettingsQuery();
  const [save, { isLoading: isSaving }] = useSetSmsAbsentSettingsMutation();
  const enabled = data?.data?.enabled !== false;
  const weeklyOff = data?.data?.weeklyOff || EMPTY;

  const update = async (body, okText) => {
    try {
      await save(body).unwrap();
      if (okText) toast.success(okText);
    } catch (error) {
      toast.error(errorText(error, 'সেভ করা যায়নি'));
    }
  };

  const toggleDay = (d) =>
    update({ weeklyOff: weeklyOff.includes(d) ? weeklyOff.filter((x) => x !== d) : [...weeklyOff, d] });

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-SolaimanLipi text-[15px] font-bold text-slate-800">অনুপস্থিত এসএমএস</p>
          <p className="text-xs text-slate-500">
            চালু থাকলে &quot;লাইভ হাজিরা&quot; পেজের অনুপস্থিত তালিকা থেকে বাটন চেপে পাঠানো যাবে। মেসেজ উপরে প্রতিটি সুইচের &quot;অনুপস্থিত হলে&quot; বক্সে।
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="অনুপস্থিত এসএমএস চালু/বন্ধ"
          disabled={isLoading || isSaving}
          onClick={() => update({ enabled: !enabled }, enabled ? 'অনুপস্থিত এসএমএস বন্ধ করা হয়েছে' : 'অনুপস্থিত এসএমএস চালু করা হয়েছে')}
          className="flex items-center gap-2 disabled:opacity-50"
        >
          <span className={`text-sm font-semibold ${enabled ? 'text-emerald-700' : 'text-slate-500'}`}>{enabled ? 'চালু' : 'বন্ধ'}</span>
          <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </span>
        </button>
      </div>

      <div className={`flex flex-wrap items-center gap-2 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
        <span className="text-sm font-semibold text-slate-700">সাপ্তাহিক ছুটি:</span>
        {DAYS.map((name, d) => {
          const on = weeklyOff.includes(d);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              disabled={isSaving || !enabled}
              onClick={() => toggleDay(d)}
              className={`rounded-full px-3 py-1 font-SolaimanLipi text-sm ring-1 transition disabled:opacity-60 ${
                on ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
              }`}
            >
              {name}
            </button>
          );
        })}
        <span className="text-xs text-slate-500">— এই দিনগুলোতে অনুপস্থিত এসএমএস পাঠানো যাবে না</span>
      </div>
    </div>
  );
};

export default AbsentSmsSettings;
