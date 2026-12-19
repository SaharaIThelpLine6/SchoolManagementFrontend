// Admin: মডিউল যোগ/সম্পাদনা/মূল্য এবং মাদ্রাসাভিত্তিক অনুমতি ও বন্ধের তারিখ
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import { ModuleCard, Svg, Switch } from '../../components/modules/ModuleCard';
import { errorText, formatDate, formatPrice, formatQuantity, P } from '../../components/modules/moduleData';
import { setPageName } from '../../features/auth/authSlice';
import {
  useCreateAdminModuleMutation,
  useDeleteAdminModuleMutation,
  useGetAdminModulePaymentsQuery,
  useGetAdminModulesQuery,
  useGetSchoolModulesQuery,
  useSaveSchoolModuleMutation,
  useUpdateAdminModuleMutation,
} from '../../features/modules/modulesSlice';
import { useGetAllMadrasahQuery } from '../../features/userType/userTypeSlice';
import { DeleteModal, ModuleFormModal } from '../components/ModuleModals';

const PAGE_SIZE = 15;
const notifyError = (title, error) => Swal.fire({ icon: 'error', title, text: errorText(error) });

const ErrorBox = ({ error, onRetry }) => (
  <div role="alert" className="space-y-2">
    <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {errorText(error, 'তথ্য আনা যায়নি।')}
    </p>
    <Button type="button" onClick={onRetry}>আবার চেষ্টা</Button>
  </div>
);

ErrorBox.propTypes = { error: PropTypes.object, onRetry: PropTypes.func.isRequired };

/* ───────────── ট্যাব ১: মডিউল তালিকা ───────────── */
const ModuleList = () => {
  const { data: modules = [], isLoading, error, refetch } = useGetAdminModulesQuery();
  const [createModule, { isLoading: isCreating }] = useCreateAdminModuleMutation();
  const [updateModule, { isLoading: isUpdating }] = useUpdateAdminModuleMutation();
  const [deleteModule, { isLoading: isDeleting }] = useDeleteAdminModuleMutation();
  const [form, setForm] = useState(null); // null = বন্ধ, {} = নতুন, { module } = সম্পাদনা
  const [deleting, setDeleting] = useState(null);

  const handleSubmit = async (values) => {
    try {
      if (form.module) await updateModule({ ...values, id: form.module.id }).unwrap();
      else await createModule(values).unwrap();
      setForm(null);
    } catch (saveError) {
      notifyError('সংরক্ষণ করা যায়নি', saveError);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteModule(deleting.id).unwrap();
      setDeleting(null);
    } catch (deleteError) {
      notifyError('মুছা যায়নি', deleteError);
    }
  };

  if (isLoading) return <p className="p-6 text-center text-sm text-gray-500">লোড হচ্ছে...</p>;
  if (error) return <ErrorBox error={error} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => setForm({})}>+ নতুন মডিউল</Button>
      </div>

      {modules.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          কোনো মডিউল নেই। “নতুন মডিউল” বাটনে ক্লিক করে যোগ করুন।
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(360px,100%),1fr))] gap-4">
          {modules.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              on
              badges={
                <span className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
                  {module.defaultEnabled ? 'সব মাদ্রাসায় অনুমোদিত' : 'শুধু অনুমতি দিলে চালু'}
                </span>
              }
            >
              <div className="mt-3.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ module })}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Svg paths={P.edit} className="h-4 w-4" />
                  সম্পাদনা
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(module)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-600 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Svg paths={P.trash} className="h-4 w-4" />
                  মুছুন
                </button>
              </div>
            </ModuleCard>
          ))}
        </div>
      )}

      {form && (
        <ModuleFormModal
          module={form.module}
          onClose={() => setForm(null)}
          onSubmit={handleSubmit}
          isSaving={isCreating || isUpdating}
        />
      )}
      {deleting && (
        <DeleteModal
          module={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={handleDelete}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
};

/* ───────────── ট্যাব ২: মাদ্রাসাভিত্তিক অনুমতি ───────────── */
const statusOf = (module) => {
  if (!module.allowed && module.purchasable) return { text: 'কেনা হয়নি', cls: 'bg-gray-100 text-gray-600' };
  if (!module.allowed) return { text: 'অনুমতি নেই', cls: 'bg-gray-100 text-gray-600' };
  if (module.expired) return { text: 'তারিখ শেষ, বন্ধ', cls: 'bg-red-100 text-red-700' };
  if (!module.enabled) return { text: 'মাদ্রাসা বন্ধ রেখেছে', cls: 'bg-amber-100 text-amber-800' };
  return { text: 'চালু', cls: 'bg-emerald-100 text-emerald-800' };
};

const SchoolModuleRow = ({ databaseName, module }) => {
  const [saveModule, { isLoading }] = useSaveSchoolModuleMutation();
  const [allowed, setAllowed] = useState(module.allowed);
  const [disableDate, setDisableDate] = useState(module.disableDate || '');
  const status = statusOf(module);
  const dirty = allowed !== module.allowed || disableDate !== (module.disableDate || '');

  const handleSave = async () => {
    try {
      await saveModule({ databaseName, id: module.id, allowed, disableDate: disableDate || null }).unwrap();
    } catch (error) {
      notifyError('সংরক্ষণ করা যায়নি', error);
    }
  };

  return (
    <li className="space-y-2 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-gray-800">{module.title}</p>
          <p className="text-xs text-gray-500">
            {formatPrice(module.price, module.priceType)}
            <span className={`ml-2 inline-block rounded-full px-2 py-0.5 font-semibold ${status.cls}`}>
              {status.text}
            </span>
          </p>
        </div>
        <Switch checked={allowed} onChange={setAllowed} label={`${module.title} অনুমতি`} disabled={isLoading} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-2 text-gray-600">
          বন্ধের তারিখ
          <input
            type="date"
            value={disableDate}
            onChange={(event) => setDisableDate(event.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1 text-gray-800"
          />
        </label>
        {disableDate && (
          <button
            type="button"
            onClick={() => setDisableDate('')}
            className="text-xs font-semibold text-red-600 underline"
          >
            তারিখ মুছুন
          </button>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || isLoading}
          className="ml-auto rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
          {isLoading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ'}
        </button>
      </div>
      {allowed && disableDate && (
        <p className="text-xs text-amber-700">{formatDate(disableDate)} তারিখ থেকে মডিউলটি বন্ধ থাকবে।</p>
      )}
      {!allowed && !module.purchasable && module.price > 0 && (
        <p className="text-xs text-gray-500">
          অনুমতি বন্ধ থাকলে মাদ্রাসা মডিউলটি কিনতেও পারবে না। কেনার সুযোগ দিতে অনুমতি চালু করে বন্ধের তারিখ আজকের দিন।
        </p>
      )}
    </li>
  );
};

SchoolModuleRow.propTypes = {
  databaseName: PropTypes.string.isRequired,
  module: PropTypes.object.isRequired,
};

const SchoolPanel = ({ school }) => {
  const databaseName = school.DatabaseName;
  const { data, isLoading, error, refetch } = useGetSchoolModulesQuery(databaseName, {
    refetchOnMountOrArgChange: true,
  });

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="border-b border-gray-100 pb-3">
        <h3 className="text-base font-bold text-gray-800 md:text-lg">{school.InstituteName || databaseName}</h3>
        <p className="text-xs text-gray-500">
          কোড: {school.UserCode || '-'} · ডাটাবেস: <span className="font-mono">{databaseName}</span>
        </p>
      </div>
      {isLoading && <p className="py-4 text-sm text-gray-500">লোড হচ্ছে...</p>}
      {error && (
        <div className="pt-3">
          <ErrorBox error={error} onRetry={refetch} />
        </div>
      )}
      {!error && data && (
        <ul className="divide-y divide-gray-100">
          {data.modules.map((module) => (
            // key তে সার্ভারের মান আছে, তাই সেভের পর সারিটি নতুন মান নিয়ে শুরু হয়
            <SchoolModuleRow
              key={`${module.id}-${module.allowed}-${module.disableDate}`}
              databaseName={databaseName}
              module={module}
            />
          ))}
          {data.modules.length === 0 && <li className="py-4 text-sm text-gray-500">কোনো মডিউল নেই।</li>}
        </ul>
      )}
    </section>
  );
};

SchoolPanel.propTypes = {
  school: PropTypes.shape({
    DatabaseName: PropTypes.string.isRequired,
    InstituteName: PropTypes.string,
    UserCode: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
};

const SchoolAccess = () => {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  // টাইপ থামার পর খোঁজ
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isFetching, isError } = useGetAllMadrasahQuery({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
  });
  const schools = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        {/* Input এর ভেতরে h-full আছে, তাই আলাদা div */}
        <div>
          <Input
            label="প্রতিষ্ঠান খুঁজুন"
            name="module-school-search"
            placeholder="কোড বা নাম"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <ul className="mt-3 divide-y divide-gray-100 text-sm">
          {isFetching && <li className="py-6 text-center text-gray-500">লোড হচ্ছে...</li>}
          {!isFetching && isError && <li className="py-6 text-center text-red-600">তালিকা আনা যায়নি।</li>}
          {!isFetching && !isError && schools.length === 0 && (
            <li className="py-6 text-center text-gray-500">কোনো প্রতিষ্ঠান পাওয়া যায়নি।</li>
          )}
          {!isFetching &&
            schools.map((school) => {
              const isSelected = selected?.DatabaseName === school.DatabaseName;
              return (
                <li key={school.ID ?? school.DatabaseName}>
                  <button
                    type="button"
                    onClick={() => setSelected(school)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left ${
                      isSelected ? 'bg-indigo-600 text-white' : 'text-gray-800 hover:bg-indigo-50'
                    }`}
                  >
                    <span className="w-14 shrink-0 tabular-nums">{school.UserCode}</span>
                    <span className="min-w-0 flex-1">{school.InstituteName || school.DatabaseName}</span>
                  </button>
                </li>
              );
            })}
        </ul>
        <div className="mt-3 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || isFetching}
            className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40"
          >
            আগের
          </button>
          <span className="text-gray-600">পৃষ্ঠা {page} / {totalPages}</span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || isFetching}
            className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40"
          >
            পরের
          </button>
        </div>
      </section>

      {selected ? (
        <SchoolPanel key={selected.DatabaseName} school={selected} />
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          তালিকা থেকে একটি প্রতিষ্ঠান নির্বাচন করুন।
        </div>
      )}
    </div>
  );
};

/* ───────────── ট্যাব ৩: কেনার হিসাব ───────────── */
const PaymentList = () => {
  const { data: payments = [], isLoading, error, refetch } = useGetAdminModulePaymentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  if (isLoading) return <p className="p-6 text-center text-sm text-gray-500">লোড হচ্ছে...</p>;
  if (error) return <ErrorBox error={error} onRetry={refetch} />;

  return (
    <section className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <table className="w-full min-w-[860px] text-left text-sm text-gray-700">
        <thead className="bg-gray-50">
          <tr>
            {['কোড', 'প্রতিষ্ঠান', 'মডিউল', 'মেয়াদ', 'টাকা', 'বিকাশ নম্বর', 'TrxID', 'বন্ধের তারিখ'].map((head) => (
              <th key={head} className="px-3 py-2 font-semibold">{head}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {payments.length === 0 && (
            <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-500">এখনো কেউ মডিউল কেনেনি।</td></tr>
          )}
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="px-3 py-2 tabular-nums">{payment.userCode ?? '-'}</td>
              <td className="px-3 py-2">{payment.school}</td>
              <td className="px-3 py-2">{payment.moduleTitle}</td>
              <td className="px-3 py-2">{formatQuantity(payment.quantity, payment.priceType)}</td>
              <td className="px-3 py-2">৳{payment.amount.toLocaleString('bn-BD')}</td>
              <td className="px-3 py-2 tabular-nums">{payment.payerAccount}</td>
              <td className="px-3 py-2 font-mono text-xs">{payment.transactionID}</td>
              <td className="px-3 py-2">{payment.validUntil ? formatDate(payment.validUntil) : 'মেয়াদ নেই'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

/* ───────────── মূল পেজ ───────────── */
const TABS = [
  { key: 'list', label: 'মডিউল তালিকা' },
  { key: 'schools', label: 'মাদ্রাসার অনুমতি' },
  { key: 'payments', label: 'কেনার হিসাব' },
];

const AdminModules = () => {
  const dispatch = useDispatch();
  const [tab, setTab] = useState('list');

  useEffect(() => {
    dispatch(setPageName('মডিউল ব্যবস্থাপনা'));
  }, [dispatch]);

  return (
    <div className="space-y-4 p-3 font-default md:p-4">
      <h2 className="text-lg font-bold text-gray-800 md:text-xl">মডিউল ব্যবস্থাপনা</h2>
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-pressed={tab === key}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${
              tab === key ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'list' && <ModuleList />}
      {tab === 'schools' && <SchoolAccess />}
      {tab === 'payments' && <PaymentList />}
    </div>
  );
};

export default AdminModules;
