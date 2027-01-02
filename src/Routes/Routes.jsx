// Routes.jsx
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { permissionsDataList } from '../Data/permissions';
import PublicLayout from '../layout/PublicLayout';
import AdmissionRegistration from '../pages/AdmissionRegistration';
import NotFound from '../pages/NotFound';
import Query from '../pages/Query';
import OnlineAdmission from '../pages/public/OnlineAdmission';
import Result from '../pages/public/Result';
import ResultRequest from '../pages/public/ResultRequest';
import StudentAdmissionForm from '../pages/public/studentAddmitionForm';
import PrivateRoute from './PrivateRoute';
import About from '../pages/public/About';
import Gallery from '../pages/public/Gallery';

// Public Pages
const LandingPage = lazy(() => import('../pages/LandingPage/Home'));
const AboutUs = lazy(() => import('../pages/LandingPage/AboutUs'));
const DetailsPage = lazy(() => import('../pages/LandingPage/DetailsPage'));
const ManagementTeam = lazy(() => import('../pages/LandingPage/ManagementTeam'));
const PhotoGallery = lazy(() => import('../pages/LandingPage/PhotoGallery'));
const ContactUs = lazy(() => import('../pages/LandingPage/ContactUs'));
// const PrivacyPolicy = lazy(() => import('../pages/LandingPage/PrivacyPolicy'));
const Login = lazy(() => import('../pages/Login'));


// Layout
import MainLayout from '../layout/LandingPageLayout/MainLayout'
import DefaultLayout from '../layout/DefaultLayout';

// Private Pages
import PaymentModal from '../components/Modals/PaymentModal';
import StudentVacationListTable from '../components/Tables/StudentVacationListTable';
import UserPanel from '../layout/UserPanel';
import AddLoginUsers from '../pages/AddLoginUsers';
import PermissionManage from '../pages/PermissionManage/PermissionManage';
import TeacherIdCard from '../pages/TeacherIdCard/TeacherIdCard';
import AddStudent from '../pages/AddStudent';
import AddTeacher from '../pages/AddTeacher';
import AllMaddrasahPaymentInfo from '../pages/AllMaddrasahPaymentInfo';
import AllMadrasah from '../pages/AllMadrasah';
import BalanceTransfer from '../pages/BalanceTransfer';
import Book from '../pages/Book';
import BulkImage from '../pages/BulkImage';
import CellfinPaymentConfirm from '../pages/CellfinPaymentConfirm';
import CertificateAttesation from '../pages/CertificateAttesation';
import CharacterReport from '../pages/CharacterReport';
import ListOfExpelledStudents from '../pages/ListOfExpelledStudents';
import Class from '../pages/Class';
import ClassSectionManager from '../pages/ClassSectionManager';
import ClassVideo from '../pages/ClassVideo';
import ComplaintBoxTermsAndConditions from '../pages/ComplaintBoxTermsAndConditions';
import DataExport from '../pages/DataExport';
import DeleteEditRecord from '../pages/DeleteEditRecord';
import DepositCosts from '../pages/DepositCosts';
import DepositCostsReport from '../pages/DepositCostsReport';
import AddDesignation from '../pages/Designations';
import DoesList from '../pages/DoesList';
import DonationReport from '../pages/DonationReport';
import DonorFeeDetermination from '../pages/DonorFeeDetermination';
import EnglisArobihName from '../pages/EnglisArobihName';
import Exam from '../pages/Exam';
import ExamAdmitCard from '../pages/ExamAdmitCard';
import ExamCondition from '../pages/ExamCondition';
import ExamFeeDetermine from '../pages/ExamFeeDetermine';
// import ExamReport from '../pages/ExamReport';
import ExamReportList from '../pages/ExamReportList';
import ExamRouting from '../pages/ExamRouting';
import ExamRules from '../pages/ExamRules';
import FeeCollection from '../pages/FeeCollection';
import FeeCollectionReport from '../pages/FeeCollectionReport';
import FeeSetting from '../pages/FeeSetting';
import GroupDistribution from '../pages/GroupDistribution';
import HomWork from '../pages/HomWork';
import Home from '../pages/Home';
import InstitutionInfo from '../pages/InstitutionInfo';
import MonthListTable from '../pages/MonthListTable';
import MonthlyDues from '../pages/MonthlyDues';
import OnlineAdmissionForUserPanel from '../pages/OnlineAdmissionForUserPanel';
import OnlineAdmissionTable from '../pages/OnlineAdmissionTable';
import OnlinePaymentInvoice from '../pages/OnlinePaymentInvoice';
import PayRole from '../pages/PayRole';
import PayRoleName from '../pages/PayRoleName';
import PaymentConfirm from '../pages/PaymentConfirm';
import PaymentHistory from '../pages/PaymentHistory';
import ResultEntryAndUpdate from '../pages/ResultEntryAndUpdate';
import PointBasedResultEntry from '../pages/PointBasedResultEntry';
import TeacherSubjectsInfo from '../pages/TeacherSubjectsInfo';
import PageNotFound from '../components/PageNotFound';
import QueryManage from '../pages/QueryManage';
import QueryThree from '../pages/QueryThree';
import QueryTwo from '../pages/QueryTwo';
import RFIDCard from '../pages/RFIDCard';
import Report from '../pages/Report';
import ResultReport from '../pages/ResultReport';
import SMS from '../pages/SMS';
import Section from '../pages/Section';
import Session from '../pages/Session';
import Settings from '../pages/Settings';
import StateMent from '../pages/StateMent';
import StudentClassRoutine from '../pages/StudentClassRoutine';
import StudentClassRoutineTimeSlots from '../pages/StudentClassRoutineTimeSlots';
import StudentComplaint from '../pages/StudentComplaint';
// import StudentGroupCreate from '../pages/StudentGroupCreate';
import ExamStudentGroupCreate from '../pages/ExamStudentGroupCreate';
import ExamStudentList from '../pages/ExamStudentList';
import StudentIdCardGenerate from '../pages/StudentIdCardGenerate';
import StudentIdCardPrint from '../pages/StudentIdCardPrint';
import StudentsFeeCollection from '../pages/StudentsFeeCollection';
import StudentsReport from '../pages/StudentsReport';
import StudentsReportList from '../pages/StudentsReportList';
// import TalentCondition from '../pages/TalentCondition';
import User from '../pages/User';
import UserHistory from '../pages/UserHistory';
import UserImage from '../pages/UserImage';
import UserReports from '../pages/UserReports';
import YoutubeTutorials from '../pages/YoutubeTutorials';
import ClassResult from '../pages/public/ClassResult';
import ClassResultForm from '../pages/public/ClassResultForm';
import MadrashaHomePage from '../pages/public/MadrashaHomePage';
import MaritListForm from '../pages/public/MaritListForm';
import MaritListResult from '../pages/public/MaritListResult';
import ClassRoutine from '../pages/userpanel/ClassRoutine';
import Dashboard from '../pages/userpanel/Dashboard';
import ExamRoutine from '../pages/userpanel/ExamRoutine';
import HomeWorkHistoryUserPanel from '../pages/userpanel/HomeWorkHistoryUserPanel';
import HomeWorkUserPanel from '../pages/userpanel/HomeWorkUserPanel';
import InstitutionInfoUserPanel from '../pages/userpanel/InstitutionInfoUserPanel';
import OnlineAdmissionStudent from '../pages/userpanel/OnlineAdmissionStudent';
import OnlinePaymentInvoiceDownload from '../pages/userpanel/OnlinePaymentInvoiceDownload';
import Reports from '../pages/userpanel/Reports';
import ReportsList from '../pages/userpanel/ReportsList';
import StudentFeeUserPanel from '../pages/userpanel/StudentFeeUserPanel';
import StudentPaymentHistory from '../pages/userpanel/StudentPaymentHistory';
import StudentPaymentHistoryDetails from '../pages/userpanel/StudentPaymentHistoryDetails';
import StudentReports from '../pages/userpanel/StudentReports';
import StudentResults from '../pages/userpanel/StudentResults';
import StudentResultsView from '../pages/userpanel/StudentResultsView';
import SubjectHistoryUserPanel from '../pages/userpanel/SubjectHistoryUserPanel';
import UserForgetPassword from '../pages/userpanel/UserForgetPassword';
import UserLogin from '../pages/userpanel/UserLogin';
import UserProfile from '../pages/userpanel/UserProfile';
import UserRegistration from '../pages/userpanel/UserRegistration';
import VideoTutorialLink from '../pages/userpanel/VideoTutorialLink';
import WebsiteSettings from '../pages/userpanel/WebsiteSettings';
import NoticeBoard from '../pages/userpanel/NoticeBoard';
import PaymentCancel from '../pages/userpanel/payment/PaymentCancel';
import PaymentFail from '../pages/userpanel/payment/PaymentFail';
import OwenGuide from './OwenGuide';
import PaymentRouteGuard from './PaymentRouteGuard';
import { RequirePermission } from './RequirePermission';
import StudentAdmissionMessage from '../pages/StudentAdmissionMessage';
import UserNotice from '../pages/UserNotice';
import ForgetPassword from '../pages/ForgetPassword';
import UserPanelNotice from '../pages/userpanel/UserPanelNotice';
import SupportTicket from '../pages/SupportTicket';
import SupportTicketCreate from '../pages/SupportTicketCreate';
import SupportTicketView from '../pages/SupportTicketView';
import AdmissionForm from '../pages/AdmissionForm';
import StudentAdmissionMessageCreate from '../pages/StudentAdmissionMessageCreate';
import ResultLayout from '../pages/public/ResultLayout';
import Video from '../pages/public/Video';
import Donation from '../pages/public/Donation';
import OnlineDonationInvoice from '../view/payment/payment-history/OnlineDonationInvoice';
import DonationHomePage from '../pages/frontsite/DonationHomePage';
import HomePage from '../pages/HomePage';
import ExamHallEdit from '../pages/ExamHallEdit';
import ExamHallSetup from '../pages/ExamHallSetup';
import ExamHallList from '../pages/ExamHallList';
import ExamSitPlan from '../pages/ExamSitPlan';
import CreateExamSitPlan from '../pages/CreateExamSitPlan';
import UserAttendance from '../pages/UserAttendance';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import CreateAttendenceList from '../pages/CreateAttendenceList';
import AttendenceTimeSetting from '../pages/AttendenceTimeSetting';
import AttendenceHolidayAndLeave from '../pages/AttendenceHolidayAndLeave';
import AttendenceHolidayAndLeaveEntry from '../pages/AttendenceHolidayAndLeaveEntry';
import AttendenceEntry from '../pages/AttendenceEntry';
import HomWorkGroup from '../pages/HomWorkGroup';
import DocumentSettings from '../pages/userpanel/DocumentSettings';
import SMSPaymentConfirm from '../pages/SMSPaymentConfirm';
import ResultPublish from '../pages/ResultPublish';

//! YouTube Tutorial:
import AllTutorialsExam from '../pages/TutorialVideo/AllTutorialsExam';
import AllTutorialsGeneral from '../pages/TutorialVideo/AllTutorialsGeneral';
import AllTutorialsStudent from '../pages/TutorialVideo/AllTutorialsStudent';
import AllTutorialsParents from '../pages/TutorialVideo/AllTutorialsParents';
import AllTutorialsTeacher from '../pages/TutorialVideo/AllTutorialsTeacher';
import AllTutorialsDarulkama from '../pages/TutorialVideo/AllTutorialsDarulkama';
import AllTutorialsAccounting from '../pages/TutorialVideo/AllTutorialsAccounting';
import AllTutorialsPayment from '../pages/TutorialVideo/AllTutorialsPayment';
import AllTutorialsSetting from '../pages/TutorialVideo/AllTutorialsSetting';
import AllTutorialsResult from '../pages/TutorialVideo/AllTutorialsResult';

// AdminRoutes
import AdminRoutes from "../Admin/routes/AdminRoutes";
import TeacherInfo from '../components/Tables/TeacherInfo';
import DashboardDesignNew from '../components/DashboardDesignNew';
import TeacherSubjectsAsignPage from '../pages/TeacherSubjectsAsignPage';
import MarkSheet from '../pages/MarkSheet';
import TypeOfVacation from '../pages/TypeOfVacation';
import PublicationOfResultsViaSMS from '../pages/PublicationOfResultsViaSMS';
import ExamRoutingList from '../pages/ExamRoutingList';
import ExamRoutingCreate from '../pages/ExamRoutingCreate';
import ExamRoutineEdit from '../pages/ExamRoutineEdit';
import ExamAllClassRoutine from '../pages/ExamAllClassRoutine';
import StudentInfo from '../components/Tables/StudentInfo';
import ModuleLists from '../pages/ModuleLists';
import ModulePaymentConfirm from '../pages/ModulePaymentConfirm';
import VoiceSMS from '../pages/VoiceSMS';
import JointResultEntry from '../pages/JointResultEntry';
import JointResultList from '../pages/JointResultList';
import AdmissionLists from '../components/Tables/AdmissionLists';
import { SalaryStructurePage } from '../pages/teacher/SalaryStructurePage';
import { SalaryHeadsPage } from '../pages/teacher/SalaryHeadPage';
import { GenerateSalaryPage } from '../pages/teacher/GenerateSalaryPage';
import { PaymentsPage } from '../pages/teacher/PaymentsPage';
import { ProvidentFundPage } from '../pages/teacher/ProvidentFundPage';
import { TeacherLoanPage } from '../pages/teacher/TeacherLoanPage';
import { TeacherLeavePage } from '../pages/teacher/TeacherLeavePage';
import { SalaryIncrementPage } from '../pages/teacher/SalaryIncrementPage';
import { ReportsPage } from '../pages/teacher/ReportsPage';
import LiveAttendence from '../pages/LiveAttendence';
import AttendenceReport from '../pages/AttendenceReport';
import DeviceTimeSettings from '../pages/DeviceTimeSettings';
import AttendanceSmsSettings from '../pages/AttendanceSmsSettings';
import ManualAttendance from '../pages/ManualAttendance';
import AttendanceDevices from '../pages/AttendanceDevices';
import ModuleGate from '../components/modules/ModuleGate';
import StudentClassChange from '../pages/StudentClassChange';
import MultipleStudentAdmissions from '../pages/StudentClassChange';
import CertificateManager from '../pages/CertificateInfo/CertificateManager';

const Router = createBrowserRouter([
  {
    path: '/forget_password',
    element: <ForgetPassword />,
  },

  // {
  //   path: '/',
  //   element: <Login />,
  // },

  {
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/about-us',
        element: <AboutUs />,
      },
      {
        path: '/details',
        element: <DetailsPage />,
      },
      {
        path: '/management-team',
        element: <ManagementTeam />,
      },
      {
        path: '/photo-gallery',
        element: <PhotoGallery />,
      },
      {
        path: '/contact-us',
        element: <ContactUs />,
      },
    ],
  },

  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/privacy-policy',
    element: <PrivacyPolicy />,
  },
  {
    path: 'dashboard',
    // path: '/',
    element: <PrivateRoute />,
    children: [
      {
        element: <DefaultLayout />,
        children: [
          {
            index: true,
            // element: <Home />,
            element: <DashboardDesignNew />,
          },
          {
            path: 'module-lists',
            element: <ModuleLists />,
          },
          {
            path: 'module-payment/:invoiceNumber',
            element: <ModulePaymentConfirm />,
          },
          {
            path: 'general-info',
            children: [
              {
                path: 'users-info',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.user_entry}
                  >
                    <User pageTitle="User Information" />
                  </RequirePermission>
                ),
              },
              {
                path: 'user-history',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.user_role}
                  >
                    <UserHistory pageTitle="Student History" />
                  </RequirePermission>
                ),
              },
              {
                path: 'user-reports',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.user_report}
                  >
                    <UserReports pageTitle="User Reports" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'user-reports',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.user_report}
              //     >
              //       <UserReports pageTitle="User Reports" />
              //     </RequirePermission>
              //   ),
              // },



              // {
              //   path: 'all-madrasah',
              //   element: (
              //     <OwenGuide>
              //       <AllMadrasah pageTitle="All Madrasah" />
              //     </OwenGuide>
              //   ),
              // },
              {
                path: 'rfid-card',
                element: (
                  <OwenGuide>
                    <RFIDCard pageTitle="All Madrasah" />
                  </OwenGuide>
                ),
              },
              {
                path: 'sms',
                element: (
                  <RequirePermission permissionId={permissionsDataList.sms}>
                    <SMS pageTitle="SMS" />
                  </RequirePermission>
                ),
              },
              {
                path: 'voice-sms',
                element: (
                  <RequirePermission permissionId={permissionsDataList.sms}>
                    <VoiceSMS pageTitle="VoiceSMS" />
                  </RequirePermission>
                ),
              },
              {
                path: 'institution-info',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.institute_info}
                  >
                    <InstitutionInfo />
                  </RequirePermission>
                ),
              },
              {
                path: 'month-name-list',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.month_name}
                  >
                    <MonthListTable />
                  </RequirePermission>
                ),
              },
              {
                path: 'user-image',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.user_photo}
                  >
                    <UserImage />
                  </RequirePermission>
                ),
              },
              {
                path: 'sessions',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.academic_year}
                  >
                    <Session pageTitle="Session" />
                  </RequirePermission>
                ),
              },
              {
                path: 'bulk-image',
                element: (
                  <RequirePermission permissionId={permissionsDataList.user_photo}>
                    <BulkImage />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-general',
                element: (
                  <AllTutorialsGeneral pageTitle="All Tutorials General" />
                ),
              },
            ],
          },
          {
            path: 'students',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_admission}
                  >
                    {/* <AddStudent pageTitle="Add Student" /> */}
                    <StudentInfo pageTitle="Add Student" />
                  </RequirePermission>
                ),
              },

              {
                path: 'Class',
                element: (
                  <RequirePermission permissionId={permissionsDataList.class}>
                    <Class pageTitle="Class" />
                  </RequirePermission>
                ),
              },
              {
                // মেইন ক্লাস + সেকশন এক পাতায় (ড্র্যাগ-ড্রপ ক্রম)
                path: 'class-section',
                element: (
                  <RequirePermission permissionId={[permissionsDataList.class, permissionsDataList.sub_class]}>
                    <ClassSectionManager pageTitle="Class & Sub Class List" />
                  </RequirePermission>
                ),
              },
              {
                path: 'class-change',
                element: (
                  <RequirePermission permissionId={permissionsDataList.class}>
                    <MultipleStudentAdmissions pageTitle="Class" />
                  </RequirePermission>
                ),
              },
              {
                path: 'admission-lists',
                element: (
                  <RequirePermission permissionId={permissionsDataList.student_admission}>
                    <AdmissionLists pageTitle="Admission Lists" />
                  </RequirePermission>
                ),
              },
              {
                path: 'section',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.sub_class}
                  >
                    <Section pageTitle="Section" />
                  </RequirePermission>
                ),
              },
              {
                path: 'english-arobi-name',
                element: (
                  <RequirePermission permissionId={[permissionsDataList.english_name_entry, permissionsDataList.arabic_name_entry]}>
                    <EnglisArobihName pageTitle="English Arobi Name" />
                  </RequirePermission>
                ),
              },
              {
                path: 'book-list',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.kitab_entry}
                  >
                    <Book pageTitle="Book" />
                  </RequirePermission>
                ),
              },
              {
                path: 'group-distribution',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_group_setting}
                  >
                    <GroupDistribution pageTitle="Students Group Set" />
                  </RequirePermission>
                ),
              },
              {
                path: 'data-export',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_report}
                  >
                    <DataExport pageTitle="Data Export" />
                  </RequirePermission>
                ),
              },

              {
                path: 'certificate-of-attestation',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.certificate}
                  >
                    <CertificateManager pageTitle="Certificate of Attestation" />
                    {/* <CertificateAttesation pageTitle="Certificate of Attestation" /> */}
                  </RequirePermission>
                ),
              },
              {
                path: 'report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_report}
                  >
                    <StudentsReport pageTitle="Students Report" />
                  </RequirePermission>
                ),
              },

              {
                path: 'report_list',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_report}
                  >
                    <StudentsReportList pageTitle="Students Report List" />
                  </RequirePermission>
                ),
              },

              {
                path: 'online-admission',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_admission}
                  >
                    <OnlineAdmissionTable pageTitle="Online Admission List" />
                  </RequirePermission>
                ),
              },
              {
                path: 'student-id-card',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_id_card}
                  >
                    <StudentIdCardPrint pageTitle="Student Id Card" />
                  </RequirePermission>
                ),
              },
              {
                path: 'student-id-card-print',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.student_id_card}
                  >
                    <StudentIdCardGenerate pageTitle="Student Id Card Print" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-student',
                element: (
                  <AllTutorialsStudent pageTitle="All Tutorials Student" />
                ),
              },
            ],
          },
          {
            path: 'user-attendence',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <CreateAttendenceList pageTitle="Employee" />
                  </RequirePermission>
                ),
              },
              {
                path: 'time-settings',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <AttendenceTimeSetting pageTitle="Time Settings" />
                  </RequirePermission>
                ),
              },
              {
                path: 'attendance-entry',
                element: (
                  <RequirePermission permissionId={[permissionsDataList.student_attendance, permissionsDataList.teacher_attendance]}>
                    <AttendenceHolidayAndLeaveEntry pageTitle="Time Settings" />
                  </RequirePermission>
                ),
              },
              {
                path: 'message-settings',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <ClassVideo pageTitle="Message Settings" />
                  </RequirePermission>
                ),
              },
              {
                path: 'holiday-and-leave',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <AttendenceHolidayAndLeave pageTitle="Holiday And Leave" />
                  // <AttendenceHolidayAndLeaveEntry pageTitle="Holiday And Leave" />
                  </RequirePermission>
                ),
              },
              {
                path: 'shift-attendance-entry',
                element: (
                  <RequirePermission permissionId={[permissionsDataList.student_attendance, permissionsDataList.teacher_attendance]}>
                    <AttendenceEntry pageTitle="Attendance Entry" />
                  </RequirePermission>
                ),
              },
              {
                path: 'reports',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_report}>
                    <UserAttendance pageTitle="Reports" />
                  </RequirePermission>
                ),
              },
              {
                path: 'absence-list',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_report}>
                    <HomWork pageTitle="Absence List" />
                  </RequirePermission>
                ),
              }
            ],
          },
          {
            path: 'parent-panel',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.class_routine}>
                    <StudentClassRoutine pageTitle="Employee" />
                  </RequirePermission>
                ),
              },
              {
                path: 'time-slots',
                element: (
                  <RequirePermission permissionId={permissionsDataList.class_routine}>
                    <StudentClassRoutineTimeSlots pageTitle="Class Video" />
                  </RequirePermission>
                ),
              },
              {
                path: 'class-video',
                element: (
                  <RequirePermission permissionId={permissionsDataList.class_video}>
                    <ClassVideo pageTitle="Class Video" />
                  </RequirePermission>
                ),
              },
              {
                path: 'user-notice',
                element: (
                  <RequirePermission permissionId={permissionsDataList.notice}>
                    <UserNotice pageTitle="User Notice" />
                  </RequirePermission>
                ),
              },
              {
                path: 'user-attendance',
                element: (
                  <RequirePermission permissionId={permissionsDataList.student_attendance}>
                    <UserAttendance pageTitle="User Notice" />
                  </RequirePermission>
                ),
              },
              {
                path: 'home-work',
                element: (
                  <RequirePermission permissionId={permissionsDataList.home_work}>
                    <HomWork pageTitle="Home Work" />
                  </RequirePermission>
                ),
              },
              {
                path: 'home-work-group',
                element: (
                  <RequirePermission permissionId={permissionsDataList.home_work}>
                    <HomWorkGroup pageTitle="Home Work" />
                  </RequirePermission>
                ),
              },
              {
                path: 'student-complaint',
                element: (
                  <RequirePermission permissionId={permissionsDataList.complaint_box}>
                    <StudentComplaint pageTitle="Student Complaints" />
                  </RequirePermission>
                ),
              },
              {
                path: 'complaint-box-terms-and-conditions',
                element: (
                  <RequirePermission permissionId={permissionsDataList.complaint_box}>
                    <ComplaintBoxTermsAndConditions pageTitle="Complaint Box Terms and Conditions" />
                  </RequirePermission>
                ),
              },
              {
                path: 'online-admission-message',
                element: (
                  <RequirePermission permissionId={permissionsDataList.student_admission}>
                    <StudentAdmissionMessage pageTitle="Online Admission Message" />
                  </RequirePermission>
                ),
              },

              {
                path: 'online-admission',
                element: (
                  <RequirePermission permissionId={permissionsDataList.student_admission}>
                    <OnlineAdmissionForUserPanel pageTitle="Online Admission" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-Parents',
                element: (
                  <AllTutorialsParents pageTitle="All Tutorials Parents" />
                ),
              },
            ],
          },
          {
            path: 'teacherinfo',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.teacher_info}
                  >
                    <TeacherInfo pageTitle="Employee" />
                    {/* <AddTeacher pageTitle="Employee" /> */}
                  </RequirePermission>
                ),
              },
              {
                path: 'payRole',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_payroll_heading}>
                    <SalaryHeadsPage pageTitle="Pay Role" />
                  </RequirePermission>
                ),
              },
              {
                path: 'payStructure',
                element: (
                  <RequirePermission permissionId={permissionsDataList.salary_setup}>
                    <SalaryStructurePage pageTitle="Pay Role" />
                  </RequirePermission>
                ),
              },
              {
                path: 'monthlySalary',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_payroll}>
                    <GenerateSalaryPage pageTitle="Pay Role" />
                  </RequirePermission>
                ),
              },
              {
                path: 'salaryPayment',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_salary}>
                    <PaymentsPage pageTitle="Pay Role" />
                  </RequirePermission>
                ),
              },
              {
                path: 'providentFund',
                element: (
                  <RequirePermission permissionId={permissionsDataList.provident_fund}>
                    <ProvidentFundPage />
                  </RequirePermission>
                ),
              },
              {
                path: 'teacherLoan',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_loan}>
                    <TeacherLoanPage />
                  </RequirePermission>
                ),
              },
              {
                path: 'salaryIncrement',
                element: (
                  <RequirePermission permissionId={permissionsDataList.salary_setup}>
                    <SalaryIncrementPage />
                  </RequirePermission>
                ),
              },
              {
                path: 'salaryReport',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_report}>
                    <ReportsPage pageTitle="Pay Role" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'payRole',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.teacher_payroll}
              //     >
              //       <PayRole pageTitle="Pay Role" />
              //     </RequirePermission>
              //   ),
              // },
              {
                path: 'pRName',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.teacher_payroll_name}
                  >
                    <PayRoleName pageTitle="Pay Role Name" />
                  </RequirePermission>
                ),
              },
              {
                path: 'report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.teacher_report}
                  >
                    <Report pageTitle="Reports" />
                  </RequirePermission>
                ),
              },
              {
                path: 'designation',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.teacher_designation}
                  >
                    <AddDesignation pageTitle="Designation List" />
                  </RequirePermission>
                ),
              },
              {
                // শুধু অ্যাডমিন: পাতা নিজেও যাচাই করে, backend-ও (১-৫ নং ধরন)
                path: 'teacher-id-card',
                element: (
                  <RequirePermission permissionId={permissionsDataList.teacher_id_card} maxType={5}>
                    <TeacherIdCard pageTitle="Teacher ID Card" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-teacher',
                element: (
                  <AllTutorialsTeacher pageTitle="All Tutorials Teacher" />
                ),
              },
            ],
          },
          {
            path: 'exam',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_name}
                  >
                    <Exam pageTitle="Exam" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-student-list',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_list_generation}
                  >
                    <ExamStudentList pageTitle="Exam Student List" />
                  </RequirePermission>
                ),
              },
              {
                path: 'fee-determine',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_fee_setting}
                  >
                    <ExamFeeDetermine pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-hallist',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_hall}>
                    <ExamHallList pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-hallsetup',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_hall}>
                    <ExamHallSetup pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-halledit/:hallId',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_hall}>
                    <ExamHallEdit pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-setplan',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_hall}>
                    <ExamSitPlan pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'create_examshift/:sessionId/:examId',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_hall}>
                    <CreateExamSitPlan pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              {
                path: 'fund-test',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_fee_setting}
                  >
                    <DonationHomePage pageTitle="Exam Fee Determine" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'exam-condition',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.exam_condition}
              //     >
              //       <ExamCondition pageTitle="Exam Condition"  />
              //     </RequirePermission>
              //   ),
              // },
              {
                path: 'exam-condition',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_condition}>
                    <ExamCondition pageTitle="Exam Condition" />
                  </RequirePermission>
                ),
              },
              {
                path: 'exam-group-create',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_group_create}
                  >
                    <ExamStudentGroupCreate pageTitle="Exam Group Select" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'talent-condition',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.merit_condition}
              //     >
              //       <TalentCondition pageTitle="Talent Condition" />
              //     </RequirePermission>
              //   ),
              // },
              {
                path: 'admit-card',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.admit_card}
                  >
                    <ExamAdmitCard pageTitle="Exam Admit Card" />
                  </RequirePermission>
                ),
              },
              {
                path: 'routing',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_routine}>
                    <ExamRoutingList pageTitle="Exam Routing Create" />
                  </RequirePermission>
                ),
              },
              {
                path: 'routing-print',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_routine}>
                    <ExamAllClassRoutine pageTitle="Exam Routing Create" />
                  </RequirePermission>
                ),
              },
              {
                path: 'routine-create',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_routine}>
                    <ExamRoutingCreate pageTitle="Exam Routing Create" />
                  </RequirePermission>
                ),
              },
              {
                path: 'routine-edit/:sessionID/:examID/:subClassID',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_routine}>
                    <ExamRoutineEdit pageTitle="Exam Routing Edit" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'query-manage',
              //   element: <OwenGuide>
              //     <QueryManage pageTitle="Query Manage" />
              //   </OwenGuide>,
              // },
              {
                path: 'rules',
                element: (
                  <RequirePermission permissionId={permissionsDataList.exam_rules}>
                    <ExamRules pageTitle="Exam Rules" />
                  </RequirePermission>
                ),
              },
              {
                path: 'report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.exam_report}
                  >
                    <ExamReportList pageTitle="Exam Report" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-exam',
                element: (
                  <AllTutorialsExam pageTitle="All Tutorials Exam" />
                ),
              },
            ],
          },

          {
            path: 'result',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.result_entry}
                  >
                    <PointBasedResultEntry pageTitle="Result Entry" />
                    {/* <PageNotFound /> */}
                  </RequirePermission>
                ),
              },
              {
                path: 'result-publish',
                element: (
                  <RequirePermission permissionId={permissionsDataList.result_entry}>
                    <ResultPublish pageTitle="Result Publish" />
                  </RequirePermission>
                ),
              },
              {
                path: 'teacher_asign_subject',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.result_teacher_subject_asign}
                  >
                    <TeacherSubjectsAsignPage pageTitle="Result Entry & Publish" />
                  </RequirePermission>
                ),
              },
              {
                path: 'result-report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.result_report}
                  >
                    {/* result report */}
                    <ResultReport pageTitle="Result Report" />
                    {/* <PageNotFound /> */}

                  </RequirePermission>
                ),
              },
              {
                path: 'mark-sheet',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.marksheet}
                  >
                    {/* result report */}
                    <MarkSheet pageTitle="Mark Sheet" />
                    {/* <PageNotFound /> */}

                  </RequirePermission>
                ),
              },
              {
                path: 'admission_form',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.result_report}
                  >
                    <AdmissionForm pageTitle="Admission Form Print" />
                  </RequirePermission>
                ),
              },
              {
                path: 'publication-results-sms',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.sms_result_publish}
                  >
                    <PublicationOfResultsViaSMS pageTitle="Admission Form Print" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-result',
                element: (
                  <AllTutorialsResult pageTitle="All Tutorials Result" />
                ),
              },
              {
                path: 'joint-result-publish',
                element: (
                  <RequirePermission permissionId={permissionsDataList.joint_result}>
                    {/* যৌথ ফলাফল মডিউল (ID 11): অ্যাডমিন যাদের অনুমতি দেয় শুধু তারা */}
                    <ModuleGate moduleId={11}>
                      <JointResultList pageTitle="যৌথ ফলাফল প্রকাশনা" />
                    </ModuleGate>
                  </RequirePermission>
                ),
              },
              {
                path: 'joint-result-publish/entry',
                element: (
                  <RequirePermission permissionId={permissionsDataList.joint_result}>
                    <ModuleGate moduleId={11}>
                      <JointResultEntry pageTitle="গুচ্ছ পদ্ধতিতে রেজাল্ট প্রকাশ" />
                    </ModuleGate>
                  </RequirePermission>
                ),
              },

              {
                path: ':id',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.result_entry}
                  >
                    <ResultEntryAndUpdate pageTitle="Result" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-result',
                element: (
                  <AllTutorialsResult pageTitle="All Tutorials Result" />
                ),
              },

              // {
              //   path: 'mark-sheet/:id',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.marksheet}
              //     >
              //       <PointBasedMarkSheet pageTitle="Point Based Mark Sheet" />
              //     </RequirePermission>
              //   ),
              // },
            ],
          },

          {
            path: 'board-info',
            // children: [
            //   {
            //     index: true,
            //     element: (
            //       // <RequirePermission
            //       //   permissionId={permissionsDataList.certificate}
            //       // >
            //       // </RequirePermission>
            //       <MadrasahBoardInfo pageTitle="Board Exam" />
            //     ),
            //   },
            //   {
            //     path: 'exam-name',
            //     element: (
            //       // <RequirePermission
            //       //   permissionId={permissionsDataList.gate_pass_leave}
            //       // >
            //       <BoardExamName pageTitle="Board Exam Name" />
            //       // </RequirePermission>
            //     ),
            //   },  
            //   {
            //     path: 'name',
            //     element: (
            //       // <RequirePermission
            //       //   permissionId={permissionsDataList.gate_pass_leave}
            //       // >
            //       <BoardNames pageTitle="Board Name" />
            //       // </RequirePermission>
            //     ),
            //   },
            //   {
            //     path: 'center-name',
            //     element: (
            //       // <RequirePermission
            //       //   permissionId={permissionsDataList.gate_pass_leave}
            //       // >
            //       <BoardCenterName pageTitle="Board Name" />
            //       // </RequirePermission>
            //     ),
            //   },
            //   {
            //     path: 'maskas-registration-fee-determine',
            //     element: (
            //       // <RequirePermission
            //       //   permissionId={permissionsDataList.gate_pass_leave}
            //       // >
            //       <BoardCenterName pageTitle="Board Name" />
            //       // </RequirePermission>
            //     ),
            //   },
            // ],
            //     
          },

          {
            path: 'darul-ikama',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={[permissionsDataList.character_certificate, permissionsDataList.student_report]}
                  >
                    <CharacterReport pageTitle="Character Report" />
                  </RequirePermission>
                ),
              },
              {
                path: 'list-of-expelled',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.gate_pass_leave}
                  >
                    <ListOfExpelledStudents pageTitle="List Of Expelled Students" />
                  </RequirePermission>
                ),
              },
              {
                path: 'vacation',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.gate_pass_leave}
                  >
                    <StudentVacationListTable pageTitle="Type of Vacation" />
                  </RequirePermission>
                ),
              },
              {
                // সবাই ঢুকতে পারে: শিক্ষক নিজের আবেদন, অ্যাডমিন সবার (সার্ভার ঠিক করে)
                path: 'teacher-leave',
                element: <TeacherLeavePage />,
              },
              {
                path: 'vacation-type',
                element: (
                  <RequirePermission permissionId={permissionsDataList.gate_pass_leave}>
                    <TypeOfVacation pageTitle="Type" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-darul-ikama',
                element: (
                  <AllTutorialsDarulkama pageTitle="All Tutorials Darulikama" />
                ),
              },
            ],
          },
          {
            path: 'talimat',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.complaint_box}>
                    <ComplaintBoxTermsAndConditions pageTitle="Complaint Box Terms and Conditions" />
                  </RequirePermission>
                ),
              },
            ],
          },
          {
            path: 'accounting',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.income_expense}
                  >
                    <DepositCosts pageTitle="Deposit Costs" />
                  </RequirePermission>
                ),
              },
              {
                path: 'income-expense-report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.income_expense_report}
                  >
                    <DepositCostsReport pageTitle="Deposit Costs Report" />
                  </RequirePermission>
                ),
              },
              {
                path: 'fee-setting',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.fee_setting}
                  >
                    <FeeSetting pageTitle="Fee Setting" />
                  </RequirePermission>
                ),
              },
              {
                path: 'student-fee-collection',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.collect_student_fee}
                  >
                    <StudentsFeeCollection pageTitle="Student Fee Collection" />
                  </RequirePermission>
                ),
              },
              {
                path: 'student-fee-collection/state-ment/:userid',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.collect_student_fee}
                  >
                    <StateMent pageTitle="Student Fee Collection" />
                  </RequirePermission>
                ),
              },
              {
                path: 'dues-list',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.due_list}
                  >
                    <DoesList pageTitle="Dues List" />
                  </RequirePermission>
                ),
              },
              {
                path: 'monthly-dues',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.monthly_due_list}
                  >
                    <MonthlyDues pageTitle="Month Dues List" />
                    //{' '}
                  </RequirePermission>
                ),
              },
              {
                path: 'fee-collection-report',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.transaction_report}
                  >
                    <FeeCollectionReport pageTitle="Fee Collection Report" />
                  </RequirePermission>
                ),
              },
              {
                path: 'balance-transfer',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.balance_transfer}
                  >
                    <BalanceTransfer pageTitle="Balance Transfer" />
                  </RequirePermission>
                ),
              },
              {
                path: 'delete-edit-record',
                element: (
                  <RequirePermission
                    permissionId={permissionsDataList.user_transaction}
                  >
                    <DeleteEditRecord pageTitle="Delete Edit Record" />
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'student-admission',
              //   element: (
              //     <RequirePermission
              //       permissionId={permissionsDataList.due_list}
              //     >
              //       <StudentAdmission pageTitle="Student Fee Collection" />
              //     </RequirePermission>
              //   ),
              // },
              {
                path: 'all-tutorials-accounting',
                element: (
                  <AllTutorialsAccounting pageTitle="All Tutorials Accounting" />
                ),
              },
            ],
          },
          {
            path: 'payment_confirm/:schoolid/:service/:size',
            element: <PaymentConfirm />,
          },

          {
            path: 'sms-payment/:paymentid',
            element: <SMSPaymentConfirm />,
          },
          {
            path: 'payment-history',
            children: [
              {
                index: true,
                element: <PaymentHistory pageTitle="Payment History" />,
              },
              {
                path: 'maddrasah-payment-info',
                element: (
                  <PaymentRouteGuard>
                    <AllMaddrasahPaymentInfo pageTitle="All Maddrasah Payment Info" />
                  </PaymentRouteGuard>
                ),
              },
              {
                path: 'online-payment-invoice',
                element: (
                  // <PaymentRouteGuard>
                  <OnlinePaymentInvoice pageTitle="Online Payment Invoice" />
                  // </PaymentRouteGuard>
                ),
              },
              {
                path: 'all-tutorials-payment',
                element: (
                  <AllTutorialsPayment pageTitle="All Tutorials Payment" />
                ),
              },
            ],
          },
          {
            path: 'checkout',
            element: <PaymentModal pageTitle="Payment Checkout" />,
          },
          {
            path: 'sucessUrl',
            element: <CellfinPaymentConfirm />,
          },
          {
            path: 'cancelUrl',
            element: <PaymentConfirm />,
          },
          {
            path: 'donation',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.donor_fee_setting}>
                    <DonorFeeDetermination pageTitle="Donor Fee Determination" />
                  </RequirePermission>
                ),
              },
              {
                path: 'fee-collection',
                element: (
                  <RequirePermission permissionId={permissionsDataList.donor_fee_collection}>
                    <FeeCollection pageTitle="Fee Collection Report" />
                  </RequirePermission>
                ),
              },
              {
                path: 'report',
                element: (
                  <RequirePermission permissionId={permissionsDataList.donor_report}>
                    <DonationReport pageTitle="Donation Report" />
                  </RequirePermission>
                ),
              },
            ],
          },
          {
            path: 'device',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    {/* ডিজিটাল হাজিরা মডিউল (ID 2) চালু না থাকলে ডিভাইস পেজ নয় */}
                    <ModuleGate moduleId={2} note="ম্যানুয়াল হাজিরা আগের মতোই নেওয়া যাবে।">
                      <AttendanceDevices pageTitle="হাজিরা ডিভাইস" />
                    </ModuleGate>
                  </RequirePermission>
                ),
              },
              // {
              //   path: 'attendance-devices',
              //   element: (
              //     <RequirePermission permissionId={permissionsDataList.settings}>
              //       <AttendanceDevices pageTitle="হাজিরা ডিভাইস" />
              //     </RequirePermission>
              //   ),
              // },
              // {
              //   path: 'device-users',
              //   element: (
              //     <RequirePermission permissionId={permissionsDataList.settings}>
              //       <DeviceUsers pageTitle="ডিভাইস ইউজার" />
              //     </RequirePermission>
              //   ),
              // },
              {
                path: 'time-settings',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <DeviceTimeSettings pageTitle="টাইম সেটিংস" />
                  </RequirePermission>
                ),
              },
              {
                path: 'manual-attendance',
                element: (
                  <RequirePermission permissionId={[permissionsDataList.student_attendance, permissionsDataList.teacher_attendance]}>
                    <ManualAttendance pageTitle="ম্যানুয়াল হাজিরা" />
                  </RequirePermission>
                ),
              },
              {
                path: 'attendance-sms',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_device}>
                    <AttendanceSmsSettings pageTitle="হাজিরা এসএমএস সেটিংস" />
                  </RequirePermission>
                ),
              },
              {
                path: 'live-attendence',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_report}>
                    <LiveAttendence pageTitle="লাইভ হাজিরা" />
                  </RequirePermission>
                ),
              },
              {
                path: 'attendence-report',
                element: (
                  <RequirePermission permissionId={permissionsDataList.attendance_report}>
                    <AttendenceReport pageTitle="হাজিরা রিপোর্ট" />
                  </RequirePermission>
                ),
              },
            ],
          },
          {
            path: 'settings',
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permissionId={permissionsDataList.settings}>
                    <Settings pageTitle="Settings" />
                  </RequirePermission>
                ),
              },

              {
                path: 'add-login-users',
                element: (
                  <RequirePermission maxType={5}>
                    <AddLoginUsers pageTitle="Add Login Users" />
                  </RequirePermission>
                ),
              },
              {
                path: 'permission-manage',
                element: (
                  <RequirePermission maxType={5}>
                    <PermissionManage />
                  </RequirePermission>
                ),
              },
              {
                path: 'notice-board',
                element: (
                  <RequirePermission permissionId={permissionsDataList.notice}>
                    <NoticeBoard pageTitle="Notice Board" />
                  </RequirePermission>
                ),
              },
              {
                path: 'website-settings',
                element: (
                  <RequirePermission permissionId={permissionsDataList.website_settings}>
                    <WebsiteSettings pageTitle="Website Settings" />
                  </RequirePermission>
                ),
              },
              {
                path: 'document-settings',
                element: (
                  <RequirePermission permissionId={permissionsDataList.settings}>
                    <DocumentSettings pageTitle="Document Settings" />
                  </RequirePermission>
                ),
              },
              {
                path: 'all-tutorials-setting',
                element: (
                  <AllTutorialsSetting pageTitle="All Tutorials Setting" />
                ),
              },
            ],
          },
          {
            path: 'help',
            children: [
              {
                path: 'videos',
                element: <YoutubeTutorials pageTitle="Youtube Tutorials" />,
              },
              {
                path: 'support-tickets',
                element: <SupportTicket pageTitle="Add Login Users" />,
              },
              {
                path: 'create-support-tickets',
                element: <SupportTicketCreate pageTitle="Add Login Users" />,
              },
              {
                path: 'view-support-ticket/:id',
                element: <SupportTicketView pageTitle="Add Login Users" />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/:schoolid',
    element: <PublicLayout />,
    children: [
      { index: true, element: <MadrashaHomePage pageTitle="Result Page" /> },
      {
        path: 'student_result',
        element: <ResultRequest pageTitle="Result Page" />,
      },
      { path: 'admission-registration', element: <AdmissionRegistration /> },
      {
        path: 'students/:seassonid/:examid/:classid/:userid',
        element: <Result />,
      },
      { path: 'online_admission', element: <OnlineAdmission /> },
      { path: 'online_admission/:usercode', element: <StudentAdmissionForm /> },
      { path: 'maritlist_request', element: <MaritListForm /> },
      { path: 'maritlist/:seassonid/:examid', element: <MaritListResult /> },
      { path: 'classes', element: <ClassResultForm /> },
      { path: 'classes/:seassonid/:examid/:classid', element: <ClassResult /> },
      { path: 'support_video', element: <Video /> },
      { path: 'donation', element: <Donation /> },
      { path: 'donation/payment-success', element: <OnlineDonationInvoice /> },
      { path: 'about', element: <About /> },
      { path: 'gallery', element: <Gallery /> },

    ],
  },
  // {
  //   path: '/:schoolid/rg',
  //   element: <UserRegistration />,
  // },
  {
    path: '/donation_homepage',
    element: <DonationHomePage />,
  },
  // {
  //   path: '/:schoolid/forget_pass',
  //   element: <UserForgetPassword />,
  // },
  // {
  //   path: '/:schoolid/login',
  //   element: <UserLogin />,
  // },
  // {
  //   path: '/:schoolid/dashboard',
  //   element: <UserPanel />,
  //   children: [
  //     {
  //       index: true,
  //       element: <Dashboard pageTitle="Dashboard" />,
  //     },
  //     {
  //       path: 'user_reports',
  //       element: <StudentReports pageTitle="Student Reports" />,
  //     },
  //     {
  //       path: 'student-payment-history',
  //       element: <StudentPaymentHistory pageTitle="Student Payment History" />,
  //     },
  //     {
  //       path: 'student-payment-history/:id',
  //       element: (
  //         <StudentPaymentHistoryDetails pageTitle="Student Payment History Details" />
  //       ),
  //     },
  //     {
  //       path: 'profile-details',
  //       element: <UserProfile pageTitle="Student Payment History Details" />,
  //     },
  //     {
  //       path: 'student-results',
  //       element: <StudentResults pageTitle="Student Results" />,
  //     },
  //     {
  //       path: 'student-results/:examId/:subClassId/:sessionId/:userId',
  //       element: <StudentResultsView pageTitle="Student Results View" />,
  //     },
  //     {
  //       path: 'exam-routine',
  //       element: <ExamRoutine pageTitle="Exam Routine" />,
  //     },
  //     {
  //       path: 'online-admission',
  //       element: <OnlineAdmissionStudent pageTitle="Online Admission" />,
  //     },
  //     {
  //       path: 'institution-contact',
  //       element: <InstitutionInfoUserPanel pageTitle="Institution Contact" />,
  //     },
  //     {
  //       path: 'reports',
  //       element: <Reports pageTitle="Teacher Contact" />,
  //     },
  //     {
  //       path: 'reports-list',
  //       element: <ReportsList pageTitle="Reports List" />,
  //     },
  //     {
  //       path: 'notice',
  //       element: <UserPanelNotice pageTitle="Notice List" />,
  //     },
  //     {
  //       path: 'class-routine',
  //       element: <ClassRoutine pageTitle="Class Routine" />,
  //     },
  //     {
  //       path: 'video-tutorial',
  //       element: <VideoTutorialLink pageTitle="Video Tutorial" />,
  //     },
  //     {
  //       path: 'home-work',
  //       element: <HomeWorkUserPanel pageTitle="Home Work" />,
  //     },
  //     {
  //       path: 'home-work-history',
  //       element: <HomeWorkHistoryUserPanel pageTitle="Home Work History" />,
  //     },
  //     {
  //       path: 'home-work-history/:subjectName',
  //       element: <SubjectHistoryUserPanel pageTitle="Subject History" />,
  //     },
  //     {
  //       path: 'monthly-fee',
  //       element: <StudentFeeUserPanel pageTitle="Month Fee" />,
  //     },
  //     // {
  //     //   path: 'payment-success',
  //     //   element: <PaymentSuccess pageTitle="Payment Success" />,
  //     // },
  //     {
  //       path: 'payment-fail',
  //       element: <PaymentFail pageTitle="Payment Fail" />,
  //     },
  //     {
  //       path: 'payment-cancel',
  //       element: <PaymentCancel pageTitle="Payment Cancel" />,
  //     },
  //     {
  //       path: 'payment-success',
  //       element: <OnlinePaymentInvoiceDownload pageTitle="Payment Invoice" />,
  //     },
  //     // {
  //     //   path: 'all-invoices',
  //     //   element: <AllUserPanelInvoice pageTitle="All Invoice" />,
  //     // },
  //   ],
  // },
  {
    path: '/query',
    element: <Query />,
  },
  {
    path: '/query-two',
    element: <QueryTwo />,
  },
  {
    path: '/query-three',
    element: <QueryThree />,
  },

  // Admin Route
  ...AdminRoutes,

  {
    path: '*',
    element: <NotFound />,
  },
]
);

export default Router;
