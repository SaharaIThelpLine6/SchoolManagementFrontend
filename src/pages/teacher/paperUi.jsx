// src/view/salaryReports/paperUi.jsx
// সব রিপোর্টের টেবিলের একই রকম ঘর

export const th = 'border border-black px-1 py-1 font-bold text-center align-middle';
export const td = 'border border-black px-1 py-1 align-middle';
export const tdC = `${td} text-center`;
export const tdR = `${td} text-right`;

// খাতের নাম খাড়া করে লেখা (নিচ থেকে উপরে), ১ ও ২ নং এর মতো
export const VText = ({ children }) => (
  <span
    style={{
      writingMode: 'vertical-rl',
      transform: 'rotate(180deg)',
      whiteSpace: 'nowrap',
      display: 'inline-block',
      lineHeight: 1.1,
    }}
  >
    {children}
  </span>
);

// টেবিলের নিচে কোনো তথ্য না থাকলে
export const EmptyRow = ({ colSpan, text = 'কোনো তথ্য পাওয়া যায়নি' }) => (
  <tr>
    <td className={tdC} colSpan={colSpan} style={{ padding: '14px' }}>
      {text}
    </td>
  </tr>
);
