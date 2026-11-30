// src/view/salaryReports/DailyPaymentPaper.jsx
// ৮ নং রিপোর্ট: দৈনিক বেতন প্রদান তালিকা (শুরু + শেষ তারিখ)
// ডাটা আসে /reports/daily-payments থেকে (বাতিল বাদ, লিমিট নেই, CreatedByName সহ)
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC, tdR } from './paperUi';
import { bnDate, bnMoney, toBn, todayIso, voucherNo } from '../../Data/salaryReportConfig';

const DailyPaymentPaper = ({ payments, teacherMap, settings, institute, title }) => {
  const total = payments.reduce((sum, p) => sum + Number(p.TotalAmount || 0), 0);

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      metaRight={<>প্রিন্ট তারিখ : {bnDate(todayIso())}</>}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>ক্রমিক</th>
            <th className={th}>ভাউচার নং</th>
            <th className={th}>কোড</th>
            <th className={th}>নাম</th>
            <th className={th}>প্রিন্ট তারিখ</th>
            <th className={th}>পরিমাণ</th>
            <th className={th}>এন্ট্রি করেছেন</th>
          </tr>
        </thead>

        <tbody>
          {payments.length === 0 ? (
            <EmptyRow colSpan={7} text="এই সময়ে কোনো বেতন প্রদান নেই" />
          ) : (
            payments.map((p, i) => {
              const teacher = teacherMap.get(Number(p.UserID));
              return (
                <tr key={p.PaymentID}>
                  <td className={tdC}>{toBn(i + 1)}</td>
                  <td className={tdC}>{toBn(voucherNo(p.ReceiptNo))}</td>
                  <td className={tdC}>{toBn(teacher?.code ?? '')}</td>
                  <td className={td}>{teacher?.name ?? `#${p.UserID}`}</td>
                  <td className={tdC}>{bnDate(p.PaymentDate)}</td>
                  <td className={tdR}>{bnMoney(p.TotalAmount)}</td>
                  <td className={td}>{p.CreatedByName}</td>
                </tr>
              );
            })
          )}
        </tbody>

        {payments.length > 0 && (
          <tfoot>
            <tr>
              <td colSpan={5} className="px-2 py-1 text-right font-bold">মোট :</td>
              <td className="px-2 py-1 text-right font-bold">{bnMoney(total)}</td>
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </PaperFrame>
  );
};

export default DailyPaymentPaper;
