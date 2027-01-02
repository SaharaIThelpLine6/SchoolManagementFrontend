export const reports = [
  {
    ReportID: 1,
    ReportName: 'আইডি সিরিয়াল ইউজার ডাটা তালিকা',
  },
  {
    ReportID: 2,
    ReportName: 'ইউজার পরিসংখ্যান',
  },
  {
    ReportID: 3,
    ReportName: 'শিক্ষার্থীর ভর্তির ফরম',
  },
  {
    ReportID: 4,
    ReportName: 'ভর্তি বিহীন শিক্ষার্থীর তালিকা',
  },
];
export const examReports = [
  {
    ReportID: 1,
    ReportName: '1. পরীক্ষার ফি উত্তোলন তালিকা',
  },
  {
    ReportID: 2,
    ReportName: '2. প্রবেশ পত্র',
  },
  {
    ReportID: 3,
    ReportName: '3. সিট প্ল্যান অনুযায়ী স্বাক্ষরপত্র',
  },
  {
    ReportID: 12,
    ReportName: '4. সিট প্ল্যান ছাড়া স্বাক্ষরপত্র',
  },
  {
    ReportID: 4,
    ReportName: '5. নম্বর পত্র',
  },
  {
    ReportID: 5,
    ReportName: '6. নম্বরপত্র ভর্তি সিরিয়ালে',
  },
  {
    ReportID: 6,
    ReportName: '7. নম্বরপত্র মূল ক্লাস ভিক্তিক',
  },
  {
    ReportID: 7,
    ReportName: '8. সিট নং',
  },
  {
    ReportID: 8,
    ReportName: '9. স্বাক্ষরপত্র ও নম্বরসীট',
  },
  {
    ReportID: 9,
    ReportName: '10. সকল পরীক্ষার্থীর পরিসংখ্যান',
  },
  {
    ReportID: 10,
    ReportName: '11. পরীক্ষা কক্ষের আসন বিন্যাস',
  },
  {
    ReportID: 11,
    ReportName: '12. প্রতিষ্ঠানের আসন বিন্যাস',
  },
];
export const resultReports = [
  {
    ReportID: 1,
    ReportName: '1. ফলাফল সকল পরীক্ষার্থী',
  },
  {
    ReportID: 2,
    ReportName: '2. প্রাপ্ত নম্বার অনুসারে হাজিরা খাতা',
  },
  {
    ReportID: 3,
    ReportName: '3. ফলাফল পরিসংখ্যান',
  },
  {
    ReportID: 4,
    ReportName: '4. কিতাব ভিত্তিক ফলাফল',
  },
  {
    ReportID: 5,
    ReportName: '5. শিক্ষক ভিত্তিক ফলাফল',
  },
  {
    ReportID: 6,
    ReportName: '6. বিষয় ওয়ারী প্রাপ্ত নাম্বার অনুসারে হাজিরা খাতা',
  },
  {
    ReportID: 7,
    ReportName: '7. জামাত পরিবর্তনের পর ফলাফল ভিত্তিক হাজিরা খাতা',
  },
  // {
  //   ReportID: 8,
  //   ReportName: '8. কাস্টম যৌথ ফলাফল',
  // },
  {
    ReportID: 9,
    ReportName: '৮. শিক্ষকের কিতাব রিপোর্ট',
  },
  {
    ReportID: 10,
    ReportName: '৯. মূল ক্লাস ভিত্তিক ফলাফল',
  },
  {
    ReportID: 11,
    ReportName: '১০. সকল শিক্ষার্থীর সব পরীক্ষার ফলাফল',
  },
];
export const resultReportsOld = [
  {
    ReportID: 1,
    ReportName: '1. আইডি সিরিয়ালে ফলাফল',
  },
  {
    ReportID: 2,
    ReportName: '2. বিভাগ অনুসারে ফলাফল',
  },
  {
    ReportID: 3,
    ReportName: '3. নাম্বার অনুসারে ফলাফল',
  },
  {
    ReportID: 4,
    ReportName: '4. সংক্ষিপ্ত ফলাফল',
  },
  {
    ReportID: 5,
    ReportName: '5. প্রাপ্ত নম্বার অনুসারে হাজিরা খাতা',
  },
  {
    ReportID: 6,
    ReportName: '6. সেশন ভিওিক ফলাফল পরিসংখ্যান',
  },
];

export const markSheetResultReports = [
  {
    ReportID: 1,
    ReportName: '1. মার্কসীট',
  },
  {
    ReportID: 2,
    ReportName: '2. প্রেসে ছাপা মার্কশিট',
  }
];

export const genders = [
  {
    GenderID: 1,
    ReportName: 'পুরুষ',
  },
  {
    GenderID: 2,
    ReportName: 'মহিলা',
  },
  {
    GenderID: 3,
    ReportName: 'উভয়',
  },
];
export const userStatus = [
  { id: 1, name: 'Active' },
  { id: 0, name: 'InActive' },
  { id: 2, name: 'Both' },
];
export const language = [
  { id: 1, name: 'বাংলা' },
  { id: 2, name: 'আরবী' },
];
// ফলাফল রিপোর্ট পেজের ভাষা (state.auth.resultLanguageId): 1 = বাংলা, 2 = আরবী, 3 = ইংরেজি
export const resultReportLanguages = [
  { id: 1, name: 'বাংলা' },
  { id: 2, name: 'আরবী' },
  { id: 3, name: 'ইংরেজি' },
];
// মার্কশিট পেজের ভাষা (MarkSheetConfig.js এর LANG_ID_TO_CODE): 2 = ইংরেজি, 3 = আরবী
export const languageResultReport = [
  { id: 1, name: 'বাংলা' },
  { id: 2, name: 'ইংরেজি' },
  { id: 3, name: 'আরবী' },
];
export const examVacationStatus = [
  { id: 1, name: 'পরীক্ষার রুটিন থেকে' },
  { id: 2, name: 'পরীক্ষার রুটিন বিহীন' },
];
export const colorStatus = [
  { id: 1, name: 'সাদা-কালার' },
  { id: 2, name: 'রঙিন' },
];
export const resultReportSizeStatus = [
  { id: 1, name: 'অটো সাইজ' },
  { id: 2, name: 'আরবি' },
  { id: 3, name: 'হরিজন্টাল' },
];
export const resultReportOptional = [
  { id: 1, name: 'With Optional' },
  { id: 2, name: 'Without Optional' },
];

export const examPointConditionStatus = [
  { id: 1, name: "Average Mi'iary" },
  { id: 2, name: "Mi'iary" },
  { id: 3, name: "Higher Mi'iary" },
  { id: 4, name: 'Optional' },
];
export const examAveragePasNumberStatus = [
  { id: 1, name: "Average Mi'iary" },
  { id: 2, name: "Mi'iary" },
  { id: 3, name: "Higher Mi'iary" },
];

export const feeCollectionReport = [
  {
    ReportID: 1,
    ReportName: '1. দৈনিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 2,
    ReportName: '2. দৈনিক ফি গ্রহণ সকল সেশন একত্রে',
  },
  {
    ReportID: 3,
    ReportName: '3. রসিদ হতে রসিদ ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 4,
    ReportName: '4. ক্লাস ভিক্তিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 5,
    ReportName: '5. ফি গ্রহণ ইউজার ভিক্তিক একত্রে',
  },
  {
    ReportID: 6,
    ReportName: '6. ফি গ্রহণ উইজার ভিক্তিক আলাদা',
  },
  {
    ReportID: 7,
    ReportName: '7. রসিদ ভিক্তিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 8,
    ReportName: '8. খাত ভিক্তিক সংক্ষিপ্ত একত্রে',
  },
  {
    ReportID: 9,
    ReportName: '9. শেসন ভিক্তিক নির্ধারিত ফি তালিকা',
  },
  {
    ReportID: 10,
    ReportName: '10. ইউজার ভিক্তিক পেমেন্ট তালিকা',
  },
  {
    ReportID: 11,
    ReportName: '11. বারো মাসের তালিকা মূল ক্লাস আলাদা',
  },
  {
    ReportID: 12,
    ReportName: '12. বারো মাসের তালিকা মূল ক্লাস একত্রে',
  },
  {
    ReportID: 13,
    ReportName: '13. বারো মাসের তালিকা মূল সাব ক্লাস আলাদা',
  },
  {
    ReportID: 14,
    ReportName: '14. বারো মাসের তালিকা মূল সাব ক্লাস একত্রে',
  },
  {
    ReportID: 15,
    ReportName: '15. মাস ভিক্তিক মূল তালিকা আলাদা',
  },
  {
    ReportID: 16,
    ReportName: '16. মাস ভিক্তিক মূল তালিকা একত্রে',
  },
  {
    ReportID: 17,
    ReportName: '17. মাস ভিক্তিক সাব জামাত আলাদা',
  },
  {
    ReportID: 18,
    ReportName: '18. মাস ভিক্তিক সাব জামাত একত্রে',
  },
  {
    ReportID: 19,
    ReportName: '19. মাসিক ফি ফ্রি তালিকা',
  },
  {
    ReportID: 20,
    ReportName: '20. খাত ভিক্তিক সংক্ষিপ্ত তালিকা',
  },
  {
    ReportID: 21,
    ReportName: '21. খাত ভিক্তিক আলাদা ফির তালিকা',
  },
  {
    ReportID: 22,
    ReportName: '22. খাতের ধরণ ভিক্তিক একত্রে তালিকা',
  },
  {
    ReportID: 23,
    ReportName: '23. খাতের ধরণ ভিক্তিক আলাদা তালিকা',
  },
  {
    ReportID: 24,
    ReportName: '24. সাব জামাত ভিক্তিক মাসিক বেতন শীট',
  },
];

export const donationReports = [
  {
    ReportID: 1,
    ReportName: '1. দৈনিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 2,
    ReportName: '2. সদস্যের ধরন ভিক্তিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 3,
    ReportName: '3. সদস্য ভিক্তিক ফি গ্রহণ তালিকা',
  },
  {
    ReportID: 4,
    ReportName: '4. সদস্য ভিক্তিক নিধ্যারিত ফির তালিকা',
  },
  {
    ReportID: 5,
    ReportName: '5. সদস্যদের রেজিস্টার',
  },
  {
    ReportID: 6,
    ReportName: '6. সদস্যদের কফিল ভিক্তিক তালিকা',
  },
  {
    ReportID: 7,
    ReportName: '7. সদস্যদের বকেয়া তালিকা আইডি',
  },
  {
    ReportID: 8,
    ReportName: '8. সদস্যদের বকেয়া তালিকা দিন সি:',
  },
  {
    ReportID: 9,
    ReportName: '9. ঠিকানা ভিক্তিক সদস্যদের রেজিস্টার',
  },
];

export const feeStatus = [
  { id: 1, name: 'বকেয়া' },
  { id: 2, name: 'উভয়' },
];

export const oneLanguageExamReport = [
  {
    id: 1, // Bangla
    pdfList: [
      { name: 'এক কলামে স্বাক্ষরসহ', PdfID: 1 },
      { name: 'শিক্ষার্থীর নামসহ দুই কলামে', PdfID: 2 },
    ],
  },
  {
    id: 2, // Arabic
    pdfList: [
      { name: 'শিক্ষার্থীর নামসহ দুই কলামে', PdfID: 1 },
      { name: 'শিক্ষার্থীর নামসহ A5', PdfID: 2 },
      { name: 'শিক্ষার্থীর নামসহ দুই হেডিং', PdfID: 3 },
      { name: 'নামের সাথে ঠিকানাসহ এক কলামে', PdfID: 4 },
    ],
  },
];

export const threeLanguageExamReport = [
  {
    id: 1,
    pdfList: [
      { name: 'পরীক্ষার রুটির থেকে', PdfID: 1 },
      { name: 'পরীক্ষার রুটির বিহীন', PdfID: 2 },
    ],
  },
  {
    id: 2,
    pdfList: [
      { name: 'পরীক্ষার রুটির থেকে', PdfID: 1 },
      { name: 'পরীক্ষার রুটির বিহীন', PdfID: 2 },
    ],
  },
];

export const fourLanguageExamReport = [
  {
    id: 1,
    pdfList: [
      { name: 'শিক্ষার্থীর নামসহ দুই কলামে', PdfID: 1 },
      { name: 'শিক্ষার্থীর নাম ছাড়া দুই কলামে', PdfID: 2 }
    ],
  },
  {
    id: 2,
    pdfList: [
      { name: 'শিক্ষার্থীর নামসহ দুই কলামে', PdfID: 1 },
      { name: 'শিক্ষার্থীর নাম ছাড়া দুই কলামে', PdfID: 2 }
    ],
  },
];
export const fiveLanguageExamReport = [
  { PdfID: 1, name: 'শিক্ষার্থীর নামসহ দুই কলামে' },
  { PdfID: 2, name: 'শিক্ষার্থীর নাম ছাড়া দুই কলামে' },
];
export const sixLanguageExamReport = [
  {
    id: 1,
    pdfList: [{ name: 'নামসহ দুই কলামে দুই হেডিং', PdfID: 1 }],
  },
  {
    id: 2,
    pdfList: [{ name: 'নামসহ দুই কলামে দুই হেডিং', PdfID: 1 }],
  },
];

export const sevenLanguageExamReport = [
  {
    id: 1,
    pdfList: [
      { name: 'সাদা-কালো', PdfID: 1 },
      { name: 'রঙিন', PdfID: 2 },
      { name: 'সাদা-কালো (আসন নং ছাড়া)', PdfID: 3 },
    ],
  },
  {
    id: 2,
    pdfList: [
      { name: 'সাদা-কালো', PdfID: 1 },
      { name: 'রঙিন', PdfID: 2 }
    ],
  },
];
