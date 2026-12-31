/**
 * Check if user has specific permission type for any of the given permission IDs.
 * @param {Array} permissions - Array of user permissions [{PermissionListID, PermissionView, PermissionInsert, PermissionEdit, PermissionDelete}]
 * @param {Array|number} permissionIds - One or more permission IDs to check
 * @param {string} type - Optional: "view" | "insert" | "edit" | "delete" (default: "view")
 * @returns {boolean} - true if user has that type permission
 */
export const hasAnyPermission = (permissions, permissionIds, type = 'view') => {
  if (!permissions || !Array.isArray(permissions)) return false;

  const permTypeKeyMap = {
    view: 'PermissionView',
    insert: 'PermissionInsert',
    edit: 'PermissionEdit',
    delete: 'PermissionDelete',
  };

  const key = permTypeKeyMap[type.toLowerCase()] || 'PermissionView';

  const ids = Array.isArray(permissionIds) ? permissionIds : [permissionIds];

  return permissions.some(
    (p) => ids.includes(p.PermissionListID) && p[key] === true
  );
};

/**
 * মেনু বা পেজে ঢোকা যাবে কিনা। সাইডবার আর RequirePermission দুটোই এটা দেখে, তাই নিয়ম একটাই থাকে।
 * permission: একটা ID বা কয়েকটার তালিকা, যেকোনো একটার যেকোনো ক্ষমতা থাকলেই হয়
 * maxType: PermissionTypeID এই সংখ্যা বা তার কম; open: সবাই। কোনো নিয়ম না থাকলে false
 */
export const canAccess = ({ permission, maxType, open }, permissions, permissionType) => {
  // Owner সব পায়; তার তালিকা মাদরাসার পুরোনো টেবিল থেকে আসে, তাতে নতুন পারমিশন (১৪৮+) নেই
  if (open || Number(permissionType) === 1) return true;
  if (!permission && !maxType) return false;
  if (maxType && !(Number(permissionType) >= 1 && Number(permissionType) <= maxType)) return false;
  if (!permission) return true;
  const ids = [permission].flat();
  return (permissions || []).some(
    (p) =>
      ids.includes(p.PermissionListID) &&
      Boolean(p.PermissionView || p.PermissionInsert || p.PermissionEdit || p.PermissionDelete)
  );
};
