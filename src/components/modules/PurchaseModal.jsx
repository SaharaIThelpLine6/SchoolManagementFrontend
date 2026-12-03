// মডিউল কেনা / মেয়াদ বাড়ানোর modal → bKash পেজে পাঠায়
import { useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { useCreateModulePaymentMutation } from '../../features/modules/modulesSlice';
import ModalShell from './ModalShell';
import { errorText, formatPrice, formatQuantity } from './moduleData';

const taka = (value) => `৳${Number(value).toLocaleString('bn-BD')}`;

const PurchaseModal = ({ module, chargeRate, maxQuantity, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [createPayment, { isLoading }] = useCreateModulePaymentMutation();

  // শুধু দেখানোর জন্য; আসল হিসাব সার্ভারে (utils/modulePurchase.js)
  const subtotal = module.price * quantity;
  const total = Math.max(1, Math.round(subtotal * (1 + chargeRate)));

  const handlePay = async () => {
    try {
      const { bkashURL } = await createPayment({
        moduleId: module.id,
        quantity,
        callbackURL: `${window.location.origin}/dashboard/module-payment`,
      }).unwrap();
      window.location.href = bkashURL;
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'পেমেন্ট শুরু করা যায়নি', text: errorText(error) });
    }
  };

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-sm">
      <div className="space-y-4 overflow-y-auto px-6 pb-5 pt-6 font-SolaimanLipi">
        <div>
          <h3 className="text-lg font-bold text-slate-800">{module.title}</h3>
          <p className="text-sm text-slate-500">{formatPrice(module.price, module.priceType)}</p>
        </div>

        {module.priceType !== 'once' && (
          <label className="block text-sm font-semibold text-slate-700">
            মেয়াদ
            <select
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="mt-1.5 w-full rounded-xl border-0 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 ring-1 ring-inset ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {Array.from({ length: maxQuantity }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>{formatQuantity(count, module.priceType)}</option>
              ))}
            </select>
          </label>
        )}

        <dl className="grid grid-cols-[1fr,auto] gap-y-1.5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-100">
          <dt>মূল্য</dt>
          <dd className="text-right">{taka(subtotal)}</dd>
          <dt>বিকাশ চার্জ ({(chargeRate * 100).toLocaleString('bn-BD')}%)</dt>
          <dd className="text-right">{taka(total - subtotal)}</dd>
          <dt className="border-t border-slate-200 pt-2 font-bold text-slate-800">মোট</dt>
          <dd className="border-t border-slate-200 pt-2 text-right font-bold text-slate-800">{taka(total)}</dd>
        </dl>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            বাতিল
          </button>
          <button
            type="button"
            onClick={handlePay}
            disabled={isLoading}
            className="flex-[2] rounded-2xl bg-[#E2136E] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#c20f5e] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2"
          >
            {isLoading ? 'অপেক্ষা করুন...' : 'বিকাশে পেমেন্ট করুন'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

PurchaseModal.propTypes = {
  module: PropTypes.object.isRequired,
  chargeRate: PropTypes.number.isRequired,
  maxQuantity: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default PurchaseModal;
