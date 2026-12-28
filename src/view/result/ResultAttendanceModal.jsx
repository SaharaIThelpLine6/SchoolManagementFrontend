import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import DatePickerOne from "../../components/Forms/DatePicker/DatePickerOne";
import {
  useFillResultAttendanceMutation,
  useGetResultAttendanceRangeQuery,
} from "../../features/result/resultSilce";
import { convertOnLanguageChange } from "../../utils/conveter";

// DatePickerOne নির্বাচিত দিনটি UTC মধ্যরাতের Date হিসেবে দেয়
const toDateText = (date) => date.toISOString().slice(0, 10);
const fromDateText = (text) => new Date(`${text}T00:00:00Z`);

// একটি পরীক্ষা ও জামাতের উপস্থিতি তারিখের মধ্যে হাজিরা রেজিস্টার থেকে এনে সেভ করে।
// হাতে দেওয়া ও ডিভাইসের হাজিরা একই রেজিস্টারে থাকে, তাই দুটোই ধরা হয়।
const ResultAttendanceModal = ({ exam, onClose }) => {
  const methods = useForm({ defaultValues: { StartDate: null, EndDate: null } });
  const [fillAttendance, { isLoading }] = useFillResultAttendanceMutation();
  const scope = {
    SessionID: Number(exam.SessionID),
    ExamID: Number(exam.ExamID),
    SubClassID: Number(exam.SubClassID),
  };
  const {
    data: savedRange,
    isFetching: isRangeLoading,
    isError: isRangeError,
  } = useGetResultAttendanceRangeQuery(scope, { refetchOnMountOrArgChange: true });
  const { reset } = methods;

  // আগে সেভ করা তারিখ ঘরে বসানো
  useEffect(() => {
    if (isRangeLoading || !savedRange) return;
    reset({
      StartDate: fromDateText(savedRange.StartDate),
      EndDate: fromDateText(savedRange.EndDate),
    });
  }, [savedRange, isRangeLoading, reset]);

  useEffect(() => {
    // ক্যালেন্ডার খোলা থাকলে Escape শুধু ক্যালেন্ডার বন্ধ করে
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && !document.querySelector(".flatpickr-calendar.open")) onClose();
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [onClose]);

  const onSubmit = async ({ StartDate, EndDate }) => {
    if (StartDate > EndDate) {
      toast.error("শেষের তারিখ শুরুর তারিখের আগে হতে পারবে না।");
      return;
    }
    try {
      const { classDays, updated, missing, rangeSaved } = await fillAttendance({
        ...scope,
        StartDate: toDateText(StartDate),
        EndDate: toDateText(EndDate),
      }).unwrap();
      const missingText = missing
        ? ` ${convertOnLanguageChange(missing)} জনের কোনো হাজিরা পাওয়া যায়নি, রিপোর্টে তাদের ঘর ফাঁকা থাকবে।`
        : "";
      toast.success(
        `হাজিরা সেভ হয়েছে। মোট ${convertOnLanguageChange(classDays)} দিন ক্লাস, ${convertOnLanguageChange(updated)} জন শিক্ষার্থী।${missingText}`
      );
      if (!rangeSaved) {
        toast.warning("হাজিরা সেভ হয়েছে, কিন্তু তারিখ সেভ হয়নি। পরে খুললে তারিখ দেখা যাবে না।");
      }
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || "হাজিরা আনা যায়নি। আবার চেষ্টা করুন।");
    }
  };

  return createPortal(
    <div className="font-SolaimanLipi fixed inset-0 z-[9990] flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-attendance-title"
        className="w-full max-w-md rounded-xl bg-white text-gray-800 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <div>
            <h3 id="result-attendance-title" className="text-lg font-bold">হাজিরা</h3>
            <p className="text-sm text-gray-600">
              {[exam.SubClass?.SubClass, exam.Exam?.ExamName, exam.Session?.SessionName]
                .filter(Boolean)
                .join(" - ")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="h-8 w-8 rounded text-2xl leading-none text-gray-500 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4 px-5 py-4">
            {(isRangeLoading || isRangeError || savedRange) && (
              <p className={`text-sm ${isRangeError ? "text-red-600" : "text-gray-600"}`}>
                {isRangeLoading
                  ? "আগের তারিখ আনা হচ্ছে..."
                  : isRangeError
                    ? "আগের তারিখ আনা যায়নি।"
                    : "আগে এই তারিখের হাজিরা সেভ করা হয়েছে।"}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DatePickerOne registerKey="StartDate" dateCalender="শুরুর তারিখ" require disable={isRangeLoading} />
              <DatePickerOne registerKey="EndDate" dateCalender="শেষের তারিখ" require disable={isRangeLoading} />
            </div>
            <button
              type="submit"
              disabled={isLoading || isRangeLoading}
              className="h-[38px] w-full rounded bg-emerald-600 px-4 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isLoading ? "সেভ হচ্ছে..." : "সেভ করুন"}
            </button>
          </form>
        </FormProvider>
      </div>
    </div>,
    document.body
  );
};

ResultAttendanceModal.propTypes = {
  exam: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ResultAttendanceModal;
