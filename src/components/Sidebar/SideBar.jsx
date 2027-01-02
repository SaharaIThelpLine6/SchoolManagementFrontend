
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink, useLocation } from 'react-router-dom';
import { useGetAllUserPermissionsQuery } from '../../features/permission/permissionSlice';
import { useGetMyModulesQuery } from '../../features/modules/modulesSlice';
import { canAccess } from '../../utils/permissionUtils';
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

  const filteredMenuData = useMemo(() => {
    if (!permissions?.data || !user) return []; // Check permissions.data instead of permissions

    return menuData
      .map((menu) => {
        if (Array.isArray(menu.subMenu)) {
          const filteredSubMenu = menu.subMenu.filter(
            (subItem) =>
              (!subItem.moduleId || activeModuleIds?.includes(subItem.moduleId)) &&
              canAccess(subItem, permissions.data, permissionType)
          );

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
