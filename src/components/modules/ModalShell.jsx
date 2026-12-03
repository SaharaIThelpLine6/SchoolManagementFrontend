import { useEffect } from 'react';
import PropTypes from 'prop-types';

const ModalShell = ({ onClose, children, maxWidth = 'max-w-xl' }) => {
  // Esc চাপলে বন্ধ + পেছনের স্ক্রল বন্ধ
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden mb-8 rounded-[28px] bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/5`}
      >
        {children}
      </div>
    </div>
  );
};

ModalShell.propTypes = {
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
  maxWidth: PropTypes.string,
};

export default ModalShell;
