// ৯ নং রিপোর্ট: এক মাসে কার কত দিন অনুপস্থিতি আর কত টাকা কর্তন
import PropTypes from 'prop-types';
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC, tdR } from './paperUi';
import { bnAmount, bnDate, bnMoney, matchStatus, toBn, yearLabel } from '../../Data/salaryReportConfig';

const AbsenceCutPaper = ({ data, teacherMap, orderOf, status, settings, institute, title }) => {
  const rows = [...(data?.rows ?? [])]
    .filter((r) => matchStatus(teacherMap.get(Number(r.UserID)), status))
    .sort((a, b) => orderOf(a.UserID) - orderOf(b.UserID));
  const total = rows.reduce((a, r) => a + Number(r.Amount || 0), 0);
  const cell = (v) => (v === null || v === undefined ? '-' : toBn(v));
  const noteOf = (r) =>
    [!r.FromAttendance && 'হাতে লেখা', r.Changed && 'হাতে বদলানো', r.Status === 'DRAFT' && 'খসড়া'].filter(Boolean).join(', ');

  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      metaLeft={<>মাসের নাম : {data?.month?.MonthName ?? ''}</>}
      metaRight={<>অর্থ বছর : {toBn(yearLabel(data?.year?.YearValue))}</>}
      subMeta={data?.range ? <span>হিসাবের তারিখ : {bnDate(data.range.StartDate)} থেকে {bnDate(data.range.EndDate)} ({toBn(data.range.MonthDays)} দিন)</span> : null}
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {['ক্রমিক', 'কোড', 'নাম', 'মূল বেতন', 'অনুপস্থিত', 'ছুটি', 'দেরি', 'কর্তনের দিন', 'প্রতি দিন', 'কর্তন (টাকা)', 'মন্তব্য'].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={11} text="এই মাসে কোনো অনুপস্থিতি কর্তন নেই" />
          ) : (
            <>
              {rows.map((r, i) => {
                const t = teacherMap.get(Number(r.UserID));
                return (
                  <tr key={r.SheetID}>
                    <td className={tdC}>{toBn(i + 1)}</td>
                    <td className={tdC}>{toBn(t?.code ?? '')}</td>
                    <td className={td}>{t?.name ?? `#${r.UserID}`}</td>
                    <td className={tdR}>{r.BaseAmount === null ? '-' : bnAmount(r.BaseAmount)}</td>
                    <td className={tdC}>{cell(r.AbsentDays)}</td>
                    <td className={tdC}>{cell(r.LeaveDays)}</td>
                    <td className={tdC}>{cell(r.LateDays)}</td>
                    <td className={tdC}>{cell(r.CutDays)}</td>
                    <td className={tdR}>{r.DayRate === null ? '-' : bnAmount(r.DayRate)}</td>
                    <td className={tdR}>{bnAmount(r.Amount)}</td>
                    <td className={tdC}>{noteOf(r)}</td>
                  </tr>
                );
              })}
              <tr className="font-bold">
                <td className={tdR} colSpan={9}>মোট কর্তন</td>
                <td className={tdR}>{bnMoney(total)}</td>
                <td className={td} />
              </tr>
            </>
          )}
        </tbody>
      </table>
    </PaperFrame>
  );
};
AbsenceCutPaper.propTypes = {
  data: PropTypes.object,
  teacherMap: PropTypes.instanceOf(Map).isRequired,
  orderOf: PropTypes.func.isRequired,
  status: PropTypes.string,
  settings: PropTypes.object.isRequired,
  institute: PropTypes.object,
  title: PropTypes.string,
};

export default AbsenceCutPaper;
