/** বাংলা ও আরবি অঙ্ক ইংরেজি করে; অন্য অক্ষর যেমন আছে তেমনই থাকে */
export const toEnglishDigits = (value) =>
  String(value ?? '')
    .replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x09e6)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0);

/** SMS পাঠানোর নম্বর: ইংরেজি অঙ্কে 01XXXXXXXXX, ঠিক নম্বর না হলে '' */
export const toSmsNumber = (value) => {
  const digits = toEnglishDigits(value).replace(/\D/g, '').replace(/^(?:00)?880?(?=1\d{9}$)/, '0');
  return /^01[3-9]\d{8}$/.test(digits) ? digits : '';
};

/** অভিভাবক তালিকায় নম্বর থাকে row.User.Mobile1 এ, সকল ইউজার তালিকায় row.Mobile1 এ */
export const mobileOf = (row) => row?.User?.Mobile1 ?? row?.Mobile1;
