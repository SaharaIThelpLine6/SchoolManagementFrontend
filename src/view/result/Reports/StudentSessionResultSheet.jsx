import { useMemo } from 'react';
import { Buffer } from 'buffer';
import { useGetInstitutionInfoQuery } from '../../../features/settings/settingsQuerySlice';
import { convertOnLanguageChange } from '../../../utils/conveter';
import {
  ColumnSelector, DEFAULT_FONT_SCALE, DEFAULT_VISIBLE_COLUMNS, FAIL_MARK, FONT_SCALE_MAX, FONT_SCALE_MIN,
  FontSizeSettings, HeadingSettings, LanguageSelector, PageOptionsSettings,
  PositionMark, PrintSettings,
  SIGN_SCALE_MAX, SIGN_SCALE_MIN, SIGNATURE_MARGIN, SheetLayout, SheetPagesView, SignatureSection,
  SignatureSizeSettings, THEMES, TRANSLATIONS, bg, buildDivisionScale, buildGradeColorMap, getAbsentDays,
  getClassName, getExamName, getInstitutionAddress, getInstitutionName, getPageDims, getPassMark,
  getPresentDays, getSessionName, getSignatureH, getStudentName, getSubjectLabel, isAttendanceOn, isBelowPass,
  isFilled, isPointBasedReport, makeNum, pickGradeColor, summarizeResult, useAutoGpaLabel, useSheetSettings,
} from './StudentResultSheet';
import { buildSessionSubjects } from './sessionResult';

/* ═══════════════════════════════════════════════════════════
   শিক্ষার্থীর সব পরীক্ষার ফলাফল — প্রতি সারিতে একটি পরীক্ষা।
   সব শিক্ষার্থী এক তালিকায়, নাম-আইডি একত্রিত ঘরে (Report 1 এর যৌথ ফলাফলের মতো)।
   হিসাব ও সেটিং Report 1 এর সাথে একই।
   ═══════════════════════════════════════════════════════════ */
const TEXT = {
  bn: {
    title: 'সকল পরীক্ষার ফলাফল', session: 'শিক্ষাবর্ষ', exam: 'পরীক্ষার নাম',
    noResult: 'এই পরীক্ষায় ফলাফল নেই', joint: 'যৌথ', workDays: 'কর্মদিবস',
  },
  en: {
    title: 'Results of All Examinations', session: 'Session', exam: 'Examination',
    noResult: 'No result for this examination', joint: 'Joint', workDays: 'Working Days',
  },
  ar: {
    title: 'نتائج جميع الامتحانات', session: 'العام الدراسي', exam: 'الامتحان',
    noResult: 'لا توجد نتيجة لهذا الامتحان', joint: 'مشتركة', workDays: 'أيام الدوام',
  },
};

const HEADER_H = 154;
const BLOCK_GAP = 10;
const THEAD_H = 100;
const FOOTER_H = 20;
const PAGE_PADDING = 6;
const ROW_H = 24;
const MAX_STRETCH = 1.4;

const ATTENDANCE_KEYS = ['present', 'absent'];
const COLUMN_KEYS = ['total', 'gpa', 'grade', 'pos', ...ATTENDANCE_KEYS];
const STUDENT_KEYS = ['sl', 'admission', 'id', 'name'];
const STUDENT_COL_W = {
  landscape: { sl: 34, admission: 44, id: 62, name: 180, exam: 130 },
  portrait: { sl: 34, admission: 34, id: 44, name: 90, exam: 84 },
};
const COL_W = {
  landscape: { total: 56, gpa: 58, grade: 100, pos: 42, day: 40 },
  portrait: { total: 40, gpa: 46, grade: 70, pos: 32, day: 28 },
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const toImage = (image) =>
  image?.data ? `data:image/png;base64,${Buffer.from(image.data).toString('base64')}` : null;

// exams = নির্বাচিত পরীক্ষা (buildSessionExams), students = তালিকার শিক্ষার্থী (buildSessionStudents)
export default function StudentSessionResultSheet({ exams, students, labels }) {
  const settings = useSheetSettings();
  const {
    visibleColumns, setVisibleColumns, colorMode, setColorMode, lang, setLang, gpaLabelMode, setGpaLabelMode,
    gpaText, setGpaText, gradeText, setGradeText, paperSize, setPaperSize, orientation, setOrientation,
    fontScale, setFontScale, signScale, setSignScale, pageOptions, setPageOptions,
  } = settings;
  useAutoGpaLabel(exams[0]?.report, setGpaLabelMode);
  const { data: institution } = useGetInstitutionInfoQuery();
  const principal = useMemo(() => toImage(institution?.SignaturePrincipal), [institution]);
  const najem = useMemo(() => toImage(institution?.SignatureNajem), [institution]);

  const t = { ...TRANSLATIONS.bn, ...TRANSLATIONS[lang], ...TEXT[lang] };
  const num = useMemo(() => makeNum(lang), [lang]);
  const numUI = useMemo(() => makeNum('bn'), []);
  const fs = (px) => `${(px * fontScale) / 100}px`;
  // ১০০% এর বেশি ফন্টে লেখার জায়গাগুলোও সমান হারে বাড়ে
  const grow = (px) => Math.ceil(px * Math.max(1, fontScale / 100));

  const theme = THEMES[colorMode] || THEMES.color;
  const { C } = theme;
  const failMark = FAIL_MARK[colorMode] || FAIL_MARK.color;
  const pageDims = useMemo(() => getPageDims(paperSize, orientation), [paperSize, orientation]);
  const { isLandscape } = pageDims;
  const COL = isLandscape ? COL_W.landscape : COL_W.portrait;

  const L = (backendKey, fallback) => (lang === 'bn' ? labels?.[backendKey] : null) ?? fallback;
  // গড় ও জিপিএ দুই ধরনের পরীক্ষাই থাকলে হেডিংয়ে দুটোই
  const mixedTypes = new Set(exams.map((exam) => isPointBasedReport(exam.report))).size > 1;
  const average = L('AverageLabel', t.average);
  const gpa = L('GPALabel', t.gpa);
  const headings = {
    sl: L('SerialLabel', t.sl),
    admission: L('AdmissionIDLabel', t.admission),
    id: L('StudentIDLabel', t.studentId),
    name: L('StudentNameLabel', t.name),
    total: L('TotalLabel', t.total),
    gpa: gpaText.trim() || (mixedTypes ? `${average} / ${gpa}` : gpaLabelMode === 'gpa' ? gpa : average),
    grade: gradeText.trim() || L('GradeLabel', t.grade),
    pos: L('PositionLabel', t.position),
    present: t.present,
    absent: t.absent,
  };

  const attendanceOn = exams.some((exam) => isAttendanceOn(exam.report));
  const columnOptions = [...STUDENT_KEYS, ...COLUMN_KEYS]
    .filter((key) => attendanceOn || !ATTENDANCE_KEYS.includes(key))
    .map((key) => ({ key, label: headings[key] }));
  const show = { ...DEFAULT_VISIBLE_COLUMNS, ...visibleColumns };
  const shownKeys = columnOptions.map((c) => c.key).filter((key) => show[key] && COLUMN_KEYS.includes(key));
  const studentKeys = STUDENT_KEYS.filter((key) => show[key]);
  const studentCols = isLandscape ? STUDENT_COL_W.landscape : STUDENT_COL_W.portrait;
  const shownDays = shownKeys.filter((key) => ATTENDANCE_KEYS.includes(key));
  const columns = [
    ...shownKeys.filter((key) => !ATTENDANCE_KEYS.includes(key)).map((key) => ({ key, label: headings[key], width: COL[key] })),
    // হাজিরা দেখালে প্রতি পরীক্ষার কর্মদিবসও, কারণ পরীক্ষাভেদে সেটা আলাদা
    ...(shownDays.length ? [{ key: 'workDays', label: t.workDays }] : []).concat(shownDays.map((key) => ({ key, label: headings[key] })))
      .map((c) => ({ ...c, width: COL.day, vertical: true })),
  ];

  const subjects = useMemo(() => buildSessionSubjects(exams), [exams]);
  const examRows = useMemo(
    () => exams.map((exam) => {
      const { conditionAverage, subjectPassNumbers, divitionList, jointResult } = exam.report;
      const scale = buildDivisionScale(conditionAverage, subjectPassNumbers, divitionList, t.divisionFallback, lang);
      return {
        ...exam,
        scale,
        name: getExamName(conditionAverage?.Exam, lang) || `#${exam.id}`,
        gradeColors: buildGradeColorMap(divitionList, scale),
        passMarks: (subjectPassNumbers || []).map(getPassMark),
        isJoint: jointResult?.exams?.length > 0,
        attendanceOn: isAttendanceOn(exam.report),
      };
    }),
    [exams, lang, t.divisionFallback]
  );

  const headerH = grow(HEADER_H);
  const signatureH = getSignatureH(signScale, fontScale);

  // ── পেজ ভাগ: একজনের সব পরীক্ষার সারি একই পেজে থাকে ──
  const buildPages = () => {
    const areaH = (header, signature) => pageDims.H - PAGE_PADDING - (header ? headerH + BLOCK_GAP : 0) - THEAD_H
      - (signature ? signatureH + SIGNATURE_MARGIN : 0) - FOOTER_H - 4;
    const examCount = examRows.length || 1;
    const baseH = Math.min(grow(ROW_H), Math.floor(areaH(true, true) / examCount));
    const result = [];
    for (let from = 0; from < students.length;) {
      const header = pageOptions.everyPageHeader || from === 0;
      const fit = (signature) => Math.max(1, Math.floor(areaH(header, signature) / (baseH * examCount)));
      const left = students.length - from;
      const isLast = left <= fit(true);
      const signature = isLast || pageOptions.everyPageSignature;
      const take = isLast ? left : Math.min(left - 1, fit(signature));
      // পুরো ভরা পেজে বাকি ফাঁকা জায়গা সারিগুলোতে ভাগ হয়
      const height = isLast && take < fit(true)
        ? baseH
        : Math.min(Math.floor(baseH * MAX_STRETCH), Math.floor(areaH(header, signature) / (take * examCount)));
      result.push({ from, list: students.slice(from, from + take), header, signature, height });
      from += take;
    }
    return result;
  };
  const pages = buildPages();

  const cell = {
    border: `1px solid ${C.border}`, padding: '0 3px', textAlign: 'center', verticalAlign: 'middle',
    fontSize: fs(14), overflow: 'hidden', whiteSpace: 'nowrap', color: C.text,
  };
  const th = {
    ...cell, ...bg(C.primarySoft), padding: '2px', fontSize: fs(13), fontWeight: 700, color: C.primaryDark,
    height: `${THEAD_H}px`, whiteSpace: 'normal', lineHeight: 1.2,
  };
  const thStrong = { ...th, ...bg(C.primaryMid) };
  const vertical = (text) => (
    <span style={{
      display: 'inline-block', writingMode: 'vertical-rl', transform: 'rotate(180deg)',
      height: `${THEAD_H - 12}px`, lineHeight: 1.2, textAlign: 'center', overflow: 'hidden',
    }}>{text}</span>
  );

  const conditionOf = (exam) => exam?.report.conditionAverage;
  const sessionRaw = getSessionName(conditionOf(exams[0])?.Session, lang);
  const sessionName = lang === 'ar' ? num(sessionRaw) : sessionRaw;
  const className = getClassName(conditionOf(exams[0])?.SubClass, lang);

  const renderHeader = () => (
    <div style={{
      height: `${headerH}px`, boxSizing: 'border-box', overflow: 'hidden', textAlign: 'center',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      borderBottom: `3px solid ${C.primary}`, marginBottom: `${BLOCK_GAP}px`,
    }}>
      <h1 style={{ fontSize: fs(isLandscape ? 24 : 21), fontWeight: 800, margin: 0, lineHeight: 1.25, color: C.primaryDark }}>
        {getInstitutionName(institution, lang)}
      </h1>
      <p style={{ fontSize: fs(13), fontWeight: 600, margin: '3px 0 8px', lineHeight: 1.3, color: C.muted }}>
        {getInstitutionAddress(institution, lang)}
      </p>
      <div style={{
        ...bg(C.primary === '#000' ? '#ffffff' : C.primary), color: C.primary === '#000' ? '#000' : '#ffffff',
        border: `1.5px solid ${C.primary}`, padding: '3px 26px', borderRadius: '6px',
        fontWeight: 800, fontSize: fs(16), lineHeight: 1.4,
      }}>{t.title}</div>
      <p style={{ fontSize: fs(15), fontWeight: 700, margin: '7px 0 0', lineHeight: 1.3, color: C.text }}>
          {t.classLabel} : <span style={{ color: C.primary }}>{className}</span>
          <span style={{ margin: '0 12px', color: C.muted }}>|</span>
          {t.session} : <span style={{ color: C.primary }}>{sessionName}</span>
      </p>
    </div>
  );

  const seatText = (user) => {
    const seat = user.Admission?.[0]?.AdmissionSerial;
    if (!isFilled(seat)) return '';
    return lang === 'bn' ? convertOnLanguageChange(seat) : num(seat);
  };

  // লেখা নির্দিষ্ট লাইনের বেশি হয় না, যাতে সারি লম্বা হয়ে পেজের মাপ না ভাঙে
  const clampLines = (lines, fontSize, lineHeight) => ({
    display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden',
    whiteSpace: 'normal', fontSize: fs(fontSize), lineHeight,
  });
  // পোর্ট্রেটে কলাম সরু, তাই পরীক্ষা ও গ্রেডের নাম ছোট অক্ষরে দুই লাইন পর্যন্ত
  const labelLines = isLandscape ? clampLines(1, 13, 1.3) : clampLines(2, 10.5, 1.05);

  const renderMark = (exam, result, { key, slots }, rowBg, cell) => {
    const slot = slots.get(exam.id);
    // এই পরীক্ষায় বিষয়টি নেই
    if (slot === undefined) return <td key={key} style={{ ...cell, ...bg(rowBg), color: C.muted }}>–</td>;
    const value = result[`SubVal${slot + 1}`];
    const passMark = exam.passMarks[slot];
    const failed = isBelowPass(value, passMark);
    const isZero = passMark == null && isFilled(value) && Number(value) === 0;
    return (
      <td key={key} style={{
        ...cell, padding: '0 1px', ...bg(failed ? failMark.bg : rowBg),
        color: failed ? failMark.fg : isZero ? C.danger : C.text,
        fontWeight: failed || isZero ? 700 : 400,
        textDecoration: failed ? failMark.textDecoration : 'none',
      }}>{num(value)}</td>
    );
  };

  const renderSummaryCell = (key, exam, result, summary, rowBg, cell) => {
    const strong = { ...cell, ...bg(C.primaryFaint), fontWeight: 700 };
    const plain = { ...cell, ...bg(rowBg) };
    switch (key) {
      case 'total':
        return <td key={key} style={strong}>{num(Math.round(summary.displayTotal * 100) / 100)}</td>;
      case 'gpa':
        return <td key={key} style={strong}>{num(summary.displayGpa.toFixed(2))}</td>;
      case 'grade': {
        const color = exam.gradeColors[summary.displayDivisionID]
          || pickGradeColor(result, summary.avg, exam.gradeColors, C.text);
        return (
          <td key={key} style={{ ...cell, ...bg(color.bg), color: color.fg, fontWeight: 700 }}>
            <div style={labelLines}>{summary.displayDivisionName}</div>
          </td>
        );
      }
      case 'pos':
        return <td key={key} style={plain}><PositionMark value={result.Positions} medals={theme.medals} num={num} fs={fs} /></td>;
      default: {
        const days = { workDays: result.WorkDay ?? '', present: getPresentDays(result), absent: getAbsentDays(result) }[key];
        return <td key={key} style={plain}>{exam.attendanceOn ? num(days) : '–'}</td>;
      }
    }
  };

  // একটি পরীক্ষার নম্বর, মোট, গড় ইত্যাদির ঘর
  const renderResultCells = (exam, studentID, rowBg, cell) => {
    const result = exam.results.get(studentID);
    if (!result) {
      return <td colSpan={subjects.length + columns.length} style={{ ...cell, ...bg(rowBg), color: C.muted }}>{t.noResult}</td>;
    }
    const summary = summarizeResult(result, exam.report, exam.scale, lang, exam.isJoint);
    return (
      <>
        {subjects.map((subject) => renderMark(exam, result, subject, rowBg, cell))}
        {columns.map((c) => renderSummaryCell(c.key, exam, result, summary, rowBg, cell))}
      </>
    );
  };

  // তালিকায় একজন শিক্ষার্থী = প্রতি পরীক্ষায় একটি সারি, নাম-আইডি একত্রিত ঘরে
  const renderStudentRows = ({ id, user }, index, height) => {
    const rowBg = index % 2 ? C.primaryFaint : '#ffffff';
    const base = { ...cell, height: `${height}px`, lineHeight: 1.2 };
    const values = { sl: num(index + 1), admission: seatText(user), id: num(user.UserCode), name: getStudentName(user, lang) };
    const nameLines = Math.max(1, Math.floor((height * examRows.length - 4) / ((15 * 1.25 * fontScale) / 100)));
    return examRows.map((exam, i) => {
      // শিক্ষার্থীদের মাঝের দাগ মোটা
      const row = i === 0 ? { ...base, borderTop: `2px solid ${C.border}` } : base;
      return (
        <tr key={`${id}-${exam.id}`}>
          {i === 0 && studentKeys.map((key) => (
            <td key={key} rowSpan={examRows.length} style={{
              ...row, ...bg(rowBg),
              ...(key === 'name' ? { textAlign: 'start', padding: '0 6px', fontWeight: 700 } : {}),
            }}>{key === 'name' ? <div style={clampLines(nameLines, 15, 1.25)}>{values.name}</div> : values[key]}</td>
          ))}
          <td style={{ ...row, ...bg(C.primarySoft), textAlign: 'start', padding: '0 4px', fontWeight: 600, color: C.primaryDark }}>
            <div style={labelLines}>
              {exam.name}{exam.isJoint && <span style={{ fontSize: fs(10), color: C.muted }}> ({t.joint})</span>}
            </div>
          </td>
          {renderResultCells(exam, id, rowBg, row)}
        </tr>
      );
    });
  };

  const today = new Date();
  const dateText = num([today.getDate(), today.getMonth() + 1].map((v) => String(v).padStart(2, '0')).concat(today.getFullYear()).join('/'));

  const renderPage = (pageIndex) => {
    const { list, from, header, signature, height } = pages[pageIndex];
    return (
      <>
        {header && renderHeader()}
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <colgroup>
            {studentKeys.map((key) => <col key={key} style={{ width: `${studentCols[key]}px` }} />)}
            <col style={{ width: `${studentCols.exam}px` }} />
            {subjects.map(({ key }) => <col key={key} />)}
            {columns.map(({ key, width }) => <col key={key} style={{ width: `${width}px` }} />)}
          </colgroup>
          <thead>
            <tr>
              {studentKeys.map((key) => <th key={key} style={th}>{headings[key]}</th>)}
              <th style={{ ...th, textAlign: 'start', padding: '0 8px' }}>{t.exam}</th>
              {subjects.map(({ key, subject }) => (
                <th key={key} style={th}>{vertical(getSubjectLabel(subject, lang, t.subjectFallback))}</th>
              ))}
              {columns.map((c) => <th key={c.key} style={thStrong}>{c.vertical ? vertical(c.label) : c.label}</th>)}
            </tr>
          </thead>
          <tbody>{list.map((item, i) => renderStudentRows(item, from + i, height))}</tbody>
        </table>
        {signature && <div style={{ position: 'absolute', left: '3px', right: '3px', bottom: `${FOOTER_H}px` }}>
          <SignatureSection
            C={C} fs={fs} scale={signScale} height={signatureH} dateText={dateText} dateLabel={t.date}
            PrincipalName={institution?.PrincipalName} NajemName={institution?.NajemName}
            principal={principal} najem={najem}
          />
        </div>}
        {pages.length > 1 && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: '2px', textAlign: 'center', fontSize: fs(10), color: C.muted }}>
            {t.page(num(pageIndex + 1), num(pages.length))}
          </div>
        )}
      </>
    );
  };

  const tUI = TRANSLATIONS.bn;
  const panels = (
    <>
      <LanguageSelector t={tUI} value={lang} onChange={setLang} />
      <ColumnSelector
        t={tUI}
        num={numUI}
        value={show}
        columns={columnOptions}
        onToggle={(key) => setVisibleColumns((p) => ({ ...p, [key]: !p[key] }))}
        onSetAll={(value) => setVisibleColumns((p) => ({ ...p, ...Object.fromEntries(columnOptions.map((c) => [c.key, value])) }))}
      />
      <HeadingSettings
        t={tUI} mode={gpaLabelMode} onModeChange={setGpaLabelMode}
        gpaText={gpaText} onGpaText={setGpaText} gradeText={gradeText} onGradeText={setGradeText}
      />
      <PageOptionsSettings
        t={tUI} value={pageOptions} hideHighest
        onToggle={(key) => setPageOptions((p) => ({ ...p, [key]: !p[key] }))}
      />
      <FontSizeSettings
        t={tUI} num={numUI} value={fontScale}
        onChange={(delta) => setFontScale((p) => clamp(p + delta, FONT_SCALE_MIN, FONT_SCALE_MAX))}
        onReset={() => setFontScale(DEFAULT_FONT_SCALE)}
      />
      <SignatureSizeSettings
        t={tUI} num={numUI} value={signScale}
        onChange={(value) => setSignScale(clamp(value, SIGN_SCALE_MIN, SIGN_SCALE_MAX))}
      />
      <PrintSettings
        t={tUI} colorMode={colorMode} onColorChange={setColorMode} paperSize={paperSize} onPaperChange={setPaperSize}
        orientation={orientation} onOrientationChange={setOrientation}
      />
    </>
  );

  return (
    <SheetLayout panels={panels}>
      <SheetPagesView
        pageDims={pageDims}
        previewKey={`${paperSize}-${orientation}`}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        pageCount={pages.length}
        renderPage={renderPage}
      />
    </SheetLayout>
  );
}
