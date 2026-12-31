import { isTestSite } from '../../utils/site';

/* testOnly: true দিলে মেনুটা শুধু টেস্ট সাইটে দেখায়, মেইনে নয়।
   মেইনে দিতে চাইলে শুধু testOnly লেখাটা মুছুন, comment করার দরকার নেই। */
const allMenu = [
  {
    id: '1',
    name: 'Dashboard',
    route: '/dashboard',
    icon: 'SubDashboard',
    // subMenu: []
  },
  {
    id: '2',
    name: 'Modules',
    route: '/dashboard/module-lists',
    icon: 'SubModules',
    // subMenu: []
  },
  {
    id: '3',
    name: 'General Information',
    route: 'general-info',
    icon: 'LuWarehouse',
    subMenu: [
      {
        id: '1',
        name: 'Session',
        route: 'general-info/sessions',
        icon: 'SubCalendar',
      },


      {
        id: '2',
        name: 'New User',
        route: 'general-info/users-info',
        icon: 'SubUser',
        testOnly: true,
      },


      {
        id: '3',
        name: 'Month Name',
        route: 'general-info/month-name-list',
        subMenu: false,
        icon: 'SubCalendar'
      },
      // {
      //   id: '4',
      //   name: 'All Madrasah',
      //   route: 'general-info/all-madrasah',
      //   subMenu: false,
      // },
      {
        id: '5',
        name: 'Institution Information',
        route: 'general-info/institution-info',
        subMenu: false,
        icon: 'SubBuilding'
      },
      {
        id: '6',
        name: 'RFID Card',
        route: 'general-info/rfid-card',
        subMenu: false,
        icon: 'SubCard'
      },

      {
        id: '7',
        name: 'User Image',
        route: 'general-info/user-image',
        subMenu: false,
        icon: 'SubImage'
      },
      {
        id: '8',
        name: 'Bulk Image',
        route: 'general-info/bulk-image',
        subMenu: false,
        icon: 'SubImage'
      },
      {
        id: '9',
        name: 'SMS',
        route: 'general-info/sms',
        icon: 'SubMessage'
      },
      {
        id: '10',
        name: 'User Reports',
        route: 'general-info/user-reports',
        icon: 'SubReport'
      },
      {
        id: '11',
        name: 'All Tutorials General',
        route: 'general-info/all-tutorials-general',
        icon: 'SubVideo'
      },
    ],
  },
  {
    id: '4',
    name: 'Student',
    route: 'students',
    icon: 'PiStudentBold',
    subMenu: [
      {
        id: '16',
        name: 'Class',
        route: 'students/class',
        icon: 'SubBook',
      },
      {
        id: '1',
        name: 'Sub Class',
        route: 'students/class-section',
        icon: 'SubBook',
      },
      // সাব ক্লাসের পুরোনো আলাদা পাতা (students/section) মেনু থেকে লুকানো,
      // সরাসরি লিংক খুললে এখনও কাজ করবে।
      // {
      //   id: '2',
      //   name: 'Sub Class',
      //   route: 'students/section',
      //   icon: 'SubGroup',
      // },
      {
        id: '3',
        name: 'Students Admission',
        route: 'students',
        icon: 'SubUser',
      },

      {
        id: '4',
        name: 'Multiple Students Admisison',
        route: 'students/class-change',
        icon: 'SubBook',
        testOnly: true,
      },
      {
        id: '5',
        name: 'Admission Lists',
        route: 'students/admission-lists',
        icon: 'SubUser',
        testOnly: true,
      },


      {
        id: '6',
        name: 'English & Arobi Name',
        route: 'students/english-arobi-name',
        icon: 'SubForm',
      },
      {
        id: '7',
        name: 'Book',
        route: 'students/book-list',
        icon: 'SubBook',
      },
      {
        id: '8',
        name: 'Group Distribution',
        route: 'students/group-distribution',
        icon: 'SubGroup',
      },
      {
        id: '9',
        name: 'Data Export',
        route: 'students/data-export',
        icon: 'SubExport',
      },
      {
        id: '10',
        name: 'Certificate of Attestation',
        route: 'students/certificate-of-attestation',
        icon: 'SubCertificate',
      },
      {
        id: '11',
        name: 'Students Report (Demo)',
        route: 'students/report',
        icon: 'SubReport',
      },
      {
        id: '12',
        name: 'Online Admission',
        route: 'students/online-admission',
        icon: 'SubUser',
      },
      {
        id: '13',
        name: 'Student ID Card',
        route: 'students/student-id-card',
        icon: 'SubIdCard',
      },
      {
        id: '14',
        name: 'Students Report List',
        route: 'students/report_list',
        icon: 'SubReport',
      },
      {
        id: '15',
        name: 'All Tutorials Student',
        route: 'students/all-tutorials-student',
        icon: 'SubVideo'
      },
    ],
  },
  // {
  //   id: '3',
  //   name: 'User Attendance',
  //   route: '/user-attendence',
  //   icon: 'PiStudentBold',
  //   subMenu: [
  //     {
  //       id: '1',
  //       name: 'List Create',
  //       route: '/user-attendence',
  //     },
  //     {
  //       id: '2',
  //       name: 'Time Settings',
  //       route: '/user-attendence/time-settings',
  //     },
  //     {
  //       id: '3',
  //       name: 'Message Settings',
  //       route: '/user-attendence/message-settings',
  //     },
  //     {
  //       id: '4',
  //       name: 'Holiday And Leave',
  //       route: '/user-attendence/holiday-and-leave',
  //     },
  //     {
  //       id: '5',
  //       name: 'Reports',
  //       route: '/user-attendence/reports',
  //     },
  //     {
  //       id: '6',
  //       name: 'Absence List',
  //       route: '/user-attendence/absence-list',
  //     },
  //   ]
  // },
  {
    id: '5',
    name: 'Parent Panel',
    route: 'parent-panel',
    icon: 'FaUsers',
    subMenu: [
      {
        id: '1',
        name: 'Class Routine',
        route: 'parent-panel',
        icon: 'SubRoutine',
      },
      {
        id: '2',
        name: 'Class Video',
        route: 'parent-panel/class-video',
        icon: 'SubVideo',
      },
      {
        id: '3',
        name: 'Home Work',
        route: 'parent-panel/home-work',
        icon: 'SubTask',
      },
      {
        id: '4',
        name: 'Home Work Teacher Group',
        route: 'parent-panel/home-work-group',
        icon: 'SubGroup',
      },
      {
        id: '5',
        name: 'Student Complaints',
        route: 'parent-panel/student-complaint',
        icon: 'SubComplaint',
      },
      {
        id: '6',
        name: 'Complaint Box Terms and Conditions',
        route: 'parent-panel/complaint-box-terms-and-conditions',
        icon: 'SubRules',
      },
      {
        id: '7',
        name: 'Online Admission',
        route: '/parent-panel/online-admission',
        icon: 'SubUser',
        testOnly: true,
      },
      {
        id: '8',
        name: 'User Notice',
        route: 'parent-panel/user-notice',
        icon: 'SubNotice',
      },
      {
        id: '9',
        name: 'User Attendance',
        route: 'parent-panel/user-attendance',
        icon: 'SubUser',
      },
      {
        id: '10',
        name: 'All Tutorials Parents',
        route: 'parent-panel/all-tutorials-Parents',
        icon: 'SubVideo',
      },
    ],
  },
  {
    id: "6",
    name: "Teacher Staff",
    route: "teacherinfo",
    icon: "IoIosPeople",
    subMenu: [
      {
        id: "1",
        name: "Designation",
        route: "/teacherinfo/designation",
        icon: "SubUser",
      },
      {
        id: "2",
        name: "Teacher Info",
        route: "teacherinfo",
        subMenu: false,
        icon: 'SubUser',
      },


      {
        id: "3",
        name: "Salary Head Management",
        route: "/teacherinfo/payRole",
        icon: "LuWallet",
        testOnly: true,
      },
      {
        id: "4",
        name: "Salary Structure Management",
        route: "/teacherinfo/payStructure",
        icon: "LuLayers",
        testOnly: true,
      },
      {
        id: "12",
        name: "Salary Increment",
        route: "/teacherinfo/salaryIncrement",
        icon: "LuTrendingUp",
        testOnly: true,
      },
      {
        id: "11",
        name: "Teacher Loan",
        route: "/teacherinfo/teacherLoan",
        icon: "LuWallet",
        testOnly: true,
      },
      {
        id: "5",
        name: "Monthly Salary Generation",
        route: "/teacherinfo/monthlySalary",
        icon: "LuCalculator",
        testOnly: true,
      },
      {
        id: "6",
        name: "Salary Payment Management",
        route: "/teacherinfo/salaryPayment",
        icon: "LuBanknote",
        testOnly: true,
      },
      {
        id: "10",
        name: "Provident Fund",
        route: "/teacherinfo/providentFund",
        icon: "LuPiggyBank",
        testOnly: true,
      },
      {
        id: "7",
        name: "Salary Reports",
        route: "/teacherinfo/salaryReport",
        icon: "FaChartLine",
        testOnly: true,
      },
      {
        id: '9',
        name: 'Teacher ID Card',
        route: 'teacherinfo/teacher-id-card',
        icon: 'SubIdCard',
      },

      {
        id: '8',
        name: 'All Tutorials Teacher',
        route: 'teacherinfo/all-tutorials-teacher',
        icon: 'SubVideo',
      },
    ],
  },
  {
    id: '7',
    name: 'Exam',
    route: '/exam',
    icon: 'PiExam',
    subMenu: [
      // {
      //   id: '1',
      //   name: 'Exam Name',
      //   route: 'exam',
      //   icon: 'SubExam',
      // },
      {
        id: '2',
        name: 'Exam Fee Determine',
        route: 'exam/fee-determine',
        icon: 'SubFee',
      },
      {
        id: '3',
        name: 'Exam Condition',
        route: 'exam/exam-condition',
        icon: 'SubRules',
      },
      // {
      //   id: '5',
      //   name: 'List of Candidates',
      //   route: '/exam/list-of-candidates',
      // },
      {
        id: '4',
        name: 'Exam Student List',
        route: 'exam/exam-student-list',
        icon: 'SubUser',
      },
      {
        id: '5',
        name: 'Exam Group Select',
        route: 'exam/exam-group-create',
        icon: 'SubGroup',
      },
      // {
      //   id: '6',
      //   name: 'Talent Condition',
      //   route: '/exam/talent-condition',
      // },
      {
        id: '6',
        name: 'Admit Card',
        route: 'exam/admit-card',
        icon: 'SubIdCard',
      },
      {
        id: '7',
        name: 'Exam Rules',
        route: 'exam/rules',
        icon: 'SubRules',
      },
      {
        id: '8',
        name: 'Set Exam Room',
        route: 'exam/exam-hallist',
        icon: 'SubBuilding',
      },
      {
        id: '9',
        name: 'Exam Seat plan',
        route: 'exam/exam-setplan',
        icon: 'SubGroup',
      },
      {
        id: '10',
        name: 'Exam Routing Create',
        route: 'exam/routing',
        icon: 'SubRoutine',
      },
      {
        id: '11',
        name: 'Exam Report',
        route: 'exam/report',
        icon: 'SubReport',
      },
      {
        id: '12',
        name: 'All Tutorials Exam',
        route: 'exam/all-tutorials-exam',
        icon: 'SubVideo',
      },
    ],
  },
  {
    id: '8',
    name: 'Result',
    route: 'result',
    icon: 'GiGraduateCap',
    subMenu: [
      {
        id: '1',
        name: 'Teacher Subject Assign',
        route: 'result/teacher_asign_subject',
        icon: 'SubUser',
      },
      {
        id: '2',
        name: 'Result Entry',
        route: 'result',
        icon: 'SubResult',
      },
      {
        id: '7',
        name: 'Result Publish',
        route: 'result/result-publish',
        icon: 'SubResult',
      },
      {
        id: '3',
        name: 'Mark Sheet',
        route: 'result/mark-sheet',
        icon: 'SubForm',
      },
      {
        id: '4',
        name: 'SMS Results Public',
        route: 'result/publication-results-sms',
        icon: 'SubSms',
      },
      {
        id: '5',
        name: 'Admission Form',
        route: 'result/admission_form',
        icon: 'SubForm',
      },
      {
        id: '9',
        name: 'Joint Result Publication',
        route: 'result/joint-result-publish',
        // এই মডিউল চালু থাকলেই মেনুতে দেখায় (SideBar.jsx)
        moduleId: 11,
        icon: 'SubReport',
      },
      {
        id: '6',
        name: 'Result Report',
        route: 'result/result-report',
        icon: 'SubReport',
      },
      {
        id: '8',
        name: 'All Tutorials Result',
        route: 'result/all-tutorials-result',
        icon: 'SubVideo',
      },
    ],
  },
  // {
  //   id: '9',
  //   name: 'Board Exam',
  //   route: '/board-info',
  //   icon: 'UniversityIcon',
  //   // subMenu: [
  //   //   {
  //   //     id: '1',
  //   //     name: 'Madrasah Board Info',
  //   //     route: '/board-info',
  //   //   },
  //   //   {
  //   //     id: '2',
  //   //     name: 'Board Exam Name',
  //   //     route: '/board-info/exam-name',
  //   //   },
  //   //   {
  //   //     id: '3',
  //   //     name: 'Board Name',
  //   //     route: '/board-info/name',
  //   //   },
  //   //   {
  //   //     id: '4',
  //   //     name: 'Board Center Name',
  //   //     route: '/board-info/center-name',
  //   //   },
  //   //   {
  //   //     id: '5',
  //   //     name: 'Markas and Registration Fee Determine',
  //   //     route: '/board-info/maskas-registration-fee-determine',
  //   //   },
  //   // ],
  // },
  //   
  {
    id: '10',
    name: 'Darul Ikama',
    route: '/darul-ikama',
    icon: 'RiSchoolFill',
    subMenu: [
      {
        id: '1',
        name: 'Character Report',
        route: 'darul-ikama',
        icon: 'SubCharacter',
      },
      {
        id: '2',
        name: 'List Of Expelled Students',
        route: 'darul-ikama/list-of-expelled',
        icon: 'SubDelete',
      },
      {
        id: '3',
        name: 'Gate pass and leave',
        route: 'darul-ikama/vacation',
        icon: 'SubGatePass',
      },
      {
        id: '4',
        name: 'Teacher gate pass and leave',
        route: 'darul-ikama/teacher-leave',
        icon: 'SubGatePass',
      },
      {
        id: '5',
        name: 'All Tutorials Darulikama',
        route: 'darul-ikama/all-tutorials-darul-ikama',
        icon: 'SubVideo',
      },

    ],
  },

  // {
  //   id: '11',
  //   name: 'Accounting',
  //   route: 'accounting',
  //   icon: 'FaCalculator',
  //   subMenu: [
  //     {
  //       id: '1',
  //       name: 'Deposit Costs',
  //       route: 'accounting',
  //       icon: 'SubMoney',
  //     },
  //     {
  //       id: '2',
  //       name: 'Deposit Costs Report',
  //       route: 'accounting/income-expense-report',
  //       icon: 'SubReport',
  //     },
  //     {
  //       id: '3',
  //       name: 'Fee Setting',
  //       route: 'accounting/fee-setting',
  //       icon: 'SubSettings',
  //     },
  //     {
  //       id: '4',
  //       name: 'Student Fee Collection',
  //       route: 'accounting/student-fee-collection',
  //       icon: 'SubFee',
  //     },
  //     {
  //       id: '5',
  //       name: 'Dues List',
  //       route: 'accounting/dues-list',
  //       icon: 'SubDues',
  //     },
  //     {
  //       id: '6',
  //       name: 'Monthly Dues',
  //       route: 'accounting/monthly-dues',
  //       icon: 'SubDues',
  //     },
  //     {
  //       id: '7',
  //       name: 'Fee Collection Report',
  //       route: 'accounting/fee-collection-report',
  //       icon: 'SubReport',
  //     },
  //     {
  //       id: '8',
  //       name: 'Balance Transfer',
  //       route: 'accounting/balance-transfer',
  //       icon: 'SubTransfer',
  //     },
  //     {
  //       id: '9',
  //       name: 'Delete Edit Record',
  //       route: 'accounting/delete-edit-record',
  //       icon: 'SubDelete',
  //     },
  //     // {
  //     //   id: '10',
  //     //   name: 'Student Admission',
  //     //   route: '/accounting/student-admission',
  //     // },
  //     {
  //       id: '11',
  //       name: 'All Tutorials Accounting',
  //       route: 'accounting/all-tutorials-accounting',
  //       icon: 'SubVideo',
  //     },
  //   ],
  // },


  // {
  //   id: '18',
  //   name: 'Talimat',
  //   route: '/talimat',
  //   icon: 'IoMdSettings',
  //   subMenu: [
  //     {
  //       id: '1',
  //       name: 'Complaint Box Terms and Conditions',
  //       route: '/talimat',
  //     },
  //   ],
  // },
  {
    id: '12',
    name: 'Payment',
    route: '/payment',
    icon: 'MdOutlinePayment',
    subMenu: [
      {
        id: '1',
        name: 'Pay Now',
        route: 'checkout',
        icon: 'SubPayment',
      },
      {
        id: '2',
        name: 'Payment History',
        route: 'payment-history',
        icon: 'SubReport',
      },
      // {
      //   id: '3',
      //   name: 'Maddrasah Payment Info',
      //   route: '/payment-history/maddrasah-payment-info',
      // },
      {
        id: '4',
        name: 'Online Payment Invoice',
        route: 'payment-history/online-payment-invoice',
        icon: 'SubDocument',
      },
      {
        id: '5',
        name: 'All Tutorials Payment',
        route: 'all-tutorials-payment',
        icon: 'SubVideo',
      },
    ],
  },

  // {
  //   id: "13",
  //   name: "Donation",
  //   route: "/donation",
  //   icon: "FaDonate",
  //   subMenu: [
  //     {
  //       id: "1",
  //       name: "Donor Fee Determination",
  //       route: "/donation",
  //     },
  //     {
  //       id: "2",
  //       name: "Fee Collection",
  //       route: "/donation/fee-collection",
  //     },
  //     {
  //       id: "3",
  //       name: "Donor Report",
  //       route: "/donation/report",
  //     },
  //   ],
  // },
  // {
  //   id: "14",
  //   name: "Library",
  //   route: "/library",
  //   icon: "ImLibrary",
  //   subMenu: [],
  // },
  // {
  //   id: "15",
  //   name: "Others",
  //   route: "/others",
  //   icon: "HiDotsCircleHorizontal",
  //   subMenu: [],
  // },
  {
    id: '18',
    name: 'Device',
    route: '/device',
    icon: 'SubDevice',
    subMenu: [
      {
        id: '1',
        name: 'Attendance Device',
        route: 'device',
        icon: 'SubDevice',
      },
      // {
      //   id: '2',
      //   name: 'Device User',
      //   route: 'device/device-users',
      //   icon: 'SubUser',
      // },
      {
        id: '3',
        name: 'Device Time Settings',
        route: 'device/time-settings',
        icon: 'SubCalendar',
      },
      {
        id: '7',
        name: 'Manual Attendance',
        route: 'device/manual-attendance',
        icon: 'SubCalendar',
      },
      {
        id: '6',
        name: 'Attendance SMS',
        route: 'device/attendance-sms',
        icon: 'SubSms',
      },
      {
        id: '4',
        name: 'Live Attendance',
        route: 'device/live-attendence',
        icon: 'SubReport',
      },
      {
        id: '5',
        name: 'Attendance Report',
        route: 'device/attendence-report',
        icon: 'SubReport',
      },
    ],
  },
  {
    id: '16',
    name: 'Settings',
    route: '/settings',
    icon: 'IoMdSettings',
    subMenu: [
      {
        id: '1',
        name: 'User Roles',
        route: 'settings/add-login-users',
        icon: 'SubRole',
      },

      {
        id: '7',
        name: 'Permission Management',
        route: 'settings/permission-manage',
        icon: 'SubRole',
        testOnly: true,
      },
      // {
      //   id: '6',
      //   name: 'Notice Board',
      //   route: 'notice-board',
      //   icon: 'SubNoticeBoard',
      // },
      {
        id: '2',
        name: 'Settings',
        route: 'settings',
        icon: 'SubSettings',
      },
      {
        id: '3',
        name: 'Website Settings',
        route: 'settings/website-settings',
        icon: 'SubWebsite',
      },
      // {
      //   id: '4',
      //   name: 'Document Settings',
      //   route: 'settings/document-settings',
      //   icon: 'SubDocument',
      // },
      {
        id: '5',
        name: 'All Tutorials setting',
        route: 'settings/all-tutorials-setting',
        icon: 'SubVideo',
      },
    ],
  },
  {
    id: '17',
    name: 'Help',
    route: '/help',
    icon: 'IoMdHelp',
    subMenu: [
      {
        id: '1',
        name: 'Video Tutorial',
        route: 'help/videos',
        icon: 'SubTutorial',
      },
      {
        id: '2',
        name: 'Feedback & Suggestions',
        route: 'help/support-tickets',
        icon: 'SubFeedback',
      },
    ],
  },
];

const forMain = (items) =>
  items
    .filter((item) => !item.testOnly)
    .map((item) => (Array.isArray(item.subMenu) ? { ...item, subMenu: forMain(item.subMenu) } : item));

export const menuData = isTestSite ? allMenu : forMain(allMenu);
