// src/view/salaryReports/MonthlyRegisterPaper.jsx
// ১ নং রিপোর্ট: বেতনশীট সকলের একত্রে (বছর + মাস)
import { useMemo } from 'react';
import PaperFrame from './PaperFrame';
import { EmptyRow, VText, th, tdC } from './paperUi';
import { bnAmount, toBn, yearLabel } from '../../Data/salaryReportConfig';

// কোন খাতের কলাম দেখাবে: সক্রিয় খাত + যে খাতে কোনো শিটে টাকা আছে
export const headsToShow = (heads, amountOf, hideZero) =>
  (heads ?? []).filter((h) => {
    const used = amountOf(h.HeadID);
    if (hideZero) return used > 0;
    return h.IsActive || used > 0;
  });

const MonthlyRegisterPaper = ({ data, teacherMap, orderOf, settings, institute, title }) => {
  const sheets = useMemo(
    () => [...(data?.sheets ?? [])].sort((a, b) => orderOf(a.UserID) - orderOf(b.UserID)),
    [data, orderOf]
  );

  // প্রতি শিটের খাত -> টাকা
  const detailMaps = useMemo(
    () =>
      new Map(
        sheets.map((s) => [
          s.SheetID,
          new Map((s.Details ?? []).map((d) => [Number(d.HeadID), Number(d.Amount || 0)])),
        ])
      ),
    [sheets]
  );

  // প্রতি শিটের খাত -> মন্তব্য (যেমন "১ম সাময়িক পরীক্ষা")
  const remarkMaps = useMemo(
    () =>
      new Map(
        sheets.map((s) => [
          s.SheetID,
          new Map((s.Details ?? []).filter((d) => d.Remarks).map((d) => [Number(d.HeadID), d.Remarks])),
        ])
      ),
    [sheets]
  );

  const heads = useMemo(() => {
    const sumOf = (hid) =>
      sheets.reduce((a, s) => a + Math.abs(detailMaps.get(s.SheetID)?.get(Number(hid)) || 0), 0);
    return headsToShow(data?.heads, sumOf, settings.hideZeroHeads);
  }, [data, sheets, detailMaps, settings.hideZeroHeads]);

  const rows = sheets.map((s) => {
    const monthly = Number(s.NetAmount || 0);
    const prev = settings.carryDue ? Number(s.PrevDue || 0) : 0;
    const total = monthly + prev;
    const paid = Number(s.PaidAmount || 0);
    // বকেয়া যোগ না করলে বাকী = এই মাসেরই বাকি (ব্যাকএন্ডের ভিউ থেকে)
    const due = settings.carryDue ? total - paid : Number(s.DueAmount || 0);
    return { s, monthly, prev, total, paid, due };
  });

  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const headSum = (hid) => sheets.reduce((a, s) => a + (detailMaps.get(s.SheetID)?.get(Number(hid)) || 0), 0);

  // ক্রমিক/কোড + নাম (২) + খাত + ৫টা হিসাব + স্বাক্ষর
  const colCount = 2 + heads.length + 6;

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      metaLeft={<>মাসের নাম : {data?.month?.MonthName ?? ''}</>}
      metaRight={<>অর্থ বছর : {toBn(yearLabel(data?.year?.YearValue))}</>}
    >
      <table className="w-full border-collapse" style={{ fontSize: '0.95em' }}>
        <thead>
          <tr>
            <th className={th}>ক্রমিক</th>
            <th className={th}>কোড</th>
            {heads.map((h) => (
              <th key={h.HeadID} className={th} rowSpan={2} style={{ height: '7.5em' }}>
                <VText>{h.HeadName}</VText>
              </th>
            ))}
            <th className={th} rowSpan={2}>মাসিক প্রাপ্য</th>
            <th className={th} rowSpan={2}>বকেয়া প্রাপ্য</th>
            <th className={th} rowSpan={2}>মোট প্রাপ্য</th>
            <th className={th} rowSpan={2}>পরিশোধ</th>
            <th className={th} rowSpan={2}>বাকী</th>
            <th className={th} rowSpan={2} style={{ minWidth: '6em' }}>প্রাপ্তির স্বাক্ষর</th>
          </tr>
          <tr>
            <th className={th} colSpan={2}>নাম</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={colCount} text="এই মাসের কোনো বেতনশীট তৈরি হয়নি" />
          ) : (
            rows.map(({ s, monthly, prev, total, paid, due }) => {
              const t = teacherMap.get(Number(s.UserID));
              const amounts = detailMaps.get(s.SheetID);
              const remarks = remarkMaps.get(s.SheetID);
              return [
                <tr key={`${s.SheetID}-a`}>
                  <td className={tdC}>({toBn(t?.serial ?? '')})</td>
                  <td className={tdC}>{toBn(t?.code ?? '')}</td>
                  {heads.map((h) => (
                    <td key={h.HeadID} className={tdC} rowSpan={2}>
                      {bnAmount(amounts?.get(Number(h.HeadID)) || 0)}
                      {remarks?.get(Number(h.HeadID)) && (
                        <div style={{ fontSize: '0.72em', lineHeight: 1.15 }}>({remarks.get(Number(h.HeadID))})</div>
                      )}
                    </td>
                  ))}
                  <td className={tdC} rowSpan={2}>{bnAmount(monthly)}</td>
                  <td className={tdC} rowSpan={2}>{bnAmount(prev)}</td>
                  <td className={tdC} rowSpan={2}>{bnAmount(total)}</td>
                  <td className={tdC} rowSpan={2}>{bnAmount(paid)}</td>
                  <td className={tdC} rowSpan={2}>{bnAmount(due)}</td>
                  <td className={tdC} rowSpan={2} />
                </tr>,
                <tr key={`${s.SheetID}-b`}>
                  <td className={tdC} colSpan={2}>{t?.name ?? `#${s.UserID}`}</td>
                </tr>,
              ];
            })
          )}
        </tbody>

        {rows.length > 0 && (
          <tfoot>
            <tr className="font-bold">
              <td className={tdC} colSpan={2}>মোট</td>
              {heads.map((h) => (
                <td key={h.HeadID} className={tdC}>{bnAmount(headSum(h.HeadID))}</td>
              ))}
              <td className={tdC}>{bnAmount(sum('monthly'))}</td>
              <td className={tdC}>{bnAmount(sum('prev'))}</td>
              <td className={tdC}>{bnAmount(sum('total'))}</td>
              <td className={tdC}>{bnAmount(sum('paid'))}</td>
              <td className={tdC}>{bnAmount(sum('due'))}</td>
              <td className={tdC} />
            </tr>
          </tfoot>
        )}
      </table>
    </PaperFrame>
  );
};

export default MonthlyRegisterPaper;
