// পারমিশন ব্যবস্থাপনা পেজের API (/api/permission-manage); store এ আলাদা কিছু যোগ করতে হয় না
import { permissionSlice } from './permissionSlice';

const URL = `${import.meta.env.VITE_SERVER_URL}/api/permission-manage`;
// PermissionLists = পুরনো "ব্যবহারকারীর ভূমিকা" পেজের তালিকা, সেটাও নতুন করে আসবে
const changed = { invalidatesTags: ['PermissionManage', 'PermissionLists'] };

const permissionManageApi = permissionSlice
  .enhanceEndpoints({ addTagTypes: ['PermissionManage', 'PermissionLists'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPermissionManage: builder.query({ query: () => URL, providesTags: ['PermissionManage'] }),
      saveDesignationPermission: builder.mutation({
        query: ({ id, perms }) => ({ url: `${URL}/designations/${id}`, method: 'PUT', body: { perms } }),
        ...changed,
      }),
      saveUserPermission: builder.mutation({
        query: ({ id, ...body }) => ({ url: `${URL}/users/${id}`, method: 'PUT', body }),
        ...changed,
      }),
      syncPermissions: builder.mutation({
        query: (userIds) => ({ url: `${URL}/sync`, method: 'POST', body: { userIds } }),
        ...changed,
      }),
    }),
  });

export const {
  useGetPermissionManageQuery,
  useSaveDesignationPermissionMutation,
  useSaveUserPermissionMutation,
  useSyncPermissionsMutation,
} = permissionManageApi;
