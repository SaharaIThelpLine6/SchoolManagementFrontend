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
        <p className="text-slate-500 text-[15px] font-semibold">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (isError || !selected) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex flex-col items-center justify-center gap-5 px-5">
        <p className="text-slate-600 text-[15px] font-semibold text-center">
          {isError ? 'তথ্য লোড করা যায়নি, আবার চেষ্টা করুন।' : 'কোনো তথ্য পাওয়া যায়নি।'}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0d4f4a] hover:bg-[#093a36] text-white text-[14px] font-bold shadow-md transition-all"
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

        <div className="relative z-10 max-w-4xl mx-auto text-center text-white">
          <div className="mb-5 inline-flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[12.5px] font-bold text-teal-100 ring-1 ring-inset ring-white/20">
            {iconKind === 'image' && (
              <img src={getImageUrl(selected.Icon)} alt="" className="w-5 h-5 object-contain" />
            )}
            {iconKind === 'class' && <i className={`${selected.Icon} text-[16px] text-white`} />}
            {iconKind === 'text' && <span className="text-[15px] leading-none">{selected.Icon}</span>}
            <span>নির্বাচিত সুবিধা:</span>
            <span className="text-white">{selected.Title}</span>
          </div>

          {imageUrl && (
            <div className="mt-4 md:mt-6 mx-auto max-w-3xl">
              <div className="relative rounded-2xl overflow-hidden border-2 border-white/25 shadow-2xl bg-slate-900/40">
                <img
                  src={imageUrl}
                  alt={selected.Title}
                  className="w-full h-auto max-h-[380px] object-contain bg-slate-900/20"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.parentElement.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= CONTENT SECTION ================= */}
      <section className="py-10 md:py-14 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-10 ring-1 ring-inset ring-slate-200/80 shadow-[0_4px_24px_-10px_rgba(15,23,42,0.08)]">
            <div className="mb-6 md:mb-8">
              <h1 className="text-[22px] md:text-[28px] font-extrabold text-slate-900 tracking-tight">
                {selected.Title}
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
                            <span className="text-[13.5px] md:text-[14.5px] text-slate-700 leading-relaxed">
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
                      className="text-[14px] md:text-[15px] text-slate-600 leading-relaxed"
                    >
                      {group.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              <p className="text-[14px] text-slate-400">বিস্তারিত তথ্য যোগ করা হয়নি।</p>
            )}
          </div>

          {/* Other features */}
          {otherFeatures.length > 0 && (
            <div className="mt-10">
              <p className="text-[13px] font-bold uppercase tracking-wider text-slate-400 mb-4 text-center">
                অন্যান্য সুবিধা
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {otherFeatures.map((item) => {
                  const kind = getIconKind(item.Icon);
                  return (
                    <Link
                      key={item.ID}
                      to={`/details?id=${item.ID}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-slate-700 text-[13px] font-bold ring-1 ring-inset ring-slate-200 hover:ring-[#0d6e6e]/40 hover:text-[#0d6e6e] shadow-sm transition-all no-underline"
                    >
                      {kind === 'image' && (
                        <img src={getImageUrl(item.Icon)} alt="" className="w-4 h-4 object-contain" />
                      )}
                      {kind === 'class' && <i className={`${item.Icon} text-[15px]`} />}
                      {kind === 'text' && <span className="text-[14px] leading-none">{item.Icon}</span>}
                      {item.Title}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-10 text-center">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0d4f4a] hover:bg-[#093a36] text-white text-[14px] font-bold shadow-md hover:shadow-lg transition-all"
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
