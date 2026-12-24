// FundHeadModal.jsx: PF বা ঋণের জন্য কোন কর্তন খাত, তা বাছার modal
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { salaryAlert } from './salaryAlert';
import { useGetHeadsQuery } from '../../features/teachers/teachersSlice';

const inputCls =
  'w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none';
const primaryBtn = 'px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50';
const plainBtn = 'px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50';

// onSave(HeadID) promise ফেরত দেয়; ব্যর্থ হলে বার্তা দেখিয়ে খোলা থাকে
export const FundHeadModal = ({ title, subtitle, hint, currentId, saving, onSave, onClose }) => {
  const { data } = useGetHeadsQuery();
  const [headId, setHeadId] = useState(currentId ? String(currentId) : '');
  const heads = (data?.data ?? []).filter((h) => h.IsActive && h.HeadType === 'DEDUCTION');
  const save = async () => {
    try {
      await onSave(Number(headId));
      onClose();
    } catch (err) {
      salaryAlert.error(err?.data?.error || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };
  return (
    <Modal
      isOpen
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      footer={
        <>
          <button type="button" className={plainBtn} onClick={onClose}>বাতিল</button>
          <button type="button" className={primaryBtn} onClick={save} disabled={!headId || saving}>{saving ? '…' : 'সংরক্ষণ'}</button>
        </>
      }
    >
      <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="fund-head">কর্তন খাত</label>
      <select id="fund-head" className={inputCls} value={headId} onChange={(e) => setHeadId(e.target.value)}>
        <option value="">খাত বাছুন</option>
        {heads.map((h) => <option key={h.HeadID} value={h.HeadID}>{h.HeadName}</option>)}
      </select>
      <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">{hint}</p>
    </Modal>
  );
};
FundHeadModal.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  hint: PropTypes.node,
  currentId: PropTypes.number,
  saving: PropTypes.bool,
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
