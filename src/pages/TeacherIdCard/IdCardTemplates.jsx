import PropTypes from 'prop-types';
import QRCode from 'react-qr-code';
import { buildStudentQrValue } from '../StudentCardQr';
import useTrimmedImage from '../../utils/useTrimmedImage';
import './teacherIdCard.css';

/* কার্ডের রং: [মূল, গাঢ়] */
export const CARD_COLORS = [
  { id: 'indigo', name: 'নীল-বেগুনি', c: '#4F46E5', c2: '#1E1B4B' },
  { id: 'emerald', name: 'সবুজ', c: '#059669', c2: '#064E3B' },
  { id: 'teal', name: 'ফিরোজা', c: '#0891B2', c2: '#164E63' },
  { id: 'maroon', name: 'মেরুন', c: '#B91C1C', c2: '#450A0A' },
  { id: 'navy', name: 'গাঢ় নীল', c: '#1D4ED8', c2: '#0B1B4D' },
  { id: 'gold', name: 'সোনালি', c: '#B45309', c2: '#451A03' },
];

export const CARD_TEMPLATES = [
  { id: 'royal', name: 'রাজকীয়' },
  { id: 'modern', name: 'আধুনিক' },
  { id: 'minimal', name: 'সাধারণ' },
];

const bn = (v) => String(v ?? '').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return bn(`${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`);
};

const Logo = ({ src, name }) =>
  src ? (
    <img className="tic-logo" src={src} alt="" />
  ) : (
    <span className="tic-logo tic-logo--blank">{(name || 'ম').trim().charAt(0)}</span>
  );
Logo.propTypes = { src: PropTypes.string, name: PropTypes.string };

const Photo = ({ teacher }) =>
  teacher.Photo ? (
    <img className="tic-photo" src={teacher.Photo} alt="" />
  ) : (
    <span className="tic-photo tic-photo--blank">{(teacher.UserName || '?').trim().charAt(0)}</span>
  );
Photo.propTypes = { teacher: PropTypes.object.isRequired };

const Qr = ({ value }) =>
  value ? (
    <div className="tic-qr">
      {/* level M: প্রিন্ট একটু ঝাপসা হলেও পড়া যায় */}
      <QRCode value={value} size={256} level="M" />
    </div>
  ) : null;
Qr.propTypes = { value: PropTypes.string };

const Sign = ({ src, label }) => {
  const trimmed = useTrimmedImage(src);
  return (
    <div className="tic-sign">
      {trimmed ? <img src={trimmed} alt="" /> : <div className="tic-sign__space" />}
      <div className="tic-sign__line">{label}</div>
    </div>
  );
};
Sign.propTypes = { src: PropTypes.string, label: PropTypes.string };

/** কার্ডে যে তথ্যগুলো দেখানো হবে (বন্ধ করা বা খালি ঘর বাদ) */
const infoRows = (t, show) =>
  [
    ['আইডি নং', bn(t.UserCode), true],
    ['রক্তের গ্রুপ', t.BloodGroup, show.blood],
    ['মোবাইল', bn(t.Mobile1), show.mobile],
    ['যোগদান', formatDate(t.JoiningDate), show.joining],
  ].filter(([, value, on]) => on && String(value ?? '').trim());

const Rows = ({ rows, className = '' }) => (
  <dl className={`tic-rows ${className}`}>
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <span>:</span>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
Rows.propTypes = { rows: PropTypes.array.isRequired, className: PropTypes.string };

/* ------------------------------------------------------------ সামনের দিক */
export const CardFront = ({ teacher, inst, options, schoolCode }) => {
  const color = CARD_COLORS.find((c) => c.id === options.color) || CARD_COLORS[0];
  const style = { '--c': color.c, '--c2': color.c2 };
  const qr = options.show.qr ? buildStudentQrValue(schoolCode, teacher.UserCode) : '';
  const rows = infoRows(teacher, options.show);
  const role = teacher.Designation || 'শিক্ষক';

  if (options.template === 'modern') {
    return (
      <div className="tic-card tic-modern" style={style}>
        <div className="tic-modern__band">
          <span>{options.title}</span>
        </div>
        <div className="tic-modern__main">
          <div className="tic-modern__brand">
            <Logo src={inst.logo} name={inst.name} />
            <h2>{inst.name}</h2>
          </div>
          <div className="tic-modern__photo">
            <Photo teacher={teacher} />
          </div>
          <div className="tic-modern__who">
            <h3 className="tic-name">{teacher.UserName}</h3>
            <span className="tic-role">{role}</span>
          </div>
          <Rows rows={rows} className="tic-modern__rows" />
          <div className="tic-modern__foot">
            <Qr value={qr} />
            <Sign src={inst.sign} label={options.signLabel} />
          </div>
        </div>
      </div>
    );
  }

  if (options.template === 'minimal') {
    return (
      <div className="tic-card tic-minimal" style={style}>
        <div className="tic-minimal__top" />
        <Logo src={inst.logo} name={inst.name} />
        <p className="tic-minimal__inst">{inst.name}</p>
        {inst.address && <p className="tic-minimal__addr">{inst.address}</p>}
        <span className="tic-minimal__title">{options.title}</span>
        <div className="tic-minimal__photo">
          <Photo teacher={teacher} />
        </div>
        <h3 className="tic-name">{teacher.UserName}</h3>
        <span className="tic-role">{role}</span>
        <Rows rows={rows.slice(1)} className="tic-minimal__rows" />
        <div className="tic-minimal__foot">
          {qr ? <Qr value={qr} /> : <span className="tic-minimal__code">আইডি নং<b>{bn(teacher.UserCode)}</b></span>}
          <Sign src={inst.sign} label={options.signLabel} />
        </div>
      </div>
    );
  }

  return (
    <div className="tic-card tic-royal" style={style}>
      <div className="tic-royal__head">
        <div className="tic-royal__pattern" />
        <div className="tic-royal__brand">
          <Logo src={inst.logo} name={inst.name} />
          <div>
            <h2>{inst.name}</h2>
            {inst.address && <p>{inst.address}</p>}
          </div>
        </div>
      </div>
      <div className="tic-royal__photo">
        <Photo teacher={teacher} />
      </div>
      <span className="tic-card__label">{options.title}</span>
      <div className="tic-royal__body">
        <h3 className="tic-name">{teacher.UserName}</h3>
        <span className="tic-role">{role}</span>
        <Rows rows={rows} className="tic-royal__rows" />
      </div>
      <div className="tic-royal__foot">
        {qr ? <Qr value={qr} /> : <span />}
        <Sign src={inst.sign} label={options.signLabel} />
      </div>
      <div className="tic-royal__strip" />
    </div>
  );
};

/* ------------------------------------------------------------ পেছনের দিক */
export const CardBack = ({ teacher, inst, options, schoolCode }) => {
  const color = CARD_COLORS.find((c) => c.id === options.color) || CARD_COLORS[0];
  const qr = options.show.qr ? buildStudentQrValue(schoolCode, teacher.UserCode) : '';
  const contact = [
    ['ফোন', bn(inst.phone)],
    ['ইমেইল', inst.email],
    ['ওয়েব', inst.website],
  ].filter(([, v]) => String(v ?? '').trim());

  return (
    <div className="tic-card tic-back" style={{ '--c': color.c, '--c2': color.c2 }}>
      <div className="tic-back__head">
        <h2>{inst.name}</h2>
        {inst.arabicName && <p className="tic-back__ar">{inst.arabicName}</p>}
        {inst.address && <p>{inst.address}</p>}
      </div>
      {qr && <Qr value={qr} />}
      <div className="tic-back__code">
        আইডি নং <b>{bn(teacher.UserCode)}</b>
      </div>
      <p className="tic-back__note">{options.backNote}</p>
      {contact.length > 0 && (
        <div className="tic-back__contact">
          {contact.map(([k, v]) => (
            <div key={k}>
              <b>{k}:</b> {v}
            </div>
          ))}
        </div>
      )}
      {options.validTill && <span className="tic-back__valid">মেয়াদ: {formatDate(options.validTill)} পর্যন্ত</span>}
      <Sign src={inst.sign} label={options.signLabel} />
      <div className="tic-back__strip" />
    </div>
  );
};

const cardProps = {
  teacher: PropTypes.object.isRequired,
  inst: PropTypes.object.isRequired,
  options: PropTypes.object.isRequired,
  schoolCode: PropTypes.string,
};
CardFront.propTypes = cardProps;
CardBack.propTypes = cardProps;
