// শিক্ষার্থীর সব পরীক্ষার ফলাফল — একাধিক পরীক্ষার Report 1 ডেটা মিলিয়ে সাজানো

const hasValue = (v) => v !== undefined && v !== null && String(v).trim() !== '';

const hasMarks = (result, report) =>
  (report.subjectPassNumbers || []).some((_, i) => hasValue(result?.[`SubVal${i + 1}`]));

// প্রতিটি পরীক্ষা: { id, report, results: Map(UserID → ফলাফল) }
// নম্বর দেওয়া হয়নি এমন ফলাফল ধরা হয় না; কারোই নম্বর না থাকলে পরীক্ষাটাই বাদ
export const buildSessionExams = (reports) =>
  (reports || [])
    .map((report) => ({
      id: Number(report?.conditionAverage?.ExamID),
      report,
      results: new Map(
        (report?.studentResults || [])
          .filter((result) => hasMarks(result, report))
          .map((result) => [Number(result.UserID), result])
      ),
    }))
    .filter((exam) => exam.id && exam.results.size > 0)
    .sort((a, b) => a.id - b.id);

// কোনো না কোনো পরীক্ষায় ফলাফল আছে এমন সব শিক্ষার্থী, সিট নম্বরের ক্রমে
export const buildSessionStudents = (exams) => {
  const users = new Map();
  exams.forEach((exam) =>
    exam.results.forEach((result, id) => {
      if (result.User) users.set(id, result.User);
    })
  );
  const serial = (user) => Number(user.Admission?.[0]?.AdmissionSerial) || Infinity;
  return [...users]
    .map(([id, user]) => ({ id, user }))
    .sort((a, b) => {
      const x = serial(a.user);
      const y = serial(b.user);
      return x === y ? a.id - b.id : x - y;
    });
};

// নির্বাচিত পরীক্ষাগুলোর সব বিষয় একবার করে, প্রথম যে পরীক্ষায় আছে সেই ক্রমে।
// slots: পরীক্ষার id → ওই পরীক্ষায় বিষয়টির SubVal নম্বর (০ থেকে)
export const buildSessionSubjects = (exams) => {
  const subjects = new Map();
  exams.forEach((exam) =>
    (exam.report.subjectPassNumbers || []).forEach((subject, slot) => {
      const key = String(subject.SubjectID ?? `slot-${slot}`);
      if (!subjects.has(key)) subjects.set(key, { key, subject, slots: new Map() });
      const { slots } = subjects.get(key);
      if (!slots.has(exam.id)) slots.set(exam.id, slot);
    })
  );
  return [...subjects.values()];
};
