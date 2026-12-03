// bKash থেকে ফেরার পেজ: /dashboard/module-payment/:invoiceNumber?paymentID=...&status=success|failure|cancel
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useExecuteModulePaymentMutation } from '../features/modules/modulesSlice';
import { errorText, formatDate } from '../components/modules/moduleData';

const ModulePaymentConfirm = () => {
  const { invoiceNumber } = useParams();
  const [params] = useSearchParams();
  const paymentID = params.get('paymentID') || params.get('paymentId');
  const status = params.get('status');
  const shouldExecute = status === 'success' && Boolean(paymentID);

  const [executePayment] = useExecuteModulePaymentMutation();
  const requestSent = useRef(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(
    shouldExecute ? '' : status === 'cancel' ? 'আপনি পেমেন্ট বাতিল করেছেন।' : 'পেমেন্ট সম্পন্ন হয়নি।'
  );

  // বারবার ডাকা নিরাপদ: সার্ভার আগে bKash থেকে অবস্থা দেখে, টাকা দুইবার কাটে না
  const verify = useCallback(() => {
    setError('');
    executePayment({ paymentID, invoiceNumber })
      .unwrap()
      .then(setOrder)
      .catch((executeError) => setError(errorText(executeError, 'পেমেন্ট যাচাই করা যায়নি।')));
  }, [paymentID, invoiceNumber, executePayment]);

  useEffect(() => {
    if (!shouldExecute || requestSent.current) return;
    requestSent.current = true;
    verify();
  }, [shouldExecute, verify]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4 font-SolaimanLipi">
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 text-center shadow-lg ring-1 ring-slate-900/5">
        {!order && !error && (
          <p className="text-base font-semibold text-slate-600">পেমেন্ট যাচাই হচ্ছে, পেজটি বন্ধ করবেন না...</p>
        )}

        {order && (
          <>
            <h1 className="text-xl font-bold text-emerald-700">পেমেন্ট সফল হয়েছে</h1>
            <p className="mt-1 text-slate-600">“{order.moduleTitle}” চালু হয়েছে।</p>
            <dl className="mt-5 grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 rounded-2xl bg-slate-50 p-4 text-left text-sm text-slate-700">
              <dt className="text-slate-500">টাকা</dt>
              <dd>৳{order.amount.toLocaleString('bn-BD')}</dd>
              <dt className="text-slate-500">TrxID</dt>
              <dd className="font-mono">{order.transactionID}</dd>
              <dt className="text-slate-500">মেয়াদ</dt>
              <dd>{order.validUntil ? `${formatDate(order.validUntil)} এর আগ পর্যন্ত` : 'সব সময়'}</dd>
            </dl>
          </>
        )}

        {error && (
          <div role="alert">
            <h1 className="text-xl font-bold text-rose-600">মডিউল চালু হয়নি</h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            {shouldExecute && (
              <button
                type="button"
                onClick={verify}
                className="mt-4 text-sm font-bold text-indigo-700 underline"
              >
                আবার যাচাই করুন
              </button>
            )}
          </div>
        )}

        {(order || error) && (
          <Link
            to="/dashboard/module-lists"
            className="mt-6 inline-block rounded-2xl bg-slate-800 px-6 py-3 text-sm font-bold text-white hover:bg-slate-900"
          >
            মডিউল পেজে যান
          </Link>
        )}
      </div>
    </div>
  );
};

export default ModulePaymentConfirm;
