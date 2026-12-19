import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import { classSlice } from "../features/class/classQuerySlice";
import classReducer from "../features/class/classSlice";
import { dashboardSlice } from "../features/dashboard/dashboardQuerySlice";
import { examSlice } from "../features/exam/examQuerySlice";
import { feeCollectionSlice } from "../features/feeCollection/feeCollectionSlice";
import { helpQuerySlice } from "../features/help/helpQuerySlice";
import languageReducer from "../features/language/languageSlice";
import modalReducer from "../features/modal/modalSlice";
import { monthSlice } from "../features/month/monthSlice";
import { monthListSlice } from "../features/months/montListSlice";
import { onlineAdmissionSlice } from "../features/onlineAdmission/onlineAdmissionSlice";
import paginationReducer from "../features/pagination/paginationSlice";
import { paymentSlice } from "../features/payment/paymentSlice";
import { permissionSlice } from "../features/permission/permissionSlice";
import requestHandelerReducer from "../features/requestHandeler/requestHandelerSlice";
import { resultSilce } from "../features/result/resultSilce";
import { sessionSlice } from "../features/session/sessionSlice";
import { settingsSlice } from "../features/settings/settingsQuerySlice";
import settingsReducer from "../features/settings/settingsSlice";
import sidebarReducer from "../features/sidebar/sideBarSlice";
import smsReducersSlice from "../features/sms/smsReducersSlice";
import { smsSlice } from "../features/sms/smsSlice";
import { userStudentSlice } from "../features/student/studentQuerySlice";
import studentReducer from "../features/student/studentSlice";
import studentResultPublicViewReducer from "../features/studentResultPublicView/studentResultPublicViewSlice";
import { talimatQuerySlice } from "../features/talimat/talimatQuerySlice";
import { teachersSlice } from "../features/teachers/teachersSlice";
import { userInfoSlice } from "../features/userInfo/userInfoQuerySlice";
import userInfoReducer from "../features/userInfo/userInfoSlice";
import multiPartFormReducer from "../features/multistep/multiStepFormSlice";
import { panelNotificationQuerySlice } from "../features/userPanel/panelNotification/panelNotificationQuerySlice";
import sessionChangeReducer from "../features/userPanel/sessionChange/sessionChangeSlice";
import { studentPaymentSlice } from "../features/userPanel/studentPayment/studentPaymentSlice";
import { userPanelUserInfo } from "../features/userPanel/userInfo/userInfoQuerySlice";
import { userPanelVerifyUser } from "../features/userPanel/userLoginVerify/userloginVerifyQuerySlice";
import { userPanelRegistrationUser } from "../features/userPanel/userRegistration/userRegistrationQuerySlice";
import { userReportsSlice } from "../features/userReports/userReportsSlice";
import { userTypeSlice } from "../features/userType/userTypeSlice";
import { onlineDonationSlice } from "../features/userPanel/onlineDonation/onlineDonationSlice";
import { examHallSlice } from "../features/examhall/examHallQuerySlice";
import { examSitPlanSlice } from "../features/exam/examSitPlanQuerySlice";
import { attendanceSlice } from "../features/attendance/attendanceSlice";
import { reportQuerySlice } from "../features/reports/reportQuerySlice";
import studentReportReducer, { studentReportSlice } from "../features/student/studentReportSlice";
import { VideoTutorialQuerySlice } from '../features/videotutorial/VideoTutorialQuerySlice';

// Admin
import { redirectSlice } from "../features/Admin/redirectSlice";
import { adminPaymentSlice } from "../features/Admin/adminPaymentSlice";
import { domainManageSlice } from "../features/Admin/domainManage/domainManageSlice";
import { adminDashboardSlice } from "../features/Admin/adminDashboardSlice";
import { madrasahUpdateSlice } from "../features/Admin/madrasahUpdateSlice";
import { appVersionSlice } from "../features/Admin/appVersionSlice";
import { landingPageSlice } from "../features/Admin/landingPageSlice";
import { attendanceDeviceSlice } from "../features/attendance/attendanceDeviceSlice";
import { modulesSlice } from "../features/modules/modulesSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    pagination: paginationReducer,
    settings: settingsReducer,
    userInfo: userInfoReducer,
    class: classReducer,
    language: languageReducer,
    studentResultPublicView: studentResultPublicViewReducer,
    requestHandeler: requestHandelerReducer,
    student: studentReducer,
    modal: modalReducer,
    sideBar: sidebarReducer,
    smsSuccessError: smsReducersSlice,
    sessionChange: sessionChangeReducer,
    multiPartForm: multiPartFormReducer,
    [feeCollectionSlice.reducerPath]: feeCollectionSlice.reducer,
    [onlineAdmissionSlice.reducerPath]: onlineAdmissionSlice.reducer,
    [teachersSlice.reducerPath]: teachersSlice.reducer,
    [paymentSlice.reducerPath]: paymentSlice.reducer,
    [userStudentSlice.reducerPath]: userStudentSlice.reducer,
    [monthSlice.reducerPath]: monthSlice.reducer,
    [monthListSlice.reducerPath]: monthListSlice.reducer,
    [settingsSlice.reducerPath]: settingsSlice.reducer,
    [dashboardSlice.reducerPath]: dashboardSlice.reducer,
    [userReportsSlice.reducerPath]: userReportsSlice.reducer,
    [sessionSlice.reducerPath]: sessionSlice.reducer,
    [classSlice.reducerPath]: classSlice.reducer,
    [smsSlice.reducerPath]: smsSlice.reducer,
    [permissionSlice.reducerPath]: permissionSlice.reducer,
    [userTypeSlice.reducerPath]: userTypeSlice.reducer,
    [resultSilce.reducerPath]: resultSilce.reducer,
    [examSlice.reducerPath]: examSlice.reducer,
    [userInfoSlice.reducerPath]: userInfoSlice.reducer,
    [userPanelRegistrationUser.reducerPath]: userPanelRegistrationUser.reducer,
    [userPanelVerifyUser.reducerPath]: userPanelVerifyUser.reducer,
    [userPanelUserInfo.reducerPath]: userPanelUserInfo.reducer,
    [studentPaymentSlice.reducerPath]: studentPaymentSlice.reducer,
    [panelNotificationQuerySlice.reducerPath]:
      panelNotificationQuerySlice.reducer,
    [talimatQuerySlice.reducerPath]: talimatQuerySlice.reducer,
    [helpQuerySlice.reducerPath]: helpQuerySlice.reducer,
    [onlineDonationSlice.reducerPath]: onlineDonationSlice.reducer,
    [examHallSlice.reducerPath]: examHallSlice.reducer,
    [attendanceSlice.reducerPath]: attendanceSlice.reducer,
    [examSitPlanSlice.reducerPath]: examSitPlanSlice.reducer,
    [reportQuerySlice.reducerPath]: reportQuerySlice.reducer,
    [studentReportSlice.reducerPath]: studentReportReducer,
    [VideoTutorialQuerySlice.reducerPath]: VideoTutorialQuerySlice.reducer,

    // Admin
    [redirectSlice.reducerPath]: redirectSlice.reducer,
    [adminPaymentSlice.reducerPath]: adminPaymentSlice.reducer,
    [domainManageSlice.reducerPath]: domainManageSlice.reducer,
    [adminDashboardSlice.reducerPath]: adminDashboardSlice.reducer,
    [madrasahUpdateSlice.reducerPath]: madrasahUpdateSlice.reducer,
    [appVersionSlice.reducerPath]: appVersionSlice.reducer,
    [landingPageSlice.reducerPath]: landingPageSlice.reducer,
    [attendanceDeviceSlice.reducerPath]: attendanceDeviceSlice.reducer,
    [modulesSlice.reducerPath]: modulesSlice.reducer,

  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(feeCollectionSlice.middleware)
      .concat(userStudentSlice.middleware)
      .concat(onlineAdmissionSlice.middleware)
      .concat(teachersSlice.middleware)
      .concat(paymentSlice.middleware)
      .concat(monthSlice.middleware)
      .concat(monthListSlice.middleware)
      .concat(settingsSlice.middleware)
      .concat(dashboardSlice.middleware)
      .concat(userReportsSlice.middleware)
      .concat(classSlice.middleware)
      .concat(userTypeSlice.middleware)
      .concat(smsSlice.middleware)
      .concat(permissionSlice.middleware)
      .concat(sessionSlice.middleware)
      .concat(resultSilce.middleware)
      .concat(examSlice.middleware)
      .concat(userInfoSlice.middleware)
      .concat(userPanelRegistrationUser.middleware)
      .concat(userPanelUserInfo.middleware)
      .concat(studentPaymentSlice.middleware)
      .concat(userPanelVerifyUser.middleware)
      .concat(panelNotificationQuerySlice.middleware)
      .concat(talimatQuerySlice.middleware)
      .concat(helpQuerySlice.middleware)
      .concat(onlineDonationSlice.middleware)
      .concat(examHallSlice.middleware)
      .concat(attendanceSlice.middleware)
      .concat(examSitPlanSlice.middleware)
      .concat(reportQuerySlice.middleware)
      .concat(studentReportSlice.middleware)
      .concat(VideoTutorialQuerySlice.middleware)

      // Admin
      .concat(redirectSlice.middleware)
      .concat(domainManageSlice.middleware)
      .concat(adminPaymentSlice.middleware)
      .concat(adminDashboardSlice.middleware)
      .concat(madrasahUpdateSlice.middleware)
      .concat(appVersionSlice.middleware)
      .concat(landingPageSlice.middleware)
      .concat(attendanceDeviceSlice.middleware)
      .concat(modulesSlice.middleware)

});

export default store;
