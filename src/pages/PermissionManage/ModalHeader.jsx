import PropTypes from 'prop-types';
import { FiX } from 'react-icons/fi';

/** এই পেজের সব modal-এর ওপরের রঙিন অংশ; "ব্যবহারকারীর ভূমিকা" পেজের modal-এর মতো */
const ModalHeader = ({ id, title, text, disabled = false, onClose }) => (
  <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-3.5 text-white">
    <div className="min-w-0">
      <h3 id={id} className="text-[18px] font-bold leading-snug text-white">{title}</h3>
      <p className="text-[13px] leading-snug text-indigo-50">{text}</p>
    </div>
    <button
      type="button"
      onClick={onClose}
      disabled={disabled}
      aria-label="বন্ধ করুন"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white transition hover:bg-white/30 disabled:opacity-40"
    >
      <FiX size={18} />
    </button>
  </div>
);

ModalHeader.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
};

export default ModalHeader;
