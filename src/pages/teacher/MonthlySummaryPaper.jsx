// src/view/salaryReports/MonthlySummaryPaper.jsx
// ৩ নং রিপোর্ট: বেতনশীট একত্রে সংক্ষিপ্ত (বছর + মাস + একটিভ/ইনএকটিভ/উভয়)
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC } from './paperUi';
import { bnAmount, bnMoney, matchStatus, toBn, yearLabel } from '../../Data/salaryReportConfig';

const MonthlySummaryPaper = ({ data, teacherMap, orderOf, status, settings, institute, title }) => {
  const rows = [...(data?.sheets ?? [])]
    .filter((s) => matchStatus(teacherMap.get(Number(s.UserID)), status))
    .sort((a, b) => orderOf(a.UserID) - orderOf(b.UserID));

  // নির্ধারিত = মোট আয় (Gross), প্রদত্ত = কর্তনের পরে (Net) — ছবির ১৬০০০/১৬০০০ মিলিয়ে
  const totalGross = rows.reduce((a, s) => a + Number(s.GrossAmount || 0), 0);
  const totalNet = rows.reduce((a, s) => a + Number(s.NetAmount || 0), 0);

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      metaLeft={<>মাসের নাম : {data?.month?.MonthName ?? ''}</>}
      metaRight={<>অর্থ বছর : {toBn(yearLabel(data?.year?.YearValue))}</>}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>ক্রমিক</th>
            <th className={th}>কোড</th>
            <th className={th}>নাম</th>
            <th className={th}>নির্ধারিত বেতন</th>
            <th className={th}>কর্তন</th>
            <th className={th}>প্রদত্ত বেতন</th>
            <th className={th} style={{ minWidth: '7em' }}>প্রাপ্তির স্বাক্ষর</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={7} text="এই মাসের কোনো বেতনশীট পাওয়া যায়নি" />
          ) : (
            rows.map((s) => {
              const t = teacherMap.get(Number(s.UserID));
              const ded = Number(s.DeductionAmount || 0);
              return (
                <tr key={s.SheetID} style={{ height: '2.8em' }}>
                  <td className={tdC}>({toBn(t?.serial ?? '')})</td>
                  <td className={tdC}>{toBn(t?.code ?? '')}</td>
                  <td className={td}>{t?.name ?? `#${s.UserID}`}</td>
                  <td className={tdC}>{bnAmount(s.GrossAmount)}</td>
                  {/* ছবির মতো: কর্তন না থাকলে ঘর ফাঁকা */}
                  <td className={tdC}>{ded ? bnAmount(ded) : ''}</td>
                  <td className={tdC}>{bnAmount(s.NetAmount)}</td>
                  <td className={tdC} />
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {rows.length > 0 && (
        <div className="mt-3 ml-auto font-bold" style={{ width: 'fit-content' }}>
          <div className="flex justify-between gap-4">
            <span>মোট নির্ধারিত বেতন :</span>
            <span>{bnMoney(totalGross)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>মোট প্রদত্ত বেতন :</span>
            <span>{bnMoney(totalNet)}</span>
          </div>
        </div>
      )}
    </PaperFrame>
  );
};

export default MonthlySummaryPaper;
