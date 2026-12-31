// UserImageCell.jsx
// ✅ টেবিলের ছবির ঘর (শিক্ষার্থী ও শিক্ষক তালিকা):
//    ছোট গোল ছবি → ক্লিক করলে modal খোলে → বড় ছবি + "ফাইল থেকে আপলোড" / "ক্যামেরা দিয়ে তুলুন"
//    → crop → সাথে সাথে upload (upload_single, UserID দিয়ে) → তালিকা refetch
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FormProvider, useForm } from 'react-hook-form';
import RoundedCropImageUpload from './RoundedCropImageUpload';
import avaterImage from '/avatar.png';

const CameraIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const UserImageCell = ({
  userId,
  userName = '',
  userCode = '',
  imageSrc = null, // ImageUrl বা পুরনো binary থেকে বানানো data URL
  onUploaded, // upload সফল হলে (সাধারণত refetch)
  size = 'w-16 h-16',
  canChange = true, // false হলে ছবি শুধু দেখা যায়, বদলানো যায় না
}) => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null); // নতুন তোলা ছবি, refetch আসার আগ পর্যন্ত দেখাতে
  const [broken, setBroken] = useState(false); // ছবির লিংক ভাঙা হলে avatar দেখাই (✕ দেখাই না)
  console.log("test")
  // মডালের নিজস্ব ছোট ফর্ম (RoundedCropImageUpload-এর useFormContext-এর জন্য)
  const methods = useForm();

  // তালিকা থেকে নতুন ছবি এলে ভাঙা অবস্থা রিসেট
  useEffect(() => {
    setBroken(false);
  }, [imageSrc]);

  // modal খোলা থাকলে পেছনের পেজ স্ক্রল বন্ধ
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // blob preview memory মুক্ত করা
  useEffect(
    () => () => {
      if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const shownSrc = preview || (!broken && imageSrc) || avaterImage;

  const handleUploaded = (newPreview) => {
    if (newPreview) setPreview(newPreview);
    setOpen(false);
    if (typeof onUploaded === 'function') onUploaded();
  };

  return (
    <>
      {/* ছোট ছবি — ক্লিক করলে modal */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={!canChange}
        title={canChange ? 'ছবি দেখুন / পরিবর্তন করুন' : undefined}
        aria-label={`${userName || 'ব্যবহারকারী'}-এর ছবি${canChange ? ' পরিবর্তন' : ''}`}
        className={`group relative mx-auto block ${size} overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50 transition enabled:hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300`}
      >
        <img
          src={shownSrc}
          alt={userName || 'ছবি'}
          className="h-full w-full object-cover"
          onError={(e) => {
            // ভাঙা লিংক → avatar
            if (e.currentTarget.src.indexOf(avaterImage) === -1) {
              setBroken(true);
              e.currentTarget.src = avaterImage;
            }
          }}
        />
        {canChange && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <CameraIcon className="w-5 h-5" />
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              // শুধু কালো জায়গায় ক্লিক করলে বন্ধ (crop/camera modal-এর ক্লিকে না)
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`img-modal-title-${userId}`}
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3.5">
                <h3 id={`img-modal-title-${userId}`} className="flex items-center gap-2 text-[15px] font-semibold text-white">
                  <CameraIcon className="w-5 h-5" />
                  ছবি পরিবর্তন
                </h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                  aria-label="বন্ধ করুন"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Body */}
              <div className="flex flex-col items-center gap-3 px-6 py-6">
                <div className="text-center">
                  <p className="text-[16px] font-semibold text-gray-800">{userName || '-'}</p>
                  {userCode ? <p className="text-[13px] text-gray-500">কোড: {userCode}</p> : null}
                </div>

                <FormProvider {...methods}>
                  {/* userId দেওয়া আছে, তাই crop করার সাথে সাথেই upload হবে */}
                  <RoundedCropImageUpload
                    label=""
                    registerKey={`modal-avatar-${userId}`}
                    image={preview || (!broken ? imageSrc : null)}
                    fallbackImage={avaterImage}
                    previewUrl={null}
                    setPreviewUrl={() => { }}
                    size="w-44 h-44"
                    userId={userId}
                    onUploadSuccess={handleUploaded}
                    showCamera
                    allowRemove={false}
                  />
                </FormProvider>

                <p className="text-center text-xs text-gray-500">
                  ছবিতে ক্লিক করুন, টেনে এনে ছাড়ুন বা ক্যামেরা দিয়ে তুলুন। crop করার পর সাথে সাথে সেভ হবে। JPG, PNG বা WEBP, সর্বোচ্চ ৫MB।
                </p>
              </div>

              {/* Footer */}
              <div className="flex justify-end border-t border-gray-100 bg-gray-50 px-5 py-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default UserImageCell;
