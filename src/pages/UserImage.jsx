import { Buffer } from 'buffer';
import { useCallback, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import Button from '../components/Button/Button';
import EditButton from '../components/Button/EditButton';
import DeleteButton from '../components/Button/DeleteButton';
import FilterButton from '../components/Filter/FilterButton';
import DefaultImageUpload from '../components/Forms/DefaultImageUpload';
import DefaultInput from '../components/Forms/DefaultInput';
import Loading from '../components/Loading/Loading';
import DefaultPagination from '../components/Pagination/DefaultPagination';
import SortableTable from '../components/Tables/SortableTable';
import { permissionsDataList } from '../Data/permissions';
import { setPageName } from '../features/auth/authSlice';
import {
  useGetAllUserWithImageQuery,
  useLazyGetAllUserWithImageQuery,
  usePostUserSingleImageUploadMutation,
  useDeleteUserSingleImageMutation,
  useLazyDownloadUserImagesZipQuery,
} from '../features/dashboard/dashboardQuerySlice';
import { setFilteredStudent } from '../features/student/studentSlice';
import { usePermission } from '../hooks/usePermission';
import bnBijoy2Unicode from '../utils/conveter';
import { showModal } from '../utils/ModalControlar';
import useTranslate from '../utils/Translate';
import CropImageUpload from '../components/Forms/CropImageUpload';

const PAGE_SIZE = 10;
const DEFAULT_AVATAR = '/avatar.png'; // public/avatar.png

// ✅ ছবি না থাকলে বা লোড না হলে (ভাঙা লিংক/RustFS বন্ধ) ডিফল্ট অ্যাভাটার
const AvatarImg = ({ src, className }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]); // নতুন ছবি এলে আবার চেষ্টা
  const showDefault = !src || failed;
  return (
    <img
      src={showDefault ? DEFAULT_AVATAR : src}
      alt={showDefault ? 'ছবি নেই' : 'User'}
      title={showDefault ? 'ছবি নেই' : undefined}
      loading="lazy"
      onError={() => !showDefault && setFailed(true)}
      className={`${className} ${showDefault ? 'opacity-60' : ''}`}
    />
  );
};

// ✅ ছবির src: নতুন ছবি RustFS-এ (ImageUrl), পুরনো ছবি DB buffer-এ
// backend RustFS ছবির জন্য Image=null পাঠায়, তাই শুধু buffer দেখলে ছবি আসত না
const userImageSrc = (row) => {
  if (row?.ImageUrl) return row.ImageUrl;
  const img = row?.UserImage?.Image;
  const bytes = img?.data ?? img; // { type:'Buffer', data:[...] } বা সরাসরি array
  if (!bytes || (Array.isArray(bytes) && bytes.length === 0)) return null;
  try {
    return `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`;
  } catch {
    return null;
  }
};

const UserImage = ({ pageTitle }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const translate = useTranslate();
  const { hasPermission } = usePermission();
  const can = (type) => hasPermission(permissionsDataList.user_photo, type);

  const [previewImg, setPreviewImg] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);
  const methods = useForm();
  const { reset, register } = methods;
  const { filteredUser: filteredStudent } = useSelector((state) => state.student);

  const {
    data: userResponse = { data: [], totalUsers: 0, totalPages: 0 },
    isError,
    isLoading,
  } = useGetAllUserWithImageQuery({ page: currentPage, limit: PAGE_SIZE }, {
    skip: !currentPage,
  });
  const [deleteUserSingleImage, { isLoading: isDeleting }] =
    useDeleteUserSingleImageMutation();

  const users = userResponse?.data ?? [];

  const [
    postUserInage,
    { isLoading: uploadLoading, isError: uploadError, isSuccess },
  ] = usePostUserSingleImageUploadMutation();

  const [fetchAllUsers] = useLazyGetAllUserWithImageQuery(); // <-- lazy hook
  const [downloadZip, { isLoading: isZipLoading }] = useLazyDownloadUserImagesZipQuery();

  useEffect(() => {
    if (pageTitle) dispatch(setPageName(pageTitle));
  }, [dispatch, pageTitle]);

  const totalPages = userResponse?.totalPages ?? 0;

  useEffect(() => {
    if (filteredStudent) {
      setPreviewImg(userImageSrc(filteredStudent));
    } else {
      setPreviewImg(null);
    }
    reset({
      ID: filteredStudent?.UserID || '',
      UserCode: filteredStudent?.UserCode || '',
      UserName: filteredStudent?.UserName || '',
    });
  }, [filteredStudent, reset]);

  const handleEditOpenModal = (row) => {
    setPreviewUrl(null);
    setPreviewImg(userImageSrc(row));
    reset({
      ID: row.UserID || '',
      UserCode: row.UserCode || '',
      UserName: row.UserName || '',
    });
    // এডিট ফর্ম উপরে, তাই সেখানে স্ক্রল
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // আগের ছবি থাকলে সেটা বদলানো (edit), না থাকলে নতুন দেওয়া (insert)
  const canSaveImage = (oldImage) => can(oldImage ? 'edit' : 'insert');

  const handleDeleteOpenModal = async (ImageID) => {
    console.log("Delete ImageID:", ImageID);


    if (!ImageID) {
      Swal.fire({
        title: "ত্রুটি!",
        text: "ছবির ID পাওয়া যায়নি।",
        icon: "error",
        confirmButtonText: "ঠিক আছে",
      });

      return;
    }

    const result = await Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: "এই ছবিটি ডিলিট করলে আর ফিরে পাওয়া যাবে না।",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, ডিলিট করুন",
      cancelButtonText: "বাতিল",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteUserSingleImage(ImageID).unwrap();

      await Swal.fire({
        title: "ডিলিট হয়েছে!",
        text: "ছবিটি সফলভাবে ডিলিট করা হয়েছে।",
        icon: "success",
        confirmButtonText: "ঠিক আছে",
      });
    } catch (error) {
      console.error("Delete image error:", error);

      Swal.fire({
        title: "ব্যর্থ!",
        text: "ছবিটি ডিলিট করা যায়নি। আবার চেষ্টা করুন।",
        icon: "error",
        confirmButtonText: "ঠিক আছে",
      });
    }
  };

  const columns = [
    {
      title: translate('Action'),
      field: 'ID',
      hozAlign: 'center',
      render: (row) => (
        <div className="flex justify-center items-center gap-2">
          {canSaveImage(userImageSrc(row)) && <EditButton onClick={() => handleEditOpenModal(row)} />}
          {can('delete') && <DeleteButton onClick={() => handleDeleteOpenModal(row?.UserImage?.ImageID)} />}
        </div>
      ),
    },
    {
      title: translate('User Code'),
      field: 'UserCode',
      hozAlign: 'center',
      render: (row) => <p>{row.UserCode}</p>,
    },
    {
      title: translate('User Name'),
      field: 'UserName',
      hozAlign: 'center',
      render: (row) => <p>{bnBijoy2Unicode(row.UserName)}</p>,
    },
    {
      title: translate('Image'),
      field: 'UserImage',
      hozAlign: 'center',
      render: (row) => {
        const src = userImageSrc(row);
        return (
          <div className="flex justify-center items-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden shadow-md border border-gray-200">
              <AvatarImg src={src} className="w-full h-full object-cover" />
            </div>
          </div>
        );
      },
    },
  ];

  const handleOpenModal = useCallback(() => {
    showModal('Filter User', 'USER_FILTER');
  }, []);

  const onSubmit = async (data) => {
    const file = data.singleImage;
    if (!canSaveImage(previewImg)) {
      Swal.fire({ icon: 'warning', title: 'এই কাজের পারমিশন নেই' });
      return;
    }
    if (!data.ID) {
      Swal.fire({ icon: 'warning', title: 'ইউজার নির্বাচন করুন', text: 'ফিল্টার অথবা তালিকার এডিট বাটন থেকে ইউজার বেছে নিন।' });
      return;
    }
    // এডিটে আগের ছবিটা (URL স্ট্রিং) ফর্মে থাকে, সেটা ফাইল নয়
    if (!(file instanceof File || file instanceof Blob)) {
      Swal.fire({
        icon: 'warning',
        title: 'নতুন ছবি নির্বাচন করুন',
        text: 'ফাইল থেকে আপলোড অথবা ক্যামেরা দিয়ে নতুন ছবি দিন।',
      });
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('UserID', data.ID);

    try {
      await postUserInage(formData).unwrap();
      Swal.fire({
        icon: 'success',
        title: previewImg ? 'আপডেট হয়েছে' : 'আপলোড হয়েছে',
        text: previewImg ? 'ছবি সফলভাবে পরিবর্তন করা হয়েছে।' : 'ছবি সফলভাবে আপলোড হয়েছে।',
        timer: 1800,
        showConfirmButton: false,
      });
      reset({ ID: '', UserCode: '', UserName: '', singleImage: null });
      setPreviewImg(null);
      setPreviewUrl(null);
      dispatch(setFilteredStudent(null));
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: err?.data?.error || 'Something went wrong!',
      });
    }
  };

  const handleReset = () => {
    reset({ ID: '', UserCode: '', UserName: '', singleImage: null });
    setPreviewImg(null);
    setPreviewUrl(null);
    dispatch(setFilteredStudent(null));
  };
  
  const handleDownloadAllPhotos = async () => {
    if (isDownloading) return;

    setIsDownloading(true);

    Swal.fire({
      title: 'ডাউনলোড হচ্ছে...',
      html: 'ছবিগুলো সংগ্রহ করা হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      // ✅ RTK Query দিয়ে fetch
      const { blob, fileName } = await downloadZip().unwrap();

      if (!blob || blob.size === 0) {
        throw new Error('Downloaded file is empty.');
      }

      // Blob → download
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

      Swal.close();
      Swal.fire({
        icon: 'success',
        title: 'সফল!',
        text: 'ছবিগুলো সফলভাবে ডাউনলোড হয়েছে।',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error('Download error:', error);
      Swal.close();
      Swal.fire({
        icon: 'error',
        title: 'ডাউনলোড ব্যর্থ!',
        text: error.message || 'Failed to download photos.',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    handleReset();
  }, [location.pathname]);

  if (uploadLoading) {
    <Loading />;
  }

  return (
    <div className="font-lato bg-white p-6 md:p-4 rounded-xl shadow-lg">
      <div className="block w-full overflow-x-auto">
        <FormProvider {...methods}>
          <div className="filter_header flex items-center justify-between sm:px-5 sm:pt-5 mb-6">
            <h3 className="font-SolaimanLipi text-[20px] font-bold">
              {translate('User Image')}
            </h3>
          </div>
          <div className="mb-5">
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className="font-lato space-y-6 p-0 sm:p-6 bg-white rounded-xl shadow-md border border-gray-100"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {translate('Upload Profile Image')}
                  </h3>
                  <div className="flex justify-center items-center">
                    <CropImageUpload
                      registerKey="singleImage"
                      require="This is required"
                      image={previewImg}
                      setPreviewUrl={setPreviewUrl}
                      previewUrl={previewUrl}
                      showCamera
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {translate('User Information')}
                  </h3>
                  <div className="space-y-4">
                    <input {...register("ID")} className='hidden' />
                    <DefaultInput
                      registerKey="UserCode"
                      require={translate('UserCode is required')}
                      type="text"
                      placeholder={translate('Enter type of userCode') + ' ...'}
                      label="Code"
                      disable
                    />
                    <DefaultInput
                      registerKey="UserName"
                      require={translate('UserName is required')}
                      type="text"
                      placeholder={translate('Enter type of userName') + ' ...'}
                      label="Name"
                      disable={true}
                      unicode={true}
                    />
                  </div>
                </div>
              </div>

              <div className="flex p-4 flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-200">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  {canSaveImage(previewImg) && (
                    <Button
                      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg w-full sm:w-auto flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg"
                      type="submit"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      {/* আগের ছবি থাকলে আপডেট, না থাকলে আপলোড */}
                      {previewImg ? 'আপডেট করুন' : translate('Upload')}
                    </Button>
                  )}

                  <Button
                    className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2.5 rounded-lg w-full sm:w-auto flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg"
                    onClick={handleReset}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {translate('Reset')}
                  </Button>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <label className="text-gray-700 font-medium sm:hidden">
                      {translate('Filter User')} :
                    </label>
                    <FilterButton
                      onClick={handleOpenModal}
                      className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 border-0 text-white px-5 py-2.5 rounded-lg flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                      </svg>
                      {translate('Filter')}
                    </FilterButton>

                    {/* New Download All Photos button */}
                    {can('view') && (
                    <Button
                      onClick={handleDownloadAllPhotos}
                      disabled={isDownloading}
                      className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Downloading...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                          </svg>
                          Download All Photos
                        </>
                      )}
                    </Button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-10">
              <Loading />
            </div>
          ) : isError ? (
            <div className="text-center text-red-500 py-10">
              {translate('Failed to load user image type data')}
            </div>
          ) : users.length === 0 ? (
            <div className="text-center text-gray-500 py-10">
              {translate('No user data found')}
            </div>
          ) : (
            <>
              <SortableTable columns={columns} data={users} />
              <div className="flex justify-center mt-4">
                <DefaultPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            </>
          )}
        </FormProvider>
      </div>
    </div>
  );
};

export default UserImage;
