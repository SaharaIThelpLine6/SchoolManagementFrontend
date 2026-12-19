// মাদ্রাসার নিজের মডিউল কেনার ইতিহাস (শুধু সফল পেমেন্ট)
import { useGetModulePaymentsQuery } from '../../features/modules/modulesSlice';
import { errorText, formatDate, formatQuantity } from './moduleData';

const PurchaseHistory = () => {
  const { data: orders = [], error } = useGetModulePaymentsQuery(undefined, { refetchOnMountOrArgChange: true });

  if (error) {
    return <p role="alert" className="mt-8 text-sm text-rose-600">{errorText(error, 'কেনার ইতিহাস আনা যায়নি।')}</p>;
  }
  if (orders.length === 0) return null;

  return (
    <section className="mt-8 rounded-[28px] bg-white p-5 ring-1 ring-slate-900/5">
      <h2 className="mb-3 text-lg font-bold text-slate-800">কেনার ইতিহাস</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm text-slate-700">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2">মডিউল</th>
              <th className="px-3 py-2">মেয়াদ</th>
              <th className="px-3 py-2">টাকা</th>
              <th className="px-3 py-2">TrxID</th>
              <th className="px-3 py-2">যত দিন চলবে</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-2">{order.moduleTitle}</td>
                <td className="px-3 py-2">{formatQuantity(order.quantity, order.priceType)}</td>
                <td className="px-3 py-2">৳{order.amount.toLocaleString('bn-BD')}</td>
                <td className="px-3 py-2 font-mono text-xs">{order.transactionID}</td>
                <td className="px-3 py-2">
                  {order.validUntil ? `${formatDate(order.validUntil)} এর আগ পর্যন্ত` : 'সব সময়'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default PurchaseHistory;
