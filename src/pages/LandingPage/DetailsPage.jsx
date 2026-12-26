import React, { useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useGetPublicLandingPagesQuery } from '../../features/Admin/landingPageSlice';

const API_URL = import.meta.env.VITE_SERVER_URL || '';

const CheckIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
      clipRule="evenodd"
    />
  </svg>
);

// Builds the full image URL from the path stored in the database
const getImageUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith('http') || photoPath.startsWith('data:')) return photoPath;
  const base = API_URL.replace(/\/+$/, '');
  const cleanPath = photoPath.startsWith('/') ? photoPath : `/${photoPath}`;
  return `${base}/public${cleanPath}`;
};

/* An icon value is one of three things:
   image -> an uploaded file or a URL
   class -> an icon font class such as "ti ti-book"
   text  -> an emoji or plain characters                                 */
const getIconKind = (value) => {
  const val = String(value || '').trim();
  if (!val) return 'none';
  if (val.startsWith('http') || val.startsWith('/') || val.startsWith('data:')) return 'image';
  if (/^[a-z0-9\s-]+$/i.test(val) && val.includes('-')) return 'class';
  return 'text';
};

/* Content rules (same as the admin page):
   [img:/uploads/...]                -> image block
   empty line                        -> spacer
   line starting with -, *, •, ✓, ✔  -> bullet
   any other line                    -> paragraph                        */
const parseContentBlocks = (raw = '') => {
  const lines = String(raw).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (line.length === 0) {
      if (blocks.length > 0 && blocks[blocks.length - 1].type !== 'space') {
        blocks.push({ type: 'space' });
      }
      return;
    }

    const imageMatch = line.match(/^\[img:([^\]]+)\]$/);
    if (imageMatch) {
      blocks.push({ type: 'image', src: imageMatch[1].trim() });
      return;
    }

    if (/^[-*•✓✔]\s*/.test(line)) {
      blocks.push({ type: 'bullet', text: line.replace(/^[-*•✓✔]\s*/, '') });
    } else {
      blocks.push({ type: 'paragraph', text: line });
    }
  });

  if (blocks.length > 0 && blocks[blocks.length - 1].type === 'space') {
    blocks.pop();
  }

  return blocks;
};

// Consecutive bullets are grouped so they can be shown in a two column grid
const groupBlocks = (blocks) => {
  const groups = [];

  blocks.forEach((block) => {
    if (block.type === 'bullet') {
      const last = groups[groups.length - 1];
      if (last && last.type === 'bullets') {
        last.items.push(block.text);
      } else {
        groups.push({ type: 'bullets', items: [block.text] });
      }
      return;
    }
    groups.push(block);
  });

  return groups;
};

const DetailsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedId = searchParams.get('id');

  const { data: features = [], isLoading, isError } = useGetPublicLandingPagesQuery();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedId]);

  /* Goes to the home page and asks it for the quick feature section.
     navigate(-1) only stepped one entry back in history, which left the
     browser to guess the scroll position on a page whose height is still
     changing, so it often landed at the very bottom */
  const goBackToFeatures = () => {
    navigate('/', { state: { scrollTo: 'quick-features' } });
  };

  // Falls back to the first entry when no id is given or the id is unknown
  const selected =
    features.find((item) => String(item.ID) === String(selectedId)) || features[0] || null;

  const imageUrl = getImageUrl(selected?.Photo);
  const groups = groupBlocks(parseContentBlocks(selected?.Content || ''));
  const otherFeatures = features.filter((item) => item.ID !== selected?.ID);
  const iconKind = getIconKind(selected?.Icon);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex items-center justify-center">
        <p className="text-slate-500 text-[22px] font-semibold">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (isError || !selected) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex flex-col items-center justify-center gap-5 px-5">
        <p className="text-slate-600 text-[22px] font-semibold text-center">
          {isError ? 'তথ্য লোড করা যায়নি, আবার চেষ্টা করুন।' : 'কোনো তথ্য পাওয়া যায়নি।'}
        </p>
        <button
          onClick={goBackToFeatures}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0d4f4a] hover:bg-[#093a36] text-white text-[19px] font-bold shadow-md transition-all"
        >
          ← পেছনে ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      {/* ================= HERO SECTION ================= */}
      <section className="relative bg-gradient-to-r from-[#1d3b8b] via-[#0e6670] to-[#129c98] pt-28 pb-16 md:pb-20 px-5 overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-10 w-80 h-80 bg-cyan-300/20 rounded-full blur-3xl pointer-events-none" />

        {/* Badge keeps the original narrow column */}
        <div className="relative z-10 max-w-4xl mx-auto text-center text-white">
          <div className="mb-5 inline-flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[15.5px] font-bold text-teal-100 ring-1 ring-inset ring-white/20">
            {iconKind === 'image' && (
              <img src={getImageUrl(selected.Icon)} alt="" className="w-5 h-5 object-contain" />
            )}
            {iconKind === 'class' && <i className={`${selected.Icon} text-[16px] text-white`} />}
            {iconKind === 'text' && <span className="text-[22px] leading-none">{selected.Icon}</span>}
            <span>নির্বাচিত সুবিধা:</span>
            <span className="text-white">{selected.Title}</span>
          </div>
        </div>

        {/* The frame keeps the 1100 x 480 shape on every screen, so the hero
            never grows with the picture. A picture built for that ratio fills
            it to the pixel; any other one is scaled down inside it, with the
            hero gradient showing through rather than a dark band.
            The outline is a ring, not a border: a border would take two pixels
            off the width and leave a hairline gap down each side */}
        {imageUrl && (
          <div className="relative z-10 mt-4 md:mt-6 mx-auto w-full max-w-[1100px]">
            <div className="relative w-full aspect-[55/24] rounded-2xl overflow-hidden ring-2 ring-inset ring-white/25 shadow-2xl">
              <img
                src={imageUrl}
                alt={selected.Title}
                className="block w-full h-full object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.parentElement.style.display = 'none';
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* ================= CONTENT SECTION ================= */}
      <section className="py-10 md:py-14 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-10 ring-1 ring-inset ring-slate-200/80 shadow-[0_4px_24px_-10px_rgba(15,23,42,0.08)]">
            <div className="mb-6 md:mb-8">
              <h1 className="text-[22px] md:text-[42px] font-extrabold text-slate-900 tracking-tight">
                {/* {selected.Title} */}
              </h1>
            </div>

            {groups.length > 0 ? (
              <div className="flex flex-col gap-4">
                {groups.map((group, idx) => {
                  if (group.type === 'space') {
                    return <div key={idx} className="h-2" />;
                  }

                  if (group.type === 'image') {
                    return (
                      <div key={idx} className="my-2">
                        <img
                          src={getImageUrl(group.src)}
                          alt=""
                          loading="lazy"
                          className="w-full rounded-xl border border-slate-200 object-contain bg-slate-50 shadow-sm"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    );
                  }

                  if (group.type === 'bullets') {
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 md:gap-y-5"
                      >
                        {group.items.map((text, k) => (
                          <div key={k} className="flex items-start gap-3">
                            <span className="mt-0.5 shrink-0 w-5 h-5 rounded-md bg-[#e6f4f4] text-[#0d6e6e] flex items-center justify-center">
                              <CheckIcon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-[10.5px] md:text-[18.5px] text-slate-700 leading-relaxed">
                              {text}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <p
                      key={idx}
                      className="text-[14px] md:text-[20px] text-slate-600 leading-relaxed text-justify"
                    >
                      {group.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              <p className="text-[18px] text-slate-400">বিস্তারিত তথ্য যোগ করা হয়নি।</p>
            )}
          </div>


          <div className="mt-10 text-center">
            <button
              onClick={goBackToFeatures}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0d4f4a] hover:bg-[#093a36] text-white text-[19px] font-bold shadow-md hover:shadow-lg transition-all"
            >
              ← পেছনে ফিরে যান
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DetailsPage;
