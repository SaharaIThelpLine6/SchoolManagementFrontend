// হাজিরা এসএমএস → একটি সুইচে যুক্ত ইউজারদের মধ্যে কে এসএমএস পাবে (Time_SMSUser.Action)
import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { FormProvider, useForm } from 'react-hook-form';
import SvgIcon from '../../components/icons/SvgIcon';
import DefaultSelect from '../../components/Forms/DefaultSelect';
import { useGetUserTypesQuery } from '../../features/userType/userTypeSlice';
import { useGetSessionsQuery } from '../../features/session/sessionSlice';
import { useGetSubClassListQuery } from '../../features/class/classQuerySlice';
import { useGetResidentialQuery } from '../../features/settings/settingsQuerySlice';
import { useGetAttendanceSmsUsersQuery, useSetAttendanceSmsUsersMutation } from '../../features/attendance/attendanceSlice';
import { errorText, toBnDigits } from '../deviceTimeSettings/timeUtils';
import { validMobile } from './smsText';

const STUDENT_TYPE = 1;
const EMPTY = [];

const matches = (u, q) =>
  !q ||
  String(u.UserName || '').toLowerCase().includes(q) ||
  String(u.FatherName || '').toLowerCase().includes(q) ||
  String(u.UserCode ?? '').includes(q) ||
  String(u.Mobile1 ?? '').includes(q);

const Toggle = ({ checked, onChange, disabled, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${
      checked ? 'bg-emerald-500' : 'bg-slate-300'
    }`}
  >
    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
);

Toggle.propTypes = { checked: PropTypes.bool, onChange: PropTypes.func, disabled: PropTypes.bool, label: PropTypes.string };

const SmsUsersPanel = ({ sw }) => {
  const methods = useForm({ defaultValues: { UserTypeID: String(STUDENT_TYPE), SessionID: '', SubClassID: '', ResidentialID: '' } });
  const { watch, setValue } = methods;
  const [userTypeId, sessionId, subClassId, residentialId] = watch(['UserTypeID', 'SessionID', 'SubClassID', 'ResidentialID']);
  const isStudent = Number(userTypeId) === STUDENT_TYPE;

  const { data: userTypes = EMPTY } = useGetUserTypesQuery();
  const { data: sessions = EMPTY } = useGetSessionsQuery();
  const { data: subClasses = EMPTY } = useGetSubClassListQuery();
  const { data: residentials = EMPTY } = useGetResidentialQuery();

  const skip = !userTypeId || (isStudent && !sessionId);
  const { data, isFetching, error } = useGetAttendanceSmsUsersQuery(
    {
      ShiftID: sw.ShiftID,
      SwitchID: sw.SwitchID,
      UserTypeID: userTypeId,
      SessionID: isStudent ? sessionId : '',
      SubClassID: isStudent ? subClassId : '',
      ResidentialStatusId: isStudent ? residentialId : '',
    },
    { skip }
  );
  const users = useMemo(() => (skip ? EMPTY : data?.data || EMPTY), [data, skip]);
  const [setSmsUsers, { isLoading: isSaving }] = useSetAttendanceSmsUsersMutation();

  const [search, setSearch] = useState('');
  const [show, setShow] = useState('all');
  const [selected, setSelected] = useState(new Set());
  const [busyId, setBusyId] = useState(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => matches(u, q) && (show === 'all' || (show === 'on' ? u.smsOn : !u.smsOn)));
  }, [users, search, show]);

  useEffect(() => setSelected(new Set()), [sw.SwitchID, userTypeId, sessionId, subClassId, residentialId, show]);

  const onCount = users.filter((u) => u.smsOn).length;
  const noMobile = users.filter((u) => u.smsOn && !validMobile(u.Mobile1)).length;
  const allOn = visible.length > 0 && visible.every((u) => selected.has(u.UserID));

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      visible.forEach((u) => (allOn ? next.delete(u.UserID) : next.add(u.UserID)));
      return next;
    });

  const apply = async (list, on, { quiet = false } = {}) => {
    if (!list.length) return;
    try {
      const res = await setSmsUsers({
        ShiftID: sw.ShiftID,
        SwitchID: sw.SwitchID,
        on,
        users: list.map((u) => ({ UserID: u.UserID, SessionID: u.SessionID, SubClassID: u.SubClassID })),
      }).unwrap();
      if (!quiet) toast.success(res?.message || 'সেভ হয়েছে');
      setSelected(new Set());
    } catch (err) {
      toast.error(errorText(err, 'সেভ করা যায়নি'));
    }
  };

  const toggleUser = async (u) => {
    setBusyId(u.UserID);
    await apply([u], !u.smsOn, { quiet: true });
    setBusyId(null);
  };

  const selectedUsers = users.filter((u) => selected.has(u.UserID));

  return (
    <FormProvider {...methods}>
      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 md:grid-cols-4">
        <DefaultSelect
          label="ইউজার টাইপ"
          registerKey="UserTypeID"
          options={userTypes}
          valueField="ID"
          nameField="TypeName"
          defaultValue="নির্বাচন করুন"
          initialValue={String(STUDENT_TYPE)}
          onChange={() => {
            setValue('SessionID', '');
            setValue('SubClassID', '');
            setValue('ResidentialID', '');
          }}
        />
        {isStudent && (
          <>
            <DefaultSelect label="সেশন" require registerKey="SessionID" options={sessions} valueField="SessionID" nameField="SessionName" defaultValue="সেশন নির্বাচন করুন" />
            <DefaultSelect label="সাব-ক্লাস" registerKey="SubClassID" options={subClasses} valueField="SubClassID" nameField="SubClass" defaultValue="সব সাব-ক্লাস" />
            <DefaultSelect label="আবাসিক অবস্থা" registerKey="ResidentialID" options={residentials} valueField="RDID" nameField="ResidentialName" defaultValue="সব" />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          মোট <b className="text-slate-800">{toBnDigits(users.length)}</b> জন · এসএমএস চালু{' '}
          <b className="text-emerald-700">{toBnDigits(onCount)}</b> জন
          {noMobile > 0 && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
              {toBnDigits(noMobile)} জনের সঠিক মোবাইল নেই
            </span>
          )}
        </p>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <select
            aria-label="এসএমএস অবস্থা অনুযায়ী দেখুন"
            value={show}
            onChange={(e) => setShow(e.target.value)}
            className="h-[34px] shrink-0 rounded-lg border border-slate-300 bg-white px-2 text-[12px] outline-none focus:border-blue-500"
          >
            <option value="all">সবাই</option>
            <option value="on">এসএমএস চালু</option>
            <option value="off">এসএমএস বন্ধ</option>
          </select>
          <div className="relative w-full sm:w-[220px]">
            <SvgIcon name="FaSearch" size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="ইউজার খুঁজুন"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, কোড বা মোবাইল"
              className="h-[34px] w-full rounded-lg border border-slate-300 bg-white pl-8 pr-2 text-[13px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      <div className="max-h-[520px] min-h-[220px] overflow-y-auto border-t border-slate-100">
        {skip && <p className="p-8 text-center text-sm text-slate-500">ইউজার টাইপ{isStudent ? ' ও সেশন' : ''} নির্বাচন করুন।</p>}
        {!skip && isFetching && !data && <p className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</p>}
        {!skip && error && <p className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorText(error, 'তথ্য আনা যায়নি।')}</p>}
        {!skip && !error && data && visible.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            {users.length ? 'এই ফিল্টারে কেউ নেই।' : 'এই সুইচে কেউ যুক্ত নেই। আগে "টাইম সেটিংস" থেকে ইউজারদের শিফটে যুক্ত করুন।'}
          </p>
        )}
        {visible.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-white text-xs text-slate-500 shadow-[0_1px_0_#e2e8f0]">
              <tr>
                <th className="w-10 px-4 py-2">
                  <input type="checkbox" aria-label="সবাইকে নির্বাচন" checked={allOn} onChange={toggleAll} className="h-4 w-4 accent-blue-600" />
                </th>
                <th className="px-2 py-2 font-semibold">কোড</th>
                <th className="px-2 py-2 font-semibold">নাম</th>
                <th className="px-2 py-2 font-semibold">মোবাইল</th>
                <th className="px-4 py-2 text-right font-semibold">এসএমএস</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => {
                const okMobile = validMobile(u.Mobile1);
                return (
                  <tr key={u.UserID} className={selected.has(u.UserID) ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        aria-label={`${u.UserName} নির্বাচন`}
                        checked={selected.has(u.UserID)}
                        onChange={() => toggleOne(u.UserID)}
                        className="h-4 w-4 accent-blue-600"
                      />
                    </td>
                    <td className="px-2 py-2 font-mono text-xs text-slate-600">{u.UserCode}</td>
                    <td className="max-w-[240px] px-2 py-2">
                      <p className="truncate font-SolaimanLipi text-[15px] font-semibold text-slate-800">{u.UserName || '-'}</p>
                      <p className="truncate font-SolaimanLipi text-xs text-slate-500">
                        {[u.FatherName, u.SubClassName || u.ClassName].filter(Boolean).join(' · ')}
                      </p>
                    </td>
                    <td className="px-2 py-2">
                      {okMobile ? (
                        <span className="font-mono text-xs text-slate-700">{u.Mobile1}</span>
                      ) : (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700 ring-1 ring-amber-200" title={u.Mobile1 || ''}>
                          {u.Mobile1 ? 'নম্বর সঠিক নয়' : 'মোবাইল নেই'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex justify-end">
                        <Toggle
                          checked={Boolean(u.smsOn)}
                          disabled={busyId === u.UserID || isSaving}
                          onChange={() => toggleUser(u)}
                          label={`${u.UserName} — এসএমএস ${u.smsOn ? 'বন্ধ' : 'চালু'} করুন`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
        <p className="text-xs text-slate-600 tabular-nums">
          নির্বাচিত <b className="text-slate-800">{toBnDigits(selectedUsers.length)}</b> জন
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => apply(selectedUsers, false)}
            disabled={!selectedUsers.length || isSaving}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            এসএমএস বন্ধ
          </button>
          <button
            type="button"
            onClick={() => apply(selectedUsers, true)}
            disabled={!selectedUsers.length || isSaving}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSaving ? 'সেভ হচ্ছে...' : 'এসএমএস চালু'}
          </button>
        </div>
      </div>
    </FormProvider>
  );
};

SmsUsersPanel.propTypes = {
  sw: PropTypes.object.isRequired,
};

export default SmsUsersPanel;
