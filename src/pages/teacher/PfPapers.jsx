// ১০ ও ১১ নং রিপোর্ট: PF এর সবার স্থিতি ও একজনের খাতা
import PropTypes from 'prop-types';
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC, tdR } from './paperUi';
import { bnDate, bnMoney, matchStatus, toBn, todayIso } from '../../Data/salaryReportConfig';

const TYPE_LABEL = { SHEET: 'বেতন থেকে জমা', OPENING: 'আগের জমা', WITHDRAW: 'উত্তোলন' };
const NO_HEAD = 'PF এর খাত ঠিক করা হয়নি। আগে ভবিষ্যৎ তহবিল পাতা থেকে খাত বাছুন';
const KEYS = ['Opening', 'Deposit', 'Withdraw', 'Balance'];

export const PfSummaryPaper = ({ data, status, settings, institute, title }) => {
  // PF এ কিছু নেই এমন শিক্ষক কাগজে আসে না
  const rows = (data?.rows ?? []).filter((r) => r.HasEntry && matchStatus({ isActive: r.IsActive }, status));
  return (
    <PaperFrame settings={settings} title={title} institute={institute} metaRight={<>তারিখ : {bnDate(todayIso())}</>}>
      <table className="w-full border-collapse">
        <thead>
          <tr>{['ক্রমিক', 'কোড', 'নাম', 'আগের জমা', 'বেতন থেকে জমা', 'উত্তোলন', 'স্থিতি'].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={7} text={data && !data.head ? NO_HEAD : 'PF এ কারো কোনো জমা নেই'} />
          ) : (
            <>
              {rows.map((r, i) => (
                <tr key={r.UserID}>
                  <td className={tdC}>{toBn(i + 1)}</td>
                  <td className={tdC}>{toBn(r.UserCode ?? '')}</td>
                  <td className={td}>{r.UserName}</td>
                  {KEYS.map((k) => <td key={k} className={tdR}>{bnMoney(r[k])}</td>)}
                </tr>
              ))}
              <tr className="font-bold">
                <td className={tdR} colSpan={3}>মোট</td>
                {KEYS.map((k) => <td key={k} className={tdR}>{bnMoney(rows.reduce((a, r) => a + Number(r[k] || 0), 0))}</td>)}
              </tr>
            </>
          )}
        </tbody>
      </table>
    </PaperFrame>
  );
};

export const PfLedgerPaper = ({ data, teacher, settings, institute, title }) => {
  const rows = data?.entries ?? [];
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
          <tr>{['ক্রমিক', 'তারিখ', 'বিবরণ', 'জমা', 'উত্তোলন', 'স্থিতি'].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={6} text="এই শিক্ষকের PF এ কোনো জমা নেই" />
          ) : (
            <>
              {rows.map((r, i) => (
                <tr key={r.Key}>
                  <td className={tdC}>{toBn(i + 1)}</td>
                  <td className={tdC}>{bnDate(r.Date)}</td>
                  <td className={td}>{TYPE_LABEL[r.Type]}{r.Label ? ` (${toBn(r.Label)})` : ''}</td>
                  <td className={tdR}>{r.In ? bnMoney(r.In) : ''}</td>
                  <td className={tdR}>{r.Out ? bnMoney(r.Out) : ''}</td>
                  <td className={tdR}>{bnMoney(r.Balance)}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className={tdR} colSpan={3}>মোট</td>
                <td className={tdR}>{bnMoney(data.totals.Opening + data.totals.Deposit)}</td>
                <td className={tdR}>{bnMoney(data.totals.Withdraw)}</td>
                <td className={tdR}>{bnMoney(data.totals.Balance)}</td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </PaperFrame>
  );
};

const common = { data: PropTypes.object, settings: PropTypes.object.isRequired, institute: PropTypes.object, title: PropTypes.string };
PfSummaryPaper.propTypes = { ...common, status: PropTypes.string };
PfLedgerPaper.propTypes = { ...common, teacher: PropTypes.object };
