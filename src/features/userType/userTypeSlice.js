import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { paymentSlice } from "../payment/paymentSlice";
import { teachersSlice } from "../teachers/teachersSlice";

// ইউজার (শিক্ষক/স্টাফ) বদলালে আলাদা api (teachersSlice) এর ক্যাশও রিফ্রেশ করতে হয়:
// RTK tag শুধু নিজের createApi-র ভেতরে কাজ করে
const refreshTeacherCaches = (dispatch) =>
  dispatch(teachersSlice.util.invalidateTags(['Teacher', 'SalaryReport', 'Payment']));

const API_URL = import.meta.env.VITE_SERVER_URL;

export const userTypeSlice = createApi({
  reducerPath: 'userType',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api/users`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['UserType', 'User', 'Madrasah', 'LoginUsers', 'UserCodeCheck'], // Define your tag type
  endpoints: (builder) => ({
    getUserTypes: builder.query({
      query: () => 'user_type',
      providesTags: ['UserType'], // This query provides this tag
    }),
    getUserCodeCheck: builder.query({
      query: (UserTypeID) => `user_code_check?UserTypeID=${UserTypeID}`,
      providesTags: ['UserCodeCheck'],
    }),
    getGuardianOccupationType: builder.query({
      query: () => `guardian_occupation_type`,
    }),
    getUserBySearch: builder.query({
      query: ({ search, ClassID, SessionID, UserTypeID }) => {
        const params = new URLSearchParams();
        if (search) {
          params.append('search', search);
        }
        if (ClassID) params.append('ClassID', ClassID);
        if (UserTypeID) params.append('UserTypeID', UserTypeID);
        if (SessionID) params.append('SessionID', SessionID);
        return `search_user?${params.toString()}`;
      },
      providesTags: ['User'],
    }),
    // Logged-in user's name and permission name (header dropdown)
    getMyProfile: builder.query({
      query: () => 'my_profile',
    }),
    // Search by user code, name or mobile number (dashboard quick actions)
    quickUserSearch: builder.query({
      query: (search) => `quick_user_search?${new URLSearchParams({ search })}`,
      providesTags: ['User'],
    }),
    getAllMadrasah: builder.query({
      query: ({ page, limit, search, filter }) => ({
        url: 'all_madrasah',
        params: { page, limit, search, filter },
      }),
      providesTags: ['Madrasah'],
    }),
    getCurrentMadrasah: builder.query({
      query: (school_id) => `madrasah/${school_id}`,
      providesTags: ['Madrasah'],
    }),
    getMadrasahStats: builder.query({
      query: () => 'all_madrasah_status',
      providesTags: ['Madrasah'],
    }),
    getLoginUsers: builder.query({
      query: () => 'get_all_login_users',
      providesTags: ['LoginUsers'],
    }),
    toggleMadrasahAction: builder.mutation({
      query: (id) => ({
        url: `madrasah/${id}/toggle-action`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Madrasah'],
    }),
    // অ্যাডমিন প্যানেল থেকে কোনো মাদরাসায় লগইন — ঐ মাদরাসার টোকেন ফেরত দেয়
    adminLoginToMadrasah: builder.mutation({
      query: (userCode) => ({
        url: `madrasah/${encodeURIComponent(userCode)}/admin-login`,
        method: 'POST',
      }),
    }),
    postLoginUser: builder.mutation({
      query: (data) => ({
        url: 'create_login_user',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['LoginUsers'],
    }),
    updateLoginUserNameChange: builder.mutation({
      query: ({ id, data }) => ({
        url: `update_login_user_name/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['LoginUsers'],
    }),
    updateLoginUserTypeChange: builder.mutation({
      query: ({ id, permissionTypeId, school_id }) => ({
        url: `update_login_user_type/${id}`,
        method: 'PUT',
        body: { permissionTypeId, school_id },
      }),
      invalidatesTags: ['LoginUsers'],
    }),
    updateLoginUserPasswordChange: builder.mutation({
      query: ({ id, data }) => ({
        url: `update_login_user_password/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['LoginUsers'],
    }),
    updatePassword: builder.mutation({
      query: (data) => ({
        url: "updat_password",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["LoginUsers"],
    }),
    updateLoginUserStatusChange: builder.mutation({
      query: ({ id, data }) => ({
        url: `update_login_user_status/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['LoginUsers'],
    }),
    postUser: builder.mutation({
      query: (data) => ({
        url: 'insert_user_info',
        method: 'POST',
        body: data,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            paymentSlice.util.invalidateTags(['MadrashaQuotaInfo'])
          );
          refreshTeacherCaches(dispatch);
        } catch (err) {
          console.error(err);
        }
      },
      invalidatesTags: ['Users'],
    }),
    getAllUsers: builder.query({
      query: ({ page = 1, limit = 10, userTypeID }) => {
        let url = `/?page=${page}&limit=${limit}`;
        if (userTypeID) {
          url += `&usertype=${userTypeID}`;
        }
        return {
          url,
          method: 'GET',
        };
      },
      providesTags: ['Users'],
    }),
    //

    updateUser: builder.mutation({
      query: ({ id, payload }) => ({
        url: `update_user_info/${id}`,
        method: 'PUT',
        body: payload,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            paymentSlice.util.invalidateTags(['MadrashaQuotaInfo'])
          );
          refreshTeacherCaches(dispatch);
        } catch (err) {
          console.error(err);
        }
      },
      invalidatesTags: ['Users', 'MadrashaQuotaInfo'],
    }),
    getSingleUser: builder.query({
      query: (id) => `get_single_user/${id}`,
      providesTags: ['Users'],
    }),
    getFilteredUsers: builder.query({
      query: ({
        page = 1,
        limit = 10,
        userTypeID,
        filterTypeId,
        filterValue,
      }) => {
        const params = new URLSearchParams();

        params.append('page', page);
        params.append('limit', limit);

        if (userTypeID) params.append('userTypeID', userTypeID);
        if (filterTypeId) params.append('filterTypeId', filterTypeId);
        if (filterValue) params.append('filterValue', filterValue);

        return `/user_filter?${params.toString()}`;
      },
      providesTags: ['Users'],
    }),

    getUserInfoBySearch: builder.query({
      query: ({
        page = 1,
        limit = 10,
        search,
        FilterTypeId,
      }) => {

        const params = new URLSearchParams();

        params.append("page", page);
        params.append("limit", limit);

        if (search) {
          params.append("search", search);
        }

        if (FilterTypeId) {
          params.append("FilterTypeId", FilterTypeId);
        }

        return `/get_user_by_filter?${params.toString()}`;
      },

      providesTags: ["Users"],
    }),
    getTeacherInfoBySearch: builder.query({
      query: ({
        page = 1,
        limit = 10,
        search,
        FilterTypeId,
      }) => {

        const params = new URLSearchParams();

        params.append("page", page);
        params.append("limit", limit);

        if (search) {
          params.append("search", search);
        }

        if (FilterTypeId) {
          params.append("FilterTypeId", FilterTypeId);
        }

        return `/get_teacher_by_filter?${params.toString()}`;
      },

      providesTags: ["Users"],
    }),
    getNewAccessToken: builder.mutation({
      query: ({ user_code }) => {
        const params = new URLSearchParams();
        params.append('user_code', user_code);
        return {
          url: `/generate_accesstoken?${params.toString()}`,
          method: 'GET'
        };
      }
    }),
    updateUserStatus: builder.mutation({
      query: ({ id, UserAction }) => ({
        url: `user_status_update/${id}`,
        method: 'PUT',
        body: {
          UserAction,
        },
      }),
      invalidatesTags: ['Users'],
      // শিক্ষক সক্রিয়/নিষ্ক্রিয় হলে বেতন পেজের শিক্ষক তালিকাও বদলাবে
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          refreshTeacherCaches(dispatch);
        } catch {
          /* ব্যর্থ হলে কিছু রিফ্রেশ করার দরকার নেই */
        }
      },
    }),
    getUserFullInfo: builder.query({
      query: (UserCode) => `${API_URL}/api/academic/user_full_info/${UserCode}`,
    }),
  }),
});

export const {
  useGetUserTypesQuery,
  useGetUserBySearchQuery,
  useLazyGetUserBySearchQuery,
  useLazyQuickUserSearchQuery,
  useGetMyProfileQuery,
  useGetAllMadrasahQuery,
  useGetMadrasahStatsQuery,
  useToggleMadrasahActionMutation,
  useAdminLoginToMadrasahMutation,
  useGetLoginUsersQuery,
  usePostLoginUserMutation,
  useUpdateLoginUserNameChangeMutation,
  useUpdateLoginUserPasswordChangeMutation,
  useUpdateLoginUserStatusChangeMutation,
  useUpdateLoginUserTypeChangeMutation,
  useGetCurrentMadrasahQuery,
  useGetUserCodeCheckQuery,
  usePostUserMutation,
  useUpdateUserMutation,
  useGetAllUsersQuery,
  useGetSingleUserQuery,
  useGetFilteredUsersQuery,
  useLazyGetUserInfoBySearchQuery,
  useGetNewAccessTokenMutation,
  useUpdateUserStatusMutation,
  useGetGuardianOccupationTypeQuery,
  useGetUserFullInfoQuery,
  useUpdatePasswordMutation,
  useLazyGetTeacherInfoBySearchQuery
} = userTypeSlice;
