
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink, useLocation } from 'react-router-dom';
import { permissionsDataList } from '../../Data/permissions';
import { useGetAllUserPermissionsQuery } from '../../features/permission/permissionSlice';
import { useGetMyModulesQuery } from '../../features/modules/modulesSlice';
import useTranslate from '../../utils/Translate';
import Loading from '../Loading/Loading';
import SvgIcon from '../icons/SvgIcon';
import { menuData } from './data';

const getDashboardPath = (route) => {
  const normalizedRoute = String(route ?? '')
    .replace(/^\/+/, '')
    .replace(/^dashboard\/?/, '');
  return normalizedRoute ? `/dashboard/${normalizedRoute}` : '/dashboard';
};

const SideBar = () => {
  const [openMenuId, setOpenMenuId] = useState(null);
  const location = useLocation();
  const translate = useTranslate();
  const { user } = useSelector((state) => state.auth);
  const permissionType = user?.permissionType;

  const checkPaymentRoute = () => {
    if (permissionType === 1) {
      return true;
    }
    return false;
  };
  const {
    data: permissions,
    isLoading,
    isError,
    isFetching,
  } = useGetAllUserPermissionsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  // moduleId দেওয়া মেনু শুধু মডিউল চালু থাকলে দেখায়
  const { data: moduleData } = useGetMyModulesQuery(undefined, { refetchOnMountOrArgChange: true });
  const activeModuleIds = moduleData?.activeIds;

  const hasPermission = (...permissionIds) => {
    if (!permissionIds.length || !permissions?.data) return false;
    return permissionIds.some((permissionId) => {
      const perm = permissions.data.find(
        (p) => p.PermissionListID === permissionId
      );
      return (
        perm?.PermissionView === true ||
        perm?.PermissionInsert === true ||
        perm?.PermissionEdit === true ||
        perm?.PermissionDelete === true
      );
    });
  };

  const filteredMenuData = useMemo(() => {
    if (!permissions?.data || !user) return []; // Check permissions.data instead of permissions

    return menuData
      .map((menu) => {
        if (Array.isArray(menu.subMenu)) {
          const filteredSubMenu = menu.subMenu.filter((subItem) => {
            if (subItem.moduleId && !activeModuleIds?.includes(subItem.moduleId)) return false;
            /**
             * Main Route
             * General Information
             * Complete
             */
            if (subItem.name === 'New User') {
              return hasPermission(permissionsDataList.user_entry);
            }
            if (subItem.name === 'User Reports') {
              return hasPermission(permissionsDataList.user_report);
            }
            if (subItem.name === 'SMS') {
              return hasPermission(permissionsDataList.sms);
            }
            if (subItem.name === 'All Madrasah') {
              return typeof permissionType === 'number' && permissionType <= 4;
            }
            if (
              subItem.name === 'Attendance Device' ||
              subItem.name === 'Device User' ||
              subItem.name === 'Device Time Settings' ||
              subItem.name === 'Attendance SMS' ||
              subItem.name === 'Manual Attendance' ||
              subItem.name === 'Live Attendance' ||
              subItem.name === 'Attendance Report'
            ) {
              return hasPermission(permissionsDataList.settings);
            }
            // পারমিশন ব্যবস্থাপনা: শুধু অ্যাডমিন (১-৫), backend-এও একই নিয়ম
            if (subItem.name === 'Permission Management') {
              return typeof permissionType === 'number' && permissionType <= 5;
            }
            // শিক্ষকের আইডি কার্ড: শুধু অ্যাডমিন (১-৫), সাধারণ Users পাবে না
            if (subItem.name === 'Teacher ID Card') {
              return typeof permissionType === 'number' && permissionType <= 5;
            }
            if (subItem.name === 'RFID Card') {
              return typeof permissionType === 'number' && permissionType <= 4;
            }
            if (subItem.name === 'Institution Information') {
              return hasPermission(permissionsDataList.institute_info);
            }
            if (subItem.name === 'Month Name') {
              return hasPermission(permissionsDataList.month_name);
            }
            if (subItem.name === 'User Image') {
              return hasPermission(permissionsDataList.user_photo);
            }
            /**
             * Main Route
             * Student
             */
            if (subItem.name === 'Session') {
              return hasPermission(permissionsDataList.academic_year);
            }
            if (subItem.name === 'Class') {
              return hasPermission(permissionsDataList.class);
            }
            if (subItem.name === 'Class & Sub Class List') {
              return hasPermission(permissionsDataList.class);
            }
            if (subItem.name === 'Sub Class') {
              return hasPermission(permissionsDataList.sub_class);
            }
            if (subItem.name === 'Students Admission') {
              return hasPermission(permissionsDataList.student_admission);
            }
            if (subItem.name === 'English & Arobi Name') {
              return hasPermission(
                permissionsDataList.english_name_entry ||
                permissionsDataList.arabic_name_entry
              );
            }
            if (subItem.name === 'Book') {
              return hasPermission(permissionsDataList.kitab_entry);
            }
            if (subItem.name === 'Group Distribution') {
              return hasPermission(permissionsDataList.student_group_setting);
            }
            if (subItem.name === 'Data Export') {
              return hasPermission(permissionsDataList.user_report);
            }
            if (subItem.name === 'Certificate of Attestation') {
              return hasPermission(permissionsDataList.certificate);
            }
            if (subItem.name === 'Students Report') {
              return hasPermission(permissionsDataList.student_report);
            }
            if (subItem.name === 'Online Admission') {
              return hasPermission(permissionsDataList.student_admission);
            }
            if (subItem.name === 'Student ID Card') {
              return hasPermission(permissionsDataList.student_id_card);
            }
            if (subItem.name === 'Class Routine') {
              return hasPermission(permissionsDataList.class);
            }
            /**
             * Main Route
             * Exam
             */
            if (subItem.name === 'Exam') {
              return hasPermission(permissionsDataList.exam_name);
            }
            if (subItem.name === 'Exam Fee Determine') {
              return hasPermission(permissionsDataList.exam_fee_setting);
            }
            if (subItem.name === 'Exam Condition') {
              return hasPermission(permissionsDataList.exam_condition);
            }

            // if (subItem.name === 'List of Candidates') {
            //   return hasPermission(permissionsDataList.exam_list_generation);
            // }
            if (subItem.name === 'Exam Group Select') {
              return hasPermission(permissionsDataList.exam_list_generation);
            }
            if (subItem.name === 'Talent Condition') {
              return hasPermission(permissionsDataList.merit_condition);
            }

            if (subItem.name === 'Exam Admit Card') {
              return hasPermission(permissionsDataList.admit_card);
            }
            if (subItem.name === 'Exam Routing Create') {
              return hasPermission(permissionsDataList.routine_with_signature);
            }
            if (subItem.name === 'Setup Exam Room') {
              return hasPermission(permissionsDataList.routine_with_signature);
            }

            /**
             * Main Route
             * Result
             */
            if (subItem.name === 'Result Entry & Publish') {
              return hasPermission(permissionsDataList.result_entry);
            }
            if (subItem.name === 'Average V: Report') {
              return hasPermission(permissionsDataList.result_report);
            }

            /**
             * Main Route
             * Darul Ikama
             */
            if (subItem.name === 'Character Report') {
              return hasPermission(permissionsDataList.certificate);
            }
            if (subItem.name === 'Gate pass and leave') {
              return hasPermission(permissionsDataList.gate_pass_leave);
            }
            /**
             * Main Route
             * Accounting
             */
            if (subItem.name === 'Deposit Costs') {
              return hasPermission(permissionsDataList.income_expense);
            }
            if (subItem.name === 'Deposit Costs Report') {
              return hasPermission(permissionsDataList.income_expense_report);
            }
            if (subItem.name === 'Fee Setting') {
              return hasPermission(permissionsDataList.fee_setting);
            }
            if (subItem.name === 'Student Fee Collection') {
              return hasPermission(permissionsDataList.collect_student_fee);
            }
            if (subItem.name === 'Dues List') {
              return hasPermission(permissionsDataList.due_list);
            }
            if (subItem.name === 'Monthly Dues') {
              return hasPermission(permissionsDataList.monthly_due_list);
            }
            if (subItem.name === 'Fee Collection Report') {
              return hasPermission(permissionsDataList.transaction_report);
            }
            if (subItem.name === 'Balance Transfer') {
              return hasPermission(permissionsDataList.balance_transfer);
            }
            if (subItem.name === 'Delete Edit Record') {
              return hasPermission(permissionsDataList.user_transaction);
            }
            /**
             * Main Route
             * Accounting
             */
            if (subItem.name === 'Teacher Info') {
              return hasPermission(permissionsDataList.teacher_info);
            }
            if (subItem.name === 'Pay-role Heading') {
              return hasPermission(permissionsDataList.teacher_payroll);
            }
            if (subItem.name === 'Pay-role Name') {
              return hasPermission(permissionsDataList.teacher_payroll_name);
            }
            if (subItem.name === 'Students Report') {
              return hasPermission(permissionsDataList.teacher_report);
            }
            if (subItem.name === 'Designation') {
              return hasPermission(permissionsDataList.teacher_designation);
            }

            if (subItem.name === 'Exam Report') {
              return hasPermission(permissionsDataList.exam_report);
            }

            if (subItem.name === 'Point Result Entry') {
              return hasPermission(permissionsDataList.result_entry);
            }

            if (subItem.name === 'Point Based Mark Sheet') {
              return hasPermission(permissionsDataList.marksheet);
            }
            if (subItem.name === 'Teacher Subject Assign') {
              return hasPermission(permissionsDataList.result_teacher_subject_asign);
            }

            // Payment

            if (subItem.name === 'Maddrasah Payment Info') {
              return checkPaymentRoute();
            }

            return true; // Default allow
          });

          return { ...menu, subMenu: filteredSubMenu };
        }

        return menu;
      })
      .filter((menu) => {
        if (Array.isArray(menu.subMenu)) {
          return menu.subMenu.length > 0;
        }
        return true;
      });
  }, [permissions?.data, user, permissionType, activeModuleIds]); // Updated to permissions.data

  // useEffect(() => {
  //   if (!permissions?.data || !user) return; // Check permissions.data instead of permissions
  //   filteredMenuData.forEach((menu) => {
  //     if (Array.isArray(menu.subMenu)) {
  //       const activeSubMenu = menu.subMenu.find((item) =>
  //         location.pathname.startsWith(item.route)
  //       );
  //       if (activeSubMenu) {
  //         setOpenMenuId(menu.id);
  //       }
  //     }
  //   });
  // }, [location.pathname, filteredMenuData, permissions?.data, user]);
  // 1) In the useEffect that auto-expands the matching parent menu:
  useEffect(() => {
    if (!permissions?.data || !user) return;
    // Match whole path segments (not plain text): "/dashboard/device/time-settings" must not
    // match the Settings menu's "settings" route. The longest matching sub-route wins.
    const pathname = location.pathname.replace(/\/+$/, '');
    let best = null;
    filteredMenuData.forEach((menu) => {
      if (!Array.isArray(menu.subMenu)) return;
      menu.subMenu.forEach((item) => {
        const path = getDashboardPath(item.route);
        if (pathname === path || pathname.startsWith(`${path}/`)) {
          if (!best || path.length > best.length) best = { id: menu.id, length: path.length };
        }
      });
    });
    if (best) setOpenMenuId(best.id);
  }, [location.pathname, filteredMenuData, permissions?.data, user]);

  const handleToggle = (id) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  if (isLoading || isFetching) return <Loading />;

  if (isError)
    return <div className="p-4 text-red-500">Failed to load menu.</div>;

  return (

    <aside className="h-[calc(100vh-64px)] font-default lg:h-full overflow-y-auto w-[250px] bg-white shadow-[2px_0_4px_rgba(0,0,0,0.1)] text-sm text-black scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 scrollbar-thumb-rounded-full print:hidden">
      <nav className="mt-4">
        <ul className="space-y-2 pb-[100px] sideb">
          {filteredMenuData.map((menu) => (
            <li key={menu.id}>
              {Array.isArray(menu.subMenu) ? (
                <>
                  <button
                    onClick={() => handleToggle(menu.id)}
                    className={`w-full flex px-4 items-center justify-between border-l-6 border-solid gap-2 py-2.5 ${location.pathname.includes(menu.route)
                      ? 'bg-[#b3dcff] text-[#007af7] border-l-[#007af7]'
                      : 'hover:text-[#007af7] hover:bg-[#c5e4ff] border-l-transparent'
                      }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <SvgIcon name={menu.icon} size={24} />
                      {translate(menu.name)}
                    </div>

                    <span>
                      {openMenuId === menu.id ? (
                        <SvgIcon name="FaChevronUp" size={14} />
                      ) : (
                        <SvgIcon name="FaChevronDown" size={14} />
                      )}
                    </span>
                  </button>

                  <ul
                    className={`relative text-gray-600 overflow-hidden transition-all duration-300 ease-in-out ${openMenuId === menu.id
                      ? 'max-h-[1000px] opacity-100'
                      : 'max-h-0 opacity-0'
                      }`}
                  >
                    <div className="absolute top-0 bottom-0 left-6 w-px border-l-2 border-dashed border-[#007af7] z-0" />

                    {menu.subMenu.map((item) => (
                      <li
                        key={item.id}
                        className="relative z-10 pl-[26px]"
                      >
                        <NavLink
                          to={getDashboardPath(item.route)}
                          end
                          className={({ isActive }) =>
                            `flex items-center gap-2 py-2 pl-4 rounded-md transition ${isActive
                              ? 'bg-[#b3dcff] text-[#007af7] font-semibold'
                              : 'hover:text-[#007af7] hover:bg-[#c5e4ff]'
                            }`
                          }
                        >
                          {/* আইকন যোগ করার কোড */}
                          {item.icon && (
                            <SvgIcon name={item.icon} size={16} className="text-current" />
                          )}

                          {translate(item.name)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <NavLink
                  to={getDashboardPath(menu.route)}
                  end  // 👈 Add this line
                  onClick={() => setOpenMenuId(null)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 py-2 px-4 border-l-6 border-solid transition ${isActive
                      ? 'bg-[#b3dcff] text-[#007af7] border-l-[#007af7] font-semibold'
                      : 'hover:text-[#007af7] hover:bg-[#c5e4ff] border-l-transparent'
                    }`
                  }
                >
                  <SvgIcon
                    name={menu.icon}
                    size={20}
                    className="text-current"
                  />
                  {translate(menu.name)}
                </NavLink>
                // <NavLink
                //   to={getDashboardPath(menu.route)}
                //   onClick={() => setOpenMenuId(null)}
                //   className={({ isActive }) =>
                //     `flex items-center gap-2 py-2 px-4 border-l-6 border-solid transition ${isActive
                //       ? 'bg-[#b3dcff] text-[#007af7] border-l-[#007af7] font-semibold'
                //       : 'hover:text-[#007af7] hover:bg-[#c5e4ff] border-l-transparent'
                //     }`
                //   }
                // >
                //   <SvgIcon
                //     name={menu.icon}
                //     size={14}
                //     className="text-current"
                //   />
                //   {translate(menu.name)}
                // </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>

  );
};

export default SideBar;
