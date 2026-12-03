// মাদরাসার মডিউল পেজ: মডিউল দেখা, অনুমোদিত মডিউল চালু/বন্ধ করা ও বিকাশে কেনা।
// মডিউল যোগ, মূল্য, অনুমতি ও বন্ধের তারিখ অ্যাডমিনে (Admin/pages/AdminModules.jsx)।
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { useGetMyModulesQuery, useToggleMyModuleMutation } from '../features/modules/modulesSlice';
import { ModuleCard, Svg, Switch } from './modules/ModuleCard';
import { errorText, formatDate, P, themes } from './modules/moduleData';
import PurchaseHistory from './modules/PurchaseHistory';
import PurchaseModal from './modules/PurchaseModal';

const SchoolModuleCard = ({ module, canToggle, onBuy }) => {
  const t = themes[module.theme] || themes.orange;
  const [toggleModule, { isLoading }] = useToggleMyModuleMutation();
  // null = এখনো কিছু বদলানো হয়নি, সার্ভারের অবস্থাই দেখাবে
  const [draft, setDraft] = useState(null);
  const [justSaved, setJustSaved] = useState(false);

  const available = module.allowed && !module.expired;
  const enabled = available && (draft ?? module.enabled);
  const canBuy = canToggle && module.purchasable;
  const dirty = available && draft !== null && draft !== module.enabled;

  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [justSaved]);

  const handleSave = async () => {
    if (!dirty) return;
    try {
      await toggleModule({ id: module.id, enabled: draft }).unwrap();
      setJustSaved(true);
    } catch (error) {
      setDraft(null);
      Swal.fire({ icon: 'error', title: 'সংরক্ষণ করা যায়নি', text: errorText(error) });
    }
  };

  const buttonStyle = justSaved
    ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-[0_10px_24px_-8px_rgba(5,150,105,0.7)]'
    : dirty
      ? `bg-gradient-to-b ${t.btn} text-white active:scale-[0.98]`
      : 'bg-slate-100 text-slate-400 cursor-not-allowed';

  return (
    <ModuleCard
      module={module}
      on={enabled}
      headerAction={
        <Switch
          checked={enabled}
          onChange={(value) => {
            setJustSaved(false);
            setDraft(value);
          }}
          label={`${module.title} চালু/বন্ধ`}
          disabled={!available || !canToggle || isLoading}
        />
      }
      badges={
        available && module.disableDate ? (
          <span className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-800 ring-1 ring-inset ring-amber-200">
            বন্ধ হবে <b>{formatDate(module.disableDate)}</b>
          </span>
        ) : null
      }
    >
      {!available && (
        <p className="mt-3.5 rounded-2xl bg-rose-50 px-4 py-3 text-center text-sm font-semibold text-rose-600 ring-1 ring-inset ring-rose-100">
          {module.allowed
            ? `${formatDate(module.disableDate)} থেকে বন্ধ আছে।`
            : 'আপনার প্রতিষ্ঠানের জন্য চালু নেই।'}{' '}
          {canBuy ? 'কিনলেই চালু হবে।' : 'চালু করতে কর্তৃপক্ষের সাথে যোগাযোগ করুন।'}
        </p>
      )}
      {available && canToggle && (
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || isLoading}
          className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none ${t.focus} ${buttonStyle}`}
        >
          {justSaved && <Svg paths={P.check} className="h-4 w-4" strokeWidth={3} />}
          {justSaved ? 'সংরক্ষিত হয়েছে' : 'সংরক্ষণ করুন'}
        </button>
      )}
      {canBuy && (
        <button
          type="button"
          onClick={() => onBuy(module)}
          className="mt-3 w-full rounded-2xl bg-[#E2136E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#c20f5e] focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2"
        >
          {!available ? 'বিকাশে কিনুন' : module.priceType === 'once' ? 'বিকাশে স্থায়ীভাবে কিনুন' : 'বিকাশে মেয়াদ বাড়ান'}
        </button>
      )}
    </ModuleCard>
  );
};

SchoolModuleCard.propTypes = {
  module: PropTypes.object.isRequired,
  canToggle: PropTypes.bool.isRequired,
  onBuy: PropTypes.func.isRequired,
};

const Module = () => {
  const { data, isLoading, error, refetch } = useGetMyModulesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const modules = data?.modules || [];
  const [buying, setBuying] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br rounded-md from-emerald-50 via-white to-orange-50/40 p-6 font-SolaimanLipi">
      <div className="mb-6 flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_10px_22px_-8px_rgba(16,185,129,0.7)] ring-1 ring-inset ring-white/50">
          <Svg
            paths={[
              'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7',
            ]}
            className="h-6 w-6"
          />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold leading-tight text-slate-800">মডিউলসমূহ</h1>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200/70">
              {modules.length.toLocaleString('bn-BD')}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">মডিউল চালু বা বন্ধ করা এবং বিকাশে কেনা যায়।</p>
        </div>
      </div>

      {isLoading && <p className="py-16 text-center text-sm text-slate-500">লোড হচ্ছে...</p>}

      {!isLoading && error && (
        <div role="alert" className="rounded-[28px] bg-white/70 px-6 py-16 text-center ring-1 ring-slate-900/5">
          <p className="text-sm font-semibold text-rose-600">{errorText(error, 'মডিউলের তালিকা আনা যায়নি।')}</p>
          <button type="button" onClick={refetch} className="mt-3 text-sm font-bold text-emerald-700 underline">
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {!isLoading && !error && modules.length === 0 && (
        <p className="rounded-[28px] bg-white/70 px-6 py-16 text-center text-sm font-semibold text-slate-600 ring-1 ring-slate-900/5">
          কোনো মডিউল নেই
        </p>
      )}

      {!isLoading && !error && modules.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(360px,100%),1fr))] gap-4">
          {modules.map((module) => (
            <SchoolModuleCard
              key={module.id}
              module={module}
              canToggle={Boolean(data?.canToggle)}
              onBuy={setBuying}
            />
          ))}
        </div>
      )}

      {data?.canToggle && <PurchaseHistory />}
      {buying && (
        <PurchaseModal
          module={buying}
          chargeRate={data.bkashChargeRate}
          maxQuantity={data.maxQuantity[buying.priceType]}
          onClose={() => setBuying(null)}
        />
      )}
    </div>
  );
};

export default Module;
