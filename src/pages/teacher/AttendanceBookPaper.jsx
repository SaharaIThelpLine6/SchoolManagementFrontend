// src/view/salaryReports/AttendanceBookPaper.jsx
// ৭ নং রিপোর্ট: উস্তাদ হাজিরা খাতা (একটিভ/ইনএকটিভ/উভয়)
// এক পাতায় কয়েকজন উস্তাদ পাশাপাশি (ডিফল্ট ৩ জন), প্রতিজনের ১-৩১ দিনের ঘর
import PaperFrame from './PaperFrame';
import { th, td, tdC } from './paperUi';
import { clamp, toBn } from '../../Data/salaryReportConfig';

const chunk = (list, size) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

const TeacherBlock = ({ teacher, index, days }) => (
  <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
    <colgroup>
      <col style={{ width: '14%' }} />
      <col style={{ width: '22%' }} />
      <col style={{ width: '22%' }} />
      <col style={{ width: '42%' }} />
    </colgroup>
    <thead>
      <tr>
        <th className={th}>নাম</th>
        <th className={tdC} colSpan={3} style={{ fontWeight: 600 }}>
          {teacher ? teacher.name : ''}
        </th>
      </tr>
      <tr>
        <th className={th} rowSpan={2} style={{ fontSize: '0.8em' }}>ক্র/কো</th>
        <td className={tdC}>{teacher ? toBn(index) : ''}</td>
        <td className={tdC} colSpan={2}>{teacher ? toBn(teacher.code) : ''}</td>
      </tr>
      <tr>
        <th className={th} style={{ fontSize: '0.85em' }}>আগমন</th>
        <th className={th} style={{ fontSize: '0.85em' }}>প্রস্থান</th>
        <th className={th} style={{ fontSize: '0.85em' }}>স্বাক্ষর</th>
      </tr>
    </thead>
    <tbody>
      {Array.from({ length: days }, (_, d) => (
        <tr key={d} style={{ height: '1.85em' }}>
          <td className={tdC}>{toBn(d + 1)}</td>
          <td className={td} />
          <td className={td} />
          <td className={td} />
        </tr>
      ))}
    </tbody>
  </table>
);

const AttendanceBookPaper = ({ teachers, settings, institute, title }) => {
  const perPage = clamp(settings.attendanceCols, 1, 4);
  const days = clamp(settings.attendanceDays, 1, 31);

  // কেউ না থাকলেও একটা ফাঁকা পাতা দেখাই (হাতে লিখে ব্যবহার করার জন্য)
  const pages = teachers.length ? chunk(teachers, perPage) : [[]];

  return (
    <>
      {pages.map((group, p) => {
        // শেষ পাতায় কম লোক থাকলে ফাঁকা ঘর দিয়ে কলাম পূরণ, যাতে মাপ সমান থাকে
        const slots = [...group, ...Array(perPage - group.length).fill(null)];
        return (
          <PaperFrame
            key={p}
            settings={settings}
            title={title}
            institute={institute}
            metaLeft={<>সন :</>}
            metaRight={<>মাস :</>}
          >
            <div className="flex gap-2">
              {slots.map((t, i) => (
                <div key={t?.userId ?? `empty-${i}`} className="flex-1 min-w-0">
                  <TeacherBlock teacher={t} index={p * perPage + i + 1} days={days} />
                </div>
              ))}
            </div>
          </PaperFrame>
        );
      })}
    </>
  );
};

export default AttendanceBookPaper;
