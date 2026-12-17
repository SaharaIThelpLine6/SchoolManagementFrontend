import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import {
  FiSettings,
  FiDollarSign,
  FiHome,
  FiUserPlus,
  FiMessageSquare,
  FiSave,
  FiEye,
  FiEyeOff,
  FiInfo,
} from "react-icons/fi";
import { hideModal } from "../../utils/ModalControlar";
import {
  useGetAdmissionSettingsQuery,
  useUpdateAdmissionSettingsMutation,
} from "../../features/settings/settingsQuerySlice";


const DEFAULT_MESSAGE =
  "রাহমানিয়া আরাবিয়া মাদ্রাসায় আপনার সন্তানের ভর্তি সম্পন্ন হয়েছে আলহামদুলিল্লাহ। দু'আ করবেন সে যেন হক্কানী রব্বানী আলেম হতে পারে। যোগাযোগ : 01792-915896";

const FINANCIAL_OPTIONS = [
  { value: "wealthy", label: "স্বচ্ছল" },
  { value: "poor", label: "অস্বচ্ছল" },
  { value: "orphan", label: "এতিম" },
  { value: "helpless", label: "অসহায়" },
  { value: "entry", label: "এন্ট্রির মাধ্যম" },
];

const RESIDENCE_OPTIONS = [
  { value: "resident", label: "আবাসিক" },
  { value: "non_resident", label: "অনাবাসিক" },
  { value: "day_care", label: "ডে-কেয়ার" },
  { value: "entry", label: "এন্ট্রির মাধ্যমে" },
];

const ADMISSION_TYPE_OPTIONS = [
  { value: "new", label: "নতুন" },
  { value: "old", label: "পুরাতন" },
  { value: "entry", label: "এন্ট্রির মাধ্যমে" },
];

const FORM_DEFAULTS = {
  financialStatus: "entry",
  residenceStatus: "entry",
  admissionType: "entry",
  messageEnabled: "no",
  message: DEFAULT_MESSAGE,
};

/* ---------- Compact Radio Row ---------- */
const RadioRow = ({ title, icon: Icon, name, options, register }) => (
  <div className="px-3 py-2.5">
    <div className="mb-1.5 flex items-center gap-1.5">
      <Icon size={13} className="text-blue-600" />
      <h3 className="text-xs font-semibold text-blue-700">{title}</h3>
    </div>

    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <label key={opt.value} className="cursor-pointer select-none">
          <input
            type="radio"
            value={opt.value}
            {...register(name)}
            className="peer sr-only"
          />
          <span className="block rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600 transition-all duration-300 ease-out hover:border-blue-300 hover:bg-blue-50 active:scale-95 peer-checked:scale-105 peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-indigo-600 peer-checked:text-white peer-checked:shadow-md peer-checked:shadow-blue-200 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300">
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  </div>
);

/* ---------- Loading skeleton ---------- */
const FormSkeleton = () => (
  <div className="animate-pulse space-y-3 p-4">
    <div className="h-8 w-40 rounded-lg bg-gray-200" />
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-3 w-24 rounded bg-gray-200" />
          <div className="flex gap-2">
            <div className="h-6 w-16 rounded-full bg-gray-200" />
            <div className="h-6 w-16 rounded-full bg-gray-200" />
            <div className="h-6 w-16 rounded-full bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
    <div className="h-24 rounded-xl bg-gray-200" />
  </div>
);

/* ---------- Main Component ---------- */
const AdmissionSetting = () => {
  const [showPreview, setShowPreview] = useState(false);

  // GET
  const {
    data: settings,
    isLoading: isFetching,
    isError,
    refetch,
  } = useGetAdmissionSettingsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  // PUT
  const [updateAdmissionSettings, { isLoading: isSaving }] =
    useUpdateAdmissionSettingsMutation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: FORM_DEFAULTS });

  // Database থেকে data এলে form এ বসাও
  useEffect(() => {
    if (settings) {
      reset({
        financialStatus: settings.financialStatus ?? "entry",
        residenceStatus: settings.residenceStatus ?? "entry",
        admissionType: settings.admissionType ?? "entry",
        messageEnabled: settings.messageEnabled ?? "no",
        message: DEFAULT_MESSAGE,
      });
    }
  }, [settings, reset]);

  const messageEnabled = watch("messageEnabled");
  const message = watch("message");
  const isOn = messageEnabled === "yes";

  const onSubmit = async (data) => {
    try {
      // মেসেজের লেখা backend এ যাবে না, শুধু ৪টা সেটিং যাবে
      await updateAdmissionSettings({
        financialStatus: data.financialStatus,
        residenceStatus: data.residenceStatus,
        admissionType: data.admissionType,
        messageEnabled: data.messageEnabled,
      }).unwrap();

      Swal.fire({
        title: "ভর্তি সেটিং সংরক্ষণ হয়েছে!",
        icon: "success",
        confirmButtonColor: "#3B82F6",
        timer: 1500,
        showConfirmButton: false,
      });

      // hideModal();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error?.data?.error || "সেটিং সংরক্ষণ করা যায়নি",
        confirmButtonColor: "#3B82F6",
      });
    }
  };

  /* ---------- Loading ---------- */
  if (isFetching) return <FormSkeleton />;

  /* ---------- Error ---------- */
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <p className="text-sm font-medium text-red-500">
          সেটিং লোড করা যায়নি
        </p>
        <button
          type="button"
          onClick={refetch}
          className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md transition-all hover:-translate-y-0.5 active:scale-95"
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="font-default max-h-[85vh] space-y-3 overflow-y-auto bg-gradient-to-b from-blue-50/70 to-white p-3 sm:p-4"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-md">
          <FiSettings
            size={16}
            className="transition-transform duration-500 hover:rotate-90"
          />
        </span>
        <div className="leading-tight">
          <h2 className="text-base font-bold text-gray-800">ভর্তি সেটিং</h2>
          <p className="text-[11px] text-gray-500">
            ভর্তির ডিফল্ট অপশন নির্বাচন করুন
          </p>
        </div>
      </div>

      {/* One compact card for all groups */}
      <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <RadioRow
          title="আর্থিক অবস্থা"
          icon={FiDollarSign}
          name="financialStatus"
          options={FINANCIAL_OPTIONS}
          register={register}
        />
        <RadioRow
          title="আবাসন অবস্থা"
          icon={FiHome}
          name="residenceStatus"
          options={RESIDENCE_OPTIONS}
          register={register}
        />
        <RadioRow
          title="ভর্তি ধরণ"
          icon={FiUserPlus}
          name="admissionType"
          options={ADMISSION_TYPE_OPTIONS}
          register={register}
        />

        {/* Message toggle row */}
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <FiMessageSquare size={13} className="text-blue-600" />
            <h3 className="text-xs font-semibold text-blue-700">
              ভর্তি মেসেজ চালু
            </h3>
          </div>

          {/* Smooth sliding toggle (yes / no) */}
          <div className="relative flex select-none items-center rounded-full bg-gray-100 p-0.5 text-xs font-medium">
            <span
              className={`absolute inset-y-0.5 w-[calc(50%-2px)] rounded-full shadow transition-all duration-300 ease-out ${isOn
                ? "left-0.5 bg-gradient-to-r from-green-500 to-emerald-600"
                : "left-[calc(50%)] bg-gradient-to-r from-red-400 to-rose-500"
                }`}
            />
            <button
              type="button"
              onClick={() =>
                setValue("messageEnabled", "yes", { shouldDirty: true })
              }
              className={`relative z-10 w-14 py-1 transition-colors duration-300 ${isOn ? "text-white" : "text-gray-500"
                }`}
            >
              হ্যাঁ
            </button>
            <button
              type="button"
              onClick={() =>
                setValue("messageEnabled", "no", { shouldDirty: true })
              }
              className={`relative z-10 w-14 py-1 transition-colors duration-300 ${!isOn ? "text-white" : "text-gray-500"
                }`}
            >
              না
            </button>
          </div>
          <input type="hidden" {...register("messageEnabled")} />
        </div>
      </div>

      {/* Message box */}
      <div
        className={`rounded-xl border bg-white p-3 shadow-sm transition-all duration-500 ease-out ${isOn ? "border-green-300 opacity-100" : "border-gray-200 opacity-60"
          }`}
      >
        <div className="mb-1.5 flex items-start gap-1.5 text-[11px] font-medium text-blue-700">
          <FiInfo size={12} className="mt-0.5 shrink-0" />
          <span>বিঃদ্রঃ মেসেজ লেখার পর শিক্ষার্থীর আইডি লিখতে হবে</span>
        </div>

        <textarea
          rows={3}
          disabled={!isOn}
          {...register("message")}
          placeholder="ভর্তি মেসেজ লিখুন ..."
          className={`w-full resize-none rounded-lg border p-2 text-xs font-semibold leading-relaxed text-gray-800 outline-none transition-all duration-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed ${errors.message
            ? "border-red-400 bg-red-50"
            : isOn
              ? "border-green-200 bg-green-50/70"
              : "border-gray-200 bg-gray-50"
            }`}
        />

        <div className="mt-0.5 flex items-center justify-end text-[11px]">
          <span className="text-gray-400">{message?.length || 0} অক্ষর</span>
        </div>

        {/* Smooth collapsible preview */}
        <div
          className={`grid transition-all duration-500 ease-out ${showPreview
            ? "mt-2 grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
            }`}
        >
          <div className="overflow-hidden">
            <div className="rounded-lg border border-dashed border-blue-300 bg-blue-50 p-2">
              <p className="mb-1 text-[11px] font-semibold text-blue-600">
                প্রিভিউ (নমুনা)
              </p>
              <div className="rounded-lg rounded-tl-none bg-white p-2 text-xs leading-relaxed text-gray-800 shadow-sm">
                {message?.trim() || "কোনো মেসেজ লেখা হয়নি"}
                <span className="ml-1 font-semibold text-blue-600">
                  (আইডি: 1001)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="group flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-md shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-600 hover:to-indigo-700 hover:shadow-lg active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSave
            size={15}
            className="transition-transform duration-300 group-hover:scale-110"
          />
          {isSaving ? "সংরক্ষণ হচ্ছে..." : "Save"}
        </button>

        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="group flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-500 to-fuchsia-600 px-3 py-2 text-sm font-medium text-white shadow-md shadow-purple-200 transition-all duration-300 hover:-translate-y-0.5 hover:from-purple-600 hover:to-fuchsia-700 hover:shadow-lg active:translate-y-0 active:scale-95"
        >
          {showPreview ? (
            <FiEyeOff
              size={15}
              className="transition-transform duration-300 group-hover:scale-110"
            />
          ) : (
            <FiEye
              size={15}
              className="transition-transform duration-300 group-hover:scale-110"
            />
          )}
          {showPreview ? "Hide Preview" : "Preview"}
        </button>
      </div>
    </form>
  );
};

export default AdmissionSetting;