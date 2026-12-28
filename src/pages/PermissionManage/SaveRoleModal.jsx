import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import ModalHeader from './ModalHeader';
import { bn } from './usePermissionDraft';

/** পদবীর ক্ষমতা সংরক্ষণের আগে দেখায় কাদের ক্ষমতা বদলাবে */
const SaveRoleModal = ({ role, users, saving, onClose, onConfirm }) => {
  useEffect(() => {
    const close = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose, saving]);

  return createPortal(
    <div
      className="font-SolaimanLipi fixed inset-0 z-[9990] flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="save-role-title" className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl">
        <ModalHeader id="save-role-title" title={`${bn(users.length)} জন ইউজারের ক্ষমতা পরিবর্তন হবে`} text="সংরক্ষণের আগে নামগুলো দেখে নিন" disabled={saving} onClose={onClose} />
        <div className="p-5">
          <p className="text-[15px] text-gray-600">
            &ldquo;{role.name}&rdquo; পদবীর সবাই নতুন ক্ষমতা পাবে।{' '}
            {role.configured ? 'আলাদা করে দেওয়া কাজগুলো আগের মতোই থাকবে।' : 'তাদের আগের ক্ষমতা মুছে এই পদবীর ক্ষমতা বসবে, আগেরটা আর ফেরানো যাবে না।'}
          </p>
          <ul className="mt-3 max-h-[220px] overflow-y-auto rounded-xl border border-gray-200">
            {users.map((u) => (
              <li key={u.id} className="flex justify-between gap-3 border-b border-gray-100 px-3 py-2 text-[15px] last:border-0">
                <span className="font-semibold">{u.name}</span>
                <span className="text-gray-500">{u.login}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" autoFocus disabled={saving} onClick={onClose} className="rounded-lg bg-gray-100 px-5 py-2.5 text-[14px] font-bold text-gray-700 hover:bg-gray-200 disabled:opacity-40">বাতিল</button>
            <button type="button" disabled={saving} onClick={onConfirm} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-indigo-700 disabled:opacity-40">
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

SaveRoleModal.propTypes = {
  role: PropTypes.object.isRequired,
  users: PropTypes.arrayOf(PropTypes.object).isRequired,
  saving: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

export default SaveRoleModal;
