// StudentCardQr.jsx
// ✅ আইডি কার্ডের কোণে QR — টিচার অ্যাপ স্ক্যান করে হাজিরা নেয়
// ভেতরের লেখা: QMM:<প্রতিষ্ঠানের কোড>:<শিক্ষার্থীর কোড>  (যেমন QMM:11:100021)
// প্রতিষ্ঠানের কোড থাকায় অন্য মাদরাসার কার্ডে হাজিরা হয় না (অ্যাপ মিলিয়ে দেখে)
import QRCode from 'react-qr-code';

/** লগইন token (JWT) থেকে প্রতিষ্ঠানের কোড — backend এটাকেই schoolId বলে */
export const getSchoolCode = () => {
  try {
    const token = localStorage.getItem('token');
    const part = token?.split('.')[1];
    if (!part) return '';
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return json?.schoolId != null ? String(json.schoolId) : '';
  } catch {
    return '';
  }
};

export const buildStudentQrValue = (schoolCode, studentCode) =>
  schoolCode && studentCode ? `QMM:${schoolCode}:${String(studentCode).trim()}` : '';

const StudentCardQr = ({ schoolCode, studentCode, size = 52 }) => {
  const value = buildStudentQrValue(schoolCode, studentCode);
  if (!value) return null; // কোড না পেলে QR দেখাবে না (কার্ড আগের মতোই থাকবে)
  return (
    <div
      className="absolute bottom-[18px] left-[6px] z-10 rounded-[4px] bg-white p-[3px] shadow"
      title={value}
    >
      {/* level M: প্রিন্ট একটু ঝাপসা হলেও পড়া যায়, আবার খুব ঘন হয় না */}
      <QRCode value={value} size={size} level="M" />
    </div>
  );
};

export default StudentCardQr;
