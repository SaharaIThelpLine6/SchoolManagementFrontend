import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import {
  fillBody,
  formatDate,
  getCertDir,
  getCertUI,
  getPaper,
  resolveBody,
  resolveStyles,
  resolveTitle,
  toLangDigit,
  todayISO,
} from '../../Data/certificateConfig';

/* ভাষা অনুযায়ী ফন্ট — বাংলায় SolaimanLipi (অ্যাপে "SolaimanLipiNormal"
   নামে রেজিস্টার), আরবিতে নাসখ, ইংরেজিতে সার্টিফিকেটের মতো সেরিফ */
export const CERT_FONTS = {
  bn: "'SolaimanLipiNormal', 'SolaimanLipi', 'Noto Sans Bengali', 'Kalpurush', serif",
  en: "'Times New Roman', Georgia, 'SolaimanLipiNormal', serif",
  ar: "'Amiri', 'Scheherazade New', 'Traditional Arabic', 'Noto Naskh Arabic', 'SolaimanLipiNormal', serif",
};

// প্রতিটা ফ্রেম কতটা ভিতরে জায়গা খায় — লেখা ঠিক ততটা ভিতরে বসে
const FRAME_INSET = {
  double: 30, corner: 36, ornate: 40, band: 38, pattern: 34, side: 40, line: 24, none: 0,
};

/* ------------------------------------------------------- কোণের নকশা */
const CornerSvg = ({ color, line, size, style }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" style={style} aria-hidden="true">
    <path d="M3 77 V24 Q3 3 24 3 H77" stroke={color} strokeWidth="3.2" fill="none" />
    <path d="M12 77 V30 Q12 12 30 12 H77" stroke={line} strokeWidth="1.2" fill="none" />
    <circle cx="24" cy="24" r="5.5" fill={color} />
    <path d="M24 36 Q36 36 36 24" stroke={color} strokeWidth="1.6" fill="none" />
    <path d="M24 46 Q46 46 46 24" stroke={line} strokeWidth="1" fill="none" />
  </svg>
);

/* ------------------------------------------------------------ ফ্রেম
   পুরো ফ্রেমটা "cert-paper-only" — ছাপা কাগজে ছাপার সময় লুকায়। */
const Frame = ({ template, outer }) => {
  const p = template.primary;
  const a = template.accent;
  const base = { position: 'absolute', inset: outer, boxSizing: 'border-box', pointerEvents: 'none' };

  switch (template.frame) {
    case 'double':
      return (
        <div className="cert-paper-only">
          <div style={{ ...base, border: `6px solid ${p}` }} />
          <div style={{ ...base, inset: outer + 11, border: `1.6px solid ${a}` }} />
          <div style={{ ...base, inset: outer + 15, border: `0.8px solid ${p}` }} />
        </div>
      );

    case 'corner': {
      const s = 78;
      const at = outer + 6;
      return (
        <div className="cert-paper-only">
          <div style={{ ...base, border: `2px solid ${p}` }} />
          <div style={{ ...base, inset: outer + 7, border: `1px solid ${a}` }} />
          <CornerSvg color={a} line={p} size={s} style={{ position: 'absolute', top: at, left: at }} />
          <CornerSvg color={a} line={p} size={s} style={{ position: 'absolute', top: at, right: at, transform: 'scaleX(-1)' }} />
          <CornerSvg color={a} line={p} size={s} style={{ position: 'absolute', bottom: at, left: at, transform: 'scaleY(-1)' }} />
          <CornerSvg color={a} line={p} size={s} style={{ position: 'absolute', bottom: at, right: at, transform: 'scale(-1,-1)' }} />
        </div>
      );
    }

    case 'ornate':
      return (
        <div className="cert-paper-only">
          <div
            style={{
              ...base,
              borderStyle: 'solid',
              borderWidth: 15,
              borderColor: 'transparent',
              borderImageSource: `repeating-linear-gradient(45deg, ${p} 0 7px, ${a} 7px 14px, #ffffff 14px 17px)`,
              borderImageSlice: 15,
            }}
          />
          <div style={{ ...base, inset: outer + 20, border: `1.8px solid ${p}` }} />
          <div style={{ ...base, inset: outer + 24, border: `0.8px solid ${a}` }} />
        </div>
      );

    case 'band':
      return (
        <div className="cert-paper-only">
          <div style={{ ...base, border: `1.5px solid ${p}` }} />
          <div style={{ position: 'absolute', left: outer, right: outer, top: outer, height: 20, background: p }} />
          <div style={{ position: 'absolute', left: outer, right: outer, top: outer + 23, height: 3, background: a }} />
          <div style={{ position: 'absolute', left: outer, right: outer, bottom: outer, height: 20, background: p }} />
          <div style={{ position: 'absolute', left: outer, right: outer, bottom: outer + 23, height: 3, background: a }} />
        </div>
      );

    case 'pattern':
      return (
        <div className="cert-paper-only">
          <div
            style={{
              ...base,
              background: `radial-gradient(circle, ${p} 2.1px, transparent 2.6px) 0 0 / 13px 13px`,
            }}
          />
          <div style={{ ...base, inset: outer + 14, background: template.bg, border: `1.6px solid ${p}` }} />
          <div style={{ ...base, inset: outer + 19, border: `0.8px solid ${a}` }} />
        </div>
      );

    case 'side':
      return (
        <div className="cert-paper-only">
          <div style={{ ...base, border: `1.5px solid ${p}` }} />
          <div
            style={{
              position: 'absolute', top: outer, bottom: outer, insetInlineStart: outer, width: 22,
              background: `linear-gradient(180deg, ${p}, ${a})`,
            }}
          />
          <div
            style={{
              position: 'absolute', top: outer, insetInlineEnd: outer, width: 140, height: 6,
              background: a,
            }}
          />
        </div>
      );

    case 'line':
      return (
        <div className="cert-paper-only">
          <div style={{ ...base, border: `1.4px solid ${p}` }} />
        </div>
      );

    default:
      return null;
  }
};

/* ---------------------------------------------------------- শিরোনাম */
const Title = ({ text, style: kind, color, accent, size }) => {
  const common = { display: 'inline-block', fontSize: size, fontWeight: 800, lineHeight: 1.35 };

  if (kind === 'ribbon') {
    return (
      <span
        style={{
          ...common, background: color, color: '#fff', padding: `0.18em 1.8em`,
          clipPath: 'polygon(0 0, 100% 0, calc(100% - 0.6em) 50%, 100% 100%, 0 100%, 0.6em 50%)',
        }}
      >
        {text}
      </span>
    );
  }
  if (kind === 'pill') {
    return (
      <span style={{ ...common, color, border: `2px solid ${color}`, borderRadius: 999, padding: '0.1em 1.4em' }}>
        {text}
      </span>
    );
  }
  if (kind === 'block') {
    return (
      <span style={{ ...common, color: '#fff', background: color, borderRadius: 6, padding: '0.14em 1.4em' }}>
        {text}
      </span>
    );
  }
  if (kind === 'underline') {
    return (
      <span style={{ ...common, color, padding: '0 0.8em 0.1em', borderBottom: `3px double ${accent}`, letterSpacing: '0.02em' }}>
        {text}
      </span>
    );
  }
  return <span style={{ ...common, color }}>{text}</span>;
};

/* ---------------------------------------------------------- স্বাক্ষর */
const SignBlock = ({ img, name, title, date, show, color, z, lang }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0, flex: '0 1 240px' }}>
    <div style={{ height: 50 * z, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      {show.sign && img ? (
        <img
          src={img}
          alt=""
          style={{ maxHeight: 50 * z, maxWidth: 160 * z, objectFit: 'contain', mixBlendMode: 'multiply' }}
        />
      ) : null}
    </div>
    <div style={{ width: 200 * z, borderTop: `1px solid ${color}`, margin: `${3 * z}px 0` }} />
    {show.name && name ? (
      <div style={{ fontSize: 14 * z, fontWeight: 700, color, textAlign: 'center', lineHeight: 1.3 }}>{name}</div>
    ) : null}
    {title ? (
      <div style={{ fontSize: 13 * z, color, textAlign: 'center', lineHeight: 1.3 }}>{title}</div>
    ) : null}
    {show.date && date ? (
      <div style={{ fontSize: 12 * z, color, opacity: 0.85, textAlign: 'center' }}>
        {getCertUI('dateLabel', lang)} : {date}
      </div>
    ) : null}
  </div>
);

/**
 * একটা পূর্ণ সার্টিফিকেট — কাগজের হুবহু মাপে (px, ৯৬ dpi)।
 * প্রিভিউ, থাম্বনেইল আর ছাপা — তিন জায়গাতেই এই একটাই কম্পোনেন্ট,
 * তাই পর্দায় যা দেখা যায় ছাপাতেও হুবহু তাই আসে।
 *
 * লেখা লম্বা হলে (বিশেষত A5) মূল লেখা নিজে থেকে একটু ছোট হয়ে আঁটে —
 * কাগজের বাইরে কিছু যায় না।
 */
// ✅ হেডারের নিচের দাগ — "টেমপ্লেট ও ডাটা সেটিং" থেকে ডিজাইন বাছাই (রং টেমপ্লেটের)
const HeaderBar = ({ barStyle = 'double', primary = '#111827', accent = '#9ca3af', z = 1 }) => {
  const t = Math.max(1, Math.round(2 * z));
  switch (barStyle) {
    case 'none':
      return null;
    case 'single':
      return <div style={{ height: Math.max(1, Math.round(1.5 * z)), background: primary }} />;
    case 'thick':
      return <div style={{ height: Math.max(3, Math.round(4 * z)), background: primary, borderRadius: 1 }} />;
    case 'dashed':
      return <div style={{ borderTop: `${t}px dashed ${primary}` }} />;
    case 'dotted':
      return <div style={{ borderTop: `${Math.max(2, Math.round(2.5 * z))}px dotted ${primary}` }} />;
    default: // double (আগের ডিজাইন)
      return (
        <>
          <div style={{ height: 2, background: primary }} />
          <div style={{ height: 1, background: accent, marginTop: 2 }} />
        </>
      );
  }
};

const CertificateFace = ({
  template,
  paperId,
  lang = 'bn',
  row = {},
  setup,
  inst = {},
}) => {
  const paper = getPaper(paperId);
  const W = paper.w;
  const H = paper.h;
  const dir = getCertDir(lang);
  const show = setup.show || {};
  const styles = resolveStyles(setup, template);
  // ছোট কাগজে (A5) সব কিছু একটু ছোট — নইলে হেডারেই অর্ধেক পাতা যেত
  const PAPER_SCALE = { A4P: 1, A4L: 1, A5L: 0.8 };
  const z = ((Number(setup.zoom) || 100) / 100) * (PAPER_SCALE[paper.id] ?? 1);

  // ডিজাইনের নিজের উপর-নিচ (আপলোড করা ডিজাইনে) + সেটিংয়ের সাধারণ উপর-নিচ
  const own = template?.offsets || {};
  const g = setup.offsets || {};
  const off = {
    header: (own.headerOffsetY || 0) + (g.headerOffsetY || 0),
    title: (own.titleOffsetY || 0) + (g.titleOffsetY || 0),
    body: (own.bodyOffsetY || 0) + (g.bodyOffsetY || 0),
    sign: (own.signOffsetY || 0) + (g.signOffsetY || 0),
  };

  const outer = Math.round(paper.pad * 0.5);
  const inset = template?.uploaded ? paper.pad : outer + (FRAME_INSET[template?.frame] ?? 24);

  const type = setup.certType;
  const title = resolveTitle(setup, type, lang);
  const paragraphs = fillBody(resolveBody(setup, type, lang, row.gender), row, lang);

  const dateText = formatDate(setup.dateMode === 'today' ? todayISO() : row.issueRaw || todayISO(), lang);
  const refText = row.CFID
    ? `${setup.refPrefix || ''}${toLangDigit(String(row.CFID).padStart(4, '0'), lang)}`
    : '';

  const najemName = (setup.najemName || inst.najemName || '').trim();
  const principalName = (setup.principalName || inst.principalName || '').trim();
  const najemTitle = (setup.najemTitle || getCertUI('designNajem', lang)).trim();
  const principalTitle = (setup.principalTitle || getCertUI('designPrincipal', lang)).trim();

  /* ---- লেখা আঁটানো
     মূল লেখা তার জায়গার ~৯০% ভরবে: উপচে পড়লে ছোট, অনেক ফাঁকা থাকলে বড়
     (৬০%–১৪৫%)। কয়েক ধাপে মিলে যায়; ফন্ট লোড হলে আবার মাপে।
     তারপরও ফাঁকা থাকলে লেখাটা জায়গার মাঝ বরাবর বসে। */
  const MAX_FIT = 1.45;
  const bodyRef = useRef(null);
  const innerRef = useRef(null);
  const iterRef = useRef(0);
  const [fit, setFit] = useState(1);
  const [, setFontTick] = useState(0);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready?.then(() => {
      if (!alive) return;
      iterRef.current = 0;
      setFontTick((n) => n + 1);
    });
    return () => {
      alive = false;
    };
  }, []);
  const fitKey = [
    W, H, lang, type, styles.bodySize, z, setup.lineHeight, JSON.stringify(paragraphs),
    off.body, off.sign, off.title, off.header, show.photo, show.logo,
  ].join('|');
  const lastKey = useRef(fitKey);

  useLayoutEffect(() => {
    if (lastKey.current !== fitKey) {
      lastKey.current = fitKey;
      iterRef.current = 0;
    }
    const box = bodyRef.current;
    const inner = innerRef.current;
    if (!box || !inner || iterRef.current >= 12) return;
    const avail = box.clientHeight;
    const used = inner.offsetHeight;
    if (!avail || !used) return;

    let next = fit;
    // উচ্চতা ফন্টের মাপের প্রায় বর্গের হারে বাড়ে — তাই বর্গমূল, যাতে লাফ না দেয়
    if (used > avail || used < avail * 0.75) next = fit * Math.sqrt((avail * 0.9) / used);
    next = Math.round(Math.min(MAX_FIT, Math.max(0.6, next)) * 100) / 100;
    // উপচে থাকলে কমপক্ষে এক ধাপ নামি
    if (used > avail && next >= fit) next = Math.max(0.6, fit - 0.02);
    if (Math.abs(next - fit) >= 0.015) {
      iterRef.current += 1;
      setFit(next);
    }
  });

  const font = CERT_FONTS[lang] || CERT_FONTS.bn;
  const logoW = 84 * z;
  const photoW = 92 * z;
  const photoH = 112 * z;
  const bodySize = styles.bodySize * z * fit;

  return (
    <div
      className="cert-face"
      dir={dir}
      style={{
        position: 'relative',
        width: W,
        height: H,
        overflow: 'hidden',
        background: template?.uploaded ? '#ffffff' : template?.bg || '#ffffff',
        fontFamily: font,
        color: styles.bodyColor,
        boxSizing: 'border-box',
      }}
    >
      {/* ---- নিজের ডিজাইনের ছবি */}
      {template?.image ? (
        <img
          className={template.overlay ? 'cert-paper-only' : ''}
          src={template.image}
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill' }}
        />
      ) : null}

      {template ? <Frame template={template} outer={outer} /> : null}

      {/* ---- জলছাপ */}
      {show.watermark && inst.watermark ? (
        <img
          className="cert-paper-only"
          src={inst.watermark}
          alt=""
          style={{
            position: 'absolute', left: '50%', top: '54%',
            width: Math.min(W, H) * 0.46, height: Math.min(W, H) * 0.46,
            transform: 'translate(-50%, -50%)', objectFit: 'contain', opacity: 0.06,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* ---- লেখার অংশ */}
      <div
        style={{
          position: 'absolute', inset, display: 'flex', flexDirection: 'column', minHeight: 0,
        }}
      >
        {/* হেডার */}
        <div
          className="cert-paper-only"
          style={{
            transform: `translateY(${off.header}px)`,
            display: 'grid',
            gridTemplateColumns: `${show.photo ? photoW : logoW}px 1fr ${show.photo ? photoW : logoW}px`,
            alignItems: 'center',
            // ✅ হেডারের জায়গা: ০ = লেখা অনুযায়ী, বেশি দিলে অন্তত ততটা (ছাপা প্যাডের খালি জায়গা)
            minHeight: (Number(setup.headerSpace) || 0) * z,
            gap: 12 * z,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {show.logo && inst.logo ? (
              <img src={inst.logo} alt="" style={{ width: logoW, height: logoW, objectFit: 'contain' }} />
            ) : null}
          </div>

          <div style={{ textAlign: 'center', minWidth: 0 }}>
            {/* ✅ "কী কী দেখাবে" থেকে নাম/ঠিকানা বন্ধ করা যায় (পুরনো সেভে key না থাকলে দেখাবে) */}
            {show.instName !== false && (
              <div style={{ fontSize: styles.nameSize * z, fontWeight: 800, color: styles.nameColor, lineHeight: 1.25 }}>
                {inst.name}
              </div>
            )}
            {show.instAddress !== false && inst.address ? (
              <div style={{ fontSize: styles.addressSize * z, color: styles.addressColor, marginTop: 3 * z, lineHeight: 1.35 }}>
                {inst.address}
              </div>
            ) : null}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {show.photo ? (
              row.photo ? (
                <img
                  src={row.photo}
                  alt=""
                  style={{ width: photoW, height: photoH, objectFit: 'cover', border: `1px solid ${template?.primary || '#9ca3af'}`, borderRadius: 3 }}
                />
              ) : (
                <div style={{ width: photoW, height: photoH, border: '1px dashed #9ca3af', borderRadius: 3 }} />
              )
            ) : null}
          </div>
        </div>

        {/* হেডারের নিচের দাগ */}
        {template?.uploaded ? null : (
          <div className="cert-paper-only" style={{ transform: `translateY(${off.header}px)`, marginTop: 8 * z, flexShrink: 0 }}>
            <HeaderBar barStyle={setup.barStyle} primary={template?.primary} accent={template?.accent} z={z} />
          </div>
        )}

        {/* স্মারক নং ও তারিখ — ছাপা কাগজেও ছাপা হয় */}
        {(show.ref && refText) || (show.date && dateText) ? (
          <div
            style={{
              transform: `translateY(${off.header}px)`,
              display: 'flex', justifyContent: 'space-between', gap: 12,
              fontSize: styles.bodySize * 0.82 * z, marginTop: 8 * z, flexShrink: 0,
            }}
          >
            <span>{show.ref && refText ? `${getCertUI('refLabel', lang)} : ${refText}` : ''}</span>
            <span>{show.date && dateText ? `${getCertUI('dateLabel', lang)} : ${dateText}` : ''}</span>
          </div>
        ) : null}

        {/* শিরোনাম */}
        <div
          className="cert-paper-only"
          style={{ transform: `translateY(${off.title}px)`, textAlign: 'center', margin: `${12 * z}px 0 ${14 * z}px`, flexShrink: 0 }}
        >
          <Title
            text={title}
            style={template?.titleStyle}
            color={styles.titleColor}
            accent={template?.accent}
            size={styles.titleSize * z}
          />
        </div>

        {/* মূল লেখা */}
        <div
          ref={bodyRef}
          style={{
            transform: `translateY(${off.body}px)`,
            flex: 1, minHeight: 0, overflow: 'hidden',
            display: 'flex', flexDirection: 'column', justifyContent: 'safe center',
            fontSize: bodySize, lineHeight: setup.lineHeight || 1.9,
            textAlign: 'justify', textAlignLast: 'start',
            padding: `0 ${10 * z}px`,
          }}
        >
          <div ref={innerRef}>
            {paragraphs.map((parts, pi) => (
              <p key={pi} style={{ margin: `0 0 ${0.55}em`, textIndent: '2.2em' }}>
                {parts.map((part, i) => {
                  if (part.text !== undefined) return <span key={i}>{part.text}</span>;
                  if (part.empty) {
                    return (
                      <span
                        key={i}
                        style={{ display: 'inline-block', minWidth: '5.5em', borderBottom: '1px dotted currentColor', height: '1em', verticalAlign: 'baseline' }}
                      />
                    );
                  }
                  return (
                    <span
                      key={i}
                      style={show.highlight ? { fontWeight: 700, color: styles.valueColor } : undefined}
                    >
                      {part.value}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        </div>

        {/* স্বাক্ষর */}
        <div
          style={{
            transform: `translateY(${off.sign}px)`,
            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
            gap: 24, marginTop: 10 * z, flexShrink: 0,
          }}
        >
          {show.najemSign || show.najemName || show.najemDate ? (
            <SignBlock
              img={inst.najemSign}
              name={najemName}
              title={najemTitle}
              date={dateText}
              show={{ sign: show.najemSign, name: show.najemName, date: show.najemDate }}
              color={styles.bodyColor}
              z={z}
              lang={lang}
            />
          ) : <span />}
          {show.principalSign || show.principalName || show.principalDate ? (
            <SignBlock
              img={inst.principalSign}
              name={principalName}
              title={principalTitle}
              date={dateText}
              show={{ sign: show.principalSign, name: show.principalName, date: show.principalDate }}
              color={styles.bodyColor}
              z={z}
              lang={lang}
            />
          ) : <span />}
        </div>
      </div>
    </div>
  );
};

/**
 * কাগজের মাপের সার্টিফিকেটকে নির্দিষ্ট চওড়ায় ছোট করে দেখায়
 * (প্রিভিউ, থাম্বনেইল)। ভিতরের কিছুই বদলায় না — শুধু scale।
 */
export const ScaledCertificate = ({ width, className = '', ...props }) => {
  const paper = getPaper(props.paperId);
  const scale = width / paper.w;
  return (
    <div
      className={className}
      style={{ position: 'relative', overflow: 'hidden', background: '#fff', width, height: paper.h * scale }}
      dir="ltr"
    >
      <div
        style={{
          position: 'absolute', top: 0, left: 0, width: paper.w, height: paper.h,
          transform: `scale(${scale})`, transformOrigin: 'top left',
        }}
      >
        <CertificateFace {...props} />
      </div>
    </div>
  );
};

export default CertificateFace;