// src/Admin/pages/website/AdminLandingPage.jsx
import React, { useState, useEffect } from "react";
import useTranslate from "../../../utils/Translate";
import {
  useGetLandingPagesQuery,
  useSaveLandingPageMutation,
  useDeleteLandingPageMutation,
} from "../../../features/Admin/landingPageSlice";

const API_URL = import.meta.env.VITE_SERVER_URL || "";

const AdminLandingPage = () => {
  const translate = useTranslate();

  const {
    data: landingPages = [],
    isLoading,
    isError,
    refetch,
  } = useGetLandingPagesQuery();

  const [saveLandingPage, { isLoading: isSaving }] = useSaveLandingPageMutation();
  const [deleteLandingPage, { isLoading: isDeleting }] = useDeleteLandingPageMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const getImageUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith("http")) return photoPath;
    const base = API_URL.replace(/\/+$/, "");
    const cleanPath = photoPath.startsWith("/") ? photoPath : `/${photoPath}`;
    return `${base}/public${cleanPath}`;
  };

  /* ---------------------------------------------------------------------
     Content পার্স করার আপডেটেড নিয়ম:
     - খালি লাইন (Enter / Blank line) থাকলে সেটি { type: "space" } হিসেবে থাকবে
       যাতে প্যারাগ্রাফ ও বুলেটের মাঝখানের ফাঁকা জায়গা ঠিকমতো দেখায়।
     - লাইনের শুরুতে -, *, •, ✓, ✔ থাকলে সেটি BULLET
     - বাকি লাইন PARAGRAPH
  --------------------------------------------------------------------- */
  const parseContentBlocks = (raw = "") => {
    const lines = String(raw).replace(/\r\n/g, "\n").split("\n");
    const blocks = [];

    lines.forEach((rawLine) => {
      const line = rawLine.trim();

      // খালি লাইন হলে স্পেস ব্লক যোগ করুন (পরপর একাধিক খালি লাইন একটাই স্পেস হিসেবে ধরা হবে)
      if (line.length === 0) {
        if (blocks.length > 0 && blocks[blocks.length - 1].type !== "space") {
          blocks.push({ type: "space" });
        }
        return;
      }

      const isBullet = /^[-*•✓✔]\s*/.test(line);
      if (isBullet) {
        blocks.push({
          type: "bullet",
          text: line.replace(/^[-*•✓✔]\s*/, ""),
        });
      } else {
        blocks.push({
          type: "paragraph",
          text: line,
        });
      }
    });

    // শেষে 불প্রয়োজনীয় স্পেস থাকলে বাদ দিন
    if (blocks.length > 0 && blocks[blocks.length - 1].type === "space") {
      blocks.pop();
    }

    return blocks;
  };

  const handleOpenCreate = () => {
    setEditItem(null);
    setTitle("");
    setContent("");
    setPhotoFile(null);
    setPreviewUrl(null);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setTitle(item.Title || "");
    setContent(item.Content || "");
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

  const livePreviewBlocks = parseContentBlocks(content);

  return (
    <div className="font-default bg-gray-50 min-h-screen pb-10 p-4 md:p-6">
      {/* হেডার */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {translate("Landing Page Management")}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {translate("Manage Photo, Title and Content for Landing Page")}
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

      {/* লিস্ট ভিউ */}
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
            const blocks = parseContentBlocks(item.Content || "");
            return (
              <div
                key={item.ID}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* ইমেজ */}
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

                {/* কনটেন্ট */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {item.Title}
                    </h3>

                    {blocks.length > 0 ? (
                      <div className="space-y-1">
                        {blocks.map((block, idx) => {
                          if (block.type === "space") {
                            return <div key={idx} className="h-3" />;
                          }
                          if (block.type === "bullet") {
                            return (
                              <div
                                key={idx}
                                className="flex items-start gap-1.5 text-sm text-gray-700"
                              >
                                <span className="text-green-600 font-bold mt-0.5">✓</span>
                                <span>{block.text}</span>
                              </div>
                            );
                          }
                          return (
                            <p
                              key={idx}
                              className="text-sm text-gray-600 whitespace-pre-line"
                            >
                              {block.text}
                            </p>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">
                        {translate("No Content")}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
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
                {editItem
                  ? translate("Edit Landing Page")
                  : translate("Add Landing Page")}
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

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {translate("Content")}
                </label>
                <textarea
                  rows={7}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`সাধারণ প্যারাগ্রাফ এভাবে লিখুন...\nফাঁকা জায়গা চাইলে একটি খালি লাইন (Enter) দিন...\n\n- বুলেট পয়েন্ট শুরু করতে লাইনের শুরুতে হাইফেন (-) দিন\n- যত খুশি বুলেট লাইন লিখুন\n\nবুলেট শেষ হলে আবার খালি লাইন দিয়ে সাধারণ প্যারাগ্রাফ লিখতে পারেন`}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 <strong>নিয়ম:</strong> লাইনের শুরুতে <code className="bg-gray-100 px-1 rounded">-</code> বা <code className="bg-gray-100 px-1 rounded">✓</code> দিলে বুলেট হবে, আর খালি লাইন (Enter) দিলে সেখানে ফাঁকা স্পেস তৈরি হবে।
                </p>

                {/* লাইভ প্রিভিউ */}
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
                        if (block.type === "bullet") {
                          return (
                            <div key={i} className="flex items-start gap-1.5 text-xs text-gray-700">
                              <span className="text-green-600 font-bold">✓</span>
                              <span>{block.text}</span>
                            </div>
                          );
                        }
                        return (
                          <p key={i} className="text-xs text-gray-700 whitespace-pre-line">
                            {block.text}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {translate("Photo")}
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