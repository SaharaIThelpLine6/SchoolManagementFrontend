// Device → হাজিরা এসএমএস সেটিংস
// ১) শিফট ও সুইচ (প্রবেশ/বাহির ইত্যাদি) বেছে নিন  ২) মেসেজ লিখুন  ৩) কারা এসএমএস পাবে চালু করুন
// ৪) অনুপস্থিত এসএমএস চালু/বন্ধ + সাপ্তাহিক ছুটি — পাঠানো হয় লাইভ হাজিরা পেজ থেকে (helper/attendanceAbsentSms.js)
// নতুন হাজিরা (ডিভাইস বা হাতে, আজকের তারিখের) সেভ হলেই ব্যাকএন্ড এসএমএস পাঠায় — helper/attendanceSms.js
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { FormProvider, useForm } from 'react-hook-form';
import SvgIcon from '../components/icons/SvgIcon';
import DefaultSelect from '../components/Forms/DefaultSelect';
import { useGetAttendanceSmsTemplatesQuery, useGetTimeShiftingsQuery } from '../features/attendance/attendanceSlice';
import { errorText, toBnDisplay, toHHMM } from '../view/deviceTimeSettings/timeUtils';
import SmsTemplateEditor from '../view/attendanceSms/SmsTemplateEditor';
import SmsUsersPanel from '../view/attendanceSms/SmsUsersPanel';
import AbsentSmsSettings from '../view/attendanceSms/AbsentSmsSettings';

const EMPTY = [];

const Step = ({ n, title, children, icon }) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">{n}</span>
      {icon && <SvgIcon name={icon} size={17} className="text-blue-600" />}
      <h4 className="font-SolaimanLipi text-[17px] font-bold text-slate-800">{title}</h4>
    </header>
    {children}
  </section>
);

Step.propTypes = { n: PropTypes.string, title: PropTypes.string, children: PropTypes.node, icon: PropTypes.string };

const AttendanceSmsSettings = ({ pageTitle }) => {
  const methods = useForm({ defaultValues: { ShiftID: '' } });
  const shiftId = methods.watch('ShiftID');

  const { data: shiftData } = useGetTimeShiftingsQuery();
  const shifts = useMemo(() => shiftData?.data || EMPTY, [shiftData]);
  const shift = shifts.find((s) => String(s.ID) === String(shiftId ?? '')) || null;

  // শিফট একটাই থাকলে সেটি আপনা-আপনি নির্বাচিত
  useEffect(() => {
    if (shifts.length === 1 && !shiftId) methods.setValue('ShiftID', String(shifts[0].ID));
  }, [shifts, shiftId, methods]);

  const { data: templateData, isFetching, error } = useGetAttendanceSmsTemplatesQuery(shift?.ID, { skip: !shift });
  const switches = useMemo(() => (shift ? templateData?.data || EMPTY : EMPTY), [templateData, shift]);

  const [switchId, setSwitchId] = useState(null);
  useEffect(() => {
    if (!switches.some((s) => s.SwitchID === switchId)) setSwitchId(switches[0]?.SwitchID ?? null);
  }, [switches, switchId]);
  const sw = switches.find((s) => s.SwitchID === switchId) || null;

  return (
    <div className="font-default space-y-5 pb-[80px]">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200">
          <SvgIcon name="SubSms" size={22} />
        </span>
        <div>
          <h3 className="font-SolaimanLipi text-[20px] font-bold text-slate-800 sm:text-[22px]">{pageTitle}</h3>
          {/* <p className="text-sm text-slate-500">হাজিরা দিলে অভিভাবকের মোবাইলে স্বয়ংক্রিয় এসএমএস — কোন সময়ে কী মেসেজ যাবে এবং কারা পাবে।</p> */}
        </div>
      </div>

      {/* <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 font-SolaimanLipi text-sm leading-relaxed text-slate-700">
        <p className="mb-1 font-bold text-blue-900">কখন এসএমএস যায়</p>
        <ul className="list-disc space-y-0.5 pl-5">
          <li>ডিভাইসে বা হাতে আজকের হাজিরা <b>প্রথমবার</b> সেভ হলে — একই সুইচে দিনে একবারই।</li>
          <li>পুরনো দিনের হাজিরা বা হাজিরা সংশোধন করলে এসএমএস যায় না।</li>
          <li>সুইচে মেসেজ লেখা থাকতে হবে, ইউজারের এসএমএস চালু থাকতে হবে এবং ইউজারের মোবাইল নম্বর (Mobile1) সঠিক হতে হবে।</li>
          <li>প্রতিটি এসএমএস আপনার এসএমএস ব্যালেন্স থেকে কাটবে।</li>
        </ul>
      </div> */}

      <FormProvider {...methods}>
        <Step n="১" title="শিফট ও হাজিরার ধরন" icon="IoMdSettings">
          <div className="space-y-4 p-4 sm:p-5">
            <div className="max-w-sm">
              <DefaultSelect
                label="শিফট"
                require
                registerKey="ShiftID"
                options={shifts}
                valueField="ID"
                nameField="ShiftNameBangla"
                defaultValue="শিফট নির্বাচন করুন"
              />
            </div>

            {!shift && <p className="text-sm text-slate-500">শিফট নির্বাচন করুন।</p>}
            {shift && isFetching && !templateData && <p className="text-sm text-slate-500">লোড হচ্ছে...</p>}
            {shift && error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorText(error, 'তথ্য আনা যায়নি।')}</p>}
            {shift && !error && templateData && switches.length === 0 && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                এই শিফটে কোনো সময়সূচি (সুইচ) নেই — আগে &quot;টাইম সেটিংস&quot; থেকে যোগ করুন।
              </p>
            )}

            {switches.length > 0 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="হাজিরার ধরন">
                {switches.map((s) => {
                  const active = s.SwitchID === switchId;
                  const on = Boolean(s.OnTimeMessage || s.AbsentMessage);
                  return (
                    <button
                      key={s.SwitchID}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSwitchId(s.SwitchID)}
                      className={`min-w-[150px] rounded-xl border px-4 py-2.5 text-left transition ${
                        active ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-SolaimanLipi text-[15px] font-bold text-slate-800">{s.TypeNameBangla || `সুইচ ${s.SwitchID}`}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {on ? 'চালু' : 'বন্ধ'}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {toBnDisplay(toHHMM(s.StartTime))} – {toBnDisplay(toHHMM(s.EndTime))}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Step>
      </FormProvider>

      {sw && (
        <>
          <Step n="২" title={`মেসেজ — ${sw.TypeNameBangla || ''}`} icon="SubMessage">
            <SmsTemplateEditor key={sw.SwitchID} sw={sw} shiftName={shift?.ShiftNameBangla} />
          </Step>

          <Step n="৩" title={`কারা এসএমএস পাবে — ${sw.TypeNameBangla || ''}`} icon="TbUserCheck">
            {!sw.OnTimeMessage && !sw.AbsentMessage && (
              <p className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                এই সুইচে এখনো মেসেজ সেভ করা হয়নি — ইউজার চালু থাকলেও মেসেজ সেভ না করা পর্যন্ত এসএমএস যাবে না।
              </p>
            )}
            <SmsUsersPanel key={sw.SwitchID} sw={sw} />
          </Step>
        </>
      )}

      <Step n={sw ? '৪' : '২'} title="অনুপস্থিত এসএমএস" icon="SubSms">
        <AbsentSmsSettings />
      </Step>
    </div>
  );
};

AttendanceSmsSettings.propTypes = {
  pageTitle: PropTypes.string,
};

export default AttendanceSmsSettings;
