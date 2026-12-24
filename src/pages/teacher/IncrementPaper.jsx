// ১৪ ও ১৫ নং রিপোর্ট: বেতন বৃদ্ধির তালিকা ও একজনের বেতনের ইতিহাস
import PropTypes from 'prop-types';
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC, tdR } from './paperUi';
import { bnDate, bnMoney, toBn, todayIso } from '../../Data/salaryReportConfig';

// teacher দিলে একজনের খাতা (নামের কলাম থাকে না)
export const IncrementPaper = ({ data, teacher, from, to, settings, institute, title }) => {
  const rows = data ?? [];
  const single = teacher !== undefined;
  const heads = ['ক্রমিক', 'তারিখ', ...(single ? [] : ['কোড', 'নাম']), 'খাত', 'আগে', 'পরে', 'পার্থক্য', 'মন্তব্য'];
  return (
    <PaperFrame
      settings={settings}
      title={title}
      institute={institute}
      subMeta={
        single ? (
          <>
            <span>কোড : {toBn(teacher?.code ?? '')}</span>
            <span>নাম : {teacher?.name ?? ''}</span>
            <span>প্রিন্ট তারিখ : {bnDate(todayIso())}</span>
          </>
        ) : (
          <span>{from ? bnDate(from) : 'শুরু'} হইতে {to ? bnDate(to) : 'আজ'} পর্যন্ত</span>
        )
      }
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>{heads.map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <EmptyRow colSpan={heads.length} text={single ? 'এই শিক্ষকের বেতনের কোনো বদল লেখা নেই' : 'এই সময়ে কারো বেতন বদলায়নি'} />
          ) : (
            rows.map((r, i) => (
              <tr key={r.IncrementID}>
                <td className={tdC}>{toBn(i + 1)}</td>
                <td className={tdC}>{bnDate(r.EffectiveDate)}</td>
                {!single && <td className={tdC}>{toBn(r.UserCode ?? '')}</td>}
                {!single && <td className={td}>{r.UserName}</td>}
                <td className={td}>{r.HeadName}</td>
                <td className={tdR}>{bnMoney(r.OldAmount)}</td>
                <td className={tdR}>{bnMoney(r.NewAmount)}</td>
                <td className={tdR}>{bnMoney(r.NewAmount - r.OldAmount)}</td>
                <td className={td}>{r.Remarks || ''}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </PaperFrame>
  );
};
IncrementPaper.propTypes = {
  data: PropTypes.array,
  teacher: PropTypes.object,
  from: PropTypes.string,
  to: PropTypes.string,
  settings: PropTypes.object.isRequired,
  institute: PropTypes.object,
  title: PropTypes.string,
};
