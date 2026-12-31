// GenerateSalaryPage.jsx — মাসিক বেতন তৈরি (v2)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { DataTable } from './DataTable';
import { MoneyInput } from './MoneyInput';
import { StatusBadge } from './StatusBadge';
import { Modal } from './Modal';
import { LABELS } from '../../helper/labels';
import { formatMoney, toBengaliDigits } from '../../utils/format';
import {
  useGetTeachersQuery,
  useGetHeadsQuery,
  useGetSheetsQuery,
  useGenerateSheetsMutation,
  useSyncSheetsMutation,
  useAutoAbsenceCutMutation,
  useUpdateSheetMutation,
  useSetSheetHeadRemarkMutation,
  useFinalizeSheetMutation,
  useFinalizeSheetsForMonthMutation,
  useRevertSheetMutation,
  useGetYearsQuery,
  useGetMonthsQuery,
  useCreateYearMutation,
  useUpdateYearMutation,
  useUpdateYearStatusMutation,
  useCreateMonthMutation,
  useUpdateMonthMutation,
  useUpdateMonthStatusMutation,
} from '../../features/teachers/teachersSlice';
import { SalaryHolidayModal, SalarySettingsModal } from './SalarySettingsModal';
import { AbsenceCutModal } from './AbsenceCutModal';
import { LoanCutModal } from './LoanCutModal';
import { PartMonthModal } from './PartMonthModal';
import { salaryAlert } from './salaryAlert'; // ✅ উইন্ডোজ alert/confirm এর বদলে SweetAlert2
import { findCurrentSalaryYear, isCurrentSalaryYear } from '../../Data/salaryReportConfig';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

// ─── Helpers ──────────────────────────────────────────────────────
const toNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const round2 = (n) => Math.round(toNum(n) * 100) / 100;

const Icon = ({ d, size = 14, className = '' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {d.map((p, i) => <path key={i} d={p} />)}
  </svg>
);
const IC = {
  file: ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M12 18v-6', 'M9 15h6'],
  cal: ['M8 2v4', 'M16 2v4', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M3 10h18'],
  refresh: ['M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M3 21v-5h5', 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5'],
  checks: ['M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16'],
  check: ['M20 6 9 17l-5-5'],
  save: ['M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7', 'M7 3v4a1 1 0 0 0 1 1h7'],
  undo: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  edit: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z'],
  power: ['M18.36 6.64a9 9 0 1 1-12.73 0', 'M12 2v10'],
  gear: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z'],
  userMinus: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 11h-6'],
  plus: ['M5 12h14', 'M12 5v14'],
  grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  note: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
};

const REMARK_MAX = 250; // DB: Salary_SheetDetail_Teacher.Remarks NVARCHAR(250)

// ─── Mappers ──────────────────────────────────────────────────────
const mapTeacher = (t) => ({
  userId: t.userId ?? t.UserID,
  userCode: t.userCode ?? t.UserCode ?? '',
  name: t.name ?? t.UserName ?? '',
  designation: (t.designation ?? t.Designation ?? '').trim(),
});

const mapHead = (h) => ({
  headId: Number(h.HeadID),
  headName: h.HeadName,
  headType: h.HeadType,
  sortOrder: Number(h.SortOrder) || 0,
  isActive: Boolean(h.IsActive),
});

const mapDetail = (d) => ({
  headId: Number(d.HeadID ?? d.headId),
  headType: d.HeadType ?? d.headType ?? '',
  amount: toNum(d.Amount ?? d.amount),
  remarks: (d.Remarks ?? d.remarks ?? '') || '',
});

const mapSheet = (s) => ({
  sheetId: s.SheetID ?? s.sheetId,
  userId: Number(s.UserID ?? s.userId),
  yearId: s.YearID ?? s.yearId,
  monthId: s.MonthID ?? s.monthId,
  status: s.Status ?? s.status,
  netAmount: toNum(s.NetAmount ?? s.netAmount),
  details: (s.Details ?? s.details ?? []).map(mapDetail),
});

const calcTotals = (details) => {
  let gross = 0;
  let deduction = 0;
  for (const d of details) {
    if (d.headType === 'EARNING') gross += toNum(d.amount);
    else deduction += toNum(d.amount);
  }
  return { gross: round2(gross), deduction: round2(deduction), net: Math.max(0, round2(gross - deduction)) };
};

// ═══════════════════════════════════════════════════════════════════
export const GenerateSalaryPage = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_payroll, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_payroll, 'edit');
  // ─── Year / Month ────────────────────────────────────────────
  const [selectedYearId, setSelectedYearId] = useState(null);
  const [selectedMonthId, setSelectedMonthId] = useState(null);
  const [yearModalOpen, setYearModalOpen] = useState(false);
  const [monthModalOpen, setMonthModalOpen] = useState(false);

  const { data: yearsRes } = useGetYearsQuery();
  const years = useMemo(() => yearsRes?.data ?? [], [yearsRes]);

  // ডিফল্ট বছর = চলতি বছর (না থাকলে প্রথমটি)
  useEffect(() => {
    if (!selectedYearId && years.length > 0) {
      const cur = findCurrentSalaryYear(years); // ✅ "2025-2026" ও চেনে
      setSelectedYearId(Number((cur ?? years[0]).YearID));
    }
  }, [years, selectedYearId]);

  const { data: monthsRes, isFetching: monthsFetching } = useGetMonthsQuery(
    { yearId: selectedYearId },
    { skip: !selectedYearId }
  );
  const months = useMemo(() => monthsRes?.data ?? [], [monthsRes]);

  // মাস লোড হলে: সিলেক্টেড মাস এই বছরের না হলে চলতি মাস / প্রথম মাস
  useEffect(() => {
    if (monthsFetching) return;
    if (months.length === 0) {
      setSelectedMonthId(null);
      return;
    }
    const exists = months.some((m) => Number(m.MonthID) === Number(selectedMonthId));
    if (!exists) {
      const yearObj = years.find((y) => Number(y.YearID) === Number(selectedYearId));
      const isCurrentYear = yearObj && isCurrentSalaryYear(yearObj.YearValue);
      const cur = isCurrentYear ? months.find((m) => Number(m.MonthValue) === new Date().getMonth() + 1) : null;
      setSelectedMonthId(Number((cur ?? months[0]).MonthID));
    }
  }, [months, monthsFetching, selectedMonthId, selectedYearId, years]);

  const [finalizeAllConfirmOpen, setFinalizeAllConfirmOpen] = useState(false);
  const [syncConfirmOpen, setSyncConfirmOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [holidayOpen, setHolidayOpen] = useState(false);
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [loanOpen, setLoanOpen] = useState(false);
  const [partMonthOpen, setPartMonthOpen] = useState(false);
  const [editedMap, setEditedMap] = useState({}); // { [sheetId]: { [headId]: number } }
  const [toast, setToast] = useState(null);
  const addToast = (kind, text) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 3000);
  };

  // ─── Queries ──────────────────────────────────────────────────
  const { data: teachersRes, isLoading: teachersLoading } = useGetTeachersQuery();
  const { data: headsRes, isLoading: headsLoading } = useGetHeadsQuery();
  const { data: sheetsRes, isLoading: sheetsLoading, isFetching: sheetsFetching } = useGetSheetsQuery(
    { YearID: selectedYearId, MonthID: selectedMonthId },
    { skip: !selectedYearId || !selectedMonthId }
  );

  // ─── Mutations ────────────────────────────────────────────────
  const [generateSheets, { isLoading: isGenerating }] = useGenerateSheetsMutation();
  const [syncSheets, { isLoading: isSyncing }] = useSyncSheetsMutation();
  const [autoAbsenceCut, { isLoading: isAutoCutting }] = useAutoAbsenceCutMutation();
  const [updateSheet, { isLoading: isSavingRow }] = useUpdateSheetMutation();
  const [finalizeSheet, { isLoading: isFinalizingRow }] = useFinalizeSheetMutation();
  const [finalizeSheetsForMonth, { isLoading: isFinalizingAll }] = useFinalizeSheetsForMonthMutation();
  const [revertSheet, { isLoading: isRevertingRow }] = useRevertSheetMutation();
  const [setSheetHeadRemark, { isLoading: isSavingRemark }] = useSetSheetHeadRemarkMutation();

  // খাতভিত্তিক মন্তব্য মডাল: { mode: 'cell' | 'column', head, sheet?, text }
  const [remarkModal, setRemarkModal] = useState(null);

  const isLoading = teachersLoading || headsLoading || sheetsLoading || sheetsFetching;
  const isBusy = isGenerating || isSyncing || isAutoCutting || isSavingRow || isFinalizingRow || isFinalizingAll || isRevertingRow;
  // note: isSavingRemark আলাদা রাখা হয়েছে — শুধু মন্তব্য মডালের বাটন লক করে

  // ─── Normalized data ──────────────────────────────────────────
  const teachers = useMemo(() => (teachersRes?.data ?? []).map(mapTeacher), [teachersRes]);
  const heads = useMemo(() => (headsRes?.data ?? []).map(mapHead), [headsRes]);
  const teacherMap = useMemo(() => new Map(teachers.map((t) => [Number(t.userId), t])), [teachers]);

  const monthSheets = useMemo(() => {
    const idx = new Map(teachers.map((t, i) => [Number(t.userId), i]));
    // ✅ কপি করে sort (আগে memo করা array নিজেই বদলে যেত)
    return (sheetsRes?.data ?? [])
      .map(mapSheet)
      .sort((a, b) => (idx.get(a.userId) ?? 9999) - (idx.get(b.userId) ?? 9999));
  }, [sheetsRes, teachers]);

  useEffect(() => {
    setEditedMap({});
  }, [selectedYearId, selectedMonthId]);

  // কলাম: সব সক্রিয় খাত + শিটে থাকা যেকোনো খাত (নিষ্ক্রিয় হলেও)
  const displayHeads = useMemo(() => {
    const ids = new Set(heads.filter((h) => h.isActive).map((h) => h.headId));
    for (const s of monthSheets) for (const d of s.details) ids.add(d.headId);
    const headMap = new Map(heads.map((h) => [h.headId, h]));
    return [...ids]
      .map((id) => headMap.get(id) ?? { headId: id, headName: `খাত #${id}`, headType: 'EARNING', sortOrder: 999, isActive: false })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [heads, monthSheets]);

  const draftCount = useMemo(() => monthSheets.filter((s) => s.status === 'DRAFT').length, [monthSheets]);
  const finalCount = monthSheets.length - draftCount;

  // ─── হাজিরা দেখে অনুপস্থিতি কর্তন নিজে থেকে বসা ─────────────────
  const [autoCut, setAutoCut] = useState(null); // শেষ ফল, কোন মাসের তা সহ
  const monthKey = `${selectedYearId}-${selectedMonthId}`;
  const hasDraft = draftCount > 0 && !sheetsFetching;
  const runAutoCut = async () => {
    try {
      const res = await autoAbsenceCut({ YearID: selectedYearId, MonthID: selectedMonthId }).unwrap();
      setAutoCut({ ...res, key: monthKey });
      if (res?.changed) addToast('success', `হাজিরা দেখে ${toBengaliDigits(res.changed)} জনের অনুপস্থিতি কর্তন বসেছে`);
    } catch (err) {
      setAutoCut({ key: monthKey, reason: err?.data?.error || 'হাজিরা আনতে সমস্যা হয়েছে' });
    }
  };
  // মাসের পাতা খুললে একবার; সেটিং বা হাজিরার জানালা বন্ধ হলে আবার (নিচে)
  const autoRanFor = useRef('');
  useEffect(() => {
    if (!canAdd && !canEdit) return; // শুধু দেখার পারমিশনে শিট বদলায় না
    if (!hasDraft) {
      if (!sheetsFetching) autoRanFor.current = '';
      return;
    }
    if (autoRanFor.current === monthKey) return;
    autoRanFor.current = monthKey;
    runAutoCut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasDraft, sheetsFetching, monthKey, canAdd, canEdit]);
  // সেভ না করা লেখা থাকলে চালাই না, না হলে লেখার নিচে টাকা বদলে যেত
  const rerunAutoCut = () => {
    if ((canAdd || canEdit) && draftCount > 0 && Object.keys(editedMap).length === 0) runAutoCut();
  };
  const autoNote = autoCut?.key === monthKey && draftCount > 0 ? autoCut : null;

  // ─── Cell helpers (সবসময় number ফেরত দেয়) ─────────────────────
  const getCellValue = (sheet, headId) => {
    const rowEdits = editedMap[sheet.sheetId];
    if (rowEdits && rowEdits[headId] !== undefined) return toNum(rowEdits[headId]);
    return sheet.details.find((d) => d.headId === Number(headId))?.amount ?? 0;
  };

  const buildRowDetails = (sheet) =>
    displayHeads.map((h) => ({ headId: h.headId, headType: h.headType, amount: getCellValue(sheet, h.headId) }));

  // না বদলানো শিটে জমা থাকা নিট: খাতের ধরন পরে বদলালেও (বেতন থেকে কর্তন) পুরোনো শিটের টাকা একই থাকে
  const netOf = (sheet) => (editedMap[sheet.sheetId] ? calcTotals(buildRowDetails(sheet)).net : sheet.netAmount);

  // এই শিট তৈরির সময় খাতটি উল্টো ধরনের ছিল কি না, থাকলে টাকার নিচে লেখা যায়
  const oldTypeNote = (sheet, head) => {
    if (editedMap[sheet.sheetId]) return '';
    const d = sheet.details.find((x) => x.headId === head.headId);
    if (!d?.amount || !d.headType || d.headType === head.headType) return '';
    return d.headType === 'EARNING' ? 'এই শিটে বেতনে যোগ হয়েছে' : 'এই শিটে কাটা হয়েছে';
  };

  const buildDetailsPayload = (sheet) =>
    displayHeads.map((h) => ({ HeadID: h.headId, Amount: getCellValue(sheet, h.headId) }));

  const handleCellChange = (sheetId, headId, val) => {
    setEditedMap((prev) => ({
      ...prev,
      [sheetId]: { ...(prev[sheetId] ?? {}), [headId]: toNum(val) }, // ✅ string নয়, number
    }));
  };

  const clearRowEdits = (sheetId) =>
    setEditedMap((prev) => {
      const next = { ...prev };
      delete next[sheetId];
      return next;
    });

  const teacherName = (sheet) => teacherMap.get(sheet.userId)?.name ?? '';

  // ─── খাতভিত্তিক মন্তব্য ───────────────────────────────────────
  const getCellRemark = (sheet, headId) =>
    sheet.details.find((d) => d.headId === Number(headId))?.remarks ?? '';

  // কলামের সব খসড়া শিটে একই মন্তব্য থাকলে সেটাই মডালে প্রি-ফিল হবে
  const commonColumnRemark = (headId) => {
    const drafts = monthSheets.filter((s) => s.status === 'DRAFT');
    if (!drafts.length) return '';
    const first = getCellRemark(drafts[0], headId);
    return drafts.every((s) => getCellRemark(s, headId) === first) ? first : '';
  };

  const columnRemarkCount = (headId) => monthSheets.filter((s) => getCellRemark(s, headId)).length;

  const openCellRemark = (sheet, head) =>
    setRemarkModal({ mode: 'cell', sheet, head, text: getCellRemark(sheet, head.headId) });

  const openColumnRemark = (head) =>
    setRemarkModal({ mode: 'column', head, text: commonColumnRemark(head.headId) });

  // clear = true হলে মন্তব্য মুছে যাবে (Remarks: null)
  const handleSaveRemark = async (clear = false) => {
    if (!remarkModal) return;
    const { mode, sheet, head } = remarkModal;
    const text = clear ? '' : remarkModal.text.trim();
    try {
      const res = await setSheetHeadRemark({
        YearID: selectedYearId,
        MonthID: selectedMonthId,
        HeadID: head.headId,
        Remarks: text || null,
        ...(mode === 'cell' ? { SheetIDs: [sheet.sheetId] } : {}),
      }).unwrap();

      if (mode === 'cell') {
        addToast('success', text ? `${teacherName(sheet)} - ${head.headName}: মন্তব্য সংরক্ষিত` : 'মন্তব্য মুছে ফেলা হয়েছে');
      } else {
        const locked = toNum(res?.locked);
        addToast(
          'success',
          `${head.headName}: ${toBengaliDigits(toNum(res?.updated))} টি খসড়া শিটে মন্তব্য ${text ? 'বসানো' : 'মুছে ফেলা'} হয়েছে` +
          (locked ? ` · চূড়ান্ত ${toBengaliDigits(locked)} টি বাদ` : '')
        );
      }
      setRemarkModal(null);
    } catch (err) {
      addToast('error', err?.data?.error ?? 'মন্তব্য সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  // ─── Actions ──────────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!selectedYearId || !selectedMonthId) return addToast('info', 'বছর এবং মাস সিলেক্ট করুন');
    try {
      const res = await generateSheets({ YearID: selectedYearId, MonthID: selectedMonthId }).unwrap();
      const created = toNum(res?.createdCount);
      const existing = toNum(res?.existingCount);
      if (created === 0) {
        addToast('info', LABELS.generatePage.toastAllExisted.replace('{existing}', toBengaliDigits(existing)));
      } else {
        addToast(
          'success',
          LABELS.generatePage.toastGenerated
            .replace('{created}', toBengaliDigits(created))
            .replace('{existing}', toBengaliDigits(existing))
        );
        rerunAutoCut(); // আগে থেকে খসড়া থাকলে নতুন শিটগুলোর জন্য
      }
    } catch (err) {
      addToast('error', err?.data?.error ?? 'শিট তৈরি করতে সমস্যা হয়েছে');
    }
  };

  // লেখা কিন্তু সেভ না করা টাকা আগে সেভ হয়, না হলে পরের কাজে হারিয়ে যেত
  const saveUnsavedDrafts = async () => {
    for (const s of monthSheets) {
      if (s.status === 'DRAFT' && editedMap[s.sheetId]) {
        await updateSheet({ sheetId: s.sheetId, Details: buildDetailsPayload(s) }).unwrap();
      }
    }
  };

  // হাজিরার কর্তন / ঋণের কিস্তি / আংশিক মাস: সেভ না করা বদলও যেন হিসাবে ধরে
  const openAfterSave = async (open) => {
    try {
      await saveUnsavedDrafts();
      setEditedMap({});
      open(true);
    } catch (err) {
      addToast('error', err?.data?.error ?? 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  // ✅ কাঠামো থেকে খসড়া শিট আপডেট
  const handleConfirmSync = async () => {
    try {
      await saveUnsavedDrafts();
      const res = await syncSheets({ YearID: selectedYearId, MonthID: selectedMonthId }).unwrap();
      setEditedMap({});
      const skipped = res?.skipped?.length ?? 0;
      const kept = toNum(res?.keptCount);
      addToast(
        'success',
        `${toBengaliDigits(res?.updated ?? 0)} টি খসড়া শিট বেতন নির্ধারণ থেকে আপডেট হয়েছে` +
        (kept ? ` · হাতে লেখা ${toBengaliDigits(kept)} টি টাকা রাখা হয়েছে` : '') +
        (skipped ? ` · ${toBengaliDigits(skipped)} টি বাদ (নিট < পরিশোধিত)` : '')
      );
      runAutoCut();
    } catch (err) {
      addToast('error', err?.data?.error ?? 'আপডেট করতে সমস্যা হয়েছে');
    } finally {
      setSyncConfirmOpen(false);
    }
  };

  const handleSaveRow = async (sheet) => {
    try {
      await updateSheet({ sheetId: sheet.sheetId, Details: buildDetailsPayload(sheet) }).unwrap();
      clearRowEdits(sheet.sheetId);
      addToast('success', LABELS.generatePage.toastRowSaved.replace('{name}', teacherName(sheet)));
    } catch (err) {
      addToast('error', err?.data?.error ?? 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleFinalizeRow = async (sheet) => {
    try {
      if (editedMap[sheet.sheetId]) {
        await updateSheet({ sheetId: sheet.sheetId, Details: buildDetailsPayload(sheet) }).unwrap();
        clearRowEdits(sheet.sheetId);
      }
      await finalizeSheet(sheet.sheetId).unwrap();
      addToast('success', LABELS.generatePage.toastRowFinalized.replace('{name}', teacherName(sheet)));
    } catch (err) {
      addToast('error', err?.data?.error ?? 'চূড়ান্ত করতে সমস্যা হয়েছে');
    }
  };

  const handleRevertRow = async (sheet) => {
    try {
      await revertSheet(sheet.sheetId).unwrap();
      addToast('info', LABELS.generatePage.toastRowReverted.replace('{name}', teacherName(sheet)));
    } catch (err) {
      addToast('error', err?.data?.error ?? '');
    }
  };

  const handleConfirmFinalizeAll = async () => {
    if (draftCount === 0) {
      addToast('info', LABELS.generatePage.toastNoDraftsToFinalize);
      setFinalizeAllConfirmOpen(false);
      return;
    }
    try {
      for (const s of monthSheets) {
        if (s.status === 'DRAFT' && editedMap[s.sheetId]) {
          await updateSheet({ sheetId: s.sheetId, Details: buildDetailsPayload(s) }).unwrap();
        }
      }
      setEditedMap({});
      const res = await finalizeSheetsForMonth({ YearID: selectedYearId, MonthID: selectedMonthId }).unwrap();
      addToast('success', LABELS.generatePage.toastAllFinalized.replace('{count}', toBengaliDigits(toNum(res?.count))));
    } catch (err) {
      addToast('error', err?.data?.error ?? '');
    } finally {
      setFinalizeAllConfirmOpen(false);
    }
  };

  // ─── Column totals (✅ সব number) ─────────────────────────────
  const columnTotals = useMemo(() => {
    const headSums = {};
    for (const h of displayHeads) headSums[h.headId] = 0;
    let grandNet = 0;
    for (const sheet of monthSheets) {
      const rowEdits = editedMap[sheet.sheetId];
      for (const h of displayHeads) {
        const amt =
          rowEdits && rowEdits[h.headId] !== undefined
            ? toNum(rowEdits[h.headId])
            : sheet.details.find((d) => d.headId === h.headId)?.amount ?? 0;
        headSums[h.headId] = round2(headSums[h.headId] + amt);
      }
      grandNet = round2(grandNet + netOf(sheet));
    }
    return { headSums, grandNet };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayHeads, monthSheets, editedMap]);

  const selectedMonthName = months.find((m) => Number(m.MonthID) === Number(selectedMonthId))?.MonthName || '';
  const selectedYearValue = years.find((y) => Number(y.YearID) === Number(selectedYearId))?.YearValue || '';

  return (
    <div className="space-y-3 sm:space-y-5 min-w-0">
      {/* ===================== হেডার */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-3 py-3 sm:px-5 sm:py-4 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/20 backdrop-blur">
                <Icon size={20} d={IC.file} />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight sm:text-[20px]">{LABELS.nav.generate}</h3>
                <p className="text-xs text-white/80 sm:text-sm">{LABELS.generatePage.subtitle}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-white/20 px-2.5 sm:px-3 py-2 backdrop-blur">
                <span className="text-[13px] font-medium">খসড়া</span>
                <span className="text-[17px] font-bold leading-none">{toBengaliDigits(draftCount)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-white/20 px-2.5 sm:px-3 py-2 backdrop-blur">
                <span className="text-[13px] font-medium">চূড়ান্ত</span>
                <span className="text-[17px] font-bold leading-none">{toBengaliDigits(finalCount)}</span>
              </div>
            </div>
          </div>

          {/* বছর ও মাস */}
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="flex min-w-0 items-center justify-between sm:justify-start gap-1.5 sm:gap-2 rounded-lg bg-white/15 px-2 sm:px-3 py-2 backdrop-blur">
              <span className="text-xs font-medium text-white/80">বছর:</span>
              <select
                value={selectedYearId || ''}
                onChange={(e) => setSelectedYearId(e.target.value ? Number(e.target.value) : null)}
                className="h-8 min-w-0 w-full sm:w-auto sm:min-w-[110px] px-1.5 sm:px-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-md border-0 focus:ring-2 focus:ring-white/50 focus:outline-none"
              >
                <option value="">বছর সিলেক্ট</option>
                {years.map((y) => (
                  <option key={y.YearID} value={y.YearID}>
                    {toBengaliDigits(y.YearValue)}{!y.IsActive ? ' (নিষ্ক্রিয়)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 items-center justify-between sm:justify-start gap-1.5 sm:gap-2 rounded-lg bg-white/15 px-2 sm:px-3 py-2 backdrop-blur">
              <span className="text-xs font-medium text-white/80">মাস:</span>
              <select
                value={selectedMonthId || ''}
                onChange={(e) => setSelectedMonthId(e.target.value ? Number(e.target.value) : null)}
                disabled={!selectedYearId}
                className="h-8 min-w-0 w-full sm:w-auto sm:min-w-[130px] px-1.5 sm:px-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-md border-0 focus:ring-2 focus:ring-white/50 focus:outline-none disabled:opacity-50"
              >
                <option value="">মাস সিলেক্ট</option>
                {months.map((m) => (
                  <option key={m.MonthID} value={m.MonthID}>
                    {m.MonthName}{!m.IsActive ? ' (নিষ্ক্রিয়)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <button type="button" onClick={() => setYearModalOpen(true)} className="inline-flex justify-center items-center gap-1 px-2 sm:px-3 py-2 text-[10px] sm:text-xs font-medium text-white bg-white/20 border border-white/30 rounded-lg hover:bg-white/30 transition-colors backdrop-blur whitespace-nowrap">
              <Icon d={IC.cal} /> বছর ম্যানেজ
            </button>
            <button type="button" onClick={() => setMonthModalOpen(true)} disabled={!selectedYearId} className="inline-flex justify-center items-center gap-1 px-2 sm:px-3 py-2 text-[10px] sm:text-xs font-medium text-white bg-white/20 border border-white/30 rounded-lg hover:bg-white/30 transition-colors backdrop-blur whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed">
              <Icon d={IC.cal} /> মাস ম্যানেজ
            </button>
            {canEdit && (
              <button type="button" onClick={() => setSettingsOpen(true)} className="inline-flex justify-center items-center gap-1 px-2 sm:px-3 py-2 text-[10px] sm:text-xs font-medium text-white bg-white/20 border border-white/30 rounded-lg hover:bg-white/30 transition-colors backdrop-blur whitespace-nowrap">
                <Icon d={IC.gear} /> বেতন সেটিং
              </button>
            )}
            <button type="button" onClick={() => setHolidayOpen(true)} className="inline-flex justify-center items-center gap-1 px-2 sm:px-3 py-2 text-[10px] sm:text-xs font-medium text-white bg-white/20 border border-white/30 rounded-lg hover:bg-white/30 transition-colors backdrop-blur whitespace-nowrap">
              <Icon d={IC.cal} /> বন্ধের তালিকা
            </button>
          </div>

          {/* অ্যাকশন বার */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 rounded-lg bg-white/95 px-2.5 sm:px-3 py-2.5 text-slate-800 shadow-sm backdrop-blur">
            <p className="text-xs text-slate-500">
              {selectedMonthName && selectedYearValue
                ? `${selectedMonthName} ${toBengaliDigits(selectedYearValue)} · মোট ${toBengaliDigits(monthSheets.length)} জনের শিট`
                : 'বছর ও মাস সিলেক্ট করুন'}
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2">
              {canAdd && (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isBusy || !selectedYearId || !selectedMonthId}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-indigo-700 bg-white border border-indigo-100 rounded-lg shadow hover:bg-indigo-50 transition-colors whitespace-nowrap disabled:opacity-60"
                  title="যাদের এই মাসের শিট নেই, শুধু তাদের জন্য বেতন নির্ধারণ থেকে নতুন শিট তৈরি হবে"
                >
                  <Icon size={16} d={IC.file} />
                  <span>{isGenerating ? '...' : LABELS.generatePage.generateBtn}</span>
                </button>
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={() => setSyncConfirmOpen(true)}
                  disabled={isBusy || draftCount === 0}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  title="সব খসড়া শিটে বেতন নির্ধারণের বর্তমান টাকা আবার বসানো হবে"
                >
                  <Icon size={16} d={IC.refresh} />
                  <span>{isSyncing ? '...' : 'বেতন নির্ধারণ আপডেট করুন'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openAfterSave(setAbsenceOpen)}
                disabled={isBusy || draftCount === 0}
                className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                title="কার কয় দিন অনুপস্থিত ও কত কাটছে তা দেখুন, দরকার হলে দিন বদলান"
              >
                <Icon size={16} d={IC.userMinus} />
                <span>অনুপস্থিতি কর্তন দেখুন</span>
              </button>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => openAfterSave(setLoanOpen)}
                  disabled={isBusy || draftCount === 0}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  title="যাদের ঋণ বাকি তাদের এই মাসের কিস্তি দেখাবে, নিশ্চিত করলে খসড়া শিটে বসবে"
                >
                  <Icon size={16} d={IC.note} />
                  <span>ঋণের কিস্তি আনুন</span>
                </button>
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={() => openAfterSave(setPartMonthOpen)}
                  disabled={isBusy || !selectedYearId || !selectedMonthId}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  title="যারা মাসের মাঝে যোগ দিয়েছেন বা চাকরি ছেড়েছেন, তাদের বাকি দিনের টাকা কাটবে"
                >
                  <Icon size={16} d={IC.cal} />
                  <span>যোগদান / বিদায়</span>
                </button>
              )}

              {canEdit && (
                <button
                  type="button"
                  disabled={draftCount === 0 || isBusy}
                  onClick={() => setFinalizeAllConfirmOpen(true)}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Icon size={16} d={IC.checks} className="text-indigo-600" />
                  <span>{LABELS.generatePage.finalizeAllBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===================== হাজিরার কর্তন নিজে থেকে না বসলে কারণ */}
      {autoNote && (autoNote.needsRange || autoNote.reason || autoNote.skipped?.length > 0) && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:text-sm">
          {autoNote.needsRange && (
            <p>
              এই মাস কোন তারিখে শুরু ও শেষ তা জানা নেই, তাই হাজিরা দেখে টাকা কাটা যায়নি।{' '}
              {canEdit && (
                <button type="button" className="font-semibold text-indigo-700 underline underline-offset-2" onClick={() => openAfterSave(setAbsenceOpen)}>তারিখ দিন</button>
              )}
            </p>
          )}
          {autoNote.reason && <p>হাজিরা দেখে টাকা কাটা যায়নি: {autoNote.reason}</p>}
          {autoNote.skipped?.length > 0 && (
            <p>এদের অনুপস্থিতির টাকা নিজে থেকে বসেনি: {autoNote.skipped.map((s) => `${s.UserName} (${s.Reason})`).join(', ')}</p>
          )}
        </div>
      )}

      {/* ===================== শিট টেবিল */}
      <DataTable
        isLoading={isLoading}
        isEmpty={monthSheets.length === 0}
        emptyTitle={!selectedMonthId ? 'মাস সিলেক্ট করুন' : LABELS.generatePage.emptyTitle}
        emptyDescription={!selectedMonthId ? 'শিট দেখতে উপরে থেকে বছর এবং মাস সিলেক্ট করুন' : LABELS.generatePage.emptyDesc}
        emptyAction={
          canAdd && selectedMonthId && (
            <button type="button" onClick={handleGenerate} disabled={isBusy} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-60">
              <Icon size={16} d={IC.file} />
              <span>{LABELS.generatePage.generateBtn}</span>
            </button>
          )
        }
        skeletonCols={7}
      >
        <table className="w-full text-xs sm:text-sm text-left border-collapse min-w-[900px]">
          <thead className="sticky top-0 z-20 bg-slate-50 border-b border-slate-200 text-slate-700">
            <tr>
              {/* ✅ Mobile-এ sticky নয়, desktop (sm+) এ sticky */}
              <th className="sm:sticky sm:left-0 sm:z-30 bg-slate-50 py-2 sm:py-3 px-2 sm:px-4 font-semibold border-r border-slate-200 min-w-[150px] sm:min-w-[190px]">{LABELS.common.teacher}</th>
              <th className="py-2 sm:py-3 px-2 sm:px-3 font-semibold whitespace-nowrap min-w-[100px] sm:min-w-[120px]">{LABELS.common.designation}</th>
              {displayHeads.map((h) => (
                <th key={h.headId} className={`py-2 sm:py-3 px-2 sm:px-3 font-semibold text-right whitespace-nowrap min-w-[110px] sm:min-w-[130px] ${h.headType === 'EARNING' ? 'text-emerald-700 bg-emerald-50/40' : 'text-red-700 bg-red-50/40'}`}>
                  {h.headName}
                  {!h.isActive && <span className="ml-1 text-[10px] font-normal text-slate-400">(নিষ্ক্রিয়)</span>}
                  {/* সব শিক্ষকের এই খাতে একসাথে মন্তব্য */}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openColumnRemark(h)}
                      disabled={draftCount === 0 || isBusy}
                      className={`ml-1.5 inline-flex items-center align-middle rounded p-0.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${columnRemarkCount(h.headId) ? 'text-amber-600 hover:bg-amber-100' : 'text-slate-400 hover:bg-slate-200 hover:text-slate-600'}`}
                      title={`সব খসড়া শিটে "${h.headName}" এর মন্তব্য দিন`}
                    >
                      <Icon size={13} d={IC.note} />
                    </button>
                  )}
                </th>
              ))}
              <th className="py-2 sm:py-3 px-2 sm:px-4 font-semibold text-right whitespace-nowrap min-w-[105px] sm:min-w-[120px] bg-slate-100/70">{LABELS.generatePage.colNet}</th>
              <th className="py-2 sm:py-3 px-2 sm:px-3 font-semibold text-center whitespace-nowrap min-w-[90px] sm:min-w-[100px]">{LABELS.common.status}</th>
              <th className="py-2 sm:py-3 px-2 sm:px-4 font-semibold text-right whitespace-nowrap min-w-[170px] sm:min-w-[200px]">{LABELS.common.actions}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {monthSheets.map((sheet) => {
              const teacher = teacherMap.get(sheet.userId);
              const isFinal = sheet.status === 'FINAL';
              const isRowEdited = Boolean(editedMap[sheet.sheetId]);
              const liveNet = netOf(sheet);

              return (
                <tr key={sheet.sheetId} className={`hover:bg-slate-50/80 transition-colors ${isFinal ? 'bg-slate-50/30' : 'bg-white'}`}>
                  {/* ✅ Mobile-এ sticky নয়, desktop (sm+) এ sticky */}
                  <td className="sm:sticky sm:left-0 sm:z-10 bg-white py-2 sm:py-2.5 px-2 sm:px-4 border-r border-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{teacher?.name ?? `#${sheet.userId}`}</p>
                        <p className="text-xs text-slate-500">{teacher?.userCode}</p>
                      </div>
                      {isRowEdited && (
                        <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">{LABELS.generatePage.unsavedRowHint}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 sm:py-2.5 px-2 sm:px-3 text-[10px] sm:text-xs text-slate-600 whitespace-nowrap">{teacher?.designation || '—'}</td>

                  {displayHeads.map((h) => {
                    const remark = getCellRemark(sheet, h.headId);
                    const typeNote = oldTypeNote(sheet, h);
                    return (
                      <td key={h.headId} className="py-1.5 sm:py-2 px-1.5 sm:px-2.5 align-top">
                        <div className="flex items-center gap-1">
                          <div className="flex-1 min-w-0">
                            <MoneyInput
                              compact
                              disabled={isFinal || !canEdit}
                              value={getCellValue(sheet, h.headId)}
                              onChange={(val) => handleCellChange(sheet.sheetId, h.headId, val)}
                              ariaLabel={`${teacher?.name ?? ''} - ${h.headName}`}
                            />
                          </div>
                          {/* মন্তব্য থাকলে সবসময় দেখাবে; চূড়ান্ত শিটে শুধু দেখা যাবে, এডিট নয় */}
                          {((!isFinal && canEdit) || remark) && (
                            <button
                              type="button"
                              onClick={() => canEdit && !isFinal && openCellRemark(sheet, h)}
                              disabled={isBusy}
                              className={`shrink-0 rounded p-1 transition-colors ${remark ? 'text-amber-600 bg-amber-50 hover:bg-amber-100' : 'text-slate-300 hover:text-slate-500 hover:bg-slate-100'} ${isFinal || !canEdit ? 'cursor-default' : ''}`}
                              title={remark ? `মন্তব্য: ${remark}` : 'মন্তব্য যোগ করুন'}
                            >
                              <Icon size={13} d={IC.note} />
                            </button>
                          )}
                        </div>
                        {remark && (
                          <p className="mt-0.5 max-w-[150px] truncate text-[10px] leading-tight text-amber-700" title={remark}>
                            {remark}
                          </p>
                        )}
                        {typeNote && <p className="mt-0.5 text-[10px] leading-tight text-slate-500">{typeNote}</p>}
                      </td>
                    );
                  })}

                  <td className="py-2 sm:py-2.5 px-2 sm:px-4 text-right text-xs sm:text-sm font-mono-num font-bold text-slate-900 bg-slate-50/60 whitespace-nowrap">{formatMoney(liveNet)}</td>
                  <td className="py-2 sm:py-2.5 px-2 sm:px-3 text-center"><StatusBadge variant={{ kind: 'sheet', status: sheet.status }} /></td>
                  <td className="py-2 px-2.5 sm:py-2.5 sm:px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      {!isFinal ? (
                        <>
                          {canEdit && (
                            <button type="button" onClick={() => handleSaveRow(sheet)} disabled={isBusy || !isRowEdited} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap disabled:opacity-50">
                              <Icon d={IC.save} /><span>{LABELS.generatePage.saveRow}</span>
                            </button>
                          )}
                          {canEdit && (
                            <button type="button" onClick={() => handleFinalizeRow(sheet)} disabled={isBusy} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 whitespace-nowrap disabled:opacity-50">
                              <Icon d={IC.check} /><span>{LABELS.generatePage.finalizeRow}</span>
                            </button>
                          )}
                        </>
                      ) : (
                        canEdit && <button type="button" onClick={() => handleRevertRow(sheet)} disabled={isBusy} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 whitespace-nowrap disabled:opacity-50">
                          <Icon d={IC.undo} /><span>{LABELS.generatePage.revertRow}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-semibold text-slate-900">
            <tr>
              {/* ✅ Mobile-এ sticky নয়, desktop (sm+) এ sticky */}
              <td className="sm:sticky sm:left-0 sm:z-10 bg-slate-50 py-3 px-4 border-r border-slate-200">
                {LABELS.generatePage.totalRowLabel} ({toBengaliDigits(monthSheets.length)} জন)
              </td>
              <td className="py-2 sm:py-3 px-2 sm:px-3" />
              {displayHeads.map((h) => (
                <td key={h.headId} className="py-2 sm:py-3 px-2 sm:px-3 text-right text-xs sm:text-sm font-mono-num whitespace-nowrap">{formatMoney(columnTotals.headSums[h.headId] ?? 0)}</td>
              ))}
              <td className="py-2 sm:py-3 px-2 sm:px-4 text-right text-xs sm:text-sm font-mono-num font-bold text-teal-800 bg-teal-50/70 whitespace-nowrap">{formatMoney(columnTotals.grandNet)}</td>
              <td className="py-2 sm:py-3 px-2 sm:px-3" />
              <td className="py-3 px-4" />
            </tr>
          </tfoot>
        </table>
      </DataTable>

      <ConfirmDialog
        isOpen={finalizeAllConfirmOpen}
        onClose={() => setFinalizeAllConfirmOpen(false)}
        onConfirm={handleConfirmFinalizeAll}
        title={LABELS.generatePage.finalizeAllTitle}
        message={LABELS.generatePage.finalizeAllMessage
          .replace('{month}', selectedMonthName)
          .replace('{year}', toBengaliDigits(selectedYearValue))
          .replace('{count}', toBengaliDigits(draftCount))}
        variant="primary"
      />

      <ConfirmDialog
        isOpen={syncConfirmOpen}
        onClose={() => setSyncConfirmOpen(false)}
        onConfirm={handleConfirmSync}
        title="বেতন নির্ধারণ আপডেট"
        message={`${selectedMonthName} ${toBengaliDigits(selectedYearValue)} এর ${toBengaliDigits(draftCount)} টি খসড়া শিটে বেতন নির্ধারণের বর্তমান টাকা বসানো হবে। যে খাত বেতন নির্ধারণে নেই (যেমন অনুপস্থিতি কর্তন, বোনাস) তার হাতে লেখা টাকা থেকে যাবে। বেতন নির্ধারণের খাতে হাতে করা পরিবর্তন মুছে যাবে। চূড়ান্ত শিট বদলাবে না।`}
        variant="warning"
      />

      {/* খাতভিত্তিক মন্তব্য মডাল */}
      <Modal
        isOpen={Boolean(remarkModal)}
        onClose={() => !isSavingRemark && setRemarkModal(null)}
        title={remarkModal?.mode === 'column' ? 'সব শিক্ষকের জন্য মন্তব্য' : 'খাতের মন্তব্য'}
        subtitle={
          remarkModal
            ? remarkModal.mode === 'column'
              ? `${remarkModal.head.headName} · ${selectedMonthName} ${toBengaliDigits(selectedYearValue)} এর সব খসড়া শিট`
              : `${teacherName(remarkModal.sheet)} · ${remarkModal.head.headName}`
            : ''
        }
        size="2xl"
        icon={<Icon size={18} d={IC.note} />}
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleSaveRemark(true)}
              disabled={isSavingRemark}
              className="px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50"
            >
              মন্তব্য মুছুন
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setRemarkModal(null)} disabled={isSavingRemark} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50">
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => handleSaveRemark(false)}
                disabled={isSavingRemark || !remarkModal?.text.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSavingRemark ? '...' : 'সংরক্ষণ'}
              </button>
            </div>
          </div>
        }
      >
        {remarkModal && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700">মন্তব্য (ঐচ্ছিক)</label>
            <input
              type="text"
              autoFocus
              value={remarkModal.text}
              maxLength={REMARK_MAX}
              onChange={(e) => setRemarkModal((m) => ({ ...m, text: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && remarkModal.text.trim() && !isSavingRemark) {
                  e.preventDefault();
                  handleSaveRemark(false);
                }
              }}
              placeholder="যেমন: ১ম সাময়িক পরীক্ষা"
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                রিপোর্টে দেখাবে: {remarkModal.head.headName}
                {remarkModal.text.trim() ? ` (${remarkModal.text.trim()})` : ''}
              </span>
              <span>{toBengaliDigits(remarkModal.text.length)}/{toBengaliDigits(REMARK_MAX)}</span>
            </div>
            {remarkModal.mode === 'column' && (
              <p className="rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-800">
                এই মাসের সব খসড়া শিটে "{remarkModal.head.headName}" খাতে এই মন্তব্য বসবে (আগের মন্তব্য থাকলে বদলে যাবে)। চূড়ান্ত শিট বদলাবে না।
              </p>
            )}
          </div>
        )}
      </Modal>

      <SalarySettingsModal
        isOpen={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          rerunAutoCut();
        }}
        heads={heads}
        onSaved={() => addToast('success', 'বেতন সেটিং সংরক্ষিত হয়েছে')}
      />

      <SalaryHolidayModal
        isOpen={holidayOpen}
        onClose={() => {
          setHolidayOpen(false);
          rerunAutoCut();
        }}
      />

      <AbsenceCutModal
        isOpen={absenceOpen}
        onClose={() => {
          setAbsenceOpen(false);
          rerunAutoCut();
        }}
        yearId={selectedYearId}
        monthId={selectedMonthId}
        monthLabel={`${selectedMonthName} ${toBengaliDigits(selectedYearValue)}`}
        onOpenSettings={() => {
          setAbsenceOpen(false);
          setSettingsOpen(true);
        }}
        onApplied={(text) => addToast('success', text)}
      />

      <LoanCutModal
        isOpen={loanOpen}
        onClose={() => setLoanOpen(false)}
        yearId={selectedYearId}
        monthId={selectedMonthId}
        monthLabel={`${selectedMonthName} ${toBengaliDigits(selectedYearValue)}`}
        onApplied={(text) => addToast('success', text)}
      />

      <PartMonthModal
        isOpen={partMonthOpen}
        onClose={() => setPartMonthOpen(false)}
        yearId={selectedYearId}
        monthId={selectedMonthId}
        monthLabel={`${selectedMonthName} ${toBengaliDigits(selectedYearValue)}`}
        onApplied={(text) => addToast('success', text)}
      />

      <YearModal
        isOpen={yearModalOpen}
        onClose={() => setYearModalOpen(false)}
        years={years}
        selectedYearId={selectedYearId}
        onSelectYear={setSelectedYearId}
      />

      <MonthModal
        isOpen={monthModalOpen}
        onClose={() => setMonthModalOpen(false)}
        years={years}
        months={months}
        selectedYearId={selectedYearId}
        selectedMonthId={selectedMonthId}
        onSelectYear={setSelectedYearId}
        onSelectMonth={setSelectedMonthId}
      />

      {toast && (
        <div role="status" className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999] max-w-[92vw] rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-xl ${toast.kind === 'error' ? 'bg-red-600' : toast.kind === 'success' ? 'bg-emerald-600' : 'bg-slate-900'}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   YEAR MODAL
   ═══════════════════════════════════════════════════════════════ */
const YearModal = ({ isOpen, onClose, years, selectedYearId, onSelectYear }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_payroll, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_payroll, 'edit');
  const [editYearId, setEditYearId] = useState(null);
  const [yearValue, setYearValue] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const [createYear, { isLoading: isCreatingYear }] = useCreateYearMutation();
  const [updateYear, { isLoading: isUpdatingYear }] = useUpdateYearMutation();
  const [updateYearStatus] = useUpdateYearStatusMutation();

  useEffect(() => {
    if (isOpen) {
      setFormOpen(false);
      setEditYearId(null);
      setYearValue('');
    }
  }, [isOpen]);

  const handleOpenForm = (year = null) => {
    setEditYearId(year ? year.YearID : null);
    setYearValue(year ? String(year.YearValue) : String(new Date().getFullYear()));
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditYearId(null);
    setYearValue('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const text = String(yearValue).trim();
    if (!text) return;
    try {
      // ✅ টেক্সট পাঠানো হয় — "2026" বা "2025-2026"; যাচাই backend এ
      if (editYearId) await updateYear({ yearId: editYearId, YearValue: text }).unwrap();
      else await createYear({ YearValue: text }).unwrap();
      closeForm();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleToggleStatus = async (year) => {
    try {
      await updateYearStatus({ yearId: year.YearID, IsActive: !year.IsActive }).unwrap();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'স্টেটাস পরিবর্তন করতে সমস্যা হয়েছে');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="বছর ম্যানেজমেন্ট"
      subtitle="বছর তৈরি, এডিট এবং স্টেটাস পরিবর্তন করুন"
      size="2xl"
      icon={<Icon size={18} d={IC.cal} />}
      footer={<button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">বন্ধ করুন</button>}
    >
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-800">বছরসমূহ</h4>
            <p className="text-xs text-slate-500 mt-0.5">মোট {toBengaliDigits(years.length)} টি বছর</p>
          </div>
          {canAdd && (
            <button onClick={() => handleOpenForm()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
              <Icon d={IC.plus} /> নতুন বছর
            </button>
          )}
        </div>

        {formOpen && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 sm:p-4">
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-end gap-3">
              <div className="w-full sm:flex-1 min-w-0 sm:min-w-[180px]">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">{editYearId ? 'বছর এডিট করুন' : 'নতুন বছর'}</label>
                <input
                  type="text"
                  value={yearValue}
                  onChange={(e) => setYearValue(e.target.value)}
                  required
                  maxLength={20}
                  placeholder="যেমন: 2026 অথবা 2025-2026"
                  className="w-full h-10 px-3 text-xs sm:text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button type="submit" disabled={isCreatingYear || isUpdatingYear} className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-50">
                  {isCreatingYear || isUpdatingYear ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                </button>
                <button type="button" onClick={closeForm} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">বাতিল</button>
              </div>
            </form>
          </div>
        )}

        {years.length === 0 ? (
          <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <p className="text-sm">কোনো বছর নেই। নতুন বছর তৈরি করুন।</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[420px] text-xs sm:text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs whitespace-nowrap">বছর</th>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs whitespace-nowrap">স্টেটাস</th>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs text-right whitespace-nowrap">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {years.map((y) => {
                  const selected = Number(selectedYearId) === Number(y.YearID);
                  return (
                    <tr key={y.YearID} className={`hover:bg-slate-50/80 transition-colors ${selected ? 'bg-indigo-50/40' : ''}`}>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4">
                        <button onClick={() => onSelectYear(Number(y.YearID))} className="text-base font-bold text-slate-800 hover:text-indigo-700" title="এই বছর সিলেক্ট করুন">
                          {toBengaliDigits(y.YearValue)}
                        </button>
                        {selected && <span className="ml-2 text-[10px] font-medium text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded">সিলেক্টেড</span>}
                      </td>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4">
                        <StatusPill active={y.IsActive} />
                      </td>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4">
                        {canEdit && (
                          <RowActions onEdit={() => handleOpenForm(y)} onToggle={() => handleToggleStatus(y)} active={y.IsActive} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};

const StatusPill = ({ active }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-red-500'}`} />
    {active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
  </span>
);

const RowActions = ({ onEdit, onToggle, active }) => (
  <div className="flex flex-wrap items-center justify-end gap-1">
    <button onClick={onEdit} className="inline-flex items-center gap-1 px-2 py-1 text-[10px] sm:text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors">
      <Icon size={12} d={IC.edit} /> এডিট
    </button>
    <button
      onClick={onToggle}
      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${active ? 'text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100' : 'text-green-700 bg-green-50 border border-green-200 hover:bg-green-100'}`}
    >
      <Icon size={12} d={IC.power} /> {active ? 'নিষ্ক্রিয়' : 'সক্রিয়'}
    </button>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   ✅ একসাথে ১২ মাস — নম্বর লিখে Enter দিলে মাসের নাম
   ১ → জানুয়ারি / January / محرم ... ১২ → ডিসেম্বর / December / ذو الحجة
   (Arabic = হিজরি মাস)
   ═══════════════════════════════════════════════════════════════ */
const MONTH_NAME_LANGS = [
  {
    key: 'bn',
    label: 'Bangla',
    names: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
  },
  {
    key: 'en',
    label: 'English',
    names: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  },
  {
    key: 'ar',
    label: 'Arabic (হিজরি)',
    // ✅ হিজরি মাস: ১ → মুহাররম ... ১২ → জিলহজ্জ
    names: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
  },
];

// বাংলা (০-৯) ও আরবি (٠-٩) অঙ্কও বুঝবে — "৩" বা "٣" দিলেও মার্চ
const toAsciiDigits = (s) =>
  String(s)
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** "3" → 3, "১২" → 12; ১–১২ এর বাইরে বা লেখা হলে null */
const parseMonthNumber = (value) => {
  const v = toAsciiDigits(String(value || '').trim());
  if (!/^\d{1,2}$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 && n <= 12 ? n : null;
};

/** নির্বাচিত ভাষাগুলোতে নাম — একাধিক হলে "জানুয়ারি / January" */
const buildMonthName = (num, langs) =>
  MONTH_NAME_LANGS.filter((l) => langs.includes(l.key))
    .map((l) => l.names[num - 1])
    .join(' / ');

/* ═══════════════════════════════════════════════════════════════
   MONTH MODAL — একক বা একসাথে ১২ মাস
   ═══════════════════════════════════════════════════════════════ */
const MonthModal = ({ isOpen, onClose, years, months, selectedYearId, selectedMonthId, onSelectYear, onSelectMonth }) => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_payroll, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_payroll, 'edit');
  const [editMonthId, setEditMonthId] = useState(null);
  const [monthName, setMonthName] = useState('');
  const [monthValue, setMonthValue] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkRows, setBulkRows] = useState([]);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });

  // ✅ মাসের নামের ভাষা (কমপক্ষে একটি টিক থাকবে) + Enter এ পরের ঘরে যাওয়ার জন্য ref
  const [nameLangs, setNameLangs] = useState(['bn']);
  const bulkInputRefs = useRef([]);

  const [createMonth, { isLoading: isCreatingMonth }] = useCreateMonthMutation();
  const [updateMonth, { isLoading: isUpdatingMonth }] = useUpdateMonthMutation();
  const [updateMonthStatus] = useUpdateMonthStatusMutation();

  useEffect(() => {
    if (isOpen) {
      setFormOpen(false);
      setEditMonthId(null);
      setMonthName('');
      setMonthValue('');
      setBulkOpen(false);
      setBulkRows([]);
      setBulkProgress({ done: 0, total: 0 });
    }
  }, [isOpen]);

  const usedValues = new Set(months.map((m) => Number(m.MonthValue)));

  const handleOpenForm = (month = null) => {
    if (month) {
      setEditMonthId(month.MonthID);
      setMonthName(month.MonthName);
      setMonthValue(Number(month.MonthValue));
    } else {
      setEditMonthId(null);
      setMonthName('');
      const free = Array.from({ length: 12 }, (_, i) => i + 1).find((v) => !usedValues.has(v));
      setMonthValue(free ?? '');
    }
    setBulkOpen(false);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditMonthId(null);
    setMonthName('');
    setMonthValue('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!monthName.trim() || !selectedYearId || !monthValue) return;
    try {
      const payload = { YearID: Number(selectedYearId), MonthValue: Number(monthValue), MonthName: monthName.trim() };
      if (editMonthId) await updateMonth({ monthId: editMonthId, ...payload }).unwrap();
      else await createMonth(payload).unwrap();
      closeForm();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleToggleStatus = async (month) => {
    try {
      await updateMonthStatus({ monthId: month.MonthID, IsActive: !month.IsActive }).unwrap();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'স্টেটাস পরিবর্তন করতে সমস্যা হয়েছে');
    }
  };

  const handleOpenBulk = () => {
    const rows = Array.from({ length: 12 }, (_, i) => {
      const serial = i + 1;
      const existing = months.find((m) => Number(m.MonthValue) === serial);
      return { id: existing ? existing.MonthID : null, value: serial, name: existing ? existing.MonthName : '', original: existing ? existing.MonthName : '' };
    });
    setBulkRows(rows);
    setFormOpen(false);
    setBulkOpen(true);
    setBulkProgress({ done: 0, total: 0 });
  };

  const handleBulkRowChange = (idx, val) => setBulkRows((prev) => prev.map((row, i) => (i === idx ? { ...row, name: val } : row)));

  // ভাষার checkbox — শেষ টিকটি খোলা যাবে না
  const toggleNameLang = (key) =>
    setNameLangs((prev) => {
      if (prev.includes(key)) return prev.length === 1 ? prev : prev.filter((k) => k !== key);
      // ক্রম সবসময় Bangla → English → Arabic
      return MONTH_NAME_LANGS.map((l) => l.key).filter((k) => k === key || prev.includes(k));
    });

  // ✅ Enter: নম্বর (১–১২) হলে মাসের নাম বসাও, তারপর পরের ঘরে যাও
  const handleBulkKeyDown = (e, idx) => {
    if (e.key !== 'Enter') return;
    e.preventDefault(); // form submit / অন্য কিছু যেন না হয়

    const num = parseMonthNumber(e.currentTarget.value);
    if (num) handleBulkRowChange(idx, buildMonthName(num, nameLangs));

    const next = bulkInputRefs.current[idx + 1];
    if (next) {
      next.focus();
      next.select?.();
    } else {
      e.currentTarget.blur(); // শেষ ঘর
    }
  };

  // ✅ Reset: সব ঘর আগের অবস্থায় (আগে সেভ করা নাম থাকবে, নতুন লেখা মুছে যাবে)
  const handleBulkReset = () => {
    setBulkRows((prev) => prev.map((row) => ({ ...row, name: row.original })));
    setBulkProgress({ done: 0, total: 0 });
    bulkInputRefs.current[0]?.focus();
  };

  // শুধু নতুন বা নাম বদলানো রো সেভ হবে
  const changedRows = bulkRows.filter((r) => r.name.trim() && (!r.id || r.name.trim() !== r.original));

  const handleBulkSave = async () => {
    if (!selectedYearId) return salaryAlert.warning('আগে বছর সিলেক্ট করুন');
    if (changedRows.length === 0) return salaryAlert.warning('কোনো নতুন বা পরিবর্তিত মাস নেই');
    const ok = await salaryAlert.confirm({
      title: 'মাস সেভ করবেন?',
      text: `আপনি ${toBengaliDigits(changedRows.length)} টি মাস সেভ করতে যাচ্ছেন।`,
      confirmText: 'হ্যাঁ, সেভ করুন',
    });
    if (!ok) return;

    setBulkSaving(true);
    setBulkProgress({ done: 0, total: changedRows.length });
    let success = 0;
    const errors = [];

    for (let i = 0; i < changedRows.length; i++) {
      const r = changedRows[i];
      const payload = { YearID: Number(selectedYearId), MonthValue: r.value, MonthName: r.name.trim() };
      try {
        if (r.id) await updateMonth({ monthId: r.id, ...payload }).unwrap();
        else await createMonth(payload).unwrap();
        success++;
      } catch (err) {
        errors.push(`${r.name}: ${err?.data?.error || 'ব্যর্থ'}`);
      }
      setBulkProgress({ done: i + 1, total: changedRows.length });
    }

    setBulkSaving(false);
    if (errors.length === 0) {
      salaryAlert.success(`${toBengaliDigits(success)} টি মাস সেভ হয়েছে`);
      setBulkOpen(false);
      setBulkRows([]);
    } else {
      salaryAlert.error(
        `${toBengaliDigits(success)} টি সফল, ${toBengaliDigits(errors.length)} টি ব্যর্থ:\n${errors.slice(0, 5).join('\n')}`,
        'কিছু মাস সেভ হয়নি'
      );
    }
  };

  const pct = bulkProgress.total > 0 ? Math.round((bulkProgress.done / bulkProgress.total) * 100) : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="মাস ম্যানেজমেন্ট"
      subtitle="একক বা একসাথে ১২ মাস তৈরি, এডিট এবং স্টেটাস পরিবর্তন"
      size="5xl"
      icon={<Icon size={18} d={IC.cal} />}
      footer={<button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">বন্ধ করুন</button>}
    >
      <div className="space-y-4">
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 sm:p-3 shadow-sm">
          <label className="block text-xs font-medium text-slate-700 mb-1.5">বছর সিলেক্ট করুন</label>
          <select
            value={selectedYearId || ''}
            onChange={(e) => {
              onSelectYear(Number(e.target.value) || null);
              setFormOpen(false);
              setBulkOpen(false);
            }}
            className="w-full h-9 px-3 text-xs sm:text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="">বছর সিলেক্ট করুন</option>
            {years.map((y) => (
              <option key={y.YearID} value={y.YearID}>{toBengaliDigits(y.YearValue)}{!y.IsActive ? ' (নিষ্ক্রিয়)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-800">মাসসমূহ</h4>
            <p className="text-xs text-slate-500 mt-0.5">{selectedYearId ? `মোট ${toBengaliDigits(months.length)} টি মাস` : 'আগে বছর সিলেক্ট করুন'}</p>
          </div>
          <div className="grid grid-cols-1 sm:flex items-center gap-2 w-full sm:w-auto">
            {canAdd && (
              <button onClick={handleOpenBulk} disabled={!selectedYearId} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <Icon d={IC.grid} /> একসাথে ১২ মাস
              </button>
            )}
            {canAdd && (
              <button onClick={() => handleOpenForm()} disabled={!selectedYearId || usedValues.size >= 12} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <Icon d={IC.plus} /> নতুন মাস
              </button>
            )}
          </div>
        </div>

        {formOpen && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 sm:p-4">
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-[120px_1fr_auto] items-stretch sm:items-end gap-2.5 sm:gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">ক্রম</label>
                <select
                  value={monthValue}
                  onChange={(e) => setMonthValue(Number(e.target.value))}
                  required
                  className="w-full h-10 px-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">--</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((v) => {
                    const taken = usedValues.has(v) && !(editMonthId && Number(months.find((m) => m.MonthID === editMonthId)?.MonthValue) === v);
                    return <option key={v} value={v} disabled={taken}>{toBengaliDigits(v)}{taken ? ' (আছে)' : ''}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">মাসের নাম</label>
                <input
                  type="text"
                  value={monthName}
                  onChange={(e) => setMonthName(e.target.value)}
                  required
                  placeholder="যেমন: জানুয়ারি, মুহাররম..."
                  className="w-full h-10 px-3 text-xs sm:text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button type="button" onClick={closeForm} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">বাতিল</button>
                <button type="submit" disabled={isCreatingMonth || isUpdatingMonth} className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-50">
                  {isCreatingMonth || isUpdatingMonth ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                </button>
              </div>
            </form>
          </div>
        )}

        {bulkOpen && (
          <div className="rounded-lg border-2 border-purple-300 bg-purple-50/40 p-3 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <h5 className="text-sm font-bold text-purple-900">একসাথে ১২ মাস</h5>
                  {/* ✅ মাসের নামের ভাষা */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MONTH_NAME_LANGS.map((l) => {
                      const checked = nameLangs.includes(l.key);
                      return (
                        <label
                          key={l.key}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium cursor-pointer select-none transition-colors ${checked ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white border-purple-200 text-purple-800 hover:bg-purple-50'}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleNameLang(l.key)}
                            disabled={bulkSaving}
                            className="h-3.5 w-3.5 accent-purple-300 cursor-pointer"
                          />
                          {l.label}
                        </label>
                      );
                    })}
                  </div>
                </div>
                <p className="text-xs text-purple-700 mt-1">আগের মাসগুলো অটো ফিলাপ হয়েছে। শুধু নতুন/বদলানো নাম সেভ হবে।</p>
                <p className="text-[11px] text-purple-600 mt-0.5">ঘরে ১–১২ নম্বর লিখে Enter দিন — মাসের নাম বসে যাবে, পরের ঘরে চলে যাবে (যেমন ৩ → মার্চ)।</p>
              </div>
              <span className="text-xs font-semibold text-purple-800 bg-purple-100 px-2 py-1 rounded-full">{toBengaliDigits(changedRows.length)} টি পরিবর্তন</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[55vh] sm:max-h-[340px] overflow-y-auto pr-1">
              {bulkRows.map((row, idx) => (
                <div key={idx} className={`flex items-center gap-2 rounded-lg border p-2 ${row.id ? 'bg-slate-50 border-slate-300' : 'bg-white border-slate-200'}`}>
                  <span className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold ${row.id ? 'bg-slate-200 text-slate-600' : 'bg-purple-100 text-purple-700'}`}>
                    {toBengaliDigits(idx + 1)}
                  </span>
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleBulkRowChange(idx, e.target.value)}
                    onKeyDown={(e) => handleBulkKeyDown(e, idx)}
                    ref={(el) => { bulkInputRefs.current[idx] = el; }}
                    disabled={bulkSaving}
                    placeholder={`মাস ${idx + 1} এর নাম বা নম্বর`}
                    className="flex-1 h-9 px-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:opacity-60"
                  />
                </div>
              ))}
            </div>

            {bulkSaving && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-purple-800 font-medium">সেভ হচ্ছে... {toBengaliDigits(bulkProgress.done)} / {toBengaliDigits(bulkProgress.total)}</span>
                  <span className="text-purple-700 font-bold">{pct}%</span>
                </div>
                <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600 transition-all duration-200" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 sm:flex items-center justify-end gap-2 pt-1">
              {/* ✅ Reset — সব ঘর আগের অবস্থায় */}
              <button type="button" onClick={handleBulkReset} disabled={bulkSaving} className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-amber-700 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 disabled:opacity-50">রিসেট</button>
              <button type="button" onClick={() => { setBulkOpen(false); setBulkRows([]); }} disabled={bulkSaving} className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50">বাতিল</button>
              <button type="button" onClick={handleBulkSave} disabled={bulkSaving || changedRows.length === 0} className="inline-flex justify-center items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed">
                <Icon d={IC.check} /> {bulkSaving ? 'সেভ হচ্ছে...' : `${toBengaliDigits(changedRows.length)} টি সেভ করুন`}
              </button>
            </div>
          </div>
        )}

        {!selectedYearId ? (
          <div className="text-center py-8 text-amber-600 bg-amber-50 rounded-lg text-sm">আগে বছর সিলেক্ট করুন</div>
        ) : months.length === 0 ? (
          <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <p className="text-sm">কোনো মাস নেই। নতুন মাস তৈরি করুন।</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[420px] text-xs sm:text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs whitespace-nowrap">ক্রম</th>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs whitespace-nowrap">মাসের নাম</th>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs whitespace-nowrap">স্টেটাস</th>
                  <th className="py-2 px-2.5 sm:py-2.5 sm:px-4 font-semibold text-[11px] sm:text-xs text-right whitespace-nowrap">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {months.map((m) => {
                  const selected = Number(selectedMonthId) === Number(m.MonthID);
                  return (
                    <tr key={m.MonthID} className={`hover:bg-slate-50/80 transition-colors ${selected ? 'bg-indigo-50/40' : ''}`}>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4 text-xs font-medium text-slate-500">{toBengaliDigits(m.MonthValue)}</td>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4">
                        <button onClick={() => onSelectMonth(Number(m.MonthID))} className="text-sm font-bold text-slate-800 hover:text-indigo-700" title="এই মাস সিলেক্ট করুন">{m.MonthName}</button>
                        {selected && <span className="ml-2 text-[10px] font-medium text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded">সিলেক্টেড</span>}
                      </td>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4"><StatusPill active={m.IsActive} /></td>
                      <td className="py-2 px-2.5 sm:py-2.5 sm:px-4">{canEdit && <RowActions onEdit={() => handleOpenForm(m)} onToggle={() => handleToggleStatus(m)} active={m.IsActive} />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};