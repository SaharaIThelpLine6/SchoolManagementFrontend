import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import Loading from "../components/Loading/Loading";
import { useGetAllUserPermissionsQuery } from "../features/permission/permissionSlice";
import { canAccess } from "../utils/permissionUtils";

// permissionId: একটা ID বা তালিকা; maxType: PermissionTypeID সর্বোচ্চ কত। সাইডবারের data.js-এর নিয়মের সাথে মিল রাখতে হবে
export const RequirePermission = ({ permissionId, maxType, children }) => {
  const { user } = useSelector((state) => state.auth);
  const {
    data: permissions,
    isLoading,
    isError,
  } = useGetAllUserPermissionsQuery();

  if (isLoading || !user) return <Loading />;

  if (isError || !permissions?.data) return <Navigate to="/" />;

  if (!canAccess({ permission: permissionId, maxType }, permissions.data, user.permissionType)) return <Navigate to="/" />;
  return children;
};
