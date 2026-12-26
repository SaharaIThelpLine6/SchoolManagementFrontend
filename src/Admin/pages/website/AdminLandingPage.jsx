// src/Admin/pages/website/AdminLandingPage.jsx
import React, { useState, useEffect, useRef } from "react";
import useTranslate from "../../../utils/Translate";
import {
  useGetLandingPagesQuery,
  useSaveLandingPageMutation,
  useDeleteLandingPageMutation,
  useUploadContentImagesMutation,
} from "../../../features/Admin/landingPageSlice";

const API_URL = import.meta.env.VITE_SERVER_URL || "";

// Builds the full URL from a path stored in the database
const getImageUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith("http") || photoPath.startsWith("data:")) return photoPath;
  const base = API_URL.replace(/\/+$/, "");
  const cleanPath = photoPath.startsWith("/") ? photoPath : `/${photoPath}`;
  return `${base}/public${cleanPath}`;
};

/* An icon value can be one of three things:
   image -> an uploaded file or a URL
   class -> an icon font class such as "ti ti-book"
   text  -> an emoji or plain characters */
const getIconKind = (value) => {
  const val = String(value || "").trim();
  if (!val) return "none";
  if (val.startsWith("http") || val.startsWith("/") || val.startsWith("data:")) return "image";
  if (/^[a-z0-9\s-]+$/i.test(val) && val.includes("-")) return "class";
  return "text";
};

/* Content rules:
   [img:/uploads/...]                -> image block
   empty line                        -> spacer
   line starting with -, *, •, ✓, ✔  -> bullet
   any other line                    -> paragraph                        */
const parseContentBlocks = (raw = "") => {
  const lines = String(raw).replace(/\r\n/g, "\n").split("\n");
  const blocks = [];

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (line.length === 0) {
      if (blocks.length > 0 && blocks[blocks.length - 1].type !== "space") {
        blocks.push({ type: "space" });
      }
      return;
    }

    const imageMatch = line.match(/^\[img:([^\]]+)\]$/);
    if (imageMatch) {
      blocks.push({ type: "image", src: imageMatch[1].trim() });
      return;
    }

    if (/^[-*•✓✔]\s*/.test(line)) {
      blocks.push({ type: "bullet", text: line.replace(/^[-*•✓✔]\s*/, "") });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  });

  if (blocks.length > 0 && blocks[blocks.length - 1].type === "space") {
    blocks.pop();
  }

  return blocks;
};

const AdminLandingPage = () => {
  const translate = useTranslate();
  const contentRef = useRef(null);

  const {
    data: landingPages = [],
    isLoading,
    isError,
    refetch,
  } = useGetLandingPagesQuery();

  const [saveLandingPage, { isLoading: isSaving }] = useSaveLandingPageMutation();
  const [deleteLandingPage, { isLoading: isDeleting }] = useDeleteLandingPageMutation();
  const [uploadContentImages, { isLoading: isUploadingImages }] =
    useUploadContentImagesMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [icon, setIcon] = useState("");
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const handleOpenCreate = () => {
    setEditItem(null);
    setTitle("");
    setContent("");
    setIcon("");
    setIconFile(null);
    setIconPreview(null);
    setPhotoFile(null);
    setPreviewUrl(null);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setTitle(item.Title || "");
    setContent(item.Content || "");
    setIcon(item.Icon || "");
    setIconFile(null);
    setIconPreview(
      getIconKind(item.Icon) === "image" ? getImageUrl(item.Icon) : null
    );
    setPhotoFile(null);
    setPreviewUrl(getImageUrl(item.Photo));
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleIconFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setIconFile(file);
      setIcon("");
      setIconPreview(URL.createObjectURL(file));
    }
  };

  const handleIconTextChange = (e) => {
    const val = e.target.value;
    setIcon(val);
    if (iconFile) setIconFile(null);
    setIconPreview(getIconKind(val) === "image" ? getImageUrl(val) : null);
  };

  // Puts the given text where the cursor is inside the content textarea
  const insertAtCursor = (text) => {
    const el = contentRef.current;

    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${text}\n` : `${text}\n`));
      return;
    }

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const lead = before && !before.endsWith("\n") ? "\n" : "";
    const trail = after && !after.startsWith("\n") ? "\n" : "";
    const next = `${before}${lead}${text}${trail}${after}`;

    setContent(next);

    // Puts the cursor right after the inserted block
    const caret = (before + lead + text + trail).length;
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    }, 0);
  };

  const handleContentImageChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("contentImages", file));

      const result = await uploadContentImages(formData).unwrap();
      const tokens = (result.paths || []).map((item) => `[img:${item}]`).join("\n");
      if (tokens) insertAtCursor(tokens);
    } catch (err) {
      console.error(err);
      setErrorMsg(err?.data?.error || translate("Image upload failed."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!title.trim()) {
      setErrorMsg(translate("Title is required"));
      return;
    }

    try {
      const formData = new FormData();
      if (editItem?.ID) {
        formData.append("ID", editItem.ID);
      }
      formData.append("Title", title.trim());
      formData.append("Content", content);
      if (iconFile) {
        formData.append("iconFile", iconFile);
      } else {
        formData.append("Icon", icon.trim());
      }
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      await saveLandingPage(formData).unwrap();
      setIsModalOpen(false);
      setSuccessMsg(
        editItem
          ? translate("Landing page updated successfully")
          : translate("Landing page created successfully")
      );
      refetch();
    } catch (err) {
      console.error(err);
      setErrorMsg(err?.data?.error || translate("Failed to save. Please try again."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteLandingPage(deleteId).unwrap();
      setDeleteId(null);
      setSuccessMsg(translate("Landing page deleted successfully"));
      refetch();
    } catch (err) {
      console.error(err);
      setErrorMsg(translate("Failed to delete item."));
      setDeleteId(null);
    }
  };

  // Renders one icon value in the three supported shapes
  const renderIcon = (value, boxClass = "w-8 h-8", fontSize = "text-base") => {
    const kind = getIconKind(value);

    if (kind === "image") {
      return (
        <img
          src={getImageUrl(value)}
          alt=""
          className={`${boxClass} rounded-lg object-contain bg-indigo-50 p-1 border border-indigo-100 shrink-0`}
        />
      );
    }

    if (kind === "class") {
      return (
        <span
          className={`${boxClass} rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0`}
        >
          <i className={`${value} ${fontSize}`} />
        </span>
      );
    }

    if (kind === "text") {
      return (
        <span
          className={`${boxClass} rounded-lg bg-indigo-600 text-white flex items-center justify-center ${fontSize} shrink-0`}
        >
          {value}
        </span>
      );
    }

    return null;
  };

  const livePreviewBlocks = parseContentBlocks(content);
  const iconKind = getIconKind(icon);

  return (
    <div className="font-default bg-gray-50 min-h-screen pb-10 p-4 md:p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {translate("Landing Page Management")}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {translate("Manage Photo, Icon, Title and Content for Landing Page")}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-md shadow-sm transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          {translate("Add New")}
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm font-medium">
          {successMsg}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          {translate("Loading...")}
        </div>
      ) : isError ? (
        <div className="bg-red-50 rounded-xl border border-red-200 p-6 text-red-600 text-sm">
          {translate("Failed to load landing page data.")}
        </div>
      ) : landingPages.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          {translate("No Landing Page data found. Click 'Add New' to create one.")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {landingPages.map((item) => {
            return (
              <div
                key={item.ID}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div
                  className="h-64 w-full bg-gray-100 flex items-center justify-center overflow-hidden cursor-pointer"
                  onClick={() => item.Photo && window.open(getImageUrl(item.Photo), "_blank")}
                  title={translate("Click to view full image")}
                >
                  {item.Photo ? (
                    <img
                      src={getImageUrl(item.Photo)}
                      alt={item.Title}
                      className="w-full h-full object-contain p-1"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/600x400?text=No+Image";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      {translate("No Photo")}
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="flex items-center gap-2.5">
                    {renderIcon(item.Icon)}
                    <h3 className="text-lg font-semibold text-gray-800">{item.Title}</h3>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setViewItem(item)}
                      className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                    >
                      {translate("View")}
                    </button>
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                    >
                      {translate("Edit")}
                    </button>
                    <button
                      onClick={() => setDeleteId(item.ID)}
                      className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                    >
                      {translate("Delete")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h3 className="text-lg font-semibold text-gray-800">
                {editItem ? translate("Edit Landing Page") : translate("Add Landing Page")}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-md">
                  {errorMsg}
                </div>
              )}

              {/* Photo: shown first because it is the banner of the details page */}
              <div>
                <label className="flex items-center flex-wrap gap-2 text-sm font-medium text-gray-700 mb-1">
                  {translate("Photo")}
                  <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                    ২২০০ × ৯৬০ পিক্সেল
                  </span>
                  {/* <span className="text-[11px] font-normal text-gray-400">
                    (ঝকঝকে দেখাতে দ্বিগুণ: ২২০০ × ৯৬০)
                  </span> */}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-sm text-gray-700 border border-gray-300 rounded-md p-1.5 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />

                {previewUrl && (
                  <div className="mt-3 bg-gray-100 rounded-md border border-gray-200 p-2 flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-60 max-w-full w-auto h-auto object-contain rounded"
                    />
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {translate("Title")} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder={translate("Enter title")}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Icon */}
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md space-y-2.5">
                <label className="block text-sm font-medium text-gray-700">
                  {translate("Icon")}{" "}
                  <span className="text-xs text-gray-400">(ছবি আপলোড / ইমোজি / আইকন ক্লাস)</span>
                </label>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                    {iconPreview ? (
                      <img
                        src={iconPreview}
                        alt="Icon Preview"
                        className="w-full h-full object-contain bg-white p-1"
                      />
                    ) : iconKind === "class" ? (
                      <i className={`${icon} text-[22px] leading-none`} />
                    ) : icon ? (
                      <span className="text-lg leading-none">{icon}</span>
                    ) : (
                      <span className="text-xs opacity-70">Icon</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleIconFileChange}
                      className="w-full text-xs text-gray-700 border border-gray-300 rounded-md p-1 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 bg-white"
                    />
                    <input
                      type="text"
                      value={icon}
                      onChange={handleIconTextChange}
                      placeholder="অথবা: 📝 / ti-book / https://..."
                      className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-gray-500">
                  💡 উপরে আইকনের ছবি আপলোড করুন, অথবা নিচের বক্সে ইমোজি / আইকন ক্লাস লিখুন। ছবি দিলে সেটিই অগ্রাধিকার পাবে।
                </p>
              </div>

              {/* Content */}
              <div>
                <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
                  <label className="flex items-center flex-wrap gap-2 text-sm font-medium text-gray-700">
                    {translate("Content")}
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5">
                      ছবির প্রস্থ ১০৭০ পিক্সেল
                    </span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md cursor-pointer transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {isUploadingImages ? translate("Uploading...") : translate("Insert Image")}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleContentImageChange}
                      disabled={isUploadingImages}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  ref={contentRef}
                  rows={9}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`সাধারণ প্যারাগ্রাফ এভাবে লিখুন...\n\n- বুলেট পয়েন্ট শুরু করতে লাইনের শুরুতে হাইফেন (-) দিন\n\nছবি বসাতে কার্সর রেখে উপরের "Insert Image" বাটনে ক্লিক করুন`}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 <strong>নিয়ম:</strong> লাইনের শুরুতে <code className="bg-gray-100 px-1 rounded">-</code> দিলে বুলেট, খালি লাইন দিলে ফাঁকা স্পেস, আর{" "}
                  <code className="bg-gray-100 px-1 rounded">[img:...]</code> লাইনে ছবি বসবে। যেখানে ছবি চান, কার্সর সেখানে রেখে <strong>Insert Image</strong> চাপুন — যত খুশি ছবি দেওয়া যাবে।
                </p>

                {livePreviewBlocks.length > 0 && (
                  <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-md">
                    <p className="text-xs font-semibold text-gray-500 mb-2">
                      {translate("Live Preview")}:
                    </p>
                    <div className="space-y-1">
                      {livePreviewBlocks.map((block, i) => {
                        if (block.type === "space") {
                          return <div key={i} className="h-2.5" />;
                        }
                        if (block.type === "image") {
                          return (
                            <img
                              key={i}
                              src={getImageUrl(block.src)}
                              alt=""
                              className="my-2 w-full rounded border border-gray-200 object-contain max-h-40 bg-white"
                            />
                          );
                        }
                        if (block.type === "bullet") {
                          return (
                            <div key={i} className="flex items-start gap-1.5 text-xs text-gray-700">
                              <span className="text-green-600 font-bold">✓</span>
                              <span>{block.text}</span>
                            </div>
                          );
                        }
                        return (
                          <p key={i} className="text-xs text-gray-700 whitespace-pre-line text-justify">
                            {block.text}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  {translate("Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-md shadow-sm transition-colors"
                >
                  {isSaving
                    ? translate("Saving...")
                    : editItem
                    ? translate("Update")
                    : translate("Save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal: the full entry, read only */}
      {viewItem && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={() => setViewItem(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                {renderIcon(viewItem.Icon)}
                <h3 className="text-lg font-semibold text-gray-800 truncate">{viewItem.Title}</h3>
              </div>
              <button
                onClick={() => setViewItem(null)}
                className="text-gray-400 hover:text-gray-600 shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-4">
              {viewItem.Photo && (
                <img
                  src={getImageUrl(viewItem.Photo)}
                  alt={viewItem.Title}
                  className="w-full rounded-lg border border-gray-200 object-contain bg-gray-50"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = "none";
                  }}
                />
              )}

              {(() => {
                const blocks = parseContentBlocks(viewItem.Content || "");
                if (blocks.length === 0) {
                  return <p className="text-sm text-gray-400">{translate("No Content")}</p>;
                }
                return (
                  <div className="space-y-1">
                    {blocks.map((block, idx) => {
                      if (block.type === "space") {
                        return <div key={idx} className="h-3" />;
                      }
                      if (block.type === "image") {
                        return (
                          <img
                            key={idx}
                            src={getImageUrl(block.src)}
                            alt=""
                            className="my-2 w-full rounded-md border border-gray-200 object-contain bg-gray-50"
                          />
                        );
                      }
                      if (block.type === "bullet") {
                        return (
                          <div key={idx} className="flex items-start gap-1.5 text-sm text-gray-700">
                            <span className="text-green-600 font-bold mt-0.5">✓</span>
                            <span>{block.text}</span>
                          </div>
                        );
                      }
                      return (
                        <p key={idx} className="text-sm text-gray-600 whitespace-pre-line text-justify">
                          {block.text}
                        </p>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="p-4 border-t border-gray-100 flex justify-end gap-2 sticky bottom-0 bg-white">
              <button
                onClick={() => setViewItem(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                {translate("Close")}
              </button>
              <button
                onClick={() => {
                  const item = viewItem;
                  setViewItem(null);
                  handleOpenEdit(item);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm transition-colors"
              >
                {translate("Edit")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {translate("Confirm Delete")}
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {translate("Are you sure you want to delete this entry? This action cannot be undone.")}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                {translate("Cancel")}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-md"
              >
                {isDeleting ? translate("Deleting...") : translate("Delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLandingPage;
