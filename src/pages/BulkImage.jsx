import { FormProvider, useForm } from "react-hook-form";
import DefaultMultiImageUpload from "../components/Forms/DefaultMultiImageUpload";
import Button from "../components/Button/Button";
import { usePostUserMultipleImagesUploadMutation } from "../features/dashboard/dashboardQuerySlice";
import Swal from "sweetalert2";
import { useState } from "react";
import useTranslate from "../utils/Translate";
import { usePermission } from "../hooks/usePermission";
import { permissionsDataList } from "../Data/permissions";

// ✅ একবারে সর্বোচ্চ কয়টা ছবি (backend-এও একই সীমা)
const MAX_BULK_FILES = 50;

// ফাইলের নাম (extension ছাড়া) = UserCode
const baseName = (name = "") => name.replace(/\.[^.]+$/, "").trim();

// HTML-এ ফাইলের নাম বসানোর আগে escape
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** বাছাইয়ের সময়ই যাচাই: নাম শুধু সংখ্যা, আর একই কোড দুবার না */
const validateBulkFile = (file, currentFiles) => {
  const code = baseName(file.name);
  if (!/^[0-9]{1,20}$/.test(code)) {
    return "ফাইলের নাম শুধু সংখ্যা (UserCode) হতে হবে, যেমন 440067.jpg";
  }
  if (currentFiles.some((f) => baseName(f.name) === code)) {
    return `কোড ${code}-এর ছবি আগেই বাছাই করা আছে`;
  }
  return null;
};

const BulkImage = () => {
  const translate = useTranslate();
  const { hasPermission, isLoading: permissionLoading } = usePermission();
  // কারও আগের ছবি থাকলে সেটাও বদলে যায়, তাই insert আর edit দুটোই লাগে
  const canUpload = ["insert", "edit"].every((type) => hasPermission(permissionsDataList.user_photo, type));
  const methods = useForm({
    defaultValues: {
      multiImages: [],
    },
  });

  const existingImages = [];


  console.log(existingImages, "existingImages")
  const { watch } = methods;
  const selectedFiles = watch("multiImages");
  const [previewUrls, setPreviewUrls] = useState(
    existingImages.map((img) => img.url || img)
  );
  const [
    postUserInages,
    { isLoading: uploadLoading, isError: uploadError, error },
  ] = usePostUserMultipleImagesUploadMutation();

  const onSubmit = async (formData) => {
    if (!canUpload) return;
    const files = formData.multiImages;

    if (!files || files.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "কোনো ছবি বাছাই করা হয়নি",
        text: "আপলোড করার আগে অন্তত একটি ছবি বাছাই করুন।",
        confirmButtonText: "ঠিক আছে",
      });
      return;
    }

    // শেষ নিরাপত্তা (বাছাইয়ের সময়ই আটকানো হয়, তবুও)
    if (files.length > MAX_BULK_FILES) {
      Swal.fire({
        icon: "warning",
        title: `সর্বোচ্চ ${MAX_BULK_FILES}টি ছবি`,
        text: `এখন ${files.length}টি বাছাই করা আছে। কিছু ছবি সরিয়ে আবার চেষ্টা করুন।`,
        confirmButtonText: "ঠিক আছে",
      });
      return;
    }

    const formDataToSend = new FormData();
    files.forEach((file) => {
      formDataToSend.append("images", file);
    });

    try {
      const response = await postUserInages(formDataToSend).unwrap();

      const failedFiles = response.results.filter((r) => r.error);
      const successFiles = response.results.filter((r) => r.success);

      if (failedFiles.length > 0) {
        // ফাইলের নাম escape করে বসানো (নামের ভেতরে HTML থাকলে যেন না চলে)
        const errorMessages = failedFiles
          .map((f) => `<li><b>${esc(f.fileName)}</b> — ${esc(f.error)}</li>`)
          .join("");

        Swal.fire({
          icon: successFiles.length > 0 ? "warning" : "error",
          title: successFiles.length > 0 ? "কিছু ছবি আপলোড হয়নি" : "কোনো ছবি আপলোড হয়নি",
          html: `
            <div style="text-align:left">
              <p>✅ সফল: <b>${successFiles.length}</b>টি &nbsp; ❌ ব্যর্থ: <b>${failedFiles.length}</b>টি</p>
              <ul style="margin-top:8px;max-height:220px;overflow:auto;font-size:13px;padding-left:18px;list-style:disc">
                ${errorMessages}
              </ul>
            </div>
          `,
          confirmButtonText: "ঠিক আছে",
        });
      } else {
        Swal.fire({
          icon: "success",
          title: "সব ছবি আপলোড হয়েছে",
          text: `${successFiles.length}টি ছবি সফলভাবে আপলোড হয়েছে।`,
          timer: 2500,
          showConfirmButton: false,
        });
      }

      setPreviewUrls([]);
      methods.reset({ multiImages: [] });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "আপলোড ব্যর্থ হয়েছে",
        text: err?.data?.error || "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন।",
        confirmButtonText: "ঠিক আছে",
      });
    }
  };

  return (
    <div className="font-default bg-white p-6 md:p-4 rounded-xl shadow-lg">
      <div className="block w-full overflow-x-auto">
        <FormProvider {...methods}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {translate("Bulk Image")}
            </h2>
            <p className="text-gray-600 mb-4">
              {translate(
                `Upload multiple user profile images at once. File names must match UserCode (numeric only).`
              )}
            </p>

            {selectedFiles?.length > 0 && (
              <div className="bg-blue-50 p-3 rounded-md mb-4">
                <p className="text-blue-800">
                  <strong>Selected files:</strong> {selectedFiles.length}
                </p>
              </div>
            )}
          </div>

          {!canUpload && !permissionLoading && (
            <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-800">
              একসাথে ছবি আপলোড করতে ‘ইউজার ছবি’-তে যোগ করা ও পরিবর্তন, দুটো পারমিশনই লাগবে।
            </p>
          )}

          {canUpload && (
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
            <DefaultMultiImageUpload
              label="Upload Profile Images"
              registerKey="multiImages"
              maxFiles={MAX_BULK_FILES}
              fileValidator={validateBulkFile}
              existingImages={existingImages}
              setPreviewUrls={setPreviewUrls}
              previewUrls={previewUrls}
            />

            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <Button
                type="submit"
                disabled={uploadLoading || !selectedFiles?.length}
                className={`flex items-center bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-md transition-colors 
      ${uploadLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {!uploadLoading && (
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                )}

                {uploadLoading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 
               0 5.373 0 12h4zm2 5.291A7.962 
               7.962 0 014 12H0c0 3.042 1.135 
               5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Uploading...
                  </span>
                ) : (
                  `Upload ${selectedFiles?.length || 0} File(s)`
                )}
              </Button>
            </div>
          </form>
          )}

          {uploadError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700">
                {error?.data?.error ||
                  error?.data?.message ||
                  "Something went wrong during upload!"}
              </p>
            </div>
          )}
        </FormProvider>
      </div>
    </div>
  );
};

export default BulkImage;
