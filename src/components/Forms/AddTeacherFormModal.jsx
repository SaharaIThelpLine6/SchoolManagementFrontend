import 'flatpickr/dist/flatpickr.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import DatePickerOne from '../../components/Forms/DatePicker/DatePickerOne';
import DefaultInput from '../../components/Forms/DefaultInput';
import DefaultSelect from '../../components/Forms/DefaultSelect';
import PhoneNumberInput from '../../components/Forms/PhoneNumberInput';
import { permissionsDataList } from '../../Data/permissions';
import { closeModal } from '../../features/modal/modalSlice';
import {
  useGetAllGendersQuery,
  useGetCodeSettingsQuery,
  useGetDistrictsQuery,
  useGetDivisionsQuery,
  useGetPoliceStationsQuery,
  useGetSettingsQuery,
  useGetStudentRelationsQuery,
} from '../../features/settings/settingsQuerySlice';
import {
  useGetDesignationQuery,
  useGetTeacherInfoListQuery,
  useGetTeacherLastSerialQuery,
  usePostInsertTeacherInfoMutation,
  useUpdateTeacherMutation,
} from '../../features/teachers/teachersSlice';
import {
  useGetUserCodeCheckQuery,
  useGetUserTypesQuery,
} from '../../features/userType/userTypeSlice';
import { usePermission } from '../../hooks/usePermission';
import { ViewPermission } from '../../Routes/ViewPermission';
import { calculateAge } from '../../utils/calculateAge';
import { extractLocationCodes } from '../../utils/locationUtils';
import useTranslate from '../../utils/Translate';
import DesignationQuickManager, { DesignationAddButton } from './DesignationQuickManager'; // ✅ পদবী sub modal
// ✅ শিক্ষকের ছবি (শিক্ষার্থী ভর্তির মতো) — ফাইল আপলোড + ক্যামেরা + crop
import RoundedCropImageUpload from './RoundedCropImageUpload';
import { usePostUserSingleImageUploadMutation } from '../../features/dashboard/dashboardQuerySlice';
import avaterImage from '/avatar.png';
// ✅ একাধিক শিক্ষাগত যোগ্যতা/অভিজ্ঞতা + যোগদানের হিজরী তারিখ
import TeacherEduExpFields, {
  EMPTY_EDUCATION,
  EMPTY_EXPERIENCE,
  JoiningHijriField,
  educationsFromTeacher,
  experiencesFromTeacher,
} from './TeacherEduExpFields';

/* ============================================================
   FIELD LABELS + STEP MAP (error দেখানোর জন্য)
============================================================ */
const FIELD_LABELS = {
  UserCode: 'দাখেলা',
  GenderID: 'লিঙ্গ',
  UserName: 'পূর্ণ নাম (বাংলা)',
  FatherName: 'পিতার নাম',
  MotherName: 'মাতার নাম',
  DateOfBirth: 'জন্ম তারিখ',
  NIDNO: 'এনআইডি/জন্ম নিবন্ধন নং',
  Mobile1: 'মোবাইল ১',
  Mobile2: 'মোবাইল ২',
  Email: 'ই-মেইল',
  BloodGroup: 'রক্তের গ্রুপ',
  DivisionID: 'স্থায়ী ঠিকানা - বিভাগ',
  DistrictID: 'স্থায়ী ঠিকানা - জেলা',
  permanentPoliceStationID: 'স্থায়ী ঠিকানা - থানা',
  permanentPost: 'স্থায়ী ঠিকানা - ডাক',
  permanentVill: 'স্থায়ী ঠিকানা - গ্রাম',
  DivisionID2: 'অস্থায়ী ঠিকানা - বিভাগ',
  DistrictID2: 'অস্থায়ী ঠিকানা - জেলা',
  TransientPoliceStationID: 'অস্থায়ী ঠিকানা - থানা',
  TransientPost: 'অস্থায়ী ঠিকানা - ডাক',
  TransientVill: 'অস্থায়ী ঠিকানা - গ্রাম',
  Serial: 'সিরিয়াল',
  DNID: 'পদবী',
  JoiningDate: 'যোগদানের তারিখ',
  ResultDevision: 'পাসের বিভাগ',
  PasstedDate: 'পাসের সন ও তারিখ',
  Qualification: 'যোগ্যতা',
  ExamBoardName: 'সমাপনী/বোর্ড মাদ্রাসা',
  Experience: 'অভিজ্ঞতা',
};

const STEP_FIELDS = {
  1: [
    'UserCode',
    'GenderID',
    'UserName',
    'FatherName',
    'MotherName',
    'DateOfBirth',
    'NIDNO',
    'Mobile1',
    'Mobile2',
    'Email',
    'BloodGroup',
  ],
  2: [
    'DivisionID',
    'DistrictID',
    'permanentPoliceStationID',
    'permanentPost',
    'permanentVill',
    // ✅ স্থায়ী + অস্থায়ী ঠিকানা এখন এক ধাপে (২)
    'DivisionID2',
    'DistrictID2',
    'TransientPoliceStationID',
    'TransientPost',
    'TransientVill',
  ],
  3: [
    'Serial',
    'DNID',
    'JoiningDate',
    'ResultDevision',
    'PasstedDate',
    'Qualification',
    'ExamBoardName',
    'Experience',
  ],
  4: [], // ✅ ছবি (ঐচ্ছিক)
};

// handleNext-এ যেগুলো বাধ্যতামূলক চেক হবে
const REQUIRED_TO_VALIDATE = {
  1: ['UserCode', 'GenderID', 'UserName', 'DateOfBirth', 'Mobile1'],
  2: [],
  3: ['Serial', 'DNID', 'JoiningDate'],
  4: [],
};

const getStepOfField = (fieldName) => {
  const found = Object.entries(STEP_FIELDS).find(([, fields]) =>
    fields.includes(fieldName)
  );
  return found ? Number(found[0]) : 1;
};

const AddTeacherFormModal = ({ userId }) => {
  const translate = useTranslate();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { hasPermission } = usePermission();

  const isEditMode = Boolean(userId);

  console.log(userId, "userId")

  const [currentStep, setCurrentStep] = useState(1);
  const [showLoading, setShowLoading] = useState(isEditMode);

  /* ============================================================
     DEFAULT VALUES
  ============================================================ */
  const defaultValues = {
    GenderID: '',
    UserName: '',
    UserTypeID: 2,
    UserCode: '',
    FatherName: '',
    MotherName: '',
    DateOfBirth: '',
    age: '',
    NIDNO: '',
    Mobile1: '',
    Mobile2: '',
    Relationship1: '',
    Relationship2: '',
    Email: '',
    BloodGroup: '',
    DivisionID: '',
    DistrictID: '',
    permanentPoliceStationID: '',
    permanentPost: '',
    permanentVill: '',
    sameAddress: false,
    DivisionID2: '',
    DistrictID2: '',
    TransientPoliceStationID: '',
    TransientPost: '',
    TransientVill: '',
    // Teacher
    Serial: '',
    DNID: '',
    JoiningDate: '',
    ResultDevision: '',
    PasstedDate: '',
    Qualification: '',
    ExamBoardName: '',
    Experience: '',
    // ✅ নতুন: সারি আকারে (পুরনো ঘরগুলো শুধু state-এ থাকে, সার্ভার প্রথম সারি থেকে ভরে)
    Educations: [{ ...EMPTY_EDUCATION }],
    Experiences: [{ ...EMPTY_EXPERIENCE }],
    JoiningDateHijri: '',
  };

  const methods = useForm({
    defaultValues,
    mode: 'onTouched',
    shouldUnregister: false,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = methods;

  const [selectedImage, setSelectedImage] = useState(null);

  const [
    DivisionID,
    DistrictID,
    DivisionID2,
    DistrictID2,
    permanentPoliceStationID,
    sameAddress,
    UserTypeID,
    DateOfBirth,
    JoiningDate,
  ] = watch([
    'DivisionID',
    'DistrictID',
    'DivisionID2',
    'DistrictID2',
    'permanentPoliceStationID',
    'sameAddress',
    'UserTypeID',
    'DateOfBirth',
    'JoiningDate',
  ]);

  /* ============================================================
     ERROR LIST (summary box-এর জন্য)
  ============================================================ */
  const errorList = Object.keys(errors)
    .filter((key) => FIELD_LABELS[key])
    .map((key) => ({
      key,
      label: FIELD_LABELS[key],
      message: errors[key]?.message || 'এই ঘরটি পূরণ করা আবশ্যক',
      step: getStepOfField(key),
    }));

  const stepHasError = (stepId) =>
    STEP_FIELDS[stepId].some((fieldName) => errors[fieldName]);

  /* ============================================================
     HELPERS
  ============================================================ */
  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
  };

  const formattedDate = formatDate(DateOfBirth);
  const formattedJoiningDate = formatDate(JoiningDate);

  const ageValue = calculateAge(DateOfBirth);

  /* ============================================================
     MUTATIONS
  ============================================================ */
  const [postTeacherInsert, { isLoading: isPosting }] =
    usePostInsertTeacherInfoMutation();
  const [updateTeacher, { isLoading: isUpdating }] =
    useUpdateTeacherMutation();

  // ✅ ছবি: crop করা File আলাদা state-এ (RHF-এ File রাখলে browser error দিতে পারে)
  const [postUserImage, { isLoading: isImageUploading }] =
    usePostUserSingleImageUploadMutation();
  const [teacherImage, setTeacherImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // পুরনো preview URL memory থেকে মুক্ত করে নতুনটা বসানো
  const handleSetImagePreview = (url) => {
    setImagePreview((prev) => {
      if (prev && prev !== url && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const clearTeacherImage = () => {
    setTeacherImage(null);
    handleSetImagePreview(null);
  };

  // modal বন্ধ হলে preview URL মুক্ত করা
  useEffect(
    () => () => {
      setImagePreview((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return null;
      });
    },
    []
  );

  const isSubmitting = isPosting || isUpdating || isImageUploading;

  /* ============================================================
     GET TEACHER INFO (edit mode)
  ============================================================ */
  const {
    data: teacherInfoRes,
    isLoading: isLoadingTeacherInfo,
    isFetching: isFetchingTeacherInfo,
  } = useGetTeacherInfoListQuery(
    { UserID: userId },
    { skip: !isEditMode, refetchOnMountOrArgChange: true }
  );

  const teacherData = useMemo(
    () => (isEditMode ? teacherInfoRes?.data?.[0] : null),
    [isEditMode, teacherInfoRes]
  );

  /* ============================================================
     SETTINGS QUERIES
  ============================================================ */
  const { data: codeSettings = [] } = useGetCodeSettingsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: studentRelation = [] } = useGetStudentRelationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: userType = [] } = useGetUserTypesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: gender = [] } = useGetAllGendersQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: infoSettings = [] } = useGetSettingsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const { data: userCodeCheck = {} } = useGetUserCodeCheckQuery(UserTypeID, {
    skip: !UserTypeID,
  });

  const { data: divisions = [] } = useGetDivisionsQuery();
  const { data: districts = [] } = useGetDistrictsQuery(DivisionID, {
    skip: !DivisionID,
  });
  const { data: policeStations = [] } = useGetPoliceStationsQuery(DistrictID, {
    skip: !DistrictID,
  });

  const { data: districts2 = [] } = useGetDistrictsQuery(DivisionID2, {
    skip: !DivisionID2,
  });
  const { data: policeStations2 = [] } = useGetPoliceStationsQuery(DistrictID2, {
    skip: !DistrictID2,
  });

  const { data: dastination } = useGetDesignationQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  // ✅ পদবী তৈরি/এডিট sub modal
  const [designationOpen, setDesignationOpen] = useState(false);
  // নতুন পদবী তৈরি হলে ড্রপডাউনে option আসার পরে বাছাই (না হলে select ফাঁকা দেখায়)
  const [pendingDesignationId, setPendingDesignationId] = useState(null);
  useEffect(() => {
    if (pendingDesignationId == null) return;
    const ready = (dastination || []).some((d) => String(d.DNID) === String(pendingDesignationId));
    if (!ready) return;
    setValue('DNID', String(pendingDesignationId), { shouldValidate: true, shouldDirty: true });
    setPendingDesignationId(null);
  }, [dastination, pendingDesignationId, setValue]);

  const { data: teacherSerial } = useGetTeacherLastSerialQuery(undefined, {
    skip: isEditMode,
  });

  const serialNumber =
    teacherSerial?.lastSerial != null ? teacherSerial.lastSerial + 1 : '';

  const settingsArray = infoSettings?.data || [];
  const dataGender = settingsArray.find((c) => c.ID === 28);

  const isSameAddressRef = useRef(false);

  /* ============================================================
     USER CODE DERIVATION
  ============================================================ */
  let userCodeData = null;
  if (UserTypeID && codeSettings?.length) {
    let existing = codeSettings.find(
      (c) => Number(c.UserTypeID) === Number(UserTypeID)
    );
    const usercode = existing?.IDType === 2 ? null : existing?.Value;
    const usercodeData = userCodeCheck?.UserCode
      ? userCodeCheck?.UserCode
      : usercode;
    userCodeData = existing?.IDType === 2 ? null : usercodeData;
  }

  /* ============================================================
     ⭐ POPULATE FORM IN EDIT MODE
  ============================================================ */
  useEffect(() => {
    if (!isEditMode || !teacherData) return;

    setShowLoading(true);

    const {
      DivisionID: permDivision,
      DistrictID: permDistrict,
      PoliceStationID: permPolice,
    } = extractLocationCodes(teacherData?.permanentPoliceStationID);

    const {
      DivisionID: transDivision,
      DistrictID: transDistrict,
      PoliceStationID: transPolice,
    } = extractLocationCodes(teacherData?.TransientPoliceStationID);

    reset({
      UserName: teacherData?.UserName ?? '',
      FatherName: teacherData?.FatherName ?? '',
      MotherName: teacherData?.MotherName ?? '',

      GenderID: teacherData.GenderID ?? '',
      UserTypeID: teacherData.UserTypeID ?? 2,
      UserCode: teacherData.UserCode ?? '',
      DateOfBirth: formatDate(teacherData.DateOfBirth),
      age: '',
      NIDNO: teacherData.NIDNO ?? '',
      Mobile1: teacherData.Mobile1 ?? '',
      Mobile2: teacherData.Mobile2 ?? '',
      Relationship1: teacherData.Relationship1 ?? '',
      Relationship2: teacherData.Relationship2 ?? '',
      Email: teacherData.Email ?? '',
      BloodGroup: teacherData.BloodGroup ?? '',

      // Teacher
      Serial: teacherData.Serial ?? '',
      DNID: teacherData.DNID ?? '',
      JoiningDate: formatDate(teacherData.JoiningDate),
      ResultDevision: teacherData.ResultDevision ?? '',
      PasstedDate: teacherData.PasstedDate ?? '',
      Qualification: teacherData.Qualification ?? '',
      ExamBoardName: teacherData.ExamBoardName ?? '',
      Experience: teacherData.Experience ?? '',
      Educations: educationsFromTeacher(teacherData),
      Experiences: experiencesFromTeacher(teacherData),
      JoiningDateHijri: teacherData.JoiningDateHijri ?? '',

      // Location placeholders
      DivisionID: '',
      DistrictID: '',
      permanentPoliceStationID: '',
      permanentPost: teacherData.permanentPost ?? '',
      permanentVill: teacherData.permanentVill ?? '',

      sameAddress: false,
      DivisionID2: '',
      DistrictID2: '',
      TransientPoliceStationID: '',
      TransientPost: teacherData.TransientPost ?? '',
      TransientVill: teacherData.TransientVill ?? '',
    });

    isSameAddressRef.current = false;

    const permanentTimer = setTimeout(() => {
      setValue('DivisionID', permDivision);

      setTimeout(() => {
        setValue('DistrictID', permDistrict);

        setTimeout(() => {
          setValue('permanentPoliceStationID', permPolice);
        }, 400);
      }, 200);
    }, 100);

    const transientTimer = setTimeout(() => {
      setValue('DivisionID2', transDivision);

      setTimeout(() => {
        setValue('DistrictID2', transDistrict);

        setTimeout(() => {
          setValue('TransientPoliceStationID', transPolice);
        }, 400);
      }, 200);
    }, 100);

    const hideTimer = setTimeout(() => {
      setShowLoading(false);
    }, 1500);

    return () => {
      clearTimeout(permanentTimer);
      clearTimeout(transientTimer);
      clearTimeout(hideTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherData, isEditMode, reset, setValue]);

  /* ============================================================
     DEFAULT GENDER (insert mode)
  ============================================================ */
  useEffect(() => {
    if (isEditMode) return;
    if (dataGender?.Action && !watch('GenderID')) {
      setValue('GenderID', dataGender.Action, { shouldValidate: true });
    }
  }, [dataGender, setValue, watch, isEditMode]);

  /* ============================================================
     ADDRESS WATCHERS
  ============================================================ */
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (isEditMode) {
      const timer = setTimeout(() => {
        isInitializedRef.current = true;
      }, 1000);
      return () => clearTimeout(timer);
    }
    isInitializedRef.current = true;
  }, [isEditMode]);

  useEffect(() => {
    if (isEditMode && !isInitializedRef.current) return;
    if (DivisionID) {
      setValue('DistrictID', '');
      setValue('permanentPoliceStationID', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DivisionID]);

  useEffect(() => {
    if (isEditMode && !isInitializedRef.current) return;
    if (DistrictID) {
      setValue('permanentPoliceStationID', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DistrictID]);

  useEffect(() => {
    if (!isSameAddressRef.current && DivisionID2) {
      setValue('DistrictID2', '');
      setValue('TransientPoliceStationID', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DivisionID2]);

  useEffect(() => {
    if (!isSameAddressRef.current && DistrictID2) {
      setValue('TransientPoliceStationID', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DistrictID2]);

  /* ============================================================
     SAME ADDRESS CHECKBOX
  ============================================================ */
  useEffect(() => {
    isSameAddressRef.current = sameAddress;
    if (isSameAddressRef.current) {
      setValue('DivisionID2', DivisionID);
      const districtTimer = setTimeout(() => {
        setValue('DistrictID2', DistrictID);
      }, 100);
      const policeStationTimer = setTimeout(() => {
        setValue('TransientPoliceStationID', permanentPoliceStationID);
      }, 200);

      setValue('TransientPost', watch('permanentPost'));
      setValue('TransientVill', watch('permanentVill'));
      return () => {
        clearTimeout(districtTimer);
        clearTimeout(policeStationTimer);
      };
    }
  }, [
    sameAddress,
    setValue,
    DivisionID,
    DistrictID,
    permanentPoliceStationID,
    watch,
  ]);

  /* ============================================================
     RESET ON MOUNT (insert mode)
  ============================================================ */
  useEffect(() => {
    if (isEditMode) return;
    reset({
      ...defaultValues,
      GenderID: dataGender?.Action || '',
    });
    setCurrentStep(1);
    isInitializedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset, dataGender, isEditMode]);

  /* ============================================================
     ⭐ AUTO USERCODE + SERIAL (insert mode)
     এটা RESET effect-এর "পরে" থাকতে হবে, যাতে reset হলেও
     value আবার ফর্মের state-এ বসে যায়।
  ============================================================ */
  useEffect(() => {
    if (isEditMode) return;

    // দাখেলা (UserCode)
    if (userCodeData) {
      setValue('UserCode', String(userCodeData), {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    // Serial
    if (teacherSerial?.lastSerial != null) {
      setValue('Serial', Number(teacherSerial.lastSerial) + 1, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userCodeData, teacherSerial, dataGender, isEditMode]);

  /* ============================================================
     SCROLL TOP ON STEP CHANGE
  ============================================================ */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  /* ============================================================
     SUBMIT (validation পাস করলে)
  ============================================================ */
  const onSubmit = async (data) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dob = new Date(formattedDate);
      dob.setHours(0, 0, 0, 0);

      if (dob > today) {
        setCurrentStep(1);
        await Swal.fire({
          icon: 'warning',
          title: 'তারিখ সঠিক নয়!',
          text: 'জন্ম তারিখ আজকের তারিখের পর হতে পারবে না।',
          confirmButtonText: 'ঠিক আছে',
        });
        return;
      }

      const payload = {
        ...data,
        UserCode: data.UserCode || (userCodeData ? String(userCodeData) : ''),
        DateOfBirth: formattedDate,
        JoiningDate: formattedJoiningDate,
      };

      // ✅ ছবির hidden input-এর মান (URL/File) payload-এ যাবে না
      delete payload.TeacherImage;

      console.log(payload, 'payload');

      let response;
      let imageFailed = false; // এডিটে তথ্য সেভ হলো কিন্তু ছবি উঠল না

      if (isEditMode) {
        payload.UserID = Number(userId);
        response = await updateTeacher(payload).unwrap();

        // ✅ নতুন ছবি দিলে তথ্য আপডেটের পরে আপলোড (পুরনো ছবি backend নিজে বদলে দেয়)
        if (teacherImage) {
          try {
            const fd = new FormData();
            fd.append('image', teacherImage);
            fd.append('UserID', String(userId));
            await postUserImage(fd).unwrap();
          } catch (imgErr) {
            console.error('Teacher image upload failed:', imgErr);
            imageFailed = true;
          }
        }

        await Swal.fire(
          imageFailed
            ? {
              icon: 'warning',
              title: 'তথ্য আপডেট হয়েছে',
              text: 'কিন্তু ছবি আপলোড হয়নি। পরে আবার ছবি দিয়ে আপডেট করুন।',
              confirmButtonText: 'ঠিক আছে',
            }
            : {
              icon: 'success',
              title: 'Success!',
              text: 'Teacher updated successfully',
              timer: 2000,
              showConfirmButton: false,
            }
        );
      } else {
        // ✅ ছবি থাকলে শিক্ষার্থী ভর্তির মতো FormData (multipart) — তথ্য + ছবি এক request-এ।
        // ছবি না থাকলে আগের মতো JSON (কোনো পরিবর্তন নেই)
        let body = payload;
        if (teacherImage) {
          body = new FormData();
          Object.entries(payload).forEach(([key, value]) => {
            if (value === undefined || value === null) return;
            if (Array.isArray(value)) body.append(key, JSON.stringify(value));
            else if (value instanceof Date) body.append(key, value.toISOString());
            else body.append(key, String(value));
          });
          body.append('image', teacherImage); // backend: upload.single('image')
        }

        response = await postTeacherInsert(body).unwrap();

        await Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Teacher created successfully',
          timer: 2000,
          showConfirmButton: false,
        });
      }

      reset(defaultValues);
      setCurrentStep(1);
      clearTeacherImage();
      dispatch(closeModal());

      console.log(
        isEditMode ? 'Teacher updated:' : 'Teacher created:',
        response
      );
    } catch (err) {
      console.error('Error saving teacher:', err);
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err?.data?.error || err?.message || 'Something went wrong!',
      });
    }
  };

  /* ============================================================
     SUBMIT INVALID (validation ফেইল করলে)
  ============================================================ */
  const onInvalid = (formErrors) => {
    console.log('Validation errors:', formErrors);

    const firstErrorKey = Object.keys(formErrors).find(
      (key) => FIELD_LABELS[key]
    );
    if (firstErrorKey) {
      setCurrentStep(getStepOfField(firstErrorKey));
    }

    const names = Object.keys(formErrors)
      .filter((key) => FIELD_LABELS[key])
      .map((key) => `• ${FIELD_LABELS[key]}`)
      .join('<br/>');

    Swal.fire({
      icon: 'warning',
      title: 'ফর্ম সম্পূর্ণ নয়',
      html: `<div style="text-align:left">নিচের ঘরগুলো পূরণ করুন:<br/><br/>${names}</div>`,
      confirmButtonText: 'ঠিক আছে',
    });
  };

  const buildFormValuesFromTeacher = () => ({
    UserName: teacherData?.UserName ?? '',
    FatherName: teacherData?.FatherName ?? '',
    MotherName: teacherData?.MotherName ?? '',
    GenderID: teacherData?.GenderID ?? '',
    UserTypeID: teacherData?.UserTypeID ?? 2,
    UserCode: teacherData?.UserCode ?? '',
    DateOfBirth: formatDate(teacherData?.DateOfBirth),
    age: '',
    NIDNO: teacherData?.NIDNO ?? '',
    Mobile1: teacherData?.Mobile1 ?? '',
    Mobile2: teacherData?.Mobile2 ?? '',
    Relationship1: teacherData?.Relationship1 ?? '',
    Relationship2: teacherData?.Relationship2 ?? '',
    Email: teacherData?.Email ?? '',
    BloodGroup: teacherData?.BloodGroup ?? '',
    Serial: teacherData?.Serial ?? '',
    DNID: teacherData?.DNID ?? '',
    JoiningDate: formatDate(teacherData?.JoiningDate),
    ResultDevision: teacherData?.ResultDevision ?? '',
    PasstedDate: teacherData?.PasstedDate ?? '',
    Qualification: teacherData?.Qualification ?? '',
    ExamBoardName: teacherData?.ExamBoardName ?? '',
    Experience: teacherData?.Experience ?? '',
    Educations: educationsFromTeacher(teacherData),
    Experiences: experiencesFromTeacher(teacherData),
    JoiningDateHijri: teacherData?.JoiningDateHijri ?? '',
    DivisionID: '',
    DistrictID: '',
    permanentPoliceStationID: '',
    permanentPost: teacherData?.permanentPost ?? '',
    permanentVill: teacherData?.permanentVill ?? '',
    sameAddress: false,
    DivisionID2: '',
    DistrictID2: '',
    TransientPoliceStationID: '',
    TransientPost: teacherData?.TransientPost ?? '',
    TransientVill: teacherData?.TransientVill ?? '',
  });

  const handleResetForm = () => {
    clearTeacherImage(); // ✅ বাছাই করা নতুন ছবিও বাদ
    if (isEditMode && teacherData) {
      setShowLoading(true);

      const {
        DivisionID: permDivision,
        DistrictID: permDistrict,
        PoliceStationID: permPolice,
      } = extractLocationCodes(teacherData?.permanentPoliceStationID);

      const {
        DivisionID: transDivision,
        DistrictID: transDistrict,
        PoliceStationID: transPolice,
      } = extractLocationCodes(teacherData?.TransientPoliceStationID);

      reset(buildFormValuesFromTeacher());

      setTimeout(() => {
        setValue('DivisionID', permDivision);
        setTimeout(() => {
          setValue('DistrictID', permDistrict);
          setTimeout(() => {
            setValue('permanentPoliceStationID', permPolice);
          }, 400);
        }, 200);
      }, 100);

      setTimeout(() => {
        setValue('DivisionID2', transDivision);
        setTimeout(() => {
          setValue('DistrictID2', transDistrict);
          setTimeout(() => {
            setValue('TransientPoliceStationID', transPolice);
          }, 400);
        }, 200);
      }, 100);

      setTimeout(() => setShowLoading(false), 1500);
    } else {
      // insert mode: reset-এর সাথে auto UserCode / Serial / Gender ধরে রাখো
      reset({
        ...defaultValues,
        GenderID: dataGender?.Action || '',
        UserCode: userCodeData ? String(userCodeData) : '',
        Serial:
          teacherSerial?.lastSerial != null
            ? Number(teacherSerial.lastSerial) + 1
            : '',
      });
    }
    setCurrentStep(1);
  };

  /* ============================================================
     WIZARD
  ============================================================ */
  const steps = [
    { id: 1, name: 'ব্যক্তিগত তথ্য' },
    { id: 2, name: 'ঠিকানা' }, // ✅ স্থায়ী + অস্থায়ী এক ধাপে
    { id: 3, name: 'শিক্ষক তথ্য' },
    { id: 4, name: 'ছবি' },
  ];

  const handleNext = async () => {
    const fieldsToValidate = REQUIRED_TO_VALIDATE[currentStep] || [];

    const isValid = fieldsToValidate.length
      ? await trigger(fieldsToValidate)
      : true;

    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'আবশ্যক ঘর খালি',
        text: 'পরবর্তী ধাপে যাওয়ার আগে লাল চিহ্নিত ঘরগুলো পূরণ করুন।',
        confirmButtonText: 'ঠিক আছে',
      });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  /* ============================================================
     LOADING UI
  ============================================================ */
  if (
    isEditMode &&
    (isLoadingTeacherInfo || isFetchingTeacherInfo || showLoading || !teacherData)
  ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-blue-500 border-solid"></div>
        <p className="mt-3 text-gray-600 font-medium">ডেটা লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="font-SolaimanLipi mb-5 w-full">
        {/* ================= Stepper ================= */}
        <div className="w-full mb-6 bg-blue-600 rounded-xl overflow-hidden shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 px-6 gap-4 md:gap-0 w-full">
            {steps.map((step) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              const hasError = stepHasError(step.id);

              return (
                <button
                  type="button"
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className="flex items-center gap-3 w-full md:w-auto relative text-left"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${hasError
                      ? 'bg-red-500 text-white scale-110 shadow-lg'
                      : isActive
                        ? 'bg-yellow-500 text-[#115e59] scale-110 shadow-lg'
                        : isCompleted
                          ? 'bg-yellow-500 text-[#115e59]'
                          : 'border-gray-400 border text-white'
                      }`}
                  >
                    {hasError ? '!' : step.id}
                  </div>
                  <span
                    className={`text-base font-bold transition-all duration-300 ${hasError
                      ? 'text-red-200'
                      : isActive
                        ? 'text-yellow-400'
                        : isCompleted
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                  >
                    {step.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="w-full h-1.5 bg-gray-400">
            <div
              className="h-full bg-yellow-500 transition-all duration-300 ease-in-out"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* ================= Error Summary ================= */}
        {errorList.length > 0 && (
          <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-red-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <h3 className="font-bold text-red-700">
                নিচের ঘরগুলোতে সমস্যা আছে ({errorList.length}টি)
              </h3>
            </div>
            <ul className="space-y-1">
              {errorList.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(item.step)}
                    className="text-sm text-red-700 hover:underline text-left"
                  >
                    <span className="font-semibold">{item.label}</span>
                    {' — '}
                    {item.message}
                    <span className="text-red-400">
                      {' '}
                      (ধাপ {item.step})
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="w-full space-y-6"
        >
          {/* ============================= STEP 1 ============================= */}
          <div
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in w-full ${currentStep !== 1 ? 'hidden' : ''
              }`}
          >
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">
                ১. ব্যক্তিগত তথ্য
              </h2>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <input
                type="hidden"
                {...register('UserTypeID', { valueAsNumber: true })}
              />

              {isEditMode && (
                <DefaultInput
                  label={<span className="text-red-500">দাখেলা</span>}
                  type="number"
                  placeholder="100149"
                  registerKey="UserCode"
                  require="দাখেলা নম্বর পূরণ করা আবশ্যক!"
                  defaultValue={
                    teacherData?.UserCode ? String(teacherData.UserCode) : ''
                  }
                />
              )}
              {!isEditMode && (
                <DefaultInput
                  label={<span className="text-red-500">দাখেলা</span>}
                  type="number"
                  placeholder="100149"
                  registerKey="UserCode"
                  require="দাখেলা নম্বর পূরণ করা আবশ্যক!"
                  codeSetting={true}
                  defaultValue={
                    teacherData?.UserCode ? String(teacherData.UserCode) : ''
                  }
                  disable={userCodeData ? true : false}
                />
              )}

              <DefaultSelect
                label={<span className="text-red-500">লিঙ্গ</span>}
                options={[
                  { GenderID: 1, GenderName: 'পুরুষ' },
                  { GenderID: 2, GenderName: 'মহিলা' },
                ]}
                registerKey="GenderID"
                require="লিঙ্গ নির্বাচন করা আবশ্যক!"
                nameField="GenderName"
                valueField="GenderID"
              />

              <DefaultInput
                label={<span className="text-red-500">পূর্ণ নাম (বাংলা)</span>}
                type="text"
                registerKey="UserName"
                placeholder="নাম লিখুন ..."
                require="নাম পূরণ করা আবশ্যক!"
                defaultValue={teacherData?.UserName || ''}
              />

              <DefaultInput
                label="পিতার নাম"
                type="text"
                registerKey="FatherName"
                placeholder="পিতার নাম লিখুন ..."
                defaultValue={teacherData?.FatherName || ''}
              />

              <DefaultInput
                label="মাতার নাম"
                type="text"
                registerKey="MotherName"
                placeholder="মাতার নাম লিখুন ..."
                defaultValue={teacherData?.MotherName || ''}
              />

              <DatePickerOne
                dateCalender="জন্ম তারিখ"
                registerKey="DateOfBirth"
                className="w-full"
                placeholder="DD-MM-YYYY"
                require
              />

              <DefaultInput
                label="Age"
                type="text"
                placeholder="Enter your age ..."
                registerKey="age"
                className="w-20"
                defaultValue={ageValue?.years ?? ''}
                disable
              />

              <DefaultInput
                label="এনআইডি/জন্ম নিবন্ধন নং"
                type="text"
                registerKey="NIDNO"
                placeholder="NID নম্বর লিখুন ..."
                defaultValue={teacherData?.NIDNO || ''}
              />

              <PhoneNumberInput
                label={
                  <span className="text-red-500">
                    মোবাইল ১* (এসএমএস যাবে)
                  </span>
                }
                registerKey="Mobile1"
                require={true}
                minLength={11}
                maxLength={11}
                allowedPrefixes={[
                  '013',
                  '014',
                  '015',
                  '016',
                  '017',
                  '018',
                  '019',
                ]}
                defaultValue={teacherData?.Mobile1 || ''}
              />

              <DefaultInput
                label="মোবাইল ২"
                type="number"
                registerKey="Mobile2"
                placeholder="ফোন নম্বর লিখুন"
                defaultValue={teacherData?.Mobile2 || ''}
              />

              <DefaultSelect
                label="রক্তের গ্রুপ"
                options={[
                  { value: 'A+' },
                  { value: 'A-' },
                  { value: 'B+' },
                  { value: 'B-' },
                  { value: 'AB+' },
                  { value: 'AB-' },
                  { value: 'O+' },
                  { value: 'O-' },
                ]}
                registerKey="BloodGroup"
                nameField="value"
                valueField="value"
              />

              <DefaultInput
                label="ই-মেইল"
                type="email"
                registerKey="Email"
                placeholder="ইমেইল এড্রেস লিখুন ..."
                defaultValue={teacherData?.Email || ''}
              />
            </div>
          </div>

          {/* ============================= STEP 2 ============================= */}
          <div
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in w-full ${currentStep !== 2 ? 'hidden' : ''
              }`}
          >
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-gray-800">
                {translate('২.ক স্থায়ী ঠিকানা')}
              </h2>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <DefaultSelect
                label={translate('বিভাগ')}
                options={divisions}
                registerKey="DivisionID"
                valueField="DivisionID"
                nameField="DivisionName"
              />
              <DefaultSelect
                label={translate('জেলা')}
                options={districts}
                registerKey="DistrictID"
                valueField="DistrictID"
                nameField="DistrictName"
              />
              <DefaultSelect
                label={translate('থানা')}
                options={policeStations}
                registerKey="permanentPoliceStationID"
                valueField="PoliceStationID"
                nameField="PoliceStationName"
              />
              <DefaultInput
                label={translate('ডাক')}
                type="text"
                registerKey="permanentPost"
                placeholder="পোস্ট অফিস লিখুন ..."
                defaultValue={teacherData?.permanentPost || ''}
              />
              <DefaultInput
                label={translate('গ্রাম')}
                type="text"
                registerKey="permanentVill"
                placeholder="গ্রামের নাম লিখুন ..."
                defaultValue={teacherData?.permanentVill || ''}
              />
            </div>
          </div>

          {/* ============================= STEP 2 (খ): অস্থায়ী ঠিকানা — স্থায়ীর নিচেই ============================= */}
          <div
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in w-full ${currentStep !== 2 ? 'hidden' : ''
              }`}
          >
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-gray-800">
                  {translate('২.খ অস্থায়ী ঠিকানা')}
                </h2>
              </div>

              <label className="flex items-center gap-2 font-medium text-gray-700 cursor-pointer bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                <input
                  id="sameAddress"
                  type="checkbox"
                  {...register('sameAddress')}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded border-gray-300"
                />
                <span className="text-sm">
                  {translate('ঠিকানা একই হলে এখানে টিক করুন')}
                </span>
              </label>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <DefaultSelect
                label={translate('বিভাগ')}
                options={divisions}
                registerKey="DivisionID2"
                valueField="DivisionID"
                nameField="DivisionName"
              />
              <DefaultSelect
                label={translate('জেলা')}
                options={districts2}
                registerKey="DistrictID2"
                valueField="DistrictID"
                nameField="DistrictName"
              />
              <DefaultSelect
                label={translate('থানা')}
                options={policeStations2}
                registerKey="TransientPoliceStationID"
                valueField="PoliceStationID"
                nameField="PoliceStationName"
              />
              <DefaultInput
                label={translate('ডাক')}
                type="text"
                registerKey="TransientPost"
                placeholder="পোস্ট অফিস লিখুন ..."
                defaultValue={teacherData?.TransientPost || ''}
              />
              <DefaultInput
                label={translate('গ্রাম')}
                type="text"
                registerKey="TransientVill"
                placeholder="গ্রামের নাম লিখুন ..."
                defaultValue={teacherData?.TransientVill || ''}
              />
            </div>
          </div>

          {/* ============================= STEP 3: শিক্ষক তথ্য ============================= */}
          <div
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in w-full ${currentStep !== 3 ? 'hidden' : ''
              }`}
          >
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM4.25 11.75a1 1 0 00-1 1v3a1 1 0 001 1h11a1 1 0 001-1v-3a1 1 0 00-1-1H4.25z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-gray-800">
                {translate('৩. শিক্ষক তথ্য')}
              </h2>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <DefaultInput
                type="text"
                registerKey="Serial"
                label={translate('Serial')}
                placeholder="সিরিয়াল নম্বর"
                require="সিরিয়াল নম্বর পূরণ করা আবশ্যক!"
                defaultValue={
                  teacherData?.Serial ? String(teacherData.Serial) : ''
                }
                disable={!isEditMode && serialNumber ? true : false}
              />

              {/* ✅ পদবী + পাশে ➕ (sub modal: তালিকা, তৈরি, এডিট, বাছাই) */}
              <div className="relative">
                <div className="absolute right-0 top-0 z-[1]">
                  {['insert', 'edit'].some((type) => hasPermission(permissionsDataList.teacher_designation, type)) && (
                    <DesignationAddButton onClick={() => setDesignationOpen(true)} />
                  )}
                </div>
                <DefaultSelect
                  options={dastination}
                  nameField="Designation"
                  valueField="DNID"
                  registerKey="DNID"
                  label="Designation"
                  require="পদবী নির্বাচন করা আবশ্যক"
                  defaultValue="পদবী নির্বাচন করুন"
                />
              </div>
              <DesignationQuickManager
                open={designationOpen}
                onClose={() => setDesignationOpen(false)}
                selectedId={methods.watch('DNID')}
                onSelect={(id) => setPendingDesignationId(id)}
              />

              <DatePickerOne
                dateCalender="যোগদানের তারিখ"
                registerKey="JoiningDate"
                className="w-full"
                placeholder="DD-MM-YYYY"
                require
              />

              {/* ✅ হিজরী তারিখ — ইংরেজি থেকে নিজে আসে, হাতে ঠিক করা যায় */}
              <JoiningHijriField />

              {/* পুরনো এক-ঘরের ইনপুট (পাসের বিভাগ/সন, যোগ্যতা, বোর্ড, অভিজ্ঞতা) সরানো হয়েছে —
                  এখন নিচের গ্রুপে একাধিক সারি। পুরনো মান state-এ থাকে, তাই কিছু হারায় না। */}
            </div>

            {/* ✅ শিক্ষাগত যোগ্যতা (➕/🗑) + অভিজ্ঞতা বিবরণ (➕/🗑) */}
            <TeacherEduExpFields />
          </div>

          {/* ============================= STEP 4 (NEW): ছবি ============================= */}
          <div
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in w-full ${currentStep !== 4 ? 'hidden' : ''
              }`}
          >
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-gray-800">৪. শিক্ষকের ছবি</h2>
              <span className="text-xs text-gray-400 font-medium">(ঐচ্ছিক)</span>
            </div>

            <div className="p-6 flex flex-col items-center justify-center gap-3">
              {/* userId দেওয়া হয়নি, তাই এখানে সাথে সাথে upload হবে না; crop করা File state-এ থাকবে,
                  "সেভ/আপডেট করুন" চাপলে একসাথে যাবে। এডিটে বর্তমান ছবি দেখায় */}
              <RoundedCropImageUpload
                label=""
                registerKey="TeacherImage"
                image={teacherData?.ImageUrl || null}
                fallbackImage={avaterImage}
                previewUrl={imagePreview}
                setPreviewUrl={handleSetImagePreview}
                onFileChange={setTeacherImage}
                size="w-40 h-40"
                showCamera
              />
              <p className="text-xs text-gray-500 text-center">
                ছবিতে ক্লিক করুন, টেনে এনে ছাড়ুন বা ক্যামেরা দিয়ে তুলুন। JPG, PNG বা WEBP, সর্বোচ্চ ৫MB।
              </p>
              {teacherImage && (
                <p className="text-xs text-green-600 font-medium">
                  ✓ নতুন ছবি নির্বাচিত হয়েছে, {isEditMode ? 'আপডেট' : 'সেভ'} করলে আপলোড হবে
                </p>
              )}
            </div>
          </div>

          {/* ============================= NAVIGATION ============================= */}
          {/* ✅ নিচে আটকে থাকে (sticky): লম্বা ধাপেও স্ক্রল না করে রিসেট / পূর্ববর্তী / সেভ বাটন দেখা যায় */}
          <div className="sticky bottom-0 z-40 bg-white rounded-xl border border-gray-200 shadow-[0_-8px_20px_-10px_rgba(0,0,0,0.25)] p-4 px-6 flex flex-col md:flex-row items-center justify-between gap-4 w-full">
            <button
              type="button"
              onClick={handleResetForm}
              className="text-gray-500 hover:text-green-700 font-medium text-sm flex items-center gap-2 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              ফর্ম রিসেট করুন
            </button>

            <div className="flex items-center gap-3 w-full md:w-auto">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-6 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors w-full md:w-auto flex items-center justify-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  পূর্ববর্তী
                </button>
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-8 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors w-full md:w-auto flex items-center justify-center gap-2"
                >
                  পরবর্তী
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </button>
              ) : (
                <ViewPermission
                  permissionId={permissionsDataList.teacher_info}
                  permissionType={isEditMode ? 'edit' : 'insert'}
                >
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium transition-colors w-full md:w-auto flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                  >
                    {isSubmitting
                      ? isEditMode
                        ? 'আপডেট হচ্ছে...'
                        : 'সেভ হচ্ছে...'
                      : isEditMode
                        ? 'আপডেট করুন'
                        : 'সেভ করুন'}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </button>
                </ViewPermission>
              )}
            </div>
          </div>
        </form>
      </div>
    </FormProvider>
  );
};

export default AddTeacherFormModal;