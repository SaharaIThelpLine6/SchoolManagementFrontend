import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FiCheck, FiCreditCard, FiLock, FiPlus, FiSearch, FiSettings } from 'react-icons/fi';
import { setPageName } from '../../features/auth/authSlice';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import { useGetDesignationQuery, useGetTeacherIdCardListQuery } from '../../features/teachers/teachersSlice';
import { getSchoolCode } from '../StudentCardQr';
import CardPrint from '../StudentIdCard/CardPrint';
import PrintButton from '../StudentIdCard/PrintButton';
import TemplatePicker, { lastKeyOf } from '../StudentIdCard/TemplatePicker';
import { bn, imageSource, kindOf, makeOptions, toTeacher } from '../StudentIdCard/cardOptions';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

/* শুধু অ্যাডমিন: Owner, Project Administrator, Project Moderator, Reseller, Users Admin */
const canUseTeacherIdCard = (permissionType) => [1, 2, 3, 4, 5].includes(Number(permissionType));

const READY = kindOf('teacher').ready;

const OLD_NOTE = 'এই কার্ডটি প্রতিষ্ঠানের সম্পত্তি। কোথাও পাওয়া গেলে নিচের ঠিকানায় ফেরত দেওয়ার অনুরোধ রইল।'; // আগের ডিফল্ট লেখা
/** আগের পেজের সেটিং (শুধু এই browser-এ ছিল) প্রথমবার টেমপ্লেট হিসেবে আসে, যাতে সাজানো কার্ড হারিয়ে না যায় */
const oldSettings = () => {
  try {
    const old = JSON.parse(localStorage.getItem('teacherIdCardSettings'));
    if (!old || localStorage.getItem(lastKeyOf('teacher'))) return null;
    const { template: design = 'royal', show = {}, ...rest } = old;
    if (rest.backNote === OLD_NOTE) delete rest.backNote;
    const at = (key, on) => ((show[key] ?? on) ? 'front' : 'off');
    const qr = show.qr ?? true;
    const options = makeOptions(
      { ...rest, design, fields: { blood: at('blood', true), mobile: at('mobile', true), joining: at('joining', false) }, qr: { front: qr, back: qr } },
      'teacher'
    );
    return JSON.stringify(options) === JSON.stringify(READY[0].options) ? null : { key: 'old', name: '', options };
  } catch {
    return null;
  }
};

const field =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const card = 'rounded-2xl border border-gray-200 bg-white';

const TeacherIdCard = ({ pageTitle }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_id_card, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_id_card, 'edit');
  const canDelete = hasPermission(permissionsDataList.teacher_id_card, 'delete');
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const allowed = canUseTeacherIdCard(user?.permissionType);

  const [template, setTemplate] = useState(oldSettings);
  const [editing, setEditing] = useState(null);
  const [dnid, setDnid] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [previewId, setPreviewId] = useState(null);
  const [printing, setPrinting] = useState(false);

  const { data: teachers = [], isLoading, isError } = useGetTeacherIdCardListQuery({}, { skip: !allowed });
  const { data: designations = [] } = useGetDesignationQuery(undefined, { skip: !allowed });
  const { data: info } = useGetInstitutionInfoQuery(undefined, { skip: !allowed });
  const schoolCode = getSchoolCode();

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  const inst = useMemo(
    () => ({
      name: info?.InstitutionName || 'প্রতিষ্ঠানের নাম',
      arabicName: info?.AraInstitutionName || '',
      address: info?.Address || '',
      phone: info?.ContactNumber || '',
      email: info?.Email || '',
      website: info?.Website || '',
      logo: imageSource(info?.Logo),
      sign: imageSource(info?.SignaturePrincipal),
    }),
    [info]
  );

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter(
      (t) =>
        (!dnid || String(t.DNID) === dnid) &&
        (!q || `${t.UserName} ${t.UserCode} ${t.Mobile1 ?? ''} ${t.Designation ?? ''}`.toLowerCase().includes(q))
    );
  }, [teachers, dnid, search]);

  const picked = teachers.filter((t) => selected.includes(t.UserID));
  const preview = teachers.find((t) => t.UserID === previewId) || picked[0] || shown[0];
  const allShownOn = shown.length > 0 && shown.every((t) => selected.includes(t.UserID));

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAllShown = () =>
    setSelected((s) =>
      allShownOn ? s.filter((id) => !shown.some((t) => t.UserID === id)) : [...new Set([...s, ...shown.map((t) => t.UserID)])]
    );

  const print = () => {
    if (picked.length) setPrinting(true);
    else toast.warn('আগে অন্তত একজন শিক্ষক বাছাই করুন');
  };

  if (!allowed) {
    return (
      <div className="font-SolaimanLipi flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
        <FiLock size={34} className="text-gray-400" />
        <h2 className="text-[19px] font-bold text-gray-800">এই পাতা শুধু অ্যাডমিনের জন্য</h2>
        <p className="text-[15px] text-gray-500">শিক্ষকের আইডি কার্ড তৈরি করতে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।</p>
      </div>
    );
  }

  return (
    <div className="font-SolaimanLipi flex flex-col gap-4 text-gray-800">
      {/* ------------------------------------------------ হেডার */}
      <header className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white">
            <FiCreditCard size={24} />
          </span>
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-white">শিক্ষকের আইডি কার্ড</h1>
            <p className="text-[14px] text-indigo-50">টেমপ্লেট বাছাই করুন, শিক্ষক নির্বাচন করুন, তারপর প্রিন্ট করুন</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="whitespace-nowrap rounded-lg bg-white/15 px-3 py-2 text-[14px] text-white">
            বাছাই <b className="text-[17px]">{bn(picked.length)}</b> জন
          </span>
          {canAdd && (
            <button
              type="button"
              onClick={() => setEditing({ isNew: true, name: '', options: (template || READY[0]).options })}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-[14px] font-bold text-indigo-700 shadow transition hover:bg-indigo-50"
            >
              <FiPlus size={17} /> নতুন টেমপ্লেট
            </button>
          )}
          {/* তৈরি ডিজাইন বদলানো যায় না, তাই সেটিং শুধু নিজের সেভ করা টেমপ্লেটে */}
          {(canAdd || canEdit || canDelete) && template?.TemplateID && (
            <button
              type="button"
              onClick={() => setEditing(template)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/50 bg-white/15 px-4 py-2 text-[14px] font-bold text-white transition hover:bg-white/30"
            >
              <FiSettings size={16} /> টেমপ্লেট সেটিং
            </button>
          )}
        </div>
      </header>

      {/* ------------------------------------------------ টেমপ্লেট */}
      <div className={`${card} px-4 pb-4`}>
        <TemplatePicker
          kind="teacher"
          value={template}
          onChange={setTemplate}
          editing={editing}
          onEdit={setEditing}
          student={preview && toTeacher(preview)}
          inst={inst}
          schoolCode={schoolCode}
        />
      </div>

      {/* ------------------------------------------------ শিক্ষকের তালিকা */}
      <section className={`${card} min-w-0`}>
        <div className="grid gap-4 border-b border-gray-100 p-4 md:grid-cols-4 md:items-center md:justify-items-start">
          <label className="relative block w-full md:col-span-2">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, কোড বা মোবাইল দিয়ে খুঁজুন"
              aria-label="শিক্ষক খুঁজুন"
              className={`${field} pl-9`}
            />
          </label>
          <select value={dnid} onChange={(e) => setDnid(e.target.value)} aria-label="পদবী" className={field}>
            <option value="">সকল পদবী</option>
            {designations.map((d) => (
              <option key={d.DNID} value={d.DNID}>
                {d.Designation}
              </option>
            ))}
          </select>
          <PrintButton type="button" onClick={print} count={picked.length} printing={printing} disabled={printing || !template} />
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]">
          <button type="button" onClick={toggleAllShown} disabled={!shown.length} className="flex items-center gap-2 font-semibold text-indigo-700 disabled:opacity-40">
            <span className={`flex h-5 w-5 items-center justify-center rounded border-2 ${allShownOn ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300'}`}>
              {allShownOn && <FiCheck size={13} strokeWidth={3.5} />}
            </span>
            {allShownOn ? 'সব বাদ দিন' : 'সব বাছাই করুন'}
          </button>
          <span className="text-gray-500">
            {bn(shown.length)} জন শিক্ষক
            {selected.length > 0 && (
              <button type="button" onClick={() => setSelected([])} className="ml-3 font-semibold text-rose-600">
                বাছাই মুছুন
              </button>
            )}
          </span>
        </div>

        <ul className="grid max-h-[640px] gap-2 overflow-y-auto px-4 pb-4 sm:grid-cols-2 xl:grid-cols-3">
          {isLoading && <li className="col-span-full py-12 text-center text-gray-400">লোড হচ্ছে…</li>}
          {isError && <li className="col-span-full py-12 text-center text-rose-500">শিক্ষকের তালিকা আনা যায়নি</li>}
          {!isLoading && !isError && !shown.length && (
            <li className="col-span-full py-12 text-center text-gray-400">কোনো শিক্ষক পাওয়া যায়নি</li>
          )}
          {shown.map((t) => {
            const on = selected.includes(t.UserID);
            return (
              <li key={t.UserID}>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                    on ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-label={`${t.UserName} বাছাই`}
                    onClick={() => toggle(t.UserID)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white'
                    }`}
                  >
                    {on && <FiCheck size={15} strokeWidth={3.5} />}
                  </button>
                  {t.Photo ? (
                    <img src={t.Photo} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[17px] font-bold text-indigo-700">
                      {(t.UserName || '?').trim().charAt(0)}
                    </span>
                  )}
                  <button type="button" onClick={() => setPreviewId(t.UserID)} className="min-w-0 flex-1 text-left" title="নমুনায় দেখুন">
                    <span className="block truncate text-[15px] font-bold">{t.UserName}</span>
                    <span className="block truncate text-[13px] text-gray-500">
                      {bn(t.UserCode)} · {t.Designation || 'পদবী নেই'}
                    </span>
                  </button>
                  {!t.Photo && <span className="shrink-0 rounded-full bg-amber-100 px-2 text-[12px] font-bold text-amber-800">ছবি নেই</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {printing && (
        <CardPrint students={picked.map(toTeacher)} inst={inst} options={template.options} schoolCode={schoolCode} onDone={() => setPrinting(false)} />
      )}
    </div>
  );
};

TeacherIdCard.propTypes = { pageTitle: PropTypes.string };

export default TeacherIdCard;
