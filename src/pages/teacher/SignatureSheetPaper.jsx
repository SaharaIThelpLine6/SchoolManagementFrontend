// src/view/salaryReports/SignatureSheetPaper.jsx
// ৬ নং রিপোর্ট: স্বাক্ষর সীট (একটিভ/ইনএকটিভ/উভয়)
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC } from './paperUi';
import { bnDate, toBn, todayIso } from '../../Data/salaryReportConfig';

const SignatureSheetPaper = ({ teachers, settings, institute, title }) => (
  <PaperFrame
    settings={settings}
    title={title}
    institute={institute}
    metaLeft={<>মিটিং এর বিষয় :</>}
    metaRight={
      <div className="inline-block text-left">
        <div>তারিখ : {bnDate(todayIso())}</div>
        <div>বার :</div>
      </div>
    }
  >
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th className={th}>ক্র/কোড</th>
          <th className={th}>নাম</th>
          <th className={th}>পদবী</th>
          <th className={th}>মোবাইল</th>
          <th className={th} style={{ width: '10%' }}>আগমন</th>
          <th className={th} style={{ width: '10%' }}>প্রস্থান</th>
          <th className={th} style={{ width: '15%' }}>স্বাক্ষর</th>
        </tr>
      </thead>
      <tbody>
        {teachers.length === 0 ? (
          <EmptyRow colSpan={7} text="কোনো শিক্ষক পাওয়া যায়নি" />
        ) : (
          teachers.map((t, i) => (
            // সই করার জায়গা লাগবে, তাই সারি একটু উঁচু
            <tr key={t.userId || i} style={{ height: '2.9em', breakInside: 'avoid' }}>
              <td className={tdC}>
                <div>{toBn(i + 1)}</div>
                <div>{toBn(t.code)}</div>
              </td>
              <td className={td}>{t.name}</td>
              <td className={tdC}>{t.designation}</td>
              <td className={tdC}>{toBn(t.mobile1)}</td>
              <td className={td} />
              <td className={td} />
              <td className={td} />
            </tr>
          ))
        )}
      </tbody>
    </table>
  </PaperFrame>
);

export default SignatureSheetPaper;
