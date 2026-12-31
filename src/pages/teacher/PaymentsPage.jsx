import React, { useEffect, useMemo, useState } from 'react';
import { MoneyInput } from './MoneyInput';
import { StatusBadge } from './StatusBadge';
import { SummaryCard } from './SummaryCard';
import { SalarySlipPrint, SLIP_REPORT } from './SalarySlipPrint';
import SalaryReportSettingsModal from './SalaryReportSettingsModal';
import { loadReportSettings } from '../../Data/salaryReportConfig';
import { TeacherSelect } from './TeacherSelect';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';
import {
  PaymentStatusPill,
  PaymentDetailDrawer,
  EditPaymentModal,
  ReversePaymentModal,
  paymentStateOf,
} from './PaymentParts';
import { LABELS } from '../../helper/labels';
import {
  formatDate,
  formatMoney,
  getTodayISO,
  numberToBengaliWords,
  toBengaliDigits,
} from '../../utils/format';
import {
  mapTeacher,
  mapPayment,
  mapMonthRow,
  distributeToDue,
  toNum,
  round2,
} from '../../helper/salaryMappers';
import {
  useGetTeachersQuery,
  useGetPaymentsQuery,
  useCreatePaymentMutation,
  useGetMonthStatusQuery,
  useGetTeacherSummaryQuery,
  useGetYearsQuery,
  useDeletePaymentMutation,
  useApprovePaymentsMutation,
  useReversePaymentMutation,
} from '../../features/teachers/teachersSlice';
import {
  useGetGeneralLedgersByCAIDQuery,
  useGetSubLedgersByGLIDQuery,
} from '../../features/feeCollection/feeCollectionSlice';
import { usePermission } from '../../hooks/usePermission';
import { permissionsDataList } from '../../Data/permissions';

/* ---------------- Icon ---------------- */
const Icon = ({ d, size = 14, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {d.map((p, i) => (
      <path key={i} d={p} />
    ))}
  </svg>
);

const IC = {
  wallet: [
    'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1',
    'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
  ],
  search: ['m21 21-4.3-4.3', 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z'],
};

/* ---------------- Helpers ---------------- */
const asArray = (v) =>
  Array.isArray(v) ? v : Array.isArray(v?.data) ? v.data : [];

const yearIdOf = (y) => y?.YearID ?? y?.yearId ?? y?.Year ?? y?.id ?? null;
const yearValueOf = (y) => y?.YearValue ?? y?.yearValue ?? y?.Year ?? '';

/* ============================================================================ */
export const PaymentsPage = () => {
  const { hasPermission } = usePermission();
  const canAdd = hasPermission(permissionsDataList.teacher_salary, 'insert');
  const canEdit = hasPermission(permissionsDataList.teacher_salary, 'edit');
  const canDelete = hasPermission(permissionsDataList.teacher_salary, 'delete');
  /* ---------------- UI States ---------------- */
  const [isModalOpen, setIsModalOpen] = useState(false);
  // ✅ স্লিপের কাগজের সেটিংস — পেজ থেকেই (localStorage এ সেভ হয়, স্লিপ খুললে সেটাই পড়ে)
  const [slipSettingsOpen, setSlipSettingsOpen] = useState(false);
  const [slipSettings, setSlipSettings] = useState(() => loadReportSettings(SLIP_REPORT.id));
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [toast, setToast] = useState(null);

  // Filters
  const [searchCode, setSearchCode] = useState('');
  const [searchDate, setSearchDate] = useState('');
  // সার্ভারে খোঁজা: টাইপ থামার ৪০০ms পর রিকোয়েস্ট
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchCode.trim()), 400);
    return () => window.clearTimeout(t);
  }, [searchCode]);
  const [statusTab, setStatusTab] = useState(''); // '' | PENDING | APPROVED | REVERSED

  // ✅ অনুমোদন পদ্ধতি
  const [detailPayment, setDetailPayment] = useState(null); // ড্রয়ার
  const [editPayment, setEditPayment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [approveTargets, setApproveTargets] = useState(null); // payment[] (নিশ্চিতকরণ)
  const [reverseTarget, setReverseTarget] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set()); // একসাথে অনুমোদনের জন্য

  // ✅ Pagination states
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Modal Form States
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedYearId, setSelectedYearId] = useState('');
  const [paymentDate, setPaymentDate] = useState(getTodayISO());
  const [note, setNote] = useState('');

  // Account States
  const [glid, setGlid] = useState('');
  const [slid, setSlid] = useState('');

  // Payment Allocations
  const [bulkAmount, setBulkAmount] = useState('');
  const [unallocatedNotice, setUnallocatedNotice] = useState(0);
  const [monthInputs, setMonthInputs] = useState({});
  // ✅ শুরুতে শুধু বাকি মাস দেখাবে (১২ মাসের লম্বা তালিকা নয়)
  const [filterMode, setFilterMode] = useState('due');
  const [confirmDetails, setConfirmDetails] = useState(null); // সেভের আগে নিশ্চিতকরণ
  const [submitError, setSubmitError] = useState('');

  const addToast = (kind, text) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 3000);
  };

  /* ---------------- Account Queries ---------------- */
  const { data: glbcRes } = useGetGeneralLedgersByCAIDQuery();
  const glbc = useMemo(() => asArray(glbcRes), [glbcRes]);

  const { data: sglbcRes } = useGetSubLedgersByGLIDQuery(glid, { skip: !glid });
  const sglbc = useMemo(() => asArray(sglbcRes), [sglbcRes]);

  /* ---------------- Years Query ---------------- */
  const { data: yearsRes } = useGetYearsQuery();
  const years = useMemo(() => asArray(yearsRes), [yearsRes]);

  useEffect(() => {
    if (selectedYearId || years.length === 0) return;
    const latest = [...years].sort(
      (a, b) => Number(yearIdOf(b)) - Number(yearIdOf(a))
    )[0];
    const id = yearIdOf(latest);
    if (id != null) setSelectedYearId(String(id));
  }, [years, selectedYearId]);

  /* ---------------- Teachers ---------------- */
  const { data: teachersRes, isLoading: teachersLoading } = useGetTeachersQuery();
  const teachers = useMemo(
    () => asArray(teachersRes).map(mapTeacher),
    [teachersRes]
  );

  /* ---------------- Payments History (pagination) ---------------- */
  const historyParams = useMemo(() => {
    const p = { Page: page, Limit: limit };
    if (statusTab) p.Status = statusTab;
    if (debouncedSearch) p.Search = debouncedSearch;
    if (searchDate) {
      p.From = searchDate;
      p.To = searchDate;
    }
    return p;
  }, [searchDate, page, limit, statusTab, debouncedSearch]);

  const {
    data: paymentsRes,
    isLoading: paymentsLoading,
    isFetching: paymentsFetching,
  } = useGetPaymentsQuery(historyParams);

  const payments = useMemo(
    () => asArray(paymentsRes).map(mapPayment),
    [paymentsRes]
  );

  const pagination = paymentsRes?.pagination ?? {
    page: 1,
    limit,
    total: payments.length,
    totalPages: 1,
  };

  useEffect(() => {
    setPage(1);
  }, [searchDate, limit, statusTab, debouncedSearch]);

  // খোঁজা এখন সার্ভারে হয় (সব পেজ জুড়ে), তাই এখানে আর ফিল্টার নেই
  const filteredPayments = payments;
  const pendingCount = toNum(paymentsRes?.pendingCount);

  // পেজ/ফিল্টার বদলালে আগের সিলেকশন মুছে যাবে
  useEffect(() => {
    setSelectedIds(new Set());
  }, [paymentsRes]);

  // ড্রয়ার খোলা থাকলে তালিকা রিফ্রেশের পর নতুন ডাটা দেখাক
  useEffect(() => {
    if (!detailPayment) return;
    const fresh = payments.find((p) => p.paymentId === detailPayment.paymentId);
    if (fresh && fresh !== detailPayment) setDetailPayment(fresh);
  }, [payments, detailPayment]);

  const pendingOnPage = filteredPayments.filter((p) => paymentStateOf(p) === 'PENDING');
  const allPendingSelected = pendingOnPage.length > 0 && pendingOnPage.every((p) => selectedIds.has(p.paymentId));
  const toggleSelect = (id) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleSelectAll = () =>
    setSelectedIds(allPendingSelected ? new Set() : new Set(pendingOnPage.map((p) => p.paymentId)));

  /* ---------------- Approval actions ---------------- */
  const handleConfirmApprove = async () => {
    const targets = approveTargets ?? [];
    const ids = targets.map((p) => p.paymentId);
    try {
      const res = await approvePayments({ PaymentIDs: ids }).unwrap();
      const draftSkipped = toNum(res?.draftSkipped);
      addToast(
        'success',
        `${toBengaliDigits(toNum(res?.count))} টি পেমেন্ট অনুমোদিত হয়েছে` +
        (draftSkipped ? ` · ${toBengaliDigits(draftSkipped)} টি বাদ (বেতনশীট খসড়া)` : '')
      );
      setSelectedIds(new Set());
      // একজনের অনুমোদন হলে সঙ্গে সঙ্গে স্লিপ খোলে, সেখান থেকে প্রিন্ট; একসাথে অনেক হলে তালিকা থেকে
      if (targets.length === 1) {
        setDetailPayment(null);
        setReceiptPayment({ ...targets[0], status: 'APPROVED' });
      }
    } catch (err) {
      addToast('error', err?.data?.error ?? 'অনুমোদন করতে সমস্যা হয়েছে');
    } finally {
      setApproveTargets(null);
    }
  };

  const handleConfirmDelete = async () => {
    const target = deleteTarget;
    try {
      await deletePayment(target.paymentId).unwrap();
      addToast('success', `${target.receiptNo} ডিলিট করা হয়েছে`);
      if (detailPayment?.paymentId === target.paymentId) setDetailPayment(null);
    } catch (err) {
      addToast('error', err?.data?.error ?? 'ডিলিট করতে সমস্যা হয়েছে');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleConfirmReverse = async (reason) => {
    const target = reverseTarget;
    try {
      await reversePayment({ paymentId: target.paymentId, ReverseReason: reason }).unwrap();
      addToast('success', `${target.receiptNo} বাতিল করা হয়েছে`);
      setReverseTarget(null);
    } catch (err) {
      addToast('error', err?.data?.error ?? 'বাতিল করতে সমস্যা হয়েছে');
    }
  };

  /* ---------------- Month Status ---------------- */
  const uidNum = Number(selectedUserId);
  const yidNum = Number(selectedYearId);
  const canFetchMonths =
    Number.isFinite(uidNum) && uidNum > 0 &&
    Number.isFinite(yidNum) && yidNum > 0;

  const {
    data: monthStatusRes,
    isLoading: monthStatusLoading,
    isFetching: monthStatusFetching,
  } = useGetMonthStatusQuery(
    { UserID: uidNum, YearID: yidNum },
    { skip: !canFetchMonths }
  );

  const { data: summaryRes } = useGetTeacherSummaryQuery(
    { UserID: selectedUserId },
    { skip: !selectedUserId }
  );

  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [deletePayment, { isLoading: isDeleting }] = useDeletePaymentMutation();
  const [approvePayments, { isLoading: isApproving }] = useApprovePaymentsMutation();
  const [reversePayment, { isLoading: isReversing }] = useReversePaymentMutation();
  const actionBusy = isDeleting || isApproving || isReversing;

  const yearInfo = monthStatusRes?.year ?? null;

  const allMonthRows = useMemo(() => {
    if (!canFetchMonths) return [];
    return asArray(monthStatusRes?.data).map(mapMonthRow);
  }, [canFetchMonths, monthStatusRes]);

  const filteredMonthRows = useMemo(() => {
    if (filterMode === 'due') return allMonthRows.filter((r) => r.due > 0);
    if (filterMode === 'paid')
      return allMonthRows.filter((r) => r.due <= 0 && r.hasSheet);
    return allMonthRows;
  }, [allMonthRows, filterMode]);

  /* ---------------- Modal Handlers ---------------- */
  const openModal = () => {
    setIsModalOpen(true);
    setSelectedUserId(null);
    setGlid('');
    setSlid('');
    resetInputs();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetInputs();
  };

  const resetInputs = () => {
    setMonthInputs({});
    setBulkAmount('');
    setUnallocatedNotice(0);
    setSubmitError('');
    setPaymentDate(getTodayISO());
    setNote('');
  };

  const handleAutoDistribute = () => {
    const total = toNum(bulkAmount);
    if (total <= 0) return;
    const { allocations, unallocated } = distributeToDue(
      total,
      filteredMonthRows
    );
    const next = {};
    for (const r of filteredMonthRows)
      next[r.monthId] = allocations[r.monthId] > 0 ? allocations[r.monthId] : '';
    setMonthInputs(next);
    setUnallocatedNotice(unallocated);
    setSubmitError('');
  };

  // আজকের মাসের পরের মাস = অগ্রিম
  const nowKey = (() => {
    const d = new Date();
    return d.getFullYear() * 12 + (d.getMonth() + 1);
  })();
  const isFutureRow = (r) => r.yearValue > 0 && r.monthValue > 0 && r.yearValue * 12 + r.monthValue > nowKey;
  const isCurrentRow = (r) => r.yearValue > 0 && r.monthValue > 0 && r.yearValue * 12 + r.monthValue === nowKey;

  // শুধু চলতি মাসের বাকি
  const handlePayCurrentMonth = () => {
    const row = allMonthRows.find(isCurrentRow);
    if (!row) return setSubmitError('চলতি মাস এই বছরে নেই — মাসের ঘরে নিজে টাকা লিখুন');
    if (!row.hasSheet) return setSubmitError('চলতি মাসের বেতনশীট এখনো তৈরি হয়নি');
    if (row.isDraft) return setSubmitError('চলতি মাসের বেতনশীট এখনো খসড়া। আগে মাসিক বেতন তৈরি পাতা থেকে চূড়ান্ত করুন');
    if (row.due <= 0) return setSubmitError('চলতি মাসের বেতন ইতিমধ্যে পরিশোধিত');
    setMonthInputs({ [row.monthId]: row.due });
    setBulkAmount(row.due);
    setUnallocatedNotice(0);
    setSubmitError('');
  };

  // ✅ আজ পর্যন্ত সব বাকি — ভবিষ্যতের (অগ্রিম) মাস বাদ
  const handlePayAllDue = () => {
    const next = {};
    let total = 0;
    for (const r of filteredMonthRows) {
      if (r.hasSheet && !r.isDraft && r.due > 0 && !isFutureRow(r)) {
        next[r.monthId] = r.due;
        total += r.due;
      }
    }
    setMonthInputs(next);
    setBulkAmount(total > 0 ? round2(total) : '');
    setUnallocatedNotice(0);
    setSubmitError('');
  };

  const draftRowCount = filteredMonthRows.filter((r) => r.isDraft).length;

  const cellErrors = useMemo(() => {
    const errs = {};
    for (const r of filteredMonthRows) {
      const val = toNum(monthInputs[r.monthId]);
      if (val > 0 && r.hasSheet && val > r.due) {
        errs[r.monthId] = LABELS.paymentsPage.errorExceedsDue.replace(
          '{due}',
          formatMoney(r.due)
        );
      }
    }
    return errs;
  }, [monthInputs, filteredMonthRows]);
  const hasCellErrors = Object.keys(cellErrors).length > 0;

  const payingTotal = useMemo(
    () =>
      round2(
        filteredMonthRows.reduce(
          (sum, r) => sum + toNum(monthInputs[r.monthId]),
          0
        )
      ),
    [monthInputs, filteredMonthRows]
  );
  const inWordsText = useMemo(
    () => numberToBengaliWords(payingTotal),
    [payingTotal]
  );

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return setSubmitError('শিক্ষক নির্বাচন করুন');
    if (!selectedYearId) return setSubmitError('বছর নির্বাচন করুন');
    if (!glid || !slid)
      return setSubmitError('হিসাবের ধরন এবং অ্যাকাউন্ট নির্বাচন করুন');
    if (hasCellErrors) return setSubmitError(LABELS.paymentsPage.errorFixTable);
    if (payingTotal <= 0)
      return setSubmitError(LABELS.paymentsPage.errorPositiveAmount);

    const fallbackYearId = Number(selectedYearId);
    const details = filteredMonthRows
      .map((r) => ({
        YearID: Number(r.yearId) || fallbackYearId,
        MonthID: r.monthId,
        Amount: toNum(monthInputs[r.monthId]),
      }))
      .filter((d) => d.Amount > 0);

    if (details.length === 0)
      return setSubmitError('কোনো মাসে পরিমাণ দেওয়া হয়নি');

    // ✅ সরাসরি সেভ নয়: আগে মাসের তালিকা দেখিয়ে নিশ্চিত করা
    setConfirmDetails(details);
  };

  const doCreatePayment = async () => {
    const details = confirmDetails ?? [];
    setConfirmDetails(null);
    try {
      const res = await createPayment({
        UserID: Number(selectedUserId),
        PaymentDate: paymentDate || getTodayISO(),
        GLID: Number(glid),
        SLID: Number(slid),
        Note: note?.trim() || null,
        Details: details,
      }).unwrap();

      addToast(
        'success',
        LABELS.paymentsPage.toastPaymentSaved.replace(
          '{receiptNo}',
          res?.data?.ReceiptNo ?? ''
        ) + ' · অনুমোদনের অপেক্ষায়'
      );
      closeModal();
      setPage(1);
    } catch (err) {
      setSubmitError(err?.data?.error ?? 'পেমেন্ট সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  /* ---------------- Render ---------------- */
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ============ Header ============ */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-4 sm:px-5 py-3 sm:py-4 text-white shadow-lg flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/20 backdrop-blur">
            <Icon size={20} d={IC.wallet} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold leading-tight sm:text-[20px] truncate">
              {LABELS.nav.payments}
            </h3>
            <p className="text-[11px] sm:text-sm text-white/80 truncate">
              বেতন পরিশোধ ও ইতিহাস
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* ✅ স্লিপের কাগজের সেটিংস: আইকন বোতাম */}
          <button
            type="button"
            onClick={() => {
              setSlipSettings(loadReportSettings(SLIP_REPORT.id)); // স্লিপ থেকে বদলানো থাকলে সর্বশেষটা
              setSlipSettingsOpen(true);
            }}
            title="বেতন স্লিপের কাগজের সেটিংস"
            aria-label="বেতন স্লিপের কাগজের সেটিংস"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/15 border border-white/30 text-white hover:bg-white/25 transition"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
          {canAdd && (
            <button
              onClick={openModal}
              className="bg-white text-indigo-700 px-3 sm:px-4 py-2 rounded-lg font-bold text-xs sm:text-sm shadow hover:bg-slate-50 transition whitespace-nowrap"
            >
              + নতুন পেমেন্ট
            </button>
          )}
        </div>
      </div>

      <SalaryReportSettingsModal
        open={slipSettingsOpen}
        onClose={() => setSlipSettingsOpen(false)}
        report={SLIP_REPORT}
        settings={slipSettings}
        onApply={setSlipSettings}
      />

      {/* ============ History ============ */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">পেমেন্ট হিস্ট্রি</h2>
          {/* স্ট্যাটাস ট্যাব */}
          <div className="flex flex-wrap gap-1.5">
            {[
              ['', 'সব'],
              ['PENDING', 'অপেক্ষমাণ'],
              ['APPROVED', 'সফল'],
              ['REVERSED', 'বাতিল'],
            ].map(([key, label]) => (
              <button
                key={key || 'all'}
                type="button"
                onClick={() => setStatusTab(key)}
                className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full border transition ${statusTab === key ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                {label}
                {key === 'PENDING' && pendingCount > 0 && (
                  <span className={`min-w-[18px] px-1 rounded-full text-[10px] leading-[18px] ${statusTab === key ? 'bg-white text-indigo-700' : 'bg-amber-500 text-white'}`}>
                    {toBengaliDigits(pendingCount)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <div className="relative flex-1 min-w-0">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Icon d={IC.search} />
            </span>
            <input
              type="text"
              placeholder="শিক্ষকের কোড বা নাম..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="w-full pl-9 h-10 px-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="flex-1 sm:flex-none h-10 px-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500/30"
            />
            {searchDate && (
              <button
                onClick={() => setSearchDate('')}
                className="h-10 px-3 text-xs text-slate-600 border rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                ক্লিয়ার
              </button>
            )}
          </div>
        </div>

        {paymentsLoading ? (
          <div className="py-8 text-center text-sm text-slate-500 border-2 border-dashed rounded-lg">
            লোড হচ্ছে...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 border-2 border-dashed rounded-lg">
            কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <>
            {/* একসাথে অনুমোদন বার */}
            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                <span className="text-xs font-medium text-emerald-800">
                  {toBengaliDigits(selectedIds.size)} টি অপেক্ষমাণ পেমেন্ট নির্বাচিত
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setSelectedIds(new Set())} className="px-3 py-1.5 text-xs text-slate-600 bg-white border rounded-lg hover:bg-slate-50">
                    বাদ দিন
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => setApproveTargets(filteredPayments.filter((p) => selectedIds.has(p.paymentId)))}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                  >
                    নির্বাচিতগুলো অনুমোদন দিন
                  </button>
                </div>
              </div>
            )}

            {/* ✅ Mobile-এ table horizontal scroll থাকবে কিন্তু পুরো page-এ নয় */}
            <div className="overflow-x-auto rounded-lg border border-slate-200 -mx-1 px-1 sm:mx-0 sm:px-0">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b">
                  <tr>
                    <th className="py-2 pl-2 sm:pl-3 w-8">
                      {canEdit && (
                        <input
                          type="checkbox"
                          checked={allPendingSelected}
                          disabled={pendingOnPage.length === 0}
                          onChange={toggleSelectAll}
                          title="এই পেজের সব অপেক্ষমাণ পেমেন্ট নির্বাচন"
                          className="h-4 w-4 accent-emerald-600 disabled:opacity-30"
                        />
                      )}
                    </th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold whitespace-nowrap">তারিখ</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold whitespace-nowrap">রিসিপ্ট</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold whitespace-nowrap">শিক্ষক</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold whitespace-nowrap hidden lg:table-cell">অ্যাকাউন্টের ধরণ</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold whitespace-nowrap hidden md:table-cell">অ্যাকাউন্ট</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold text-right whitespace-nowrap">পরিমাণ</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold text-center whitespace-nowrap">স্ট্যাটাস</th>
                    <th className="py-2 px-2 sm:py-2.5 sm:px-3 font-semibold text-center whitespace-nowrap">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredPayments.map((p) => {
                    const state = paymentStateOf(p);
                    // বাটন/চেকবক্সে ক্লিক করলে সারির ড্রয়ার খুলবে না
                    const stop = (fn) => (e) => {
                      e.stopPropagation();
                      fn();
                    };
                    return (
                      <tr
                        key={p.paymentId}
                        onClick={() => setDetailPayment(p)}
                        className={`cursor-pointer transition-colors hover:bg-indigo-50/50 ${state === 'REVERSED' ? 'opacity-60' : ''} ${selectedIds.has(p.paymentId) ? 'bg-emerald-50/60' : ''}`}
                        title="বিস্তারিত দেখতে ক্লিক করুন"
                      >
                        <td className="py-2 pl-2 sm:pl-3" onClick={(e) => e.stopPropagation()}>
                          {canEdit && state === 'PENDING' && (
                            <input
                              type="checkbox"
                              checked={selectedIds.has(p.paymentId)}
                              onChange={() => toggleSelect(p.paymentId)}
                              className="h-4 w-4 accent-emerald-600"
                            />
                          )}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 whitespace-nowrap text-xs">
                          {formatDate(p.paymentDate)}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 font-mono-num text-xs whitespace-nowrap">
                          {p.receiptNo}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-xs">
                          <p className="font-medium text-slate-900">{p.userName || `ID: ${p.userId}`}</p>
                          {p.userCode && <p className="text-[11px] text-slate-500">কোড: {toBengaliDigits(p.userCode)}</p>}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-xs text-slate-600 hidden lg:table-cell">
                          {p.glName || '—'}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-xs text-slate-600 hidden md:table-cell">
                          {p.slName || '—'}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-right font-bold text-xs whitespace-nowrap">
                          {formatMoney(p.totalAmount)}
                        </td>
                        <td className="py-2 px-2 sm:py-2.5 sm:px-3 text-center">
                          <PaymentStatusPill payment={p} />
                        </td>

                        <td className="py-2 px-2 sm:py-2.5 sm:px-3">
                          <div className="flex items-center justify-center gap-1.5 flex-wrap">

                            {/* Print Receipt — অনুমোদনের আগে প্রিন্ট নয় */}
                            {state !== 'PENDING' && (
                            <button
                              onClick={stop(() => setReceiptPayment(p))}
                              title="রসিদ প্রিন্ট করুন"
                              className="group p-2 text-indigo-600 bg-indigo-50 rounded-lg
        border border-indigo-100
        hover:bg-indigo-600 hover:text-white hover:border-indigo-600
        hover:shadow-md hover:shadow-indigo-200
        hover:-translate-y-0.5 active:scale-95
        transition-all duration-200 ease-out"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="6 9 6 2 18 2 18 9" />
                                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                <rect x="6" y="14" width="12" height="8" rx="1" />
                                <path d="M18 12h.01" />
                              </svg>
                            </button>
                            )}

                            {state === 'PENDING' && (
                              <>
                                {/* Edit */}
                                {canEdit && (
                                  <button
                                    onClick={stop(() => setEditPayment(p))}
                                    disabled={actionBusy}
                                    title="এডিট"
                                    className="group p-2 text-slate-600 bg-slate-50 rounded-lg
              border border-slate-200
              hover:bg-slate-700 hover:text-white hover:border-slate-700
              hover:shadow-md hover:shadow-slate-200
              hover:-translate-y-0.5 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 ease-out"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                                      viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M12 20h9" />
                                      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                    </svg>
                                  </button>
                                )}

                                {/* Delete */}
                                {canDelete && (
                                  <button
                                    onClick={stop(() => setDeleteTarget(p))}
                                    disabled={actionBusy}
                                    title="ডিলিট"
                                    className="group p-2 text-red-600 bg-red-50 rounded-lg
              border border-red-100
              hover:bg-red-600 hover:text-white hover:border-red-600
              hover:shadow-md hover:shadow-red-200
              hover:-translate-y-0.5 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 ease-out"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                                      viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M3 6h18" />
                                      <path d="M8 6V4h8v2" />
                                      <path d="m19 6-1 14H6L5 6" />
                                      <path d="M10 11v5M14 11v5" />
                                    </svg>
                                  </button>
                                )}

                                {/* Approve */}
                                {canEdit && (
                                  <button
                                    onClick={stop(() => setApproveTargets([p]))}
                                    disabled={actionBusy}
                                    title="অনুমোদন"
                                    className="group inline-flex items-center gap-1.5 px-3 py-2
              text-xs font-semibold text-white
              bg-gradient-to-r from-emerald-500 to-green-600
              rounded-lg border border-emerald-500
              shadow-sm shadow-emerald-200
              hover:from-emerald-600 hover:to-green-700
              hover:shadow-md hover:shadow-emerald-200
              hover:-translate-y-0.5 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 ease-out"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
                                      viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                                      className="group-hover:scale-110 transition-transform duration-200">
                                      <path d="M20 6 9 17l-5-5" />
                                      <circle cx="12" cy="12" r="10" />
                                    </svg>
                                    <span>অনুমোদন</span>
                                  </button>
                                )}
                              </>
                            )}

                            {canEdit && state === 'APPROVED' && (
                              /* Reverse Approval */
                              <button
                                onClick={stop(() => setReverseTarget(p))}
                                disabled={actionBusy}
                                title="অনুমোদন বাতিল"
                                className="group inline-flex items-center gap-1.5 px-3 py-2
          text-xs font-semibold text-white
          bg-gradient-to-r from-red-500 to-rose-600
          rounded-lg border border-red-500
          shadow-sm shadow-red-200
          hover:from-red-600 hover:to-rose-700
          hover:shadow-md hover:shadow-red-200
          hover:-translate-y-0.5 active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200 ease-out"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
                                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                  className="group-hover:rotate-[-15deg] transition-transform duration-200">
                                  <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                                  <path d="M3 3v5h5" />
                                  <path d="m9.5 9.5 5 5m0-5-5 5" />
                                </svg>
                                <span>অনুমোদন বাতিল</span>
                              </button>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination — mobile-এ stack, desktop-এ বাম+মধ্য */}
            <div className="flex flex-col sm:relative sm:flex-row items-center justify-center gap-2 sm:gap-0 pt-2 sm:pt-3">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:absolute sm:left-0 sm:gap-3">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] sm:text-xs text-slate-600 whitespace-nowrap">
                    প্রতি পেজ:
                  </label>
                  <select
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="h-8 px-2 text-xs border rounded-lg"
                  >
                    {[5, 10, 20, 50].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-600 whitespace-nowrap">
                  মোট <b>{toBengaliDigits(pagination.total)}</b> টি
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || paymentsFetching}
                  className="px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs border rounded-lg disabled:opacity-50 hover:bg-slate-50 whitespace-nowrap"
                >
                  ← পূর্ববর্তী
                </button>
                <span className="text-[11px] sm:text-xs text-slate-700 px-2 whitespace-nowrap">
                  {toBengaliDigits(page)} / {toBengaliDigits(pagination.totalPages)}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages || paymentsFetching}
                  className="px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs border rounded-lg disabled:opacity-50 hover:bg-slate-50 whitespace-nowrap"
                >
                  পরবর্তী →
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ============ Payment Modal ============ */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          title="নতুন বেতন পরিশোধ"
          subtitle="শিক্ষক এবং বছর/মাস নির্বাচন করে পেমেন্ট করুন"
          size="5xl"

          footer={
            <div
              dir="ltr"
              className="flex flex-col sm:flex-row w-full justify-between items-stretch sm:items-center gap-3"
            >
              {/* Payment Summary */}
              <div className="text-left min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-600">
                  মোট পরিশোধ:
                </p>
                <p className="text-lg sm:text-xl font-bold text-indigo-700">
                  {formatMoney(payingTotal)}
                </p>

                {inWordsText && (
                  <p className="text-[10px] sm:text-[11px] text-slate-500">
                    {inWordsText}
                  </p>
                )}

                {submitError && (
                  <p className="text-xs text-red-600">
                    {submitError}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex w-full sm:w-auto items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-3 sm:px-4 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap"
                >
                  বাতিল
                </button>

                <button
                  type="button"
                  onClick={handleSubmitPayment}
                  disabled={isCreating || payingTotal <= 0 || hasCellErrors}
                  className="px-3 sm:px-4 py-2 text-xs sm:text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
                >
                  {isCreating ? '...' : 'সেভ করুন'}
                </button>
              </div>
            </div>
          }

        >
          <div className="space-y-3 sm:space-y-5">
            {/* Form grid — mobile 1 column */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">শিক্ষক *</label>
                <TeacherSelect
                  teachers={teachers}
                  value={selectedUserId}
                  onChange={setSelectedUserId}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">বছর *</label>
                <select
                  value={selectedYearId}
                  onChange={(e) => {
                    setSelectedYearId(e.target.value);
                    resetInputs();
                  }}
                  className="w-full h-10 px-3 text-sm border rounded-lg"
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  {years.map((y) => {
                    const id = yearIdOf(y);
                    const val = yearValueOf(y);
                    return (
                      <option key={id} value={id}>
                        {toBengaliDigits(val)}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">তারিখ:</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full h-10 px-3 text-sm border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  অ্যাকাউন্টের ধরণ:
                </label>
                <select
                  value={glid}
                  onChange={(e) => {
                    setGlid(e.target.value);
                    setSlid('');
                  }}
                  className="w-full h-10 px-3 text-sm border rounded-lg"
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  {glbc.map((g) => {
                    const id = g.GLID ?? g.glId ?? g.id;
                    const name = g.GlName ?? g.glName ?? g.name;
                    return (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  অ্যাকাউন্ট:
                </label>
                <select
                  value={slid}
                  onChange={(e) => setSlid(e.target.value)}
                  disabled={!glid}
                  className="w-full h-10 px-3 text-sm border rounded-lg disabled:bg-slate-100"
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  {sglbc.map((s) => {
                    const id = s.SLID ?? s.slId ?? s.id;
                    const name = s.SlName ?? s.slName ?? s.name;
                    return (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Filter + Smart distribution — mobile stack */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                  দেখান:
                </span>
                <button
                  onClick={() => setFilterMode('due')}
                  className={`px-2.5 py-1 text-sm font-medium rounded-full border transition ${filterMode === 'due'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  শুধু বাকি
                </button>
                <button
                  onClick={() => setFilterMode('paid')}
                  className={`px-2.5 py-1 text-sm font-medium rounded-full border transition ${filterMode === 'paid'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  পরিশোধিত
                </button>
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-2.5 py-1 text-sm font-medium rounded-full border transition ${filterMode === 'all'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  সকল
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                <button
                  onClick={handlePayCurrentMonth}
                  className="px-2.5 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-emerald-200"
                  title="শুধু চলতি মাসের বাকি বেতন বসবে"
                >
                  চলতি মাস
                </button>
                <button
                  onClick={handleAutoDistribute}
                  className="px-2.5 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-indigo-200"
                >
                  অটো ডিস্ট্রিবিউট
                </button>
                <button
                  onClick={handlePayAllDue}
                  className="px-2.5 py-1.5 bg-teal-100 text-teal-700 rounded-lg text-sm font-bold whitespace-nowrap hover:bg-teal-200"
                >
                  আজ পর্যন্ত সব বাকি
                </button>
                <button
                  onClick={resetInputs}
                  className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-200 rounded-lg text-sm whitespace-nowrap"
                >
                  ক্লিয়ার
                </button>
                {unallocatedNotice > 0 && (
                  <span className="text-sm text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded whitespace-nowrap">
                    বাকি: {formatMoney(unallocatedNotice)}
                  </span>
                )}
              </div>
            </div>

            {/* Month table — Responsive compact mobile layout */}
            <div className="w-full max-w-full overflow-x-auto rounded-lg border">
              <table className="w-full min-w-0 table-fixed text-[11px] sm:text-sm text-left">

                {/* Fixed column widths */}
                <colgroup>
                  <col className="w-[28%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[27%]" />
                </colgroup>

                <thead className="bg-slate-100 border-b">
                  <tr>
                    <th className="py-2 px-1.5 sm:px-3 whitespace-nowrap">
                      মাস
                    </th>
                    <th className="py-2 px-1 text-right whitespace-nowrap">
                      নিট
                    </th>
                    <th className="py-2 px-1 text-right whitespace-nowrap">
                      প্রদান
                    </th>
                    <th className="py-2 px-1 text-right whitespace-nowrap">
                      বাকি
                    </th>
                    <th className="py-2 px-1.5 text-right whitespace-nowrap">
                      বর্তমান
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {!canFetchMonths ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-slate-500">
                        শিক্ষক ও বছর নির্বাচন করুন
                      </td>
                    </tr>
                  ) : monthStatusLoading || monthStatusFetching ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-slate-500">
                        লোড হচ্ছে...
                      </td>
                    </tr>
                  ) : filteredMonthRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-slate-500">
                        এই ক্যাটাগরিতে কোনো মাস নেই
                      </td>
                    </tr>
                  ) : (
                    filteredMonthRows.map((row) => {
                      const val = monthInputs[row.monthId] ?? '';
                      const err = cellErrors[row.monthId];

                      return (
                        <tr
                          key={`${row.yearId}-${row.monthId}`}
                          className="hover:bg-slate-50"
                        >
                          <td className="py-2.5 px-1.5 sm:px-3 font-medium whitespace-nowrap overflow-hidden">
                            {isFutureRow(row) && (
                              <span className="mr-1 rounded bg-amber-100 px-1 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-800" title="ভবিষ্যতের মাস — অগ্রিম পরিশোধ">
                                অগ্রিম
                              </span>
                            )}
                            {isCurrentRow(row) && (
                              <span className="mr-1 rounded bg-emerald-100 px-1 py-0.5 text-[9px] sm:text-[10px] font-semibold text-emerald-800">
                                চলতি
                              </span>
                            )}
                            {row.isDraft && (
                              <span className="mr-1 rounded bg-slate-200 px-1 py-0.5 text-[9px] sm:text-[10px] font-semibold text-slate-700" title="বেতনশীট চূড়ান্ত হয়নি, তাই পরিশোধ বন্ধ">
                                খসড়া
                              </span>
                            )}
                            {row.monthName}{' '}
                            <span className="text-slate-500 text-[9px] sm:text-xs">
                              ({toBengaliDigits(
                                row.yearValue || yearInfo?.YearValue || ''
                              )})
                            </span>
                          </td>

                          <td className="py-2.5 px-1 text-right whitespace-nowrap">
                            {row.hasSheet ? formatMoney(row.net) : '-'}
                          </td>

                          <td className="py-2.5 px-1 text-right text-slate-500 whitespace-nowrap">
                            {formatMoney(row.paid)}
                          </td>

                          <td
                            className={`py-2.5 px-1 text-right font-bold whitespace-nowrap ${row.due > 0 ? 'text-red-600' : 'text-slate-500'
                              }`}
                          >
                            {row.hasSheet ? formatMoney(row.due) : '-'}
                          </td>

                          <td className="py-2.5 px-1.5">
                            <div className="w-full max-w-[85px] ml-auto">
                              <MoneyInput
                                compact
                                value={val}
                                disabled={row.isDraft}
                                hasError={!!err}
                                onChange={(v) =>
                                  setMonthInputs((p) => ({
                                    ...p,
                                    [row.monthId]: v,
                                  }))
                                }
                              />
                            </div>

                            {err && (
                              <p className="text-[9px] text-red-500 text-right mt-1">
                                {err}
                              </p>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {draftRowCount > 0 && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {toBengaliDigits(draftRowCount)} টি মাসের বেতনশীট এখনো খসড়া, তাই পরিশোধ বন্ধ। আগে &quot;মাসিক বেতন তৈরি&quot; পাতা থেকে চূড়ান্ত করুন।
              </p>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">
                নোট (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full h-10 px-3 text-sm border rounded-lg"
                placeholder="পেমেন্ট সংক্রান্ত নোট..."
              />
            </div>
          </div>
        </Modal>
      )}

      {/* ✅ বিস্তারিত ড্রয়ার */}
      <PaymentDetailDrawer
        payment={detailPayment}
        onClose={() => setDetailPayment(null)}
        busy={actionBusy}
        onReceipt={(p) => setReceiptPayment(p)}
        onEdit={(p) => setEditPayment(p)}
        onDelete={(p) => setDeleteTarget(p)}
        onApprove={(p) => setApproveTargets([p])}
        onReverse={(p) => setReverseTarget(p)}
      />

      <EditPaymentModal
        payment={editPayment}
        onClose={() => setEditPayment(null)}
        onSaved={() => {
          addToast('success', `${editPayment?.receiptNo ?? ''} আপডেট হয়েছে`);
          setEditPayment(null);
        }}
      />

      <ReversePaymentModal
        payment={reverseTarget}
        busy={isReversing}
        onClose={() => setReverseTarget(null)}
        onConfirm={handleConfirmReverse}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="পেমেন্ট ডিলিট"
        message={deleteTarget ? `${deleteTarget.receiptNo} (${formatMoney(deleteTarget.totalAmount)}) স্থায়ীভাবে মুছে যাবে। এটা আর ফেরানো যাবে না।` : ''}
        variant="danger"
      />

      <ConfirmDialog
        isOpen={Boolean(approveTargets)}
        onClose={() => setApproveTargets(null)}
        onConfirm={handleConfirmApprove}
        title="পেমেন্ট অনুমোদন"
        message={
          approveTargets
            ? `${toBengaliDigits(approveTargets.length)} টি পেমেন্ট (মোট ${formatMoney(approveTargets.reduce((a, p) => a + toNum(p.totalAmount), 0))}) অনুমোদন করবেন? অনুমোদনের পর আর এডিট বা ডিলিট করা যাবে না, শুধু বাতিল করা যাবে।`
            : ''
        }
        variant="primary"
      />

      {/* Receipt Modal */}
      {/* ✅ পেশাদার বেতন স্লিপ (খাতভিত্তিক, ২ কপি) */}
      {receiptPayment && (
        <SalarySlipPrint
          payment={receiptPayment}
          teacher={teachers.find(
            (t) => Number(t.userId) === Number(receiptPayment?.userId)
          )}
          onClose={() => setReceiptPayment(null)}
        />
      )}

      {/* ✅ সেভের আগে নিশ্চিতকরণ: কোন মাসে কত যাচ্ছে */}
      {confirmDetails && (
        <Modal
          isOpen={Boolean(confirmDetails)}
          onClose={() => setConfirmDetails(null)}
          title="পেমেন্ট নিশ্চিত করুন"
          subtitle={teachers.find((t) => Number(t.userId) === Number(selectedUserId))?.name ?? ''}
          size="lg"
          footer={
            <div className="flex w-full justify-end gap-2">
              <button type="button" onClick={() => setConfirmDetails(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-100">
                ফিরে যান
              </button>
              <button type="button" onClick={doCreatePayment} disabled={isCreating} className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                {isCreating ? '...' : 'নিশ্চিত, সেভ করুন'}
              </button>
            </div>
          }
        >
          {(() => {
            const rowsById = new Map(allMonthRows.map((r) => [r.monthId, r]));
            const futureCount = confirmDetails.filter((d) => {
              const r = rowsById.get(d.MonthID);
              return r && isFutureRow(r);
            }).length;
            const total = confirmDetails.reduce((a, d) => a + toNum(d.Amount), 0);
            return (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b">
                      <tr>
                        <th className="text-left font-semibold px-3 py-2">মাস</th>
                        <th className="text-right font-semibold px-3 py-2">পরিমাণ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {confirmDetails.map((d) => {
                        const r = rowsById.get(d.MonthID);
                        const future = r && isFutureRow(r);
                        return (
                          <tr key={d.MonthID} className={future ? 'bg-amber-50' : ''}>
                            <td className="px-3 py-2">
                              {r?.monthName} {toBengaliDigits(r?.yearValue || '')}
                              {future && <span className="ml-2 text-[11px] font-semibold text-amber-800">অগ্রিম</span>}
                            </td>
                            <td className="px-3 py-2 text-right font-medium">{formatMoney(d.Amount)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50 border-t font-bold">
                        <td className="px-3 py-2">মোট ({toBengaliDigits(confirmDetails.length)} মাস)</td>
                        <td className="px-3 py-2 text-right text-indigo-700">{formatMoney(total)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                {futureCount > 0 && (
                  <p className="rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-xs text-amber-900">
                    ⚠ {toBengaliDigits(futureCount)} টি ভবিষ্যতের মাসের অগ্রিম বেতন দিচ্ছেন। নিশ্চিত না হলে ফিরে গিয়ে ঠিক করুন।
                  </p>
                )}
                {confirmDetails.length > 1 && (
                  <p className="text-xs text-slate-500">একাধিক মাস: প্রিন্টে প্রথমে সংক্ষিপ্ত রশিদ, তারপর প্রতি মাসের আলাদা বেতন স্লিপ আসবে।</p>
                )}
                <p className="text-xs text-slate-500">সেভের পর পেমেন্ট অনুমোদনের অপেক্ষায় থাকবে।</p>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999] max-w-[92vw] rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-xl ${toast.kind === 'error' ? 'bg-red-600' : toast.kind === 'success' ? 'bg-emerald-600' : 'bg-slate-900'}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};