// TeacherEduExpFields.jsx
// ✅ শিক্ষক ফর্ম (ধাপ ৪): শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা — একাধিক সারি (➕ দিয়ে যোগ, 🗑 দিয়ে মোছা)
//    আর যোগদানের হিজরী তারিখ (ইংরেজি তারিখ থেকে নিজে আসে, হাতে ঠিক করা যায়)
// ফর্মের নাম: Educations[] {BoardMadrasa, PassYearDate, Qualification, PassDivision},
//             Experiences[] {Experience}, JoiningDateHijri
import { useEffect, useRef } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

export const EMPTY_EDUCATION = { BoardMadrasa: '', PassYearDate: '', Qualification: '', PassDivision: '' };
export const EMPTY_EXPERIENCE = { Experience: '' };

const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const HIJRI_MONTHS_BN = [
  'মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জুমাদাল উলা', 'জুমাদাল আখিরাহ',
  'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ',
];

/** ইংরেজি তারিখ (YYYY-MM-DD / Date) -> "১০ জুমাদাল আখিরাহ ১৪৪৮" (উম্মুল কুরা হিসাব; চাঁদ দেখায় ১ দিন এদিক-ওদিক হতে পারে) */
export const toHijriBn = (value) => {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(d);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value);
    const day = get('day');
    const month = get('month');
    const year = get('year');
    if (!day || !month || !year || month > 12) return '';
    return `${toBn(day)} ${HIJRI_MONTHS_BN[month - 1]} ${toBn(year)}`;
  } catch {
    return ''; // পুরনো browser-এ islamic ক্যালেন্ডার না থাকলে হাতে লিখবে
  }
};

/** এডিটে: নতুন টেবিলের সারি, না থাকলে পুরনো এক-ঘরের তথ্য থেকে প্রথম সারি */
export const educationsFromTeacher = (t) => {
  if (Array.isArray(t?.Educations) && t.Educations.length) {
    return t.Educations.map((r) => ({
      BoardMadrasa: r.BoardMadrasa ?? '',
      PassYearDate: r.PassYearDate ?? '',
      Qualification: r.Qualification ?? '',
      PassDivision: r.PassDivision ?? '',
    }));
  }
  const legacy = {
    BoardMadrasa: t?.ExamBoardName ?? '',
    PassYearDate: t?.PasstedDate ? String(t.PasstedDate).slice(0, 10) : '',
    Qualification: t?.Qualification ?? '',
    PassDivision: t?.ResultDevision ?? '',
  };
  return Object.values(legacy).some((v) => String(v).trim()) ? [legacy] : [{ ...EMPTY_EDUCATION }];
};

export const experiencesFromTeacher = (t) => {
  if (Array.isArray(t?.Experiences) && t.Experiences.length) {
    return t.Experiences.map((r) => ({ Experience: r.Experience ?? '' }));
  }
  return String(t?.Experience ?? '').trim() ? [{ Experience: t.Experience }] : [{ ...EMPTY_EXPERIENCE }];
};

const inputCls =
  'h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-[14px] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

const IconPlus = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const IconTrash = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </svg>
);

const AddButton = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[13px] font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
  >
    <IconPlus />
    {children}
  </button>
);

const RemoveButton = ({ onClick, label = 'মুছুন' }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
  >
    <IconTrash />
  </button>
);

const GroupCard = ({ title, count, action, children }) => (
  <div className="rounded-xl border border-gray-200 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
      <h3 className="text-[15px] font-bold text-gray-800">
        {title} <span className="text-[12px] font-normal text-gray-500">({toBn(count)}টি)</span>
      </h3>
      {action}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

/** যোগদানের হিজরী তারিখ — JoiningDate বদলালে নিজে বসে (হাতে লেখা থাকলে মোছে না) */
export const JoiningHijriField = () => {
  const { register, setValue, getValues } = useFormContext();
  const joiningDate = useWatch({ name: 'JoiningDate' });
  const lastAuto = useRef('');

  useEffect(() => {
    const auto = toHijriBn(joiningDate);
    if (!auto) return;
    const cur = String(getValues('JoiningDateHijri') || '').trim();
    // ফাঁকা, বা আগের অটো মানটাই থাকলে তবেই বসাই
    if (!cur || cur === lastAuto.current) {
      setValue('JoiningDateHijri', auto, { shouldDirty: true });
    }
    lastAuto.current = auto;
  }, [joiningDate, getValues, setValue]);

  return (
    <div>
      <label className="mb-1 block font-medium text-black">যোগদানের তারিখ (হিজরী)</label>
      <input {...register('JoiningDateHijri')} maxLength={50} placeholder="যেমন: ১০ জুমাদাল আখিরাহ ১৪৪৮" className={inputCls} />
      <p className="mt-1 text-[11px] text-gray-500">ইংরেজি তারিখ থেকে নিজে আসে, দরকারে ঠিক করুন</p>
    </div>
  );
};

/** শিক্ষাগত যোগ্যতা + অভিজ্ঞতা — দুই গ্রুপ */
const TeacherEduExpFields = () => {
  const { register, control } = useFormContext();
  const edu = useFieldArray({ control, name: 'Educations' });
  const exp = useFieldArray({ control, name: 'Experiences' });

  // শেষ সারি মুছলে একটা খালি সারি রেখে দিই (ফর্ম ফাঁকা দেখায় না)
  const removeEdu = (i) => (edu.fields.length > 1 ? edu.remove(i) : edu.update(0, { ...EMPTY_EDUCATION }));
  const removeExp = (i) => (exp.fields.length > 1 ? exp.remove(i) : exp.update(0, { ...EMPTY_EXPERIENCE }));

  return (
    <div className="space-y-5 px-6 pb-6">
      {/* ---------------- শিক্ষাগত যোগ্যতা ---------------- */}
      <GroupCard
        title="শিক্ষাগত যোগ্যতা"
        count={edu.fields.length}
        action={<AddButton onClick={() => edu.append({ ...EMPTY_EDUCATION })}>যোগ্যতা যোগ করুন</AddButton>}
      >
        {/* বড় পর্দায় শিরোনাম */}
        <div className="mb-2 hidden grid-cols-[28px_1.4fr_1fr_1.4fr_1fr_40px] gap-2 px-1 text-[12px] font-semibold text-gray-500 lg:grid">
          <span>#</span>
          <span>সমাপনী / বোর্ড মাদরাসা</span>
          <span>পাসের সন ও তারিখ</span>
          <span>যোগ্যতার বর্ণনা</span>
          <span>বিভাগ</span>
          <span />
        </div>
        <div className="space-y-3">
          {edu.fields.map((f, i) => (
            <div
              key={f.id}
              className="grid grid-cols-1 gap-2 rounded-lg border border-gray-100 bg-gray-50/60 p-3 sm:grid-cols-2 lg:grid-cols-[28px_1.4fr_1fr_1.4fr_1fr_40px] lg:items-center lg:border-0 lg:bg-transparent lg:p-0"
            >
              <span className="text-[13px] font-semibold text-gray-600 sm:col-span-2 lg:col-span-1">{toBn(i + 1)}</span>
              <input {...register(`Educations.${i}.BoardMadrasa`)} maxLength={200} placeholder="বোর্ড / মাদরাসার নাম" aria-label="সমাপনী / বোর্ড মাদরাসা" className={inputCls} />
              <input {...register(`Educations.${i}.PassYearDate`)} maxLength={100} placeholder="যেমন: ১৪৩৫ হি." aria-label="পাসের সন ও তারিখ" className={inputCls} />
              <input {...register(`Educations.${i}.Qualification`)} maxLength={500} placeholder="যেমন: দাওরায়ে হাদীস" aria-label="যোগ্যতার বর্ণনা" className={inputCls} />
              <div className="flex gap-2 lg:contents">
                <input {...register(`Educations.${i}.PassDivision`)} maxLength={100} placeholder="যেমন: মুমতায" aria-label="বিভাগ" className={inputCls} />
                <RemoveButton onClick={() => removeEdu(i)} label={`${toBn(i + 1)} নম্বর যোগ্যতা মুছুন`} />
              </div>
            </div>
          ))}
        </div>
      </GroupCard>

      {/* ---------------- অভিজ্ঞতা ---------------- */}
      <GroupCard
        title="অভিজ্ঞতা বিবরণ"
        count={exp.fields.length}
        action={<AddButton onClick={() => exp.append({ ...EMPTY_EXPERIENCE })}>অভিজ্ঞতা যোগ করুন</AddButton>}
      >
        <div className="space-y-3">
          {exp.fields.map((f, i) => (
            <div key={f.id} className="flex items-start gap-2">
              <span className="w-6 pt-2.5 text-[13px] font-semibold text-gray-600">{toBn(i + 1)}</span>
              <textarea
                {...register(`Experiences.${i}.Experience`)}
                rows={2}
                maxLength={2000}
                placeholder="প্রতিষ্ঠান, পদ ও সময়কাল লিখুন"
                aria-label={`${toBn(i + 1)} নম্বর অভিজ্ঞতা`}
                className="min-h-[64px] w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-[14px] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <RemoveButton onClick={() => removeExp(i)} label={`${toBn(i + 1)} নম্বর অভিজ্ঞতা মুছুন`} />
            </div>
          ))}
        </div>
      </GroupCard>
    </div>
  );
};

export default TeacherEduExpFields;
