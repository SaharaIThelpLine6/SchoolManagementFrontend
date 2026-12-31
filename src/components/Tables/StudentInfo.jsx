import { useCallback, useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FormProvider, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Buffer } from 'buffer';

// আপনার এক্সিস্টিং ইমপোর্টগুলো
import { permissionsDataList } from '../../Data/permissions';
import { usePermission } from '../../hooks/usePermission';
import { setItemsPerPage, setCurrentPage } from '../../features/pagination/paginationSlice';
import { setEditUserID } from '../../features/settings/settingsSlice';
import { setEditMode } from '../../features/userInfo/userInfoSlice';
import { useGetUserTypesQuery, useUpdateUserStatusMutation } from '../../features/userType/userTypeSlice';
import { useGetInstitutionInfoQuery } from '../../features/settings/settingsQuerySlice';
import SvgIcon from '../icons/SvgIcon';
import { showModal } from '../../utils/ModalControlar';
import RoundedCropImageUpload from '../Forms/RoundedCropImageUpload';
import UserImageCell from '../Forms/UserImageCell'; // ✅ ছবিতে ক্লিক → modal (আপলোড + ক্যামেরা)
import avaterImage from '/avatar.png';
import { useGetFilteredStudentsQuery } from '../../features/student/studentQuerySlice';
import DefaultSelect from '../Forms/DefaultSelect';
import ToggleSwitch from '../Switchers/ToggleSwitch';
import Button from '../Button/Button';
import { useGetSessionQuery, useGetSessionsQuery } from '../../features/session/sessionSlice';
import { useGetSubClasssQuery } from '../../features/class/classQuerySlice';
import { useNavigate } from 'react-router-dom';

// ✅ Response array ba { data: [] } duto shape-i handle korar helper
const toArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  return [];
};

const StudentInfo = () => {
  const dispatch = useDispatch();
  const itemPerPage = useSelector((state) => state.pagination.itemsPerPage);
  const currentPage = useSelector((state) => state.pagination.currentPage);
  const { user } = useSelector((state) => state.auth);
  const [preview, setPreview] = useState({});
  const navigate = useNavigate();
  const { hasPermission } = usePermission();
  const P = permissionsDataList;
  const canAny = (id, types) => types.some((type) => hasPermission(id, type));
  const canAdmit = hasPermission(P.student_admission, 'insert');
  const canEdit = hasPermission(P.student_admission, 'edit');
  const canDelete = hasPermission(P.student_admission, 'delete');
  const canToggle = canAny(P.toggle_student_status, ['insert', 'edit']);
  const canSetting = canAny(P.admission_setting, ['insert', 'edit']);
  // পেজটা ক্লাসের পারমিশনে খোলে, ভর্তি হয় মাল্টিপল ভর্তির পারমিশনে
  const canAdmitMany =
    hasPermission(P.multi_student_admission, 'insert') && canAny(P.class, ['view', 'insert', 'edit', 'delete']);
  const canSms = hasPermission(P.sms, 'insert');
  const canIdCard = hasPermission(P.student_id_card, 'view');
  // ✅ More menu states
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const buttonRefs = useRef({});
  const menuRef = useRef(null);

  // ✅ ফর্ম স্টেট
  const methods = useForm();
  const { watch, reset, setValue, formState: { errors } } = methods;

  const userTypeID = watch("UserTypeID");
  const filterTypeId = watch("FilterTypeId");
  const filterValue = watch("FilterValue");
  const userAction = watch("UserAction");
  const sessionId = watch("SessionID");
  const subClassId = watch("SubClassID");

  // ✅ Debounce
  const [debouncedFilterValue, setDebouncedFilterValue] = useState("");
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilterValue(filterValue || "");
    }, 500);
    return () => clearTimeout(handler);
  }, [filterValue]);

  // ✅ Session clear/change hole SubClass reset hobe
  useEffect(() => {
    if (!sessionId) {
      setValue("SubClassID", "");
    }
  }, [sessionId, setValue]);

  // ✅ Kono filter change hole page 1 e fire jabe
  useEffect(() => {
    dispatch(setCurrentPage(1));
  }, [filterTypeId, debouncedFilterValue, userAction, sessionId, subClassId, dispatch]);

  // ✅ Close menu on outside click + scroll + resize
  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedButton = Object.values(buttonRefs.current).some(
        (btn) => btn && btn.contains(event.target)
      );
      if (clickedButton) return;

      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    const handleScrollOrResize = () => {
      setOpenMenuId(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  // ✅ Query params
  const queryParams = {
    page: currentPage,
    limit: itemPerPage,
    userTypeID: 1,
  };

  if ((filterTypeId && debouncedFilterValue) || filterTypeId == 4) {
    queryParams.filterTypeId = filterTypeId;
    queryParams.filterValue = debouncedFilterValue;
  }

  if (userAction !== undefined && userAction !== "" && userAction !== null) {
    queryParams.UserAction = userAction;
  }

  // ✅ Session filter
  if (sessionId) {
    queryParams.SessionID = sessionId;
  }

  // ✅ SubClass filter (session select thakle tobei jabe)
  if (sessionId && subClassId) {
    queryParams.SubClassID = subClassId;
  }

  // ✅ RTK Query
  const { data: usersData, isLoading, isError, refetch } = useGetFilteredStudentsQuery(queryParams);
  const { data: instutionInfo } = useGetInstitutionInfoQuery();
  const { data: sessionData } = useGetSessionsQuery();

  const { data: subClassData } = useGetSubClasssQuery();
  const [updateUserStatus] = useUpdateUserStatusMutation();
  const { data: userType = [] } = useGetUserTypesQuery(undefined, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });

  const sessionList = toArray(sessionData);
  const subClassList = toArray(subClassData);

  // ✅ NEW: SubClassID -> SubClass name map
  const subClassMap = {};
  subClassList.forEach((sc) => {
    subClassMap[sc.SubClassID] = sc.SubClass;
  });

  const brandData = usersData?.users || [];
  const totalPage = usersData?.totalPages || 1;
  const totalUsers = usersData?.totalUsers || 0;

  useEffect(() => {
    refetch();
  }, [userTypeID, filterTypeId, debouncedFilterValue, userAction, sessionId, subClassId, currentPage, itemPerPage, refetch]);

  const handleResetFilters = () => {
    reset({
      UserTypeID: '',
      FilterTypeId: '',
      FilterValue: '',
      UserAction: '',
      SessionID: '',
      SubClassID: '',
    });
    setDebouncedFilterValue('');
    dispatch(setCurrentPage(1));
  };

  const handleEdit = useCallback((id) => {
    showModal('Student Update', 'UPDATE_STUDENT', id);
  }, []);

  const handleStatusToggle = async (UserID, checked) => {
    try {
      await updateUserStatus({ id: UserID, UserAction: checked ? 1 : 0 }).unwrap();
      toast.success(checked ? 'User activated successfully' : 'User deactivated successfully');
      refetch();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const handleStudentAdmissionModel = useCallback((id) => {
    showModal('Admission Student', 'ADD_STUDENT', id);
  }, []);

  const handleUserCreateModel = useCallback(() => {
    showModal('শিক্ষার্থী ভর্তি', 'ADD_USER');
  }, []);
  const handleAdmissionSetting = useCallback(() => {
    showModal('ভর্তি সেটিং', 'ADMISSION_SETTING');
  }, []);
  const handleMultipleStudentAdmission = useCallback(() => {
    navigate("/dashboard/students/class-change");
  }, [navigate]);

  // ✅ More menu actions
  const handleAddParentAccount = useCallback((id) => {
    showModal('Add Guardian Account', 'ADD_PARENT_ACCOUNT', id);
  }, []);

  const handleViewProfile = useCallback((id) => {
    // showModal('Student Profile', 'VIEW_STUDENT_PROFILE', id);
    toast.info('এই ফিচারটি বর্তমানে সক্রিয় নয়।');
  }, []);

  const handleSendSMS = useCallback((id) => {
    // showModal('Send SMS', 'SEND_SMS', id);
    toast.info('এই ফিচারটি বর্তমানে সক্রিয় নয়।');
  }, []);

  const handleGenerateIDCard = useCallback((id) => {
    // showModal('Generate ID Card', 'GENERATE_ID_CARD', id);
    toast.info('এই ফিচারটি বর্তমানে সক্রিয় নয়।');
  }, []);

  const handleDelete = useCallback((id) => {
    toast.info('এই ফিচারটি বর্তমানে বন্ধ রয়েছে।');
    // showModal('Delete Student', 'DELETE_STUDENT', id);
  }, []);

  // ✅ Menu open with smart positioning
  const handleMenuToggle = (brand, event) => {
    if (openMenuId === brand.UserID) {
      setOpenMenuId(null);
      return;
    }

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const menuWidth = 256; // w-64
    const menuHeight = 400; // approximate
    const gap = 8;

    // Horizontal alignment
    let left = rect.right - menuWidth;
    if (left < 8) left = 8;
    if (left + menuWidth > window.innerWidth - 8) {
      left = window.innerWidth - menuWidth - 8;
    }

    // Vertical - smart placement
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top;
    if (spaceBelow < menuHeight + gap && spaceAbove > spaceBelow) {
      top = rect.top - menuHeight - gap;
    } else {
      top = rect.bottom + gap;
    }

    if (top < 8) top = 8;
    if (top + menuHeight > window.innerHeight - 8) {
      top = window.innerHeight - menuHeight - 8;
    }

    setMenuPosition({ top, left });
    setOpenMenuId(brand.UserID);
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100 font-sans">Loading users...</div>;
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500 bg-white rounded-xl shadow-sm border border-gray-100 font-sans">Error loading data</div>;
  }

  const startRecord = totalUsers > 0 ? (currentPage - 1) * itemPerPage + 1 : 0;
  const endRecord = Math.min(currentPage * itemPerPage, totalUsers);

  const filterTypeOptions = [
    { FilterTypeId: "1", FilterTypeName: "উইজার কোড" },
    { FilterTypeId: "2", FilterTypeName: "নাম" },
    { FilterTypeId: "3", FilterTypeName: "মোবাইল" },
  ];

  const hasAnyFilter =
    !!filterValue ||
    (userAction !== undefined && userAction !== "" && userAction !== null) ||
    !!sessionId ||
    !!subClassId;

  const selectBaseClass =
    "border border-gray-200 rounded-lg py-2 px-3 text-[13px] font-medium text-gray-600 bg-white w-full focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 w-full overflow-hidden font-SolaimanLipi">
      {/* ✅ Custom CSS for smooth dropdown animation */}
      <style>{`
        @keyframes studentMenuIn {
          from { opacity: 0; transform: scale(0.95) translateY(-4px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .student-menu-anim {
          animation: studentMenuIn 0.15s ease-out;
          transform-origin: top right;
        }
      `}</style>

      <FormProvider {...methods}>

        {/* Header */}

        <div className="px-6 py-5 bg-white flex flex-col lg:flex-row justify-between items-start gap-4">

          {/* Left Side - Title */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="p-3 bg-blue-50/80 rounded-lg flex items-center justify-center">
              <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
            </div>

            <div>
              <h2 className="text-[22px] font-bold text-gray-900 tracking-tight leading-none">
                শিক্ষার্থী তালিকা
              </h2>
              <p className="text-[13px] text-gray-500 mt-1.5 font-medium">
                সিস্টেমের সকল শিক্ষার্থীর তথ্য পরিচালনা ও দেখুন
              </p>
            </div>
          </div>

          {/* Right Side - Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2.5 w-full flex-1 min-w-0">

            {/* ভর্তি সেটিং */}
            {canSetting && (
              <button
                onClick={handleAdmissionSetting}
                className="group w-full sm:w-auto sm:flex-none bg-gradient-to-r from-slate-600 to-slate-800 hover:from-slate-700 hover:to-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 text-center whitespace-nowrap transition-all duration-300 shadow-md shadow-slate-300 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <svg
                  className="w-4 h-4 shrink-0 transition-transform duration-500 group-hover:rotate-90"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                ভর্তি সেটিং
              </button>
            )}

            {/* একাধিক শিক্ষার্থী ভর্তি */}
            {canAdmitMany && (
              <button
                onClick={handleMultipleStudentAdmission}
                className="group w-full sm:w-auto sm:flex-none bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 text-center whitespace-nowrap transition-all duration-300 shadow-md shadow-indigo-200 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <svg
                  className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                একাধিক শিক্ষার্থী ভর্তি
              </button>
            )}

            {/* ভর্তি করুন */}
            {canAdmit && (
              <button
                onClick={handleUserCreateModel}
                className="group w-full sm:w-auto sm:flex-none bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 text-center whitespace-nowrap transition-all duration-300 shadow-md shadow-blue-200 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <svg
                  className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
                ভর্তি করুন
              </button>
            )}

          </div>
        </div>


        {/* Filters */}
        <div className="px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between bg-white gap-4 border-t border-gray-50">

          {/* Left: search filter */}
          <div className="flex items-center gap-2 w-full lg:w-[440px]">
            <div className="w-[150px] shrink-0">
              <DefaultSelect
                options={filterTypeOptions}
                nameField="FilterTypeName"
                valueField="FilterTypeId"
                registerKey="FilterTypeId"
                defaultValue="নির্বাচন করুন"
              />
            </div>

            {filterTypeId && (
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-[18px] h-[18px] text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </div>
                <input
                  {...methods.register("FilterValue")}
                  type="text"
                  placeholder="নাম, উইজার কোড দিয়ে খুঁজুন..."
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-[13px] w-full focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white placeholder-gray-400"
                />
              </div>
            )}

            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
                title="Reset Filters"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            )}
          </div>

          {/* Right: Session, SubClass, Status */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
            {/* Session select */}
            <div className="w-full sm:w-[170px]">
              <select
                {...methods.register("SessionID")}
                className={selectBaseClass}
              >
                <option value="">সকল সেশন</option>
                {sessionList.map((s) => (
                  <option key={s.SessionID} value={s.SessionID}>
                    {s.SessionName}
                  </option>
                ))}
              </select>
            </div>

            {/* SubClass select (session select korle tobei enable) */}
            <div className="w-full sm:w-[170px]">
              <select
                {...methods.register("SubClassID")}
                disabled={!sessionId}
                className={`${selectBaseClass} disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed`}
                title={!sessionId ? "আগে সেশন নির্বাচন করুন" : ""}
              >
                <option value="">সকল সাব-ক্লাস</option>
                {subClassList.map((sc) => (
                  <option key={sc.SubClassID} value={sc.SubClassID}>
                    {sc.SubClass}
                  </option>
                ))}
              </select>
            </div>

            {/* UserAction Dynamic */}
            <div className="w-full sm:w-[150px]">
              <select
                {...methods.register("UserAction")}
                className={selectBaseClass}
              >
                <option value="">সকল স্ট্যাটাস</option>
                <option value="1">সক্রিয়</option>
                <option value="0">নিষ্ক্রিয়</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="w-full px-6">
          <div className="w-full overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f8fafc] border-y border-gray-100 text-gray-600">
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center">ছবি</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] whitespace-nowrap">উইজার বিবরণ</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center whitespace-nowrap">উইজার কোড</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center whitespace-nowrap">পিতার নাম</th>
                  {/* ✅ NEW */}
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center whitespace-nowrap">সাব-ক্লাস</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center">স্ট্যাটাস</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center">তৈরি তারিখ</th>
                  <th className="py-3.5 px-4 font-bold text-[13px] text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {brandData.length > 0 ? (
                  brandData.map((brand, key) => {
                    // ✅ নতুন ছবি: RustFS signed URL (backend থেকে ImageUrl)
                    // ✅ পুরনো ছবি: DB buffer থেকে base64 (আগের মতো)
                    let imageSrc = brand?.ImageUrl || null;
                    if (!imageSrc) {
                      const imageBuffer = brand?.UserImage?.Image;
                      if (imageBuffer?.type === "Buffer" && Array.isArray(imageBuffer?.data) && imageBuffer.data.length > 0) {
                        imageSrc = `data:image/png;base64,${Buffer.from(imageBuffer.data).toString("base64")}`;
                      }
                    }

                    const isActive = brand.UserAction === 1;
                    const statusClass = isActive
                      ? "bg-[#ecfdf5] text-[#059669]"
                      : "bg-[#fef2f2] text-[#dc2626]";
                    const statusText = isActive ? "Active" : "Inactive";

                    // ✅ NEW: ei student-er subclass name (duplicate bad diye)
                    const subClassNames = [
                      ...new Set(
                        (brand?.Admissions || [])
                          .map((a) => subClassMap[a.SubClassID])
                          .filter(Boolean)
                      ),
                    ];

                    return (
                      <tr key={key} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-2 px-2">
                          <div className="text-center">
                            {/* ✅ ছবিতে ক্লিক করলে modal: আপলোড / ক্যামেরা → crop → সেভ (ছবি না থাকলে যোগ, থাকলে এডিট লাগে) */}
                            <UserImageCell
                              userId={brand.UserID}
                              userName={brand.UserName}
                              userCode={brand.UserCode}
                              imageSrc={imageSrc}
                              canChange={hasPermission(P.user_photo, imageSrc ? 'edit' : 'insert')}
                              onUploaded={() => refetch()}
                            />
                          </div>
                        </td>
                        <td className="py-2 px-4">
                          <div className="font-semibold text-gray-800 text-[15px] leading-tight whitespace-nowrap">{brand.UserName}</div>
                          <div className="text-gray-500 font-medium text-[13px] mt-1">{brand.Mobile1 || '-'}</div>
                        </td>
                        <td className="py-2 px-4 text-[14px] text-gray-700 text-center font-medium">
                          {brand?.UserCode || '-'}
                        </td>
                        <td className="py-2 px-4 text-[14px] text-gray-700 text-center font-normal whitespace-nowrap">
                          {brand?.FatherName || '-'}
                        </td>
                        {/* ✅ NEW: SubClass */}
                        <td className="py-2 px-4 text-center">
                          {subClassNames.length > 0 ? (
                            <div className="flex flex-wrap items-center justify-center gap-1">
                              {subClassNames.map((name) => (
                                <span
                                  key={name}
                                  className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-blue-50 text-blue-700 whitespace-nowrap"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-[14px]">-</span>
                          )}
                        </td>
                        <td className="py-2 px-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium tracking-wide ${statusClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isActive ? 'bg-[#059669]' : 'bg-[#dc2626]'}`}></span>
                            {statusText}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-[14px] text-gray-700 text-center font-normal whitespace-nowrap">
                          {brand?.CreateAt
                            ? new Date(brand.CreateAt).toLocaleDateString("bn-BD", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                            : "-"}
                        </td>
                        <td className="py-2 px-4">
                          <div className="flex items-center justify-center gap-2">
                            {canAdmit && brand?.UserType?.ID === 1 && (
                              <button
                                type="button"
                                onClick={() => handleStudentAdmissionModel(brand.UserID)}
                                className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                title="Student Admission"
                              >
                                <SvgIcon name="UserPlus" size={15} />
                              </button>
                            )}

                            {canEdit && brand?.UserType?.ID === 1 && (
                              <button
                                onClick={() => handleEdit(brand.UserID)}
                                className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                title="Edit"
                              >
                                <SvgIcon name="FiEdit" size={15} />
                              </button>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => handleDelete(brand.UserID)}
                                className="w-8 h-8 flex items-center justify-center bg-[#ef4444] text-white rounded-md hover:bg-red-600 transition-colors"
                                title="Delete"
                              >
                                <SvgIcon name="FaTrash" size={13} />
                              </button>
                            )}

                            {/* ✅ More button */}
                            <button
                              ref={(el) => (buttonRefs.current[brand.UserID] = el)}
                              onClick={(e) => handleMenuToggle(brand, e)}
                              className={`w-8 h-8 flex items-center justify-center rounded-md border transition-all ${openMenuId === brand.UserID
                                ? 'bg-blue-50 text-blue-600 border-blue-200'
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border-gray-200'
                                }`}
                              title="More"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-10 text-gray-500 bg-gray-50/50 text-[14px]">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ✅ Pagination - center aligned */}
        <div className="px-6 py-5 flex flex-row items-center justify-center gap-3 bg-white relative">

          <div className="text-[13px] text-gray-500 font-normal text-center absolute left-6">
            Showing <span className="font-semibold text-gray-700">{startRecord}</span> to <span className="font-semibold text-gray-700">{endRecord}</span> of <span className="font-semibold text-gray-700">{totalUsers}</span> users
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <select
              className="border border-gray-200 rounded-md bg-white py-1.5 px-3 text-[13px] text-gray-600 focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
              onChange={(e) => {
                dispatch(setItemsPerPage(Number(e.target.value)));
                dispatch(setCurrentPage(1));
              }}
              value={itemPerPage}
            >
              {[10, 20, 50].map((num) => (
                <option key={num} value={num}>{num} / page</option>
              ))}
            </select>

            <div className="flex items-center justify-center gap-1.5">
              <button
                onClick={() => dispatch(setCurrentPage(currentPage - 1))}
                disabled={currentPage === 1}
                className="w-[32px] h-[32px] flex items-center justify-center rounded-md border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-[14px] h-[14px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
              </button>

              <button className="w-[32px] h-[32px] flex items-center justify-center rounded-md bg-blue-600 text-white text-[13px] font-medium">
                {currentPage}
              </button>

              <button
                onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                disabled={currentPage === totalPage || totalPage === 0}
                className="w-[32px] h-[32px] flex items-center justify-center rounded-md border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-[14px] h-[14px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
              </button>
            </div>
          </div>
        </div>

      </FormProvider>

      {/* ✅ Portal Dropdown - Table এর বাইরে render হবে, কোনো clipping হবে না */}
      {openMenuId &&
        (() => {
          const brand = brandData.find((b) => b.UserID === openMenuId);
          if (!brand) return null;

          const isActive = brand.UserAction === 1;

          return createPortal(
            <div
              ref={menuRef}
              style={{
                position: 'fixed',
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
                width: '290px',
              }}
              className="student-menu-anim bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border border-gray-200/80 z-[9999] overflow-hidden"
            >
              {/* ================= HEADER ================= */}
              <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 px-4 pt-4 pb-5">
                <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-white/10" />
                <div className="absolute -right-2 top-10 w-12 h-12 rounded-full bg-blue-400/10" />

                <div className="relative flex items-start gap-3">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-lg font-bold shadow-lg ring-2 ring-white/20">
                      {brand.UserName?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <span
                      className={`absolute -right-1 -bottom-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${isActive ? 'bg-emerald-400' : 'bg-gray-400'
                        }`}
                    />
                  </div>

                  {/* User Info */}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white truncate">
                        {brand.UserName || 'Unknown Student'}
                      </p>

                      <span
                        className={`shrink-0 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide ${isActive
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-gray-400/15 text-gray-300'
                          }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-[11px] text-blue-200/80 mt-1 truncate">
                      ID: {brand.UserCode || 'No Code'}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-300" />
                      <span className="text-[10px] text-blue-200/70">
                        Student Account
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= QUICK STATUS ================= */}
              <div className="px-3 pt-3">
                {canToggle && (
                  <button
                    onClick={() => {
                      handleStatusToggle(brand.UserID, !isActive);
                      setOpenMenuId(null);
                    }}
                    className={`group w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${isActive
                      ? 'bg-emerald-50/70 border-emerald-100 hover:bg-emerald-50 hover:border-emerald-200'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${isActive ? 'bg-emerald-100' : 'bg-gray-200'
                          }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-gray-400'
                            }`}
                        />
                      </div>

                      <div className="text-left">
                        <p
                          className={`text-[12px] font-semibold ${isActive ? 'text-emerald-700' : 'text-gray-700'
                            }`}
                        >
                          Account {isActive ? 'Active' : 'Inactive'}
                        </p>

                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {isActive
                            ? 'Student can access the account'
                            : 'Account access is currently disabled'}
                        </p>
                      </div>
                    </div>

                    {/* Toggle */}
                    <div
                      className={`relative w-9 h-5 rounded-full transition-colors ${isActive ? 'bg-emerald-500' : 'bg-gray-300'
                        }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${isActive ? 'left-[18px]' : 'left-0.5'
                          }`}
                      />
                    </div>
                  </button>
                )}
              </div>

              {/* ================= ACTIONS ================= */}
              <div className="px-3 pt-4 pb-2">
                <div className="flex items-center justify-between px-2 mb-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em]">
                    Quick Actions
                  </p>

                  <span className="text-[9px] text-gray-300">
                    {4} available
                  </span>
                </div>

                {/* Add Parent */}
                {canAdmit && (
                  <button
                    onClick={() => {
                      handleAddParentAccount(brand.UserID);
                      setOpenMenuId(null);
                    }}
                    className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-purple-50 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-purple-100 group-hover:bg-purple-200 flex items-center justify-center shrink-0 transition-colors">
                      <svg
                        className="w-4 h-4 text-purple-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                        />
                      </svg>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-gray-700 group-hover:text-purple-700">
                        Add Parent Account
                      </p>
                      <p className="text-[10px] text-gray-400">
                        Create parent access
                      </p>
                    </div>

                    <svg
                      className="w-3.5 h-3.5 text-gray-300 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                )}

                {/* View Profile */}
                <button
                  onClick={() => {
                    handleViewProfile(brand.UserID);
                    setOpenMenuId(null);
                  }}
                  className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-blue-50 transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center shrink-0 transition-colors">
                    <svg
                      className="w-4 h-4 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-gray-700 group-hover:text-blue-700">
                      View Profile
                    </p>
                    <p className="text-[10px] text-gray-400">
                      View complete student details
                    </p>
                  </div>

                  <svg
                    className="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>

                {/* Send SMS */}
                {canSms && (
                  <button
                    onClick={() => {
                      handleSendSMS(brand.UserID);
                      setOpenMenuId(null);
                    }}
                    className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-50 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 group-hover:bg-emerald-200 flex items-center justify-center shrink-0 transition-colors">
                      <svg
                        className="w-4 h-4 text-emerald-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-gray-700 group-hover:text-emerald-700">
                        Send SMS
                      </p>
                      <p className="text-[10px] text-gray-400">
                        Send a message to student
                      </p>
                    </div>

                    <svg
                      className="w-3.5 h-3.5 text-gray-300 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                )}

                {/* ID Card */}
                {canIdCard && (
                  <button
                    onClick={() => {
                      handleGenerateIDCard(brand.UserID);
                      setOpenMenuId(null);
                    }}
                    className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-amber-50 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center shrink-0 transition-colors">
                      <svg
                        className="w-4 h-4 text-amber-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.418.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                        />
                      </svg>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-gray-700 group-hover:text-amber-700">
                        Generate ID Card
                      </p>
                      <p className="text-[10px] text-gray-400">
                        Create printable student ID
                      </p>
                    </div>

                    <svg
                      className="w-3.5 h-3.5 text-gray-300 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* ================= DANGER ZONE ================= */}
              <div className="mx-3 mb-3 border-t border-gray-100 pt-2">
                {canDelete && (
                  <button
                    onClick={() => {
                      handleDelete(brand.UserID);
                      setOpenMenuId(null);
                    }}
                    className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-red-50 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-red-50 group-hover:bg-red-100 flex items-center justify-center shrink-0 transition-colors">
                      <svg
                        className="w-4 h-4 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </div>

                    <div className="flex-1">
                      <p className="text-[12px] font-semibold text-red-600">
                        Delete Student
                      </p>
                      <p className="text-[10px] text-red-400/80">
                        Permanently remove this account
                      </p>
                    </div>
                  </button>
                )}
              </div>

              {/* Bottom subtle line */}
              <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
            </div>,
            document.body
          );
        })()}
    </div>
  );
};

export default StudentInfo;