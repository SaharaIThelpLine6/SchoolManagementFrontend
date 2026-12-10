// src/view/salaryReports/PersonalRegisterPaper.jsx
// ২ নং রিপোর্ট: বেতনশীট ব্যক্তি আলাদা (বছর + শিক্ষক) — প্রতি মাস এক সারি
import { useMemo } from 'react';
import PaperFrame from './PaperFrame';
import { EmptyRow, VText, th, td, tdC } from './paperUi';
import { headsToShow } from './MonthlyRegisterPaper';
import { bnAmount, toBn, yearLabel } from '../../Data/salaryReportConfig';

const PersonalRegisterPaper = ({ data, teacher, settings, institute, title }) => {
  const months = data?.months ?? [];

  // মাস -> (খাত -> টাকা)
  const byMonth = useMemo(() => {
    const m = new Map();
    for (const d of data?.details ?? []) {
      const mid = Number(d.MonthID);
      if (!m.has(mid)) m.set(mid, new Map());
      m.get(mid).set(Number(d.HeadID), Number(d.Amount || 0));
    }
    return m;
  }, [data]);

  // মাস -> (খাত -> মন্তব্য)
  const remarkByMonth = useMemo(() => {
    const m = new Map();
    for (const d of data?.details ?? []) {
      if (!d.Remarks) continue;
      const mid = Number(d.MonthID);
      if (!m.has(mid)) m.set(mid, new Map());
      m.get(mid).set(Number(d.HeadID), d.Remarks);
    }
    return m;
  }, [data]);

  const heads = useMemo(() => {
    const sumOf = (hid) =>
      [...byMonth.values()].reduce((a, mm) => a + Math.abs(mm.get(Number(hid)) || 0), 0);
    return headsToShow(data?.heads, sumOf, settings.hideZeroHeads);
  }, [data, byMonth, settings.hideZeroHeads]);

  // বকেয়া যোগ চালু থাকলে আগের মাসগুলোর বাকি গড়িয়ে আসে
  const rows = useMemo(() => {
    let carry = 0;
    return months.map((m) => {
      const hasSheet = Boolean(m.SheetID);
      const monthly = hasSheet ? Number(m.NetAmount || 0) : 0;
      const prev = settings.carryDue ? carry : 0;
      const total = monthly + prev;
      const paid = Number(m.PaidAmount || 0);
      const due = settings.carryDue ? total - paid : hasSheet ? Number(m.DueAmount || 0) : 0;
      if (settings.carryDue) carry = Math.max(0, due);
      return { m, monthly, prev, total, paid, due };
    });
  }, [months, settings.carryDue]);

  const colCount = 1 + heads.length + 6;
  const headSum = (hid) => [...byMonth.values()].reduce((a, mm) => a + (mm.get(Number(hid)) || 0), 0);
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      metaLeft={
        <>
          শিক্ষক/স্টাফ : {toBn(teacher?.code ?? '')}-{teacher?.name ?? ''}
        </>
      }
      metaRight={<>অর্থ বছর : {toBn(yearLabel(data?.year?.YearValue))}</>}
    >
      <table className="w-full border-collapse" style={{ fontSize: '0.95em' }}>
        <thead>
          <tr>
            <th className={th} style={{ minWidth: '6em' }}>মাসের নাম</th>
            {heads.map((h) => (
              <th key={h.HeadID} className={th} style={{ height: '7.5em' }}>
                <VText>{h.HeadName}</VText>
              </th>
            ))}
            <th className={th}>মাসিক প্রাপ্য</th>
            <th className={th}>বকেয়া প্রাপ্য</th>
            <th className={th}>মোট প্রাপ্য</th>
            <th className={th}>পরিশোধ</th>
            <th className={th}>বাকী</th>
            <th className={th} style={{ minWidth: '6em' }}>প্রাপ্তির স্বাক্ষর</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={colCount} text="এই বছরে কোনো মাস তৈরি হয়নি" />
          ) : (
            rows.map(({ m, monthly, prev, total, paid, due }) => {
              const amounts = byMonth.get(Number(m.MonthID));
              const remarks = remarkByMonth.get(Number(m.MonthID));
              return (
                <tr key={m.MonthID} style={{ height: '2.6em' }}>
                  <td className={td}>{m.MonthName}</td>
                  {heads.map((h) => (
                    <td key={h.HeadID} className={tdC}>
                      {bnAmount(amounts?.get(Number(h.HeadID)) || 0)}
                      {remarks?.get(Number(h.HeadID)) && (
                        <div style={{ fontSize: '0.72em', lineHeight: 1.15 }}>({remarks.get(Number(h.HeadID))})</div>
                      )}
                    </td>
                  ))}
                  <td className={tdC}>{bnAmount(monthly)}</td>
                  <td className={tdC}>{bnAmount(prev)}</td>
                  <td className={tdC}>{bnAmount(total)}</td>
                  <td className={tdC}>{bnAmount(paid)}</td>
                  <td className={tdC}>{bnAmount(due)}</td>
                  <td className={tdC} />
                </tr>
              );
            })
          )}
        </tbody>

        {rows.length > 0 && (
          <tfoot>
            <tr className="font-bold">
              <td className={tdC}>মোট</td>
              {heads.map((h) => (
                <td key={h.HeadID} className={tdC}>{bnAmount(headSum(h.HeadID))}</td>
              ))}
              <td className={tdC}>{bnAmount(sum('monthly'))}</td>
              {/* বকেয়া গড়ানো সারির যোগফল দ্বিগুণ গোনা হয়, তাই মোট দেখাই না */}
              <td className={tdC}>{settings.carryDue ? '' : bnAmount(sum('prev'))}</td>
              <td className={tdC}>{settings.carryDue ? '' : bnAmount(sum('total'))}</td>
              <td className={tdC}>{bnAmount(sum('paid'))}</td>
              <td className={tdC}>
                {settings.carryDue ? bnAmount(rows[rows.length - 1].due) : bnAmount(sum('due'))}
              </td>
              <td className={tdC} />
            </tr>
          </tfoot>
        )}
      </table>
    </PaperFrame>
  );
};

export default PersonalRegisterPaper;
