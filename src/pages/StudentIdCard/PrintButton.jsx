import PropTypes from 'prop-types';
import { FiLoader, FiPrinter } from 'react-icons/fi';
import { bn } from './cardOptions';

/** শিক্ষার্থী ও শিক্ষক, দুই আইডি কার্ড পেজের একই প্রিন্ট বোতাম */
const PrintButton = ({ count, printing, ...props }) => (
  <button
    {...props}
    className="group inline-flex h-11 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] pl-2 pr-5 text-[15px] font-bold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 md:w-auto"
  >
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 transition group-hover:bg-white/30">
      {printing ? <FiLoader size={17} className="animate-spin" /> : <FiPrinter size={17} />}
    </span>
    {printing ? 'প্রস্তুত হচ্ছে…' : 'প্রিন্ট করুন'}
    <span className="rounded-full bg-white px-2 py-0.5 text-[13px] leading-tight text-indigo-700">{bn(count)} জন</span>
  </button>
);
PrintButton.propTypes = { count: PropTypes.number.isRequired, printing: PropTypes.bool };

export default PrintButton;
