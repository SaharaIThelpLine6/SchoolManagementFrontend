import React, { useEffect, useState } from "react";
import { setPageName } from "../../features/auth/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { FormProvider, useForm } from "react-hook-form";
import DefaultSelect from "../../components/Forms/DefaultSelect";
import { fetchSettingsData } from "../../features/settings/settingsSlice";
import DefaultInput from "../../components/Forms/DefaultInput";
import DatePickerOne from "../../components/Forms/DatePicker/DatePickerOne";
import {
  useGetStudentBySearchQuery,
  useGetStudentsVacationTypeListQuery,
  usePostStudentsVacationMutation,
} from "../../features/student/studentQuerySlice";
import { toast } from "react-toastify";
import LoadingComponent from "../../components/LoadingComponent";
import useTranslate from "../../utils/Translate";
import Button from "../../components/Button/Button";
import TimePicker from "../../components/Forms/DatePicker/TimePicker";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { hideModal } from "../../utils/ModalControlar";
import SvgIcon from "../icons/SvgIcon";
const AddStudentVacationForm = ({ pageTitle }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { academicSession, studentRelation, status } = useSelector(
    (state) => state.settings
  );


  const translate = useTranslate();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  // যে শিক্ষার্থী নির্বাচিত হয়েছে { UserID, ClassID } — এটি ছাড়া সাবমিট হয় না
  const [selected, setSelected] = useState(null);

  // Mutation
  const [postStudentsVacation, { isLoading, isSuccess, isError, error }] =
    usePostStudentsVacationMutation();

  // Query
  const {
    data: getVacationType,
    error: studentsVacationTypeError,
    isLoading: isVacationTypeLoading,
  } = useGetStudentsVacationTypeListQuery();

  // Initialize form
  const methods = useForm();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
    getValues,
  } = methods;

  // Watch student code for search
  const typedCode = watch("StudentCode");
  const searchText = String(typedCode || "").trim();

  // currentData: নতুন লেখার ফল না আসা পর্যন্ত আগের লেখার তালিকা দেখায় না
  const { currentData: searchStudentInfo, isFetching: isSearching } =
    useGetStudentBySearchQuery(
      { search: searchText, ClassID: null, SessionID: null },
      { skip: !userTyping || !searchText, refetchOnFocus: false }
    );

  // Set page title and fetch settings
  useEffect(() => {
    dispatch(setPageName(pageTitle));
    if (!academicSession.length) {
      dispatch(fetchSettingsData());
    }
  }, [dispatch, pageTitle, academicSession.length]);

  // Set default session and date
  useEffect(() => {
    if (status === "succeeded" && academicSession.length > 0) {
      setValue("SessionID", academicSession[0].SessionID);
      setValue("Date", new Date());
    }
  }, [status, academicSession, setValue]);

  // পুরো কোড লেখা হলে তালিকায় ক্লিক না করলেও শিক্ষার্থী নির্বাচিত হয়
  useEffect(() => {
    if (!userTyping || !searchStudentInfo) return;
    const exact = findExact(searchStudentInfo);
    if (exact) fillStudent(exact);
    setShowSuggestions(searchStudentInfo.length > 0 && !(exact && searchStudentInfo.length === 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchStudentInfo, userTyping, typedCode]);

  // Form submission handler
  const onSubmit = async (data) => {
    if (!selected) {
      toast.error("তালিকা থেকে শিক্ষার্থী নির্বাচন করুন");
      return;
    }
    if (new Date(data.VacationDateTo) < new Date(data.VacationDateFrom)) {
      toast.error("ছুটির শেষ তারিখ শুরুর তারিখের আগে হতে পারে না");
      return;
    }
    try {
      const convertedData = {
        UserID: selected.UserID,
        ClassID: selected.ClassID,
        SessionID: data.SessionID,
        VacationID: data.ID,
        GuardianID: data.RelationID,
        VacationDateFrom: data.VacationDateFrom,
        VacationDateTo: data.VacationDateTo,
        VacationTimeFrom: data.VacationTimeFrom,
        VacationTimeTo: data.VacationTimeTo,
        Comment: data.Comment,
      };
      // console.log("Submit Data");
      // console.log(convertedData);

      await postStudentsVacation(convertedData).unwrap();

      Swal.close();
      Swal.fire({
        icon: "success",
        title: "সাবমিশন সফল!",
        text: "ছুটির আবেদন সফলভাবে সাবমিট হয়েছে।",
        confirmButtonColor: "#3085d6",
        confirmButtonText: "ঠিক আছে",
      });

      reset({ SessionID: academicSession[0]?.SessionID });
      setSelected(null);
      setUserTyping(false);
    } catch (err) {
      Swal.close();
      Swal.fire({
        icon: "error",
        title: "সাবমিশন ব্যর্থ!",
        text: err?.data?.error || "কিছু ভুল হয়েছে। দয়া করে আবার চেষ্টা করুন।",
        confirmButtonColor: "#d33",
        confirmButtonText: "বুঝেছি",
      });
      console.error("Error submitting data:", err);
    }
  };

  // একই শিক্ষার্থীর কয়েক সেশনের ভর্তি থাকতে পারে: ফর্মের সেশন আগে, নাহলে সবচেয়ে নতুন
  const findExact = (list) => {
    const mine = list.filter((item) => String(item?.User?.UserCode) === searchText);
    return (
      mine.find((item) => Number(item.SessionID) === Number(getValues("SessionID"))) ||
      mine.sort((a, b) => Number(b.SessionID) - Number(a.SessionID))[0]
    );
  };

  const fillStudent = (item) => {
    setValue("StudentName", item?.User?.UserName);
    setValue("FatherName", item?.User?.FatherName);
    setValue("ClassName", item?.Class?.ClassName);
    setValue("SessionID", item.SessionID);
    setSelected({ UserID: item.UserID, ClassID: item.ClassID });
  };

  // নতুন কিছু লিখলে আগের শিক্ষার্থীর তথ্য মুছে যায়
  const handleTyping = () => {
    setUserTyping(true);
    setSelected(null);
    setShowSuggestions(false);
    ["StudentName", "FatherName", "ClassName"].forEach((key) => setValue(key, ""));
  };

  // তীর বোতাম: লেখা কোডের শিক্ষার্থী, বা তালিকায় একজনই থাকলে সে
  const handleUserCode = () => {
    if (selected) {
      setShowSuggestions(false);
      return;
    }
    if (!searchText || isSearching) return;
    if (searchStudentInfo?.length === 1) handleSuggestionClick(searchStudentInfo[0]);
    else if (searchStudentInfo?.length) setShowSuggestions(true);
    else toast.error("এই কোড বা নামে ভর্তি শিক্ষার্থী পাওয়া যায়নি");
  };

  // Handle suggestion click
  const handleSuggestionClick = (item) => {
    setUserTyping(false);
    setValue("StudentCode", item?.User?.UserCode);
    fillStudent(item);
    setShowSuggestions(false);
  };

  // Loading and error states
  if (isVacationTypeLoading || status === "loading") {
    return <LoadingComponent />;
  }

  if (studentsVacationTypeError) {
    Swal.fire({
      icon: "error",
      title: "ছুটির ধরনের তালিকা লোড করতে ব্যর্থ",
      text: "অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
      confirmButtonColor: "#d33",
      confirmButtonText: "ঠিক আছে",
    });
    return null; // Prevent rendering the form if vacation types fail to load
  }
  // Handle navigation to vacation type page
  const handleNavigate = () => {
    hideModal();
    navigate('/dashboard/darul-ikama/vacation-type');
  };
  return (
    <div>
      <div className="mx-auto">
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto bg-white p-6 md:p-4 rounded-xl shadow-lg"
          >
            <div className="grid xl:grid-cols-4 gap-4 md:gap-6 mb-6">
              <div className="relative">
                <div className="w-full">
                  <label
                    htmlFor="StudentCode"
                    className="mb-1 block text-black font-default"
                  >
                    <span>{translate("User Code")} * :</span>
                  </label>
                  <input
                    type="text"
                    {...register("StudentCode", {
                      required: "User Code is required",
                    })}
                    className="w-full rounded border-[1.5px] border-stroke bg-[#EDEDED] px-2 h-[38px] text-black outline-none text-[14px] transition focus:border-primary active:border-primary disabled:cursor-not-allowed disabled:bg-slate-200"
                    onInput={handleTyping}
                    autoComplete="off"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleUserCode}
                  className="absolute bottom-[8px] right-[4px] text-[#999]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="icon icon-tabler icons-tabler-outline icon-tabler-logout"
                  >
                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                    <path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
                    <path d="M9 12h12l-3 -3" />
                    <path d="M18 15l3 -3" />
                  </svg>
                </button>

                {userTyping && searchText && !isSearching && searchStudentInfo?.length === 0 && (
                  <p className="absolute left-0 top-full z-30 w-full bg-white p-2 text-sm text-red-500 shadow-lg">
                    ভর্তি শিক্ষার্থী পাওয়া যায়নি
                  </p>
                )}

                {showSuggestions && searchStudentInfo?.length > 0 && (
                  <div className="search_suggetion h-[200px] overflow-y-auto absolute bottom-[0px] translate-y-full left-0 w-full bg-white shadow-lg z-30">
                    {searchStudentInfo.map((item, index) => (
                      <div
                        key={index}
                        className="p-2 hover:bg-blue-100 cursor-pointer"
                        onClick={() => handleSuggestionClick(item)}
                      >
                        {item?.User?.UserCode} - {item?.User?.UserName} - {item?.SubClass?.SubClass} - {item?.AcademicSession?.SessionName}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <DefaultInput
                registerKey="StudentName"
                label="Student Name"
                disable={true}
              />
              <DefaultInput
                registerKey="FatherName"
                label="Father Name"
                disable={true}
              />
              <DefaultInput
                registerKey="ClassName"
                label="ClassName"
                disable={true}
              />
              <DefaultSelect
                label="Date of entry"
                nameField="SessionName"
                registerKey="SessionID"
                valueField="SessionID"
                options={academicSession}
                type="number"
                require="This Field is required"
                disabled={false}
                defaultSelect={false}
              />
              <div className="flex flex-row items-center justify-center gap-2">
                <DefaultSelect
                  label="Type of vacation"
                  nameField="VacationList"
                  registerKey="ID"
                  valueField="ID"
                  options={getVacationType || []}
                  type="number"
                  require="This Field is required"
                  disabled={false}
                  defaultSelect={false}
                />
                <Button
                  onClick={handleNavigate}
                  className="bg-[#EDEDED] mt-7 rounded-md py-3"
                >
                  <SvgIcon name={"FaPlus"} size={14} />
                </Button>
              </div>
              <DefaultSelect
                label="Relationship"
                nameField="RelationName"
                registerKey="RelationID"
                valueField="RelationID"
                options={studentRelation || []}
                type="number"
                require="This Field is required"
                disabled={false}
                defaultSelect={false}
              />
              <DatePickerOne
                dateCalender="Start Date of leave"
                placeholder="Enter date"
                registerKey="VacationDateFrom"
                require="Date Required"
              />
              <DatePickerOne
                dateCalender="End Date of leave"
                placeholder="Enter date"
                registerKey="VacationDateTo"
                require="Date Required"
              />
              <TimePicker
                timeCalender="Start Time of leave"
                placeholder={`${translate("Select Time")}...`}
                registerKey="VacationTimeFrom"
                require={true}
              />
              <TimePicker
                timeCalender="End Time of leave"
                placeholder={`${translate("Select Time")}...`}
                registerKey="VacationTimeTo"
                require={true}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 md:gap-6 mb-6">
              <div>
                <label className="block text-[16px] font-400 font-normal text-gray-700 mb-1 md:mb-2 font-SolaimanLipi">
                  {translate("Remark")}:
                </label>
                <textarea
                  {...register("Comment", {
                    required: "Remark is required",
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-gray-300 active:border-gray-300 bg-white"
                  rows="3"
                  maxLength={200}
                />
                {errors.Comment && (
                  <span className="text-red-500 text-sm mt-1 block">
                    {errors.Comment.message}
                  </span>
                )}
              </div>
            </div>

            <Button
              className="bg-[#007af7] text-white hover:bg-blue-600"
              type="submit"
            >
              Submit
            </Button>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};

export default AddStudentVacationForm;
