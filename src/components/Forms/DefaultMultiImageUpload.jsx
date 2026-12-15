import React, { useState, useEffect, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import useTranslate from "../../utils/Translate";
import Swal from "sweetalert2";

const DefaultMultiImageUpload = ({
  label,
  registerKey,
  require = false,
  labelPosition = "top",
  maxFiles = 20,
  existingImages,
  maxFileSize = 5, // in MB
  previewUrls, setPreviewUrls,
  // ✅ NEW (ঐচ্ছিক): (file, currentFiles) => বাদ দেওয়ার কারণ (string) বা null
  fileValidator,
}) => {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext();
  const translate = useTranslate();

  const files = watch(registerKey) || [];

  const [existingImageIds] = useState(
    existingImages.map((img) => img.id || null)
  );

  // Memory cleanup
  useEffect(() => {
    return () => {
      previewUrls.forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [previewUrls]);

  // HTML-এ ফাইলের নাম বসানোর আগে escape (ফাইলের নামে <script> থাকলে যেন না চলে)
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ✅ বাছাই বা drag-drop — দুটোই এই এক function দিয়ে যায়
  const addFiles = (selectedFiles) => {
    if (!selectedFiles.length) return;

    // 1. আগেই বাছাই করা একই ফাইল (name + size + lastModified) বাদ
    const newFiles = selectedFiles.filter(
      (file) => !files.some(
        (f) => f.name === file.name &&
               f.size === file.size &&
               f.lastModified === file.lastModified
      )
    );
    const duplicateCount = selectedFiles.length - newFiles.length;

    // 2. টাইপ, সাইজ, আর পেজের নিজস্ব নিয়ম (fileValidator) যাচাই
    const MAX_FILE_SIZE = maxFileSize * 1024 * 1024;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    const validFiles = [];
    const invalidFiles = [];

    newFiles.forEach(file => {
      let reason = null;
      if (!allowedTypes.includes(file.type)) {
        reason = `ভুল ফাইল টাইপ (${file.type ? file.type.split('/')[1] : 'অজানা'}) — শুধু JPG, PNG, GIF, WEBP`;
      } else if (file.size > MAX_FILE_SIZE) {
        reason = `ফাইল অনেক বড় (${(file.size / 1024 / 1024).toFixed(2)}MB) — সর্বোচ্চ ${maxFileSize}MB`;
      } else if (typeof fileValidator === "function") {
        // আগের বাছাই + এই বারে ইতিমধ্যে নেওয়া ফাইল দুটোই দেখানো হয় (যেমন একই UserCode দুবার)
        reason = fileValidator(file, [...files, ...validFiles]) || null;
      }
      if (reason) invalidFiles.push({ file, reason });
      else validFiles.push(file);
    });

    // 3. সর্বোচ্চ সংখ্যা: যতটা জায়গা আছে ততটাই নেওয়া, বাকিগুলো বাদ দিয়ে জানানো
    const remainingSlots = Math.max(0, maxFiles - files.length);
    const acceptedFiles = validFiles.slice(0, remainingSlots);
    const overLimitCount = validFiles.length - acceptedFiles.length;

    // 4. একটাই পরিষ্কার বার্তা (যা নেওয়া হলো + যা বাদ গেল, কেন)
    const problems = [];
    if (overLimitCount > 0) {
      problems.push(
        `<p class="mb-2"><strong>সর্বোচ্চ ${maxFiles}টি ছবি</strong> একবারে দেওয়া যাবে। ${overLimitCount}টি ছবি নেওয়া হয়নি।` +
        `${files.length ? ` (আগে থেকেই ${files.length}টি বাছাই করা আছে)` : ''}` +
        ` আগে এগুলো আপলোড করুন, তারপর বাকিগুলো দিন।</p>`
      );
    }
    if (invalidFiles.length > 0) {
      problems.push(
        `<p class="mb-1"><strong>${invalidFiles.length}টি ফাইল বাদ গেছে:</strong></p>` +
        `<ul style="text-align:left;max-height:180px;overflow:auto;font-size:13px;padding-left:18px;list-style:disc">` +
        invalidFiles.slice(0, 10).map((x) => `<li><b>${esc(x.file.name)}</b> — ${esc(x.reason)}</li>`).join('') +
        (invalidFiles.length > 10 ? `<li>…আরও ${invalidFiles.length - 10}টি</li>` : '') +
        `</ul>`
      );
    }
    if (duplicateCount > 0) {
      problems.push(`<p class="mt-2">${duplicateCount}টি ফাইল আগেই বাছাই করা ছিল, আবার নেওয়া হয়নি।</p>`);
    }

    if (acceptedFiles.length > 0) {
      const updatedFiles = [...files, ...acceptedFiles];
      setValue(registerKey, updatedFiles, { shouldValidate: true });

      const newUrls = acceptedFiles.map((file) => URL.createObjectURL(file));
      setPreviewUrls([...previewUrls, ...newUrls]);
    }

    if (problems.length > 0) {
      Swal.fire({
        icon: acceptedFiles.length > 0 ? "warning" : "error",
        title: acceptedFiles.length > 0
          ? `${acceptedFiles.length}টি ছবি নেওয়া হয়েছে`
          : "কোনো ছবি নেওয়া যায়নি",
        html: `<div style="text-align:left">${problems.join('')}</div>`,
        confirmButtonText: "ঠিক আছে",
      });
    } else if (acceptedFiles.length > 0) {
      Swal.fire({
        icon: "success",
        title: `${acceptedFiles.length}টি ছবি যোগ হয়েছে`,
        timer: 1300,
        showConfirmButton: false
      });
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    // একই ফাইল আবার বাছাই করা যায় সেজন্য input খালি
    e.target.value = '';
    addFiles(selectedFiles);
  };

  // ✅ drag & drop (আগে লেখা ছিল "drag and drop" কিন্তু কাজ করত না)
  const [dragOver, setDragOver] = useState(false);
  const dropHandlers = {
    onDragOver: (e) => {
      e.preventDefault();
      if (!dragOver) setDragOver(true);
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false);
    },
    onDrop: (e) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(Array.from(e.dataTransfer?.files || []));
    },
  };

  const handleRemoveImage = useCallback((index) => {
    // Check if it's an existing image from DB
    const isExistingImage = index < existingImageIds.length;
    const imageId = isExistingImage ? existingImageIds[index] : null;

    if (isExistingImage && imageId) {
      // For existing images, we might want to mark for deletion
      // or show a confirmation before removing
      Swal.fire({
        title: 'Remove Image?',
        text: "This image is already uploaded. Are you sure you want to remove it?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, remove it!'
      }).then((result) => {
        if (result.isConfirmed) {
          // Remove from preview and mark for deletion if needed
          const newUrls = [...previewUrls];
          newUrls.splice(index, 1);
          setPreviewUrls(newUrls);

          // If you need to track deleted existing images
          // setDeletedExistingImages([...deletedExistingImages, imageId]);
        }
      });
    } else {
      // For new files, just remove them
      const newFiles = [...files];
      newFiles.splice(index - existingImageIds.length, 1);
      setValue(registerKey, newFiles);

      const newUrls = [...previewUrls];
      URL.revokeObjectURL(newUrls[index]); // Clean up memory
      newUrls.splice(index, 1);
      setPreviewUrls(newUrls);
    }
  }, [files, previewUrls, existingImageIds, setValue, registerKey]);

  const handleRemoveAll = () => {
    Swal.fire({
      title: 'Remove All Files?',
      text: "Are you sure you want to remove all selected files?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, remove all!'
    }).then((result) => {
      if (result.isConfirmed) {
        // Clean up all blob URLs
        previewUrls.forEach(url => {
          if (url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
          }
        });
        
        setPreviewUrls([]);
        setValue(registerKey, []);
        
        Swal.fire({
          icon: "success",
          title: "All Files Removed",
          text: "All selected files have been removed.",
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  const totalFiles = previewUrls.length;

  return (
<div className={`w-full mb-4 ${labelPosition === "left" ? "md:flex md:items-start md:gap-4" : ""}`}>
  {label && (
    <label
      htmlFor={registerKey}
      className={`text-gray-700 font-medium ${
        labelPosition === "left"
          ? "md:w-1/4 md:min-w-[120px] md:pt-2 md:text-end mb-2 block md:mb-0"
          : "mb-2 block"
      }`}
    >
      {translate(label)}
      {require && <span className="text-red-500 ml-1">*</span>}
    </label>
  )}

  <div className={labelPosition === "left" ? "md:flex-1" : "w-full"}>
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
      <input
        id={registerKey}
        type="file"
        accept="image/*"
        multiple
        {...register(registerKey, {
          required: require && totalFiles === 0
            ? translate("This field is required")
            : false,
          validate: {
            maxFiles: (value) => {
              if (value && value.length > maxFiles) {
                return `Maximum ${maxFiles} files allowed`;
              }
              return true;
            }
          }
        })}
        onChange={handleFileChange}
        className="hidden"
      />
      
      <label
        htmlFor={registerKey}
        className="inline-flex items-center justify-center px-4 py-3 bg-blue-500 text-white rounded-md cursor-pointer hover:bg-blue-600 transition-colors text-sm sm:text-base"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {translate("Select Files")}
      </label>

      {totalFiles > 0 && (
        <button
          type="button"
          onClick={handleRemoveAll}
          className="inline-flex items-center justify-center px-3 py-3 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm sm:text-base mt-2 sm:mt-0"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          {translate("Clear All")}
        </button>
      )}

      {totalFiles > 0 && (
        <span className="text-sm text-gray-600 mt-2 sm:mt-0 text-center sm:text-left">
          {totalFiles}/{maxFiles}টি বাছাই করা • প্রতিটি সর্বোচ্চ {maxFileSize}MB
        </span>
      )}
    </div>

    {errors[registerKey] && (
      <p className="text-red-500 text-sm mt-1">
        {errors[registerKey].message}
      </p>
    )}

    {/* Preview Grid */}
    {totalFiles > 0 && (
      <div
        className={`mt-4 rounded-lg p-1 transition ${dragOver ? 'ring-2 ring-blue-400 bg-blue-50' : ''}`}
        {...dropHandlers}
      >
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          {translate("Selected Files")}:
        </h4>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {previewUrls.map((url, index) => (
            <div
              key={index}
              className="relative group rounded-lg overflow-hidden border border-gray-200 shadow-sm"
            >
              <img
                src={url}
                alt={`preview-${index}`}
                className="w-full h-20 sm:h-24 object-cover"
                onError={(e) => {
                  e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMCAxMUg4VjEzSDEwVjExWk0xNiAxMUgxNFYxM0gxNlYxMVpNMTggN0g2VjE3SDE4VjdaTTE4IDVINkMyNC41IDUgMjQgNSAyNCA1VjE5QzI0IDE5LjU1IDIzLjU1IDIwIDIzIDIwSDZDNS40NSAyMCA1IDE5LjU1IDUgMTlWNUM1IDQuNDUgNS40NSA0IDYgNEgxOEMxOC41NSA0IDE5IDQuNDUgMTkgNVYxNUMxOSAxNS41NSAxOC41NSAxNiAxOCAxNloiIGZpbGw9IiM5QzlEOUYiLz4KPC9zdmc+";
                }}
              />
              
              {/* File info overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                <p className="text-white text-xs truncate">
                  {index < existingImageIds.length 
                    ? "Existing Image" 
                    : files[index - existingImageIds.length]?.name || `File ${index + 1}`
                  }
                </p>
                {index >= existingImageIds.length && files[index - existingImageIds.length] && (
                  <p className="text-gray-300 text-xs">
                    {(files[index - existingImageIds.length].size / 1024 / 1024).toFixed(2)}MB
                  </p>
                )}
              </div>

              {/* Remove button - larger on mobile for touch */}
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors sm:w-5 sm:h-5 sm:text-xs"
                title="Remove image"
              >
                ×
              </button>

              {/* Existing image badge */}
              {index < existingImageIds.length && (
                <span className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                  Existing
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {totalFiles === 0 && (
      <label
        htmlFor={registerKey}
        {...dropHandlers}
        className={`block cursor-pointer border-2 border-dashed rounded-lg p-4 sm:p-8 text-center mt-3 transition ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-500 text-sm">
          {translate("Click to select images or drag and drop here")}
        </p>
        <p className="text-gray-400 text-xs mt-1">
          {translate("Maximum")} {maxFiles} {translate("files")} • {maxFileSize}MB {translate("per file")}
        </p>
      </label>
    )}
  </div>
</div>
  );
};

export default DefaultMultiImageUpload;