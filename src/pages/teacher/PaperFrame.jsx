// src/view/salaryReports/PaperFrame.jsx
// সব রিপোর্টের কাগজের কাঠামো: লোগো, প্রতিষ্ঠানের নাম, ঠিকানা, মোবাইল, শিরোনামের বাক্স, মেটা লাইন
import { paperSizeMm } from '../../Data/salaryReportConfig';

// institute = { name, address, mobile1, mobile2, logo }
// subMeta = শিরোনামের নিচের লাইন (৫ নং এর কোড / নাম / প্রিন্ট তারিখ)
const PaperFrame = ({ settings, title, institute, metaLeft, metaRight, subMeta, children }) => {
  const { w, h } = paperSizeMm(settings.paper, settings.orientation);
  const margin = Number(settings.marginMm) || 0;
  const mobiles = [institute?.mobile1, institute?.mobile2].filter(Boolean).join(' # ');
  const logo = institute?.logo;

  return (
    <div className="salary-paper-wrap flex justify-center py-4 print:py-0">
      <div
        className="salary-paper relative bg-white shadow-md print:shadow-none"
        style={{
          width: `${w}mm`,
          // ১ মিমি কম: পুরো মাপ দিলে রাউন্ডিংয়ের জন্য প্রিন্টে একটা খালি পাতা চলে আসে
          minHeight: `${h - 1}mm`,
          padding: `${margin}mm`,
          fontSize: `${settings.fontSize}px`,
          color: '#000',
          boxSizing: 'border-box',
        }}
      >
        {/* জলছাপ: শুধু প্রিন্টে দেখা যায় */}
        {logo && settings.showLogo && settings.showWatermark && (
          <img
            src={logo}
            alt=""
            className="hidden print:block"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              maxWidth: '55%',
              maxHeight: '55%',
              opacity: 0.05,
              pointerEvents: 'none',
              WebkitPrintColorAdjust: 'exact',
              printColorAdjust: 'exact',
            }}
          />
        )}

        {/* হেডার */}
        <div className="relative flex items-start justify-between" style={{ minHeight: '3.6em' }}>
          <div style={{ width: '4.5em' }}>
            {logo && settings.showLogo && (
              <img src={logo} alt="" style={{ width: '4.2em', height: '4.2em', objectFit: 'contain' }} />
            )}
          </div>

          <div className="text-center flex-1">
            <h1 className="font-bold leading-tight" style={{ fontSize: '1.7em' }}>
              {institute?.name}
            </h1>
            {institute?.address && <p style={{ fontSize: '0.95em' }}>{institute.address}</p>}
            {mobiles && <p style={{ fontSize: '0.85em' }}>{mobiles}</p>}
          </div>

          <div style={{ width: '4.5em' }} />
        </div>

        {/* মেটা লাইন + শিরোনামের বাক্স */}
        <div className="relative mt-1 mb-2 flex items-end justify-between gap-2">
          <div className="flex-1 font-semibold">{metaLeft}</div>
          <div
            className="border border-black px-3 py-0.5 font-bold text-center"
            style={{ fontSize: '1.15em' }}
          >
            {settings.title?.trim() || title}
          </div>
          <div className="flex-1 text-right font-semibold">{metaRight}</div>
        </div>

        {subMeta && <div className="relative mb-2 flex items-center justify-between gap-2 font-semibold">{subMeta}</div>}

        <div className="relative">{children}</div>
      </div>
    </div>
  );
};

export default PaperFrame;
