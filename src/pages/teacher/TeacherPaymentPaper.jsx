// src/view/salaryReports/TeacherPaymentPaper.jsx
// ৫ নং রিপোর্ট: বেতন প্রদান তালিকা ব্যক্তি (বছর + শিক্ষক)
// প্রতিটা পেমেন্টের প্রতিটা মাস আলাদা সারি
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC, tdR } from './paperUi';
import { bnDate, bnMoney, toBn, todayIso, voucherNo } from '../../Data/salaryReportConfig';

const TeacherPaymentPaper = ({ data, teacher, settings, institute, title }) => {
  const rows = data?.rows ?? [];
  const total = rows.reduce((a, r) => a + Number(r.Amount || 0), 0);

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      subMeta={
        <>
          <span>কোড : {toBn(teacher?.code ?? '')}</span>
          <span>নাম : {teacher?.name ?? ''}</span>
          <span>প্রিন্ট তারিখ : {bnDate(todayIso())}</span>
        </>
      }
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>ক্রমিক</th>
            <th className={th}>ভাউচার নং</th>
            <th className={th}>প্রিন্ট তারিখ</th>
            <th className={th}>মাসের নাম</th>
            <th className={th}>পরিমাণ</th>
            <th className={th}>প্রস্তুত কারক</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={6} text="এই বছরে কোনো বেতন প্রদান নেই" />
          ) : (
            rows.map((r, i) => (
              <tr key={`${r.PaymentID}-${r.MonthID}`}>
                <td className={tdC}>{toBn(i + 1)}</td>
                <td className={tdC}>{toBn(voucherNo(r.ReceiptNo))}</td>
                <td className={tdC}>{bnDate(r.PaymentDate)}</td>
                <td className={tdC}>{r.MonthName}</td>
                <td className={tdR}>{bnMoney(r.Amount)}</td>
                <td className={td}>{r.CreatedByName}</td>
              </tr>
            ))
          )}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr>
              <td colSpan={4} className="px-2 py-1 text-right font-bold">মোট :</td>
              <td className="px-2 py-1 text-right font-bold">{bnMoney(total)}</td>
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </PaperFrame>
  );
};

export default TeacherPaymentPaper;
