import { isTestSite } from '../../utils/site';
import { permissionsDataList as P } from '../../Data/permissions';

/* testOnly: true দিলে মেনুটা শুধু টেস্ট সাইটে দেখায়, মেইনে নয়।
   মেইনে দিতে চাইলে শুধু testOnly লেখাটা মুছুন, comment করার দরকার নেই।

   কে মেনু দেখবে (Routes.jsx-এর RequirePermission-এও একই জিনিস দিতে হবে):
     permission: P.xxx        এই পারমিশন থাকলে; কয়েকটা হলে [P.a, P.b], যেকোনো একটা থাকলেই হয়
     maxType: 5               PermissionTypeID ৫ বা তার কম (অ্যাডমিন); permission-ও থাকলে দুটোই লাগে
     open: true               সবাই
   কিছুই না লিখলে মেনুটা কাউকে দেখায় না। */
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
        permission: P.academic_year,
        icon: 'SubCalendar',
      },


      {
        id: '2',
        name: 'New User',
        route: 'general-info/users-info',
        permission: P.user_entry,
        icon: 'SubUser',
        testOnly: true,
      },


      {
        id: '3',
        name: 'Month Name',
        route: 'general-info/month-name-list',
        permission: P.month_name,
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
        permission: P.institute_info,
        subMenu: false,
        icon: 'SubBuilding'
      },
      {
        id: '6',
        name: 'RFID Card',
        route: 'general-info/rfid-card',
        maxType: 4,
        subMenu: false,
        icon: 'SubCard'
      },

      {
        id: '7',
        name: 'User Image',
        route: 'general-info/user-image',
        permission: P.user_photo,
        subMenu: false,
        icon: 'SubImage'
      },
      {
        id: '8',
        name: 'Bulk Image',
        route: 'general-info/bulk-image',
        permission: P.user_photo,
        subMenu: false,
        icon: 'SubImage'
      },
      {
        id: '9',
        name: 'SMS',
        route: 'general-info/sms',
        permission: P.sms,
        icon: 'SubMessage'
      },
      {
        id: '10',
        name: 'User Reports',
        route: 'general-info/user-reports',
        permission: P.user_report,
        icon: 'SubReport'
      },
      {
        id: '11',
        name: 'All Tutorials General',
        route: 'general-info/all-tutorials-general',
        open: true,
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
        permission: P.class,
        icon: 'SubBook',
      },
      {
        id: '1',
        name: 'Sub Class',
        route: 'students/class-section',
        permission: [P.class, P.sub_class],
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
        permission: P.student_admission,
        icon: 'SubUser',
      },

      {
        id: '4',
        name: 'Multiple Students Admisison',
        route: 'students/class-change',
        permission: P.class,
        icon: 'SubBook',
        testOnly: true,
      },
      {
        id: '5',
        name: 'Admission Lists',
        route: 'students/admission-lists',
        permission: P.student_admission,
        icon: 'SubUser',
        testOnly: true,
      },


      {
        id: '6',
        name: 'English & Arobi Name',
        route: 'students/english-arobi-name',
        permission: [P.english_name_entry, P.arabic_name_entry],
        icon: 'SubForm',
      },
      {
        id: '7',
        name: 'Book',
        route: 'students/book-list',
        permission: P.kitab_entry,
        icon: 'SubBook',
      },
      {
        id: '8',
        name: 'Group Distribution',
        route: 'students/group-distribution',
        permission: P.student_group_setting,
        icon: 'SubGroup',
      },
      {
        id: '9',
        name: 'Data Export',
        route: 'students/data-export',
        permission: P.student_report,
        icon: 'SubExport',
      },
      {
        id: '10',
        name: 'Certificate of Attestation',
        route: 'students/certificate-of-attestation',
        permission: P.certificate,
        icon: 'SubCertificate',
      },
      {
        id: '11',
        name: 'Students Report (Demo)',
        route: 'students/report',
        permission: P.student_report,
        icon: 'SubReport',
      },
      {
        id: '12',
        name: 'Online Admission',
        route: 'students/online-admission',
        permission: P.student_admission,
        icon: 'SubUser',
      },
      {
        id: '13',
        name: 'Student ID Card',
        route: 'students/student-id-card',
        permission: P.student_id_card,
        icon: 'SubIdCard',
      },
      {
        id: '14',
        name: 'Students Report List',
        route: 'students/report_list',
        permission: P.student_report,
        icon: 'SubReport',
      },
      {
        id: '15',
        name: 'All Tutorials Student',
        route: 'students/all-tutorials-student',
        open: true,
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
        permission: P.class_routine,
        icon: 'SubRoutine',
      },
      {
        id: '2',
        name: 'Class Video',
        route: 'parent-panel/class-video',
        permission: P.class_video,
        icon: 'SubVideo',
      },
      {
        id: '3',
        name: 'Home Work',
        route: 'parent-panel/home-work',
        permission: P.home_work,
        icon: 'SubTask',
      },
      {
        id: '4',
        name: 'Home Work Teacher Group',
        route: 'parent-panel/home-work-group',
        permission: P.home_work,
        icon: 'SubGroup',
      },
      {
        id: '5',
        name: 'Student Complaints',
        route: 'parent-panel/student-complaint',
        permission: P.complaint_box,
        icon: 'SubComplaint',
      },
      {
        id: '6',
        name: 'Complaint Box Terms and Conditions',
        route: 'parent-panel/complaint-box-terms-and-conditions',
        permission: P.complaint_box,
        icon: 'SubRules',
      },
      {
        id: '7',
        name: 'Online Admission',
        route: '/parent-panel/online-admission',
        permission: P.student_admission,
        icon: 'SubUser',
        testOnly: true,
      },
      {
        id: '8',
        name: 'User Notice',
        route: 'parent-panel/user-notice',
        permission: P.notice,
        icon: 'SubNotice',
      },
      {
        id: '9',
        name: 'User Attendance',
        route: 'parent-panel/user-attendance',
        permission: P.student_attendance,
        icon: 'SubUser',
      },
      {
        id: '10',
        name: 'All Tutorials Parents',
        route: 'parent-panel/all-tutorials-Parents',
        open: true,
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
        permission: P.teacher_designation,
        icon: "SubUser",
      },
      {
        id: "2",
        name: "Teacher Info",
        route: "teacherinfo",
        permission: P.teacher_info,
        subMenu: false,
        icon: 'SubUser',
      },


      {
        id: "3",
        name: "Salary Head Management",
        route: "/teacherinfo/payRole",
        permission: P.teacher_payroll_heading,
        icon: "LuWallet",
        testOnly: true,
      },
      {
        id: "4",
        name: "Salary Structure Management",
        route: "/teacherinfo/payStructure",
        permission: P.salary_setup,
        icon: "LuLayers",
        testOnly: true,
      },
      {
        id: "12",
        name: "Salary Increment",
        route: "/teacherinfo/salaryIncrement",
        permission: P.salary_setup,
        icon: "LuTrendingUp",
        testOnly: true,
      },
      {
        id: "11",
        name: "Teacher Loan",
        route: "/teacherinfo/teacherLoan",
        permission: P.teacher_loan,
        icon: "LuWallet",
        testOnly: true,
      },
      {
        id: "5",
        name: "Monthly Salary Generation",
        route: "/teacherinfo/monthlySalary",
        permission: P.teacher_payroll,
        icon: "LuCalculator",
        testOnly: true,
      },
      {
        id: "6",
        name: "Salary Payment Management",
        route: "/teacherinfo/salaryPayment",
        permission: P.teacher_salary,
        icon: "LuBanknote",
        testOnly: true,
      },
      {
        id: "10",
        name: "Provident Fund",
        route: "/teacherinfo/providentFund",
        permission: P.provident_fund,
        icon: "LuPiggyBank",
        testOnly: true,
      },
      {
        id: "7",
        name: "Salary Reports",
        route: "/teacherinfo/salaryReport",
        permission: P.teacher_report,
        icon: "FaChartLine",
        testOnly: true,
      },
      {
        id: '9',
        name: 'Teacher ID Card',
        route: 'teacherinfo/teacher-id-card',
        maxType: 5, permission: P.teacher_id_card,
        icon: 'SubIdCard',
      },

      {
        id: '8',
        name: 'All Tutorials Teacher',
        route: 'teacherinfo/all-tutorials-teacher',
        open: true,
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
        permission: P.exam_fee_setting,
        icon: 'SubFee',
      },
      {
        id: '3',
        name: 'Exam Condition',
        route: 'exam/exam-condition',
        permission: P.exam_condition,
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
        permission: P.exam_list_generation,
        icon: 'SubUser',
      },
      {
        id: '5',
        name: 'Exam Group Select',
        route: 'exam/exam-group-create',
        permission: P.exam_group_create,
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
        permission: P.admit_card,
        icon: 'SubIdCard',
      },
      {
        id: '7',
        name: 'Exam Rules',
        route: 'exam/rules',
        permission: P.exam_rules,
        icon: 'SubRules',
      },
      {
        id: '8',
        name: 'Set Exam Room',
        route: 'exam/exam-hallist',
        permission: P.exam_hall,
        icon: 'SubBuilding',
      },
      {
        id: '9',
        name: 'Exam Seat plan',
        route: 'exam/exam-setplan',
        permission: P.exam_hall,
        icon: 'SubGroup',
      },
      {
        id: '10',
        name: 'Exam Routing Create',
        route: 'exam/routing',
        permission: P.exam_routine,
        icon: 'SubRoutine',
      },
      {
        id: '11',
        name: 'Exam Report',
        route: 'exam/report',
        permission: P.exam_report,
        icon: 'SubReport',
      },
      {
        id: '12',
        name: 'All Tutorials Exam',
        route: 'exam/all-tutorials-exam',
        open: true,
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
        permission: P.result_teacher_subject_asign,
        icon: 'SubUser',
      },
      {
        id: '2',
        name: 'Result Entry',
        route: 'result',
        permission: P.result_entry,
        icon: 'SubResult',
      },
      {
        id: '7',
        name: 'Result Publish',
        route: 'result/result-publish',
        permission: P.result_entry,
        icon: 'SubResult',
      },
      {
        id: '3',
        name: 'Mark Sheet',
        route: 'result/mark-sheet',
        permission: P.marksheet,
        icon: 'SubForm',
      },
      {
        id: '4',
        name: 'SMS Results Public',
        route: 'result/publication-results-sms',
        permission: P.sms_result_publish,
        icon: 'SubSms',
      },
      {
        id: '5',
        name: 'Admission Form',
        route: 'result/admission_form',
        permission: P.result_report,
        icon: 'SubForm',
      },
      {
        id: '9',
        name: 'Joint Result Publication',
        route: 'result/joint-result-publish',
        permission: P.joint_result,
        // এই মডিউল চালু থাকলেই মেনুতে দেখায় (SideBar.jsx)
        moduleId: 11,
        icon: 'SubReport',
      },
      {
        id: '6',
        name: 'Result Report',
        route: 'result/result-report',
        permission: P.result_report,
        icon: 'SubReport',
      },
      {
        id: '8',
        name: 'All Tutorials Result',
        route: 'result/all-tutorials-result',
        open: true,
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
        permission: [P.character_certificate, P.student_report],
        icon: 'SubCharacter',
      },
      {
        id: '2',
        name: 'List Of Expelled Students',
        route: 'darul-ikama/list-of-expelled',
        permission: P.gate_pass_leave,
        icon: 'SubDelete',
      },
      {
        id: '3',
        name: 'Gate pass and leave',
        route: 'darul-ikama/vacation',
        permission: P.gate_pass_leave,
        icon: 'SubGatePass',
      },
      {
        id: '4',
        name: 'Teacher gate pass and leave',
        route: 'darul-ikama/teacher-leave',
        open: true,
        icon: 'SubGatePass',
      },
      {
        id: '5',
        name: 'All Tutorials Darulikama',
        route: 'darul-ikama/all-tutorials-darul-ikama',
        open: true,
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
        open: true,
        icon: 'SubPayment',
      },
      {
        id: '2',
        name: 'Payment History',
        route: 'payment-history',
        open: true,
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
        open: true,
        icon: 'SubDocument',
      },
      {
        id: '5',
        name: 'All Tutorials Payment',
        route: 'payment-history/all-tutorials-payment',
        open: true,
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
        permission: P.attendance_device,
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
        permission: P.attendance_device,
        icon: 'SubCalendar',
      },
      {
        id: '7',
        name: 'Manual Attendance',
        route: 'device/manual-attendance',
        permission: [P.student_attendance, P.teacher_attendance],
        icon: 'SubCalendar',
      },
      {
        id: '6',
        name: 'Attendance SMS',
        route: 'device/attendance-sms',
        permission: P.attendance_device,
        icon: 'SubSms',
      },
      {
        id: '4',
        name: 'Live Attendance',
        route: 'device/live-attendence',
        permission: P.attendance_report,
        icon: 'SubReport',
      },
      {
        id: '5',
        name: 'Attendance Report',
        route: 'device/attendence-report',
        permission: P.attendance_report,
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
        maxType: 5,
        icon: 'SubRole',
      },

      {
        id: '7',
        name: 'Permission Management',
        route: 'settings/permission-manage',
        maxType: 5,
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
        permission: P.settings,
        icon: 'SubSettings',
      },
      {
        id: '3',
        name: 'Website Settings',
        route: 'settings/website-settings',
        permission: P.website_settings,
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
        open: true,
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
        open: true,
        icon: 'SubTutorial',
      },
      {
        id: '2',
        name: 'Feedback & Suggestions',
        route: 'help/support-tickets',
        open: true,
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
