// পারমিশন ব্যবস্থাপনা পেজের API (/api/permission-manage); store এ আলাদা কিছু যোগ করতে হয় না
import { permissionSlice } from './permissionSlice';
import { teachersSlice } from '../teachers/teachersSlice';
import { userTypeSlice } from '../userType/userTypeSlice';

const URL = `${import.meta.env.VITE_SERVER_URL}/api/permission-manage`;
// PermissionLists = পুরনো "ব্যবহারকারীর ভূমিকা" পেজের তালিকা, সেটাও নতুন করে আসবে
const changed = { invalidatesTags: ['PermissionManage', 'PermissionLists'] };

// পুরনো পেজগুলোর তালিকা অন্য api-তে থাকে, তাই সেগুলো আলাদা করে রিফ্রেশ করতে হয়
const refresh = (slice, tags) => async (_, { dispatch, queryFulfilled }) => {
  try {
    await queryFulfilled;
    dispatch(slice.util.invalidateTags(tags));
  } catch {
    // ভুল হলে পেজ নিজেই বার্তা দেখায়
  }
};
const refreshLogins = { ...changed, onQueryStarted: refresh(userTypeSlice, ['LoginUsers']) };
const refreshDesignations = { ...changed, onQueryStarted: refresh(teachersSlice, ['Designation', 'Teacher', 'SalaryReport']) };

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
        ...refreshLogins,
      }),
      createLogin: builder.mutation({
        query: (body) => ({ url: `${URL}/users`, method: 'POST', body }),
        ...refreshLogins,
      }),
      changeLoginPassword: builder.mutation({
        query: ({ id, password }) => ({ url: `${URL}/users/${id}/password`, method: 'PUT', body: { password } }),
      }),
      createPermissionDesignation: builder.mutation({
        query: (body) => ({ url: `${URL}/designations`, method: 'POST', body }),
        ...refreshDesignations,
      }),
      renamePermissionDesignation: builder.mutation({
        query: ({ id, name }) => ({ url: `${URL}/designations/${id}/name`, method: 'PUT', body: { name } }),
        ...refreshDesignations,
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
  useCreateLoginMutation,
  useChangeLoginPasswordMutation,
  useCreatePermissionDesignationMutation,
  useRenamePermissionDesignationMutation,
} = permissionManageApi;
