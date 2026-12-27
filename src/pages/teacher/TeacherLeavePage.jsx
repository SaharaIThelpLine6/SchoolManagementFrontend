// TeacherLeavePage.jsx: শিক্ষকদের গেইটপাশ ও ছুটি
// শিক্ষক নিজের আবেদন করেন ও অবস্থা দেখেন; অ্যাডমিন সবার আবেদন দেখে অনুমোদন বা বাতিল করেন
import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { FiCheck, FiCheckCircle, FiClock, FiEdit2, FiFileText, FiLayers, FiList, FiPlus, FiPrinter, FiSettings, FiTrash2, FiX, FiXCircle } from 'react-icons/fi';
import { DataTable } from './DataTable';
import { salaryAlert } from './salaryAlert';
import { LeaveDecisionModal, LeaveFormModal, LeaveTypeModal, leavePeriod } from './TeacherLeaveModals';
import { LeavePassPrint, LeavePrintSettings, LeaveReport } from './TeacherLeavePrint';
import { toBn } from '../../Data/salaryReportConfig';
import { useDeleteTeacherLeaveMutation, useGetTeacherLeavesQuery } from '../../features/teachers/teacherLeaveSlice';

const STATUS = {
  PENDING: { label: 'অপেক্ষমাণ', cls: 'border-amber-200 bg-amber-50 text-amber-800' },
  APPROVED: { label: 'অনুমোদিত', cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  REJECTED: { label: 'বাতিল', cls: 'border-rose-200 bg-rose-50 text-rose-800' },
};
const TABS = [['', 'সব'], ...Object.entries(STATUS).map(([id, s]) => [id, s.label])];
const TAB_STYLES = {
  '': { icon: FiLayers, on: 'text-sky-800', badge: 'bg-sky-700 text-white', off: 'from-sky-600 to-sky-800 text-white' },
  PENDING: { icon: FiClock, on: 'text-amber-900', badge: 'bg-amber-300 text-amber-950', off: 'from-amber-200 to-amber-400 text-amber-950' },
  APPROVED: { icon: FiCheckCircle, on: 'text-emerald-800', badge: 'bg-emerald-700 text-white', off: 'from-emerald-600 to-emerald-800 text-white' },
  REJECTED: { icon: FiXCircle, on: 'text-rose-700', badge: 'bg-rose-600 text-white', off: 'from-rose-500 to-rose-700 text-white' },
};
// সব বোতামের একই চলন: মাউস রাখলে একটু ওঠে, চাপলে বসে যায়
const press = 'transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none focus:outline-none';
const smallBtn = 'rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap';
const dateCls = 'h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200 hover:bg-indigo-600 hover:ring-indigo-600',
  emerald: 'bg-gradient-to-b from-emerald-600 to-emerald-700 text-white ring-emerald-700 hover:from-emerald-700 hover:to-emerald-800',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-600 hover:ring-rose-600',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-700 hover:ring-sky-700',
  slate: 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-700 hover:ring-slate-700',
};
const HEAD_TONES = {
  sky: { box: 'from-sky-500 to-sky-800 text-white', chip: 'bg-white/20' },
  amber: { box: 'from-amber-200 to-amber-400 text-amber-950', chip: 'bg-amber-950/10' },
  slate: { box: 'from-slate-600 to-slate-900 text-white', chip: 'bg-white/15' },
  emerald: { box: 'from-emerald-600 to-emerald-800 text-white', chip: 'bg-white/20' },
  white: { box: 'from-white to-indigo-50 text-indigo-700', chip: 'bg-indigo-600 text-white' },
};
const HeadButton = ({ label, icon: Icon, tone, onClick }) => (
  <button type="button" onClick={onClick} className={`inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-b pl-1.5 pr-4 text-sm font-semibold shadow-lg shadow-indigo-950/25 ring-1 ring-inset ring-white/25 hover:shadow-xl hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white ${press} ${HEAD_TONES[tone].box}`}>
    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${HEAD_TONES[tone].chip}`}>
      <Icon size={16} aria-hidden="true" />
    </span>
    {label}
  </button>
);
HeadButton.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  tone: PropTypes.oneOf(Object.keys(HEAD_TONES)).isRequired,
  onClick: PropTypes.func.isRequired,
};
// আইকন, ডান পাশে লেখা
const ActionButton = ({ label, icon: Icon, tone, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold shadow-sm ring-1 ring-inset hover:text-white hover:shadow-md focus-visible:ring-2 focus-visible:ring-indigo-500 ${press} ${TONES[tone]}`}
  >
    <Icon size={15} aria-hidden="true" />
    {label}
  </button>
);
ActionButton.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  tone: PropTypes.oneOf(Object.keys(TONES)).isRequired,
  onClick: PropTypes.func.isRequired,
};

export const TeacherLeavePage = () => {
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // { type: 'form' | 'decision' | 'types' | 'print' | 'report' | 'printSettings', row, direct, status }
  const params = { ...(status && { status }), ...(from && { from }), ...(to && { to }) };
  const { data, error, isLoading } = useGetTeacherLeavesQuery(params, { refetchOnMountOrArgChange: true });
  const [deleteLeave] = useDeleteTeacherLeaveMutation();

  const isAdmin = Boolean(data?.isAdmin);
  const counts = data?.counts ?? {};
  const total = Object.values(counts).reduce((a, n) => a + n, 0);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.data ?? []).filter((r) => !q || `${r.UserName} ${r.UserCode} ${r.Reason}`.toLowerCase().includes(q));
  }, [data, search]);

  const remove = async (row) => {
    const own = !isAdmin;
    const yes = await salaryAlert.confirm({
      title: own ? 'আবেদন তুলে নেবেন?' : 'এই ছুটি মুছবেন?',
      text: `${isAdmin ? `${row.UserName}\n` : ''}${leavePeriod(row)}${row.Status === 'APPROVED' && !row.IsGatePass ? '\nহাজিরা থেকেও ছুটি উঠে যাবে' : ''}`,
      danger: true,
    });
    if (!yes) return;
    try {
      await deleteLeave(row.LeaveID).unwrap();
      salaryAlert.toast(own ? 'আবেদন তুলে নেওয়া হয়েছে' : 'মুছে ফেলা হয়েছে');
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'মুছতে সমস্যা হয়েছে');
    }
  };
  const close = () => setModal(null);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-4 py-4 text-white shadow-lg sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold leading-tight sm:text-[20px]">শিক্ষকদের গেইটপাশ ও ছুটি</h3>
            <p className="text-xs text-white/80 sm:text-sm">{isAdmin ? 'আবেদন দেখে অনুমোদন বা বাতিল করুন' : 'আবেদন করুন ও অবস্থা দেখুন'}</p>
          </div>
          {data && !error && (
            <div className="flex flex-wrap gap-2">
              {isAdmin && <HeadButton label="ছুটির রিপোর্ট" icon={FiFileText} tone="sky" onClick={() => setModal({ type: 'report' })} />}
              {isAdmin && <HeadButton label="ছুটির ধরন" icon={FiList} tone="amber" onClick={() => setModal({ type: 'types' })} />}
              <HeadButton label="প্রিন্ট সেটিং" icon={FiSettings} tone="slate" onClick={() => setModal({ type: 'printSettings' })} />
              {data.canApply && <HeadButton label={isAdmin ? 'নিজের আবেদন' : 'ছুটির আবেদন'} icon={FiEdit2} tone="emerald" onClick={() => setModal({ type: 'form' })} />}
              {isAdmin && <HeadButton label="শিক্ষককে ছুটি দিন" icon={FiPlus} tone="white" onClick={() => setModal({ type: 'form', direct: true })} />}
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="অবস্থা">
          {TABS.map(([id, label]) => {
            const { icon: Icon, on, badge, off } = TAB_STYLES[id];
            const active = status === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(id)}
                className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full pl-3.5 pr-1.5 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-white ${press} ${active ? `bg-white shadow-lg shadow-indigo-950/30 ${on}` : `bg-gradient-to-b shadow-md shadow-indigo-950/20 ring-1 ring-inset ring-white/25 hover:brightness-110 ${off}`}`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}{' '}
                <span className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 text-xs font-bold ${active ? badge : id === 'PENDING' ? 'bg-amber-950/10' : 'bg-white/20'}`}>
                  {data && !error ? toBn(id ? counts[id] ?? 0 : total) : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-white px-4 py-12 text-center text-sm text-rose-600">{error?.data?.error || 'তথ্য আনতে সমস্যা হয়েছে'}</p>
      ) : (
        <>
          {data && !isAdmin && !data.canApply && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">আপনার নাম শিক্ষকের তালিকায় নেই, তাই আবেদন করা যাবে না।</p>
          )}
          <DataTable
            isLoading={isLoading}
            isEmpty={shown.length === 0}
            emptyTitle={status === 'PENDING' ? 'কোনো আবেদন অপেক্ষায় নেই' : 'কোনো ছুটি বা আবেদন নেই'}
            searchQuery={search}
            onSearchChange={setSearch}
            searchPlaceholder={isAdmin ? 'নাম, কোড বা কারণ দিয়ে খুঁজুন' : 'কারণ দিয়ে খুঁজুন'}
            toolbarRight={
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <input type="date" aria-label="শুরুর তারিখ" className={dateCls} value={from} onChange={(e) => setFrom(e.target.value)} />
                থেকে
                <input type="date" aria-label="শেষ তারিখ" className={dateCls} value={to} min={from} onChange={(e) => setTo(e.target.value)} />
                {(from || to) && <button type="button" className={`${smallBtn} border-slate-300 text-slate-700 hover:bg-slate-50`} onClick={() => { setFrom(''); setTo(''); }}>সব তারিখ</button>}
              </div>
            }
          >
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  {isAdmin && <th className="px-4 py-3 text-left">শিক্ষক</th>}
                  <th className="px-3 py-3 text-left">সময়</th>
                  <th className="px-3 py-3 text-left">কারণ</th>
                  <th className="px-3 py-3 text-left">অবস্থা</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => (
                  <tr key={r.LeaveID} className="align-top">
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{r.UserName}</p>
                        <p className="text-xs text-slate-500">কোড {toBn(r.UserCode)}</p>
                      </td>
                    )}
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-800">{leavePeriod(r)}</p>
                      <p className="text-xs text-slate-500">{r.IsGatePass ? 'গেইটপাশ' : `${toBn(r.Days)} দিনের ছুটি`}</p>
                    </td>
                    <td className="max-w-[300px] px-3 py-3">
                      {r.TypeName && <p className="text-xs font-semibold text-indigo-700">{r.TypeName}</p>}
                      <p className="whitespace-pre-wrap break-words text-slate-700">{r.Reason}</p>
                    </td>
                    <td className="max-w-[220px] px-3 py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS[r.Status].cls}`}>{STATUS[r.Status].label}</span>
                      {r.DecidedByName && <p className="mt-1 text-xs text-slate-500">{r.DecidedByName}</p>}
                      {r.DecisionNote && <p className="mt-0.5 break-words text-xs text-slate-600">{r.DecisionNote}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {r.Status === 'APPROVED' && (
                          <ActionButton label="প্রিন্ট" icon={FiPrinter} tone="indigo" onClick={() => setModal({ type: 'print', row: r })} />
                        )}
                        {isAdmin && r.Status !== 'APPROVED' && (
                          <ActionButton label="অনুমোদন" icon={FiCheck} tone="emerald" onClick={() => setModal({ type: 'decision', row: r, status: 'APPROVED' })} />
                        )}
                        {isAdmin && r.Status !== 'REJECTED' && (
                          <ActionButton label="বাতিল" icon={FiX} tone="rose" onClick={() => setModal({ type: 'decision', row: r, status: 'REJECTED' })} />
                        )}
                        {r.Status === 'PENDING' && (
                          <ActionButton label="এডিট" icon={FiEdit2} tone="sky" onClick={() => setModal({ type: 'form', row: r })} />
                        )}
                        {(isAdmin || r.Status === 'PENDING') && (
                          <ActionButton label={isAdmin ? 'মুছুন' : 'তুলে নিন'} icon={FiTrash2} tone="slate" onClick={() => remove(r)} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataTable>
        </>
      )}

      {modal?.type === 'form' && <LeaveFormModal row={modal.row} direct={modal.direct} onClose={close} />}
      {modal?.type === 'decision' && <LeaveDecisionModal row={modal.row} status={modal.status} onClose={close} />}
      {modal?.type === 'print' && <LeavePassPrint row={modal.row} onClose={close} />}
      {modal?.type === 'report' && <LeaveReport onClose={close} />}
      {modal?.type === 'printSettings' && <LeavePrintSettings onClose={close} />}
      {modal?.type === 'types' && <LeaveTypeModal onClose={close} />}
    </div>
  );
};
