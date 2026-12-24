import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import Button from '../components/Button/Button';
import DeleteButton from '../components/Button/DeleteButton';
import EditButton from '../components/Button/EditButton';
import Loading from '../components/Loading/Loading';
import ToggleSwitch from '../components/Switchers/ToggleSwitch';
import { permissionsDataList } from '../Data/permissions';
import { setPageName } from '../features/auth/authSlice';
import {
  useDeleteSessionMutation,
  useGetSessionsQuery,
  useReorderSessionsMutation,
  useStatusUpdateSessionMutation,
} from '../features/session/sessionSlice';
import { ViewPermission } from '../Routes/ViewPermission';
import { showModal } from '../utils/ModalControlar';
import useTranslate from '../utils/Translate';
import SvgIcon from '../components/icons/SvgIcon';

// বাংলা সংখ্যা (ক্রম দেখাতে)
const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

/* ---------- ছোট আইকন ---------- */
const GripIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <circle cx="7" cy="5" r="1.5" /><circle cx="13" cy="5" r="1.5" />
    <circle cx="7" cy="10" r="1.5" /><circle cx="13" cy="10" r="1.5" />
    <circle cx="7" cy="15" r="1.5" /><circle cx="13" cy="15" r="1.5" />
  </svg>
);
const ArrowIcon = ({ up }) => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {up ? <path d="M12 19V5M5 12l7-7 7 7" /> : <path d="M12 5v14M19 12l-7 7-7-7" />}
  </svg>
);

/* ---------- এক সারি (ড্র্যাগযোগ্য) ---------- */
const SessionRow = ({ row, index, total, disabled, onMove, onStatusToggle, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.SessionID, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative',
    zIndex: isDragging ? 20 : 'auto',
  };

  const arrowBtn =
    'flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-600 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-600';

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-gray-100 text-[14px] text-gray-700 ${isDragging ? 'bg-blue-50 shadow-lg ring-1 ring-blue-300' : index % 2 ? 'bg-gray-50' : 'bg-white'
        }`}
    >
      {/* ক্রম বদলানো: ড্র্যাগ হ্যান্ডেল + ↑ ↓ (শুধু edit permission থাকলে) */}
      <td className="px-3 py-3">
        <ViewPermission permissionId={permissionsDataList.academic_year} permissionType="edit" empty={true}>
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              disabled={disabled}
              title="ধরে টেনে উপরে/নিচে নিন"
              aria-label={`${row.SessionName} টেনে সরান`}
              className="flex h-8 w-7 cursor-grab touch-none items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing disabled:cursor-not-allowed"
            >
              <GripIcon />
            </button>
            <button
              type="button"
              className={arrowBtn}
              disabled={disabled || index === 0}
              onClick={() => onMove(index, index - 1)}
              title="এক ঘর উপরে"
              aria-label={`${row.SessionName} এক ঘর উপরে`}
            >
              <ArrowIcon up />
            </button>
            <button
              type="button"
              className={arrowBtn}
              disabled={disabled || index === total - 1}
              onClick={() => onMove(index, index + 1)}
              title="এক ঘর নিচে"
              aria-label={`${row.SessionName} এক ঘর নিচে`}
            >
              <ArrowIcon />
            </button>
          </div>
        </ViewPermission>
      </td>
      <td className="px-3 py-3 text-center font-semibold text-gray-500">{toBn(index + 1)}</td>
      <td className="px-3 py-3 text-center">{row.SessionID}</td>
      <td className="px-3 py-3 text-center">{row.SessionName}</td>
      <td className="px-3 py-3 text-center">{row.SessionEngName}</td>
      <td className="px-3 py-3 text-center">{row.SessionAraName}</td>
      <td className="px-3 py-3">
        <div className="flex justify-center items-center">
          <ViewPermission permissionId={permissionsDataList.academic_year} permissionType="edit" empty={true}>
            <ToggleSwitch
              checked={row.SessionStatus === 1}
              onChange={(e) => onStatusToggle(row, e.target.checked)}
            />
          </ViewPermission>
        </div>
      </td>
      <td className="px-3 py-3">
        <div className="flex justify-center gap-3 items-center">
          <ViewPermission permissionId={permissionsDataList.academic_year} permissionType="edit" empty={true}>
            <EditButton onClick={() => onEdit(row.SessionID)} />
          </ViewPermission>
          <ViewPermission permissionId={permissionsDataList.academic_year} permissionType="delete" empty={true}>
            <DeleteButton onClick={() => onDelete(row.SessionID)} />
          </ViewPermission>
        </div>
      </td>
    </tr>
  );
};

const Session = ({ pageTitle }) => {
  const dispatch = useDispatch();
  const translate = useTranslate();

  // 🔹 Query & Mutations
  const {
    data: sessions = [],
    isLoading: isLoadingSessions,
    isError: isErrorSessions,
    refetch,
  } = useGetSessionsQuery();

  const [statusUpdateSession] = useStatusUpdateSessionMutation();
  const [deleteSession] = useDeleteSessionMutation();
  const [reorderSessions, { isLoading: isSaving }] = useReorderSessionsMutation();

  // ✅ ক্রম বদলানোর জন্য নিজস্ব তালিকা (সাথে সাথে স্ক্রিনে বদলায়, তারপর সার্ভারে সেভ)
  // ড্র্যাগ করতে হলে সব শিক্ষাবর্ষ এক পেজে লাগে, তাই আর pagination নেই
  const [items, setItems] = useState([]);

  // সার্ভার থেকে নতুন ডেটা এলে তালিকা মিলিয়ে নেওয়া।
  // শুধু sessions বদলালে চলে (isSaving-এ না) — নইলে সেভ শেষ হয়ে refetch আসার আগে
  // পুরনো ক্রম এক ঝলক ফিরে আসত
  useEffect(() => {
    setItems(sessions);
  }, [sessions]);

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  // মাউস: ৬px সরালে ড্র্যাগ শুরু (ক্লিক আলাদা থাকে); মোবাইল: একটু চেপে ধরে; কীবোর্ড: Space + ↑↓
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ✅ নতুন ক্রম সেভ — ব্যর্থ হলে আগের ক্রমে ফিরে যায়
  const saveOrder = async (nextItems, prevItems) => {
    setItems(nextItems);
    try {
      await reorderSessions(nextItems.map((s) => s.SessionID)).unwrap();
      toast.success('শিক্ষাবর্ষের ক্রম সেভ হয়েছে');
    } catch (err) {
      setItems(prevItems);
      toast.error(err?.data?.error || 'ক্রম সেভ করা যায়নি, আবার চেষ্টা করুন');
      // তালিকা বদলে গেছে (409) হলে সর্বশেষ ডেটা আনা
      if (err?.status === 409) refetch();
    }
  };

  const handleMove = (from, to) => {
    if (isSaving || to < 0 || to >= items.length || from === to) return;
    saveOrder(arrayMove(items, from, to), items);
  };

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((s) => s.SessionID === active.id);
    const to = items.findIndex((s) => s.SessionID === over.id);
    if (from < 0 || to < 0) return;
    handleMove(from, to);
  };

  // ✅ Status Toggle
  const handleStatusToggle = async (row, checked) => {
    try {
      await statusUpdateSession({
        id: row.SessionID,
        SessionStatus: checked ? 1 : 0,
      }).unwrap();
      toast.success('Session status updated successfully');
      refetch();
    } catch (err) {
      toast.error('Failed to update session status');
      console.error(err);
    }
  };

  const handleCreateOpenForm = useCallback(() => {
    showModal(translate('Session Create'), 'SESSION_CREATE_FORM');
  }, [translate]);

  const handleEditOpenForm = useCallback(
    (id) => {
      showModal(translate('Session Update'), 'SESSION_EDIT_FORM', id);
    },
    [translate]
  );

  const handleDeleteOpenForm = async (id) => {
    // 🟡 Step 1: Confirmation alert
    const result = await Swal.fire({
      title: 'আপনি কি নিশ্চিত?',
      text: 'এই সেশনটি মুছে ফেলতে চান?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'হ্যাঁ, মুছে ফেলুন!',
      cancelButtonText: 'বাতিল',
    });

    if (result.isConfirmed) {
      try {
        // 🟢 Step 2: API delete request
        const res = await deleteSession(id).unwrap();

        // 🟢 Step 3: Success alert
        await Swal.fire({
          icon: 'success',
          title: 'সফলভাবে মুছে ফেলা হয়েছে!',
          text: res?.message || 'সেশনটি সফলভাবে মুছে ফেলা হয়েছে।',
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (err) {
        // 🔴 Step 4: Error alert
        await Swal.fire({
          icon: 'error',
          title: 'ত্রুটি!',
          text:
            err?.data?.error ||
            err?.data?.message ||
            'সেশনটি মুছে ফেলার সময় একটি ত্রুটি ঘটেছে।',
        });
      }
    }
  };

  if (isLoadingSessions) return <Loading />;
  if (isErrorSessions)
    return <p className="text-red-500">Failed to load session data</p>;

  const th = 'px-3 py-3 text-center text-[14px] font-semibold text-gray-700';

  return (
    <div className="font-default bg-white p-6 md:p-4 rounded-xl shadow-lg">
      {/* 🔹 Header */}
      <div className="filter_header border-b border-[#e9edf4] flex items-center justify-between sm:px-5 py-5 pt-0 sm:pt-5 mb-6">
        <div>
          <h3 className="font-default text-[20px] font-bold">
            {translate('Session')}
          </h3>
          <p className="mt-1 text-[12px] text-gray-500">
            ⠿ ধরে টেনে বা ↑ ↓ চেপে ক্রম বদলান — সাথে সাথে সেভ হয়, সব ড্রপডাউনে এই ক্রমেই দেখাবে।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* TODO: টিউটোরিয়াল ও জিজ্ঞাসার কাজ পরে যোগ হবে */}
          <Button className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600">
            <SvgIcon name="SubVideo" size={16} />
            {translate('Tutorial')}
          </Button>
          <Button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600">
            <SvgIcon name="CircleHelp" size={16} />
            {translate('Inquiry')}
          </Button>
          <ViewPermission
            permissionId={permissionsDataList.academic_year}
            permissionType="insert"
          >
            <Button onClick={handleCreateOpenForm}
              className="flex items-center gap-2"
            >
              <SvgIcon name="FaPlus" size={16} />
              {translate('Create new')}
            </Button>
          </ViewPermission>
        </div>
      </div>

      {/* 🔹 Table (ড্র্যাগযোগ্য) */}
      <div className="relative overflow-x-auto rounded-xl border border-gray-100">
        {isSaving && (
          <div className="absolute right-3 top-3 z-30 rounded-full bg-blue-600 px-3 py-1 text-[12px] font-medium text-white shadow">
            সেভ হচ্ছে…
          </div>
        )}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={handleDragEnd}
        >
          <table className="w-full min-w-[760px] border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className={`${th} w-[130px]`}>ক্রম বদলান</th>
                <th className={`${th} w-[60px]`}>ক্র</th>
                <th className={th}>{translate('ID')}</th>
                <th className={th}>{translate('Session Name')}</th>
                <th className={th}>{translate('English')}</th>
                <th className={th}>{translate('Arabic')}</th>
                <th className={th}>{translate('Status')}</th>
                <th className={th}>{translate('Action')}</th>
              </tr>
            </thead>
            <SortableContext items={items.map((s) => s.SessionID)} strategy={verticalListSortingStrategy}>
              <tbody>
                {items.map((row, index) => (
                  <SessionRow
                    key={row.SessionID}
                    row={row}
                    index={index}
                    total={items.length}
                    disabled={isSaving}
                    onMove={handleMove}
                    onStatusToggle={handleStatusToggle}
                    onEdit={handleEditOpenForm}
                    onDelete={handleDeleteOpenForm}
                  />
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-400">
                      কোনো শিক্ষাবর্ষ নেই
                    </td>
                  </tr>
                )}
              </tbody>
            </SortableContext>
          </table>
        </DndContext>
      </div>
    </div>
  );
};

export default Session;

// ---- পুরনো Session.jsx (SortableTable + pagination) — রেফারেন্সের জন্য ----
// import { useCallback, useEffect, useMemo, useState } from 'react';
// import { useDispatch } from 'react-redux';
// import { toast } from 'react-toastify';
// import Swal from 'sweetalert2';
// import Button from '../components/Button/Button';
// import DeleteButton from '../components/Button/DeleteButton';
// import EditButton from '../components/Button/EditButton';
// import Loading from '../components/Loading/Loading';
// import DefaultPagination from '../components/Pagination/DefaultPagination';
// import ToggleSwitch from '../components/Switchers/ToggleSwitch';
// import SortableTable from '../components/Tables/SortableTable';
// import { permissionsDataList } from '../Data/permissions';
// import { setPageName } from '../features/auth/authSlice';
// import {
//   useDeleteSessionMutation,
//   useGetSessionsQuery,
//   useStatusUpdateSessionMutation,
// } from '../features/session/sessionSlice';
// import { ViewPermission } from '../Routes/ViewPermission';
// import { showModal } from '../utils/ModalControlar';
// import useTranslate from '../utils/Translate';
// import SvgIcon from '../components/icons/SvgIcon';
//
// const PAGE_SIZE = 10;
//
// const Session = ({ pageTitle }) => {
//   const dispatch = useDispatch();
//   const translate = useTranslate();
//
//   // 🔹 Query & Mutations
//   const {
//     data: sessions = [],
//     isLoading: isLoadingSessions,
//     isError: isErrorSessions,
//     refetch,
//   } = useGetSessionsQuery();
//
//
//   const [statusUpdateSession] = useStatusUpdateSessionMutation();
//   const [deleteSession] = useDeleteSessionMutation();
//
//   // 🔹 Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const totalPages = Math.ceil(sessions.length / PAGE_SIZE);
//
//   const paginatedData = useMemo(() => {
//     const start = (currentPage - 1) * PAGE_SIZE;
//     return sessions.slice(start, start + PAGE_SIZE);
//   }, [sessions, currentPage]);
//
//   useEffect(() => {
//     if (pageTitle) dispatch(setPageName(pageTitle));
//   }, [dispatch, pageTitle]);
//
//   // ✅ Status Toggle
//   const handleStatusToggle = async (row, checked) => {
//     try {
//       await statusUpdateSession({
//         id: row.SessionID,
//         SessionStatus: checked ? 1 : 0,
//       }).unwrap();
//       toast.success('Session status updated successfully');
//       refetch();
//     } catch (err) {
//       toast.error('Failed to update session status');
//       console.error(err);
//     }
//   };
//
//   const handleCreateOpenForm = useCallback(
//     (id) => {
//       showModal(translate('Session Create'), 'SESSION_CREATE_FORM');
//     },
//     [translate]
//   );
//
//   const handleEditOpenForm = useCallback(
//     (id) => {
//       showModal(translate('Session Update'), 'SESSION_EDIT_FORM', id);
//     },
//     [translate]
//   );
//   const handleDeleteOpenForm = async (id) => {
//     // 🟡 Step 1: Confirmation alert
//     const result = await Swal.fire({
//       title: 'আপনি কি নিশ্চিত?',
//       text: 'এই সেশনটি মুছে ফেলতে চান?',
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonColor: '#3085d6',
//       cancelButtonColor: '#d33',
//       confirmButtonText: 'হ্যাঁ, মুছে ফেলুন!',
//       cancelButtonText: 'বাতিল',
//     });
//
//     if (result.isConfirmed) {
//       try {
//         // 🟢 Step 2: API delete request
//         const res = await deleteSession(id).unwrap();
//
//         // 🟢 Step 3: Success alert
//         await Swal.fire({
//           icon: 'success',
//           title: 'সফলভাবে মুছে ফেলা হয়েছে!',
//           text: res?.message || 'সেশনটি সফলভাবে মুছে ফেলা হয়েছে।',
//           timer: 2000,
//           showConfirmButton: false,
//         });
//       } catch (err) {
//         // 🔴 Step 4: Error alert
//         await Swal.fire({
//           icon: 'error',
//           title: 'ত্রুটি!',
//           text:
//             err?.data?.error ||
//             err?.data?.message ||
//             'সেশনটি মুছে ফেলার সময় একটি ত্রুটি ঘটেছে।',
//         });
//       }
//     }
//   };
//
//   if (isLoadingSessions) return <Loading />;
//   if (isErrorSessions)
//     return <p className="text-red-500">Failed to load session data</p>;
//
//   const columns = [
//     {
//       title: translate('ID'),
//       field: 'SessionID',
//       hozAlign: 'center',
//       render: (row) => <p>{row.SessionID}</p>,
//     },
//     {
//       title: translate('Session Name'),
//       field: 'SessionName',
//       hozAlign: 'center',
//       render: (row) => <p>{row.SessionName}</p>,
//     },
//     {
//       title: translate('English'),
//       field: 'SessionEngName',
//       hozAlign: 'center',
//       render: (row) => <p>{row.SessionEngName}</p>,
//     },
//     {
//       title: translate('Arabic'),
//       field: 'SessionAraName',
//       hozAlign: 'center',
//       render: (row) => <p>{row.SessionAraName}</p>,
//     },
//     {
//       title: translate('Status'),
//       field: 'SessionStatus',
//       hozAlign: 'center',
//       render: (row) => (
//         <div className="flex justify-center items-center">
//           <ViewPermission
//             permissionId={permissionsDataList.academic_year}
//             permissionType="edit"
//             empty={true}
//           >
//             <ToggleSwitch
//               checked={row.SessionStatus === 1}
//               onChange={(e) => handleStatusToggle(row, e.target.checked)}
//             />
//           </ViewPermission>
//         </div>
//       ),
//     },
//     {
//       title: translate('Action'),
//       field: 'SessionID',
//       hozAlign: 'center',
//       render: (row) => (
//         <div className="flex justify-center gap-3 items-center">
//           <ViewPermission
//             permissionId={permissionsDataList.academic_year}
//             permissionType="edit"
//             empty={true}
//           >
//             <EditButton onClick={() => handleEditOpenForm(row.SessionID)} />
//           </ViewPermission>
//           <ViewPermission
//             permissionId={permissionsDataList.academic_year}
//             permissionType="delete"
//             empty={true}
//           >
//             <DeleteButton onClick={() => handleDeleteOpenForm(row.SessionID)} />
//           </ViewPermission>
//         </div>
//       ),
//     },
//   ];
//
//   return (
//     <div className="font-default bg-white p-6 md:p-4 rounded-xl shadow-lg">
//       {/* 🔹 Header */}
//       <div className="filter_header border-b border-[#e9edf4] flex items-center justify-between sm:px-5 py-5 pt-0 sm:pt-5 mb-6">
//         <h3 className="font-default text-[20px] font-bold">
//           {translate('Session')}
//         </h3>
//         <ViewPermission
//           permissionId={permissionsDataList.academic_year}
//           permissionType="insert"
//         >
//           <Button onClick={handleCreateOpenForm}
//             className="flex items-center gap-2"
//           >
//             <SvgIcon name="FaPlus" size={16} />
//             {translate('Create new')}
//           </Button>
//         </ViewPermission>
//       </div>
//
//       {/* 🔹 Table */}
//       <SortableTable
//         columns={columns}
//         data={paginatedData}
//         isFilterColumn={false}
//       />
//
//       {/* 🔹 Pagination */}
//       <DefaultPagination
//         currentPage={currentPage}
//         totalPages={totalPages}
//         onPageChange={setCurrentPage}
//       />
//     </div>
//   );
// };
//
// export default Session;
// ---- শেষ ----
