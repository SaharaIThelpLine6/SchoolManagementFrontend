import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { CardBack, CardFront, Logo, Photo, Qr, Rows, formatDate } from '../TeacherIdCard/IdCardTemplates';
import useTrimmedImage from '../../utils/useTrimmedImage';
import { backgroundOf, bn, colorsOf, isPlaced, toCard } from './cardOptions';
import './studentIdCard.css';

/** লেখা নির্দিষ্ট লাইনে না ধরলে ছোট হয়ে ধরে যায়, তাই নিচের অংশের ওপর ওঠে না */
const Fit = ({ lines = 1, bold, children }) => {
  const ref = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => { alive = false; };
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    let scale = 1;
    el.style.fontSize = '';
    const lineHeight = () => parseFloat(getComputedStyle(el).lineHeight);
    while (scale > 0.5 && el.offsetHeight > lineHeight() * (lines + 0.4)) {
      scale -= 0.05;
      el.style.fontSize = `${scale}em`;
    }
  });
  return <span ref={ref} data-fonts={fontsReady} className={`sic-fit ${bold ? 'font-bold' : ''}`}>{children}</span>;
};
Fit.propTypes = { lines: PropTypes.number, bold: PropTypes.bool, children: PropTypes.node };

const inkCache = new Map();
/** স্বাক্ষরের সাদা পটভূমি বাদ দেয়; light হলে কালির রং সাদা (গাঢ় রঙের ওপর) */
const makeInk = async (src, light) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const dark = 255 - Math.min(data[i], data[i + 1], data[i + 2]);
    data[i + 3] = Math.min(data[i + 3], dark < 40 ? 0 : dark * 1.6);
    if (light) data[i] = data[i + 1] = data[i + 2] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
};

const InkSign = ({ src, label, light }) => {
  const trimmed = useTrimmedImage(src);
  const [ink, setInk] = useState('');
  useEffect(() => {
    if (!trimmed) return undefined;
    let alive = true;
    const key = `${light}${trimmed}`;
    if (!inkCache.has(key)) inkCache.set(key, makeInk(trimmed, light).catch(() => trimmed));
    inkCache.get(key).then((image) => alive && setInk(image));
    return () => { alive = false; };
  }, [trimmed, light]);
  return (
    <div className="tic-sign">
      {src && ink ? <img src={ink} alt="" /> : <div className="tic-sign__space" />}
      <div className="tic-sign__line">{label}</div>
    </div>
  );
};
InkSign.propTypes = { src: PropTypes.string, label: PropTypes.string, light: PropTypes.bool };

/** ছবির ওপর বসানো ডিজাইন (আগের ৭টা ও মাদরাসার নিজের): পেছনে ছবি, তার ওপর অংশগুলো যেখানে বসানো হয়েছে */
const CustomCard = ({ side, card, inst, options, onPartDown, activePart }) => {
  const parts = options.parts[side];
  const rows = side === 'front' ? card.rows : card.backRows;
  const qr = side === 'front' ? card.qrFront : card.qrBack;
  const contact = [inst.phone && bn(inst.phone), inst.email, inst.website].filter(Boolean);
  const bg = backgroundOf(options, side);
  const content = {
    logo: <Logo src={inst.logo} name={inst.name} />,
    inst: <Fit bold lines={2}>{inst.name}</Fit>,
    address: inst.address && <Fit>{inst.address}</Fit>,
    photo: <Photo teacher={card} />,
    name: <Fit bold>{card.UserName}</Fit>,
    role: <Fit bold>{card.Designation}</Fit>,
    rows: rows.length > 0 && <Rows rows={rows} />,
    qr: qr && <Qr value={qr} />,
    note: options.backNote && <Fit lines={3}>{options.backNote}</Fit>,
    contact: options.contact && contact.length > 0 && contact.map((line) => <Fit key={line}>{line}</Fit>),
    valid: options.validTill && <Fit bold>মেয়াদ: {formatDate(options.validTill)} পর্যন্ত</Fit>,
    sign: <InkSign src={inst.sign} label={options.signLabel} light={parts.sign.color.toLowerCase() === '#ffffff'} />,
  };
  return (
    <div className="tic-card sic-custom" style={{ '--c': colorsOf(options.color).c, '--c2': colorsOf(options.color).c2 }}>
      {bg && <img className="sic-custom__bg" src={bg} alt="" draggable={false} />}
      {Object.entries(parts).map(([id, p]) =>
        p.on && content[id] ? (
          <div
            key={id}
            className={`sic-part sic-part--${id} ${id === 'photo' && options.round ? 'sic-part--round' : ''} ${onPartDown ? 'sic-part--edit' : ''} ${activePart === id ? 'sic-part--active' : ''}`}
            style={{ left: `${p.x}mm`, top: `${p.y}mm`, width: `${p.w}mm`, fontSize: p.size && `${p.size}mm`, color: p.color, '--part': p.color }}
            onPointerDown={onPartDown && ((e) => onPartDown(e, id))}
          >
            {content[id]}
          </div>
        ) : null
      )}
    </div>
  );
};
CustomCard.propTypes = {
  side: PropTypes.string.isRequired,
  card: PropTypes.object.isRequired,
  inst: PropTypes.object.isRequired,
  options: PropTypes.object.isRequired,
  onPartDown: PropTypes.func,
  activePart: PropTypes.string,
};

/** শিক্ষার্থী বা শিক্ষকের (options.kind) কার্ডের এক পাশ; side = front | back */
const StudentCard = ({ side, student, inst: school, options, schoolCode, onPartDown, activePart }) => {
  const inst = {
    ...school,
    name: options.instName.trim() || school.name,
    address: options.instAddress.trim() || school.address,
  };
  const card = toCard(options, student, schoolCode);
  if (isPlaced(options.design)) {
    return <CustomCard {...{ side, card, inst, options, onPartDown, activePart }} />;
  }
  const args = {
    teacher: card,
    inst,
    options: { ...options, template: options.design, colors: colorsOf(options.color), hideContact: !options.contact },
  };
  const rows = side === 'front' ? card.rows : card.backRows;
  return (
    <div className="sic-card" data-qr={options.qr.size} data-tight={rows.length >= (side === 'front' ? 5 : 3) || undefined}>
      {side === 'front' ? <CardFront {...args} /> : <CardBack {...args} />}
    </div>
  );
};
StudentCard.propTypes = {
  side: PropTypes.oneOf(['front', 'back']).isRequired,
  student: PropTypes.object.isRequired,
  inst: PropTypes.object.isRequired,
  options: PropTypes.object.isRequired,
  schoolCode: PropTypes.string,
  onPartDown: PropTypes.func,
  activePart: PropTypes.string,
};

/** কার্ডকে ছোট বা বড় করে দেখায়, জায়গাও সেই মাপেই নেয় */
export const Scaled = ({ scale, children }) => (
  <div className="shrink-0" style={{ width: `calc(54mm * ${scale})`, height: `calc(85.6mm * ${scale})` }}>
    <div className="w-[54mm] rounded-[3mm] shadow-lg" style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      {children}
    </div>
  </div>
);
Scaled.propTypes = { scale: PropTypes.number.isRequired, children: PropTypes.node };

export default StudentCard;
