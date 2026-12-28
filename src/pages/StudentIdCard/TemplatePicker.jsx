import { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { FiCheck } from 'react-icons/fi';
import { useDeleteReportTemplateMutation, useGetCardImageUrlsQuery, useGetReportTemplatesQuery } from '../../features/reports/reportQuerySlice';
import StudentCard, { Scaled } from './StudentCard';
import TemplateModal from './TemplateModal';
import { kindOf, makeOptions } from './cardOptions';

const URL_REFRESH = 50 * 60 * 1000; // ছবির URL ১ ঘণ্টা চলে, তার আগেই নতুন আনা হয়
/** RustFS-এ রাখা ছবির চলতি URL বসায় */
const withImages = (options, urls) => ({
  ...options,
  bg: Object.fromEntries(Object.entries(options.bg).map(([side, url]) => [side, urls[options.bgKey[side]] || url])),
});

/** শেষবার যে টেমপ্লেট ব্যবহার হয়েছে, এই browser-এ */
export const lastKeyOf = (kind) => `${kind}IdCardTemplate`;
const NO_URLS = {};

/** টেমপ্লেটের সারি আর সেটিং modal (খোলার বোতাম পেজের হেডারে, editing দিয়ে খোলে); value না থাকলে পুরোনো ডিজাইন চলছে */
const TemplatePicker = ({ kind = 'student', value, onChange, editing, onEdit, legacy, student, inst, schoolCode }) => {
  const { type, ready, sample } = kindOf(kind);
  const { data, isLoading, isError } = useGetReportTemplatesQuery(type);
  const [remove] = useDeleteReportTemplateMutation();

  const imageKeys = useMemo(
    () => [...new Set((data || []).flatMap((t) => Object.values(t.Columns?.bgKey || {})).filter(Boolean))].sort(),
    [data]
  );
  const { data: urls = NO_URLS, isLoading: urlsLoading } = useGetCardImageUrlsQuery(imageKeys, { skip: !imageKeys.length, pollingInterval: URL_REFRESH });

  const templates = useMemo(
    () => [
      ...(data || []).map((t) => ({ key: `t${t.TemplateID}`, TemplateID: t.TemplateID, name: t.TemplateName, options: withImages(makeOptions(t.Columns, kind), urls) })),
      ...ready,
    ],
    [data, urls, kind, ready]
  );

  // বাছাই করা টেমপ্লেটের ছবির URL-ও নতুন রাখা
  useEffect(() => {
    if (!value?.TemplateID) return;
    const options = withImages(value.options, urls);
    if (Object.keys(options.bg).some((side) => options.bg[side] !== value.options.bg[side])) onChange({ ...value, options });
  }, [value, urls, onChange]);

  const choose = (template) => {
    localStorage.setItem(lastKeyOf(kind), template.key);
    onChange(template);
  };

  // প্রথমবার: শেষবার যেটা ব্যবহার হয়েছিল, না থাকলে তালিকার প্রথমটা
  useEffect(() => {
    if (value || legacy || isLoading || urlsLoading) return;
    onChange(templates.find((t) => t.key === localStorage.getItem(lastKeyOf(kind))) || templates[0]);
  }, [value, legacy, isLoading, urlsLoading, templates, onChange, kind]);

  const askDelete = async (template) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: 'টেমপ্লেট মুছে ফেলবেন?',
      text: `"${template.name}" আর ফেরত আনা যাবে না।`,
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'হ্যাঁ, মুছুন',
      cancelButtonText: 'না',
    });
    if (!isConfirmed) return;
    try {
      await remove(template.TemplateID).unwrap();
      toast.success('টেমপ্লেট মুছে ফেলা হয়েছে');
      onEdit(null);
      if (value?.TemplateID === template.TemplateID) choose(ready[0]);
    } catch (error) {
      toast.error(error?.status === 403 ? 'টেমপ্লেট মোছার অনুমতি নেই' : 'টেমপ্লেট মোছা যায়নি');
    }
  };

  const shownStudent = student || sample;
  return (
    <section className="mt-4">
      {isError && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-[14px] text-amber-800">সেভ করা টেমপ্লেট আনা যায়নি, তৈরি টেমপ্লেটগুলো ব্যবহার করতে পারবেন।</p>}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {value && (
          <div className="flex shrink-0 [justify-content:safe_center] gap-4 overflow-x-auto rounded-2xl bg-gray-100 p-4">
            {['front', ...(value.options.back ? ['back'] : [])].map((side) => (
              <Scaled key={side} scale={0.9}>
                <StudentCard side={side} student={shownStudent} inst={inst} options={value.options} schoolCode={schoolCode} />
              </Scaled>
            ))}
          </div>
        )}
        <ul className="flex min-w-0 flex-1 flex-wrap gap-3">
          {templates.map((t) => {
            const on = value?.key === t.key;
            return (
              <li key={t.key} className="relative">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(t)}
                  className={`flex w-[116px] flex-col items-center gap-2 rounded-xl border-2 p-2 transition ${on ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md'}`}
                >
                  <Scaled scale={0.42}>
                    <StudentCard side="front" student={sample} inst={inst} options={t.options} schoolCode={schoolCode} />
                  </Scaled>
                  <span className="w-full truncate text-center text-[13px] font-bold text-gray-700">{t.name}</span>
                </button>
                {on && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <FiCheck size={14} strokeWidth={3.5} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {editing && (
        <TemplateModal template={editing} student={shownStudent} inst={inst} schoolCode={schoolCode} onUse={choose} onDelete={askDelete} onClose={() => onEdit(null)} />
      )}
    </section>
  );
};
TemplatePicker.propTypes = {
  kind: PropTypes.oneOf(['student', 'teacher']),
  value: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  editing: PropTypes.object,
  onEdit: PropTypes.func.isRequired,
  legacy: PropTypes.bool,
  student: PropTypes.object,
  inst: PropTypes.object.isRequired,
  schoolCode: PropTypes.string,
};

export default TemplatePicker;
