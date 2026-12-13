import React, { useState, useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import useTranslate from "../../utils/Translate";

const Textarea = ({
  label,
  placeholder,
  registerKey,
  require = false,
  disable = false,
  rows = 4,
  labelColor = "text-black",
  labelPosition = "top",
  showError = false,
  defaultValue = "", // নতুন prop
  maxLength, // ✅ ঐচ্ছিক: দিলে অক্ষর গোনা + সীমায় পৌঁছালে বাংলা বার্তা (না দিলে আগের মতো)
}) => {
  const {
    register,
    setValue,
    formState: { errors, touchedFields, isSubmitted },
  } = useFormContext();

  const translate = useTranslate();
  const [isTouched, setIsTouched] = useState(false);

  // ✅ অক্ষর গোনা (শুধু maxLength দিলে কাজে লাগে)
  const watchedValue = useWatch({ name: registerKey }) || "";
  const charCount = String(watchedValue).length;
  const toBn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
  const atLimit = Boolean(maxLength) && charCount >= maxLength;

  // যখন defaultValue prop পরিবর্তন হবে তখন react-hook-form এর state update হবে
  useEffect(() => {
    if (defaultValue !== undefined && defaultValue !== null) {
      setValue(registerKey, defaultValue);
    }
  }, [defaultValue, registerKey, setValue]);

  const shouldShowError =
    showError || isSubmitted || touchedFields[registerKey] || isTouched;

  return (
    <div
      className={`w-full ${
        labelPosition === "left" ? "flex items-start gap-4" : ""
      }`}
    >
      {label && (
        <label
          htmlFor={registerKey}
          className={`font-SolaimanLipi ${
            labelPosition === "left" ? "text-end mt-1" : "mb-1 block"
          }`}
        >
          <div className="flex items-center gap-1 justify-between">
            <div className="flex items-center gap-1">
              <span className={labelColor}>{translate(label)}</span>
              {require && <span className="text-red-500">*</span>}
              <span>:</span>
            </div>
          </div>
        </label>
      )}

      <div className={labelPosition === "left" ? "flex-1" : "w-full"}>
        <textarea
          placeholder={translate(placeholder)}
          rows={rows}
          className={`w-full rounded border-[1.5px] border-stroke bg-white px-2 py-1 text-black outline-none text-[14px] transition
                      focus:border-custom-focus active:border-custom-focus
                      disabled:cursor-not-allowed disabled:bg-slate-200
                      ${
                        shouldShowError && errors[registerKey]
                          ? "placeholder:text-red-400 border-red-400"
                          : ""
                      }`}
          {...register(registerKey, {
            required: require ? "এই ফিল্ডটি প্রয়োজনীয়" : false,
            ...(maxLength
              ? { maxLength: { value: maxLength, message: `সর্বোচ্চ ${toBn(maxLength)} অক্ষর লেখা যাবে। লেখা একটু ছোট করুন।` } }
              : {}),
          })}
          maxLength={maxLength || undefined}
          disabled={disable}
          onBlur={() => setIsTouched(true)}
        />

        {shouldShowError && errors[registerKey] && (
          <p className="text-red-500 text-sm mt-1">
            {errors[registerKey].message}
          </p>
        )}

        {/* ✅ অক্ষর গোনা ও সীমার বার্তা */}
        {maxLength ? (
          <div className="mt-1 flex items-start justify-between gap-3 text-xs">
            <span className={atLimit ? "font-semibold text-red-600" : "text-transparent select-none"}>
              {atLimit ? `সীমা পূর্ণ হয়েছে — সর্বোচ্চ ${toBn(maxLength)} অক্ষর লেখা যাবে, এর বেশি লেখা যাবে না।` : "."}
            </span>
            <span className={`shrink-0 font-medium ${atLimit ? "text-red-600" : charCount > maxLength * 0.9 ? "text-amber-600" : "text-gray-500"}`}>
              {toBn(charCount)} / {toBn(maxLength)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Textarea;
