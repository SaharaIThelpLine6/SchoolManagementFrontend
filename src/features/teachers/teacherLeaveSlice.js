// শিক্ষকদের গেইটপাশ ও ছুটির API (/api/teacher-leave); store এ আলাদা কিছু যোগ করতে হয় না
import { teachersSlice } from './teachersSlice';

const URL = `${import.meta.env.VITE_SERVER_URL}/api/teacher-leave`;

const teacherLeaveApi = teachersSlice
  .enhanceEndpoints({ addTagTypes: ['TeacherLeave', 'TeacherLeaveType'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getTeacherLeaves: builder.query({
        query: (params) => ({ url: URL, params }),
        providesTags: ['TeacherLeave'],
      }),
      getLeaveTeachers: builder.query({ query: () => `${URL}/teachers` }),
      saveTeacherLeave: builder.mutation({
        query: ({ LeaveID, ...body }) => ({ url: LeaveID ? `${URL}/${LeaveID}` : URL, method: LeaveID ? 'PUT' : 'POST', body }),
        invalidatesTags: ['TeacherLeave', 'AbsenceCut'],
      }),
      decideTeacherLeave: builder.mutation({
        query: ({ LeaveID, ...body }) => ({ url: `${URL}/${LeaveID}/decision`, method: 'POST', body }),
        invalidatesTags: ['TeacherLeave', 'AbsenceCut'],
      }),
      deleteTeacherLeave: builder.mutation({
        query: (LeaveID) => ({ url: `${URL}/${LeaveID}`, method: 'DELETE' }),
        invalidatesTags: ['TeacherLeave', 'AbsenceCut'],
      }),
      getTeacherLeaveTypes: builder.query({ query: () => `${URL}/types`, providesTags: ['TeacherLeaveType'] }),
      saveTeacherLeaveType: builder.mutation({
        query: ({ LeaveTypeID, TypeName }) => ({
          url: LeaveTypeID ? `${URL}/types/${LeaveTypeID}` : `${URL}/types`,
          method: LeaveTypeID ? 'PUT' : 'POST',
          body: { TypeName },
        }),
        invalidatesTags: ['TeacherLeaveType', 'TeacherLeave'],
      }),
      deleteTeacherLeaveType: builder.mutation({
        query: (LeaveTypeID) => ({ url: `${URL}/types/${LeaveTypeID}`, method: 'DELETE' }),
        invalidatesTags: ['TeacherLeaveType'],
      }),
    }),
  });

export const {
  useGetTeacherLeavesQuery,
  useGetLeaveTeachersQuery,
  useSaveTeacherLeaveMutation,
  useDecideTeacherLeaveMutation,
  useDeleteTeacherLeaveMutation,
  useGetTeacherLeaveTypesQuery,
  useSaveTeacherLeaveTypeMutation,
  useDeleteTeacherLeaveTypeMutation,
} = teacherLeaveApi;
