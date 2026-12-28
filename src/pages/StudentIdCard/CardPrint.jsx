import { Fragment, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import StudentCard from './StudentCard';
import { bn } from './cardOptions';

const PER_SHEET = 9; // A4 খাড়া: ৩ × ৩
const PER_PAIR_SHEET = 5; // A4 আড়াআড়ি: ৫ জন, সামনে ওপরে আর পেছন নিচে

export const PRINT_LAYOUTS = [
  { id: 'pair', name: 'A4, একসাথে', note: 'প্রতি পাতায় ৫ জন, কেটে পিঠাপিঠি লাগান', per: PER_PAIR_SHEET },
  { id: 'duplex', name: 'A4, দুই পিঠে', note: 'প্রতি পাতায় ৯ জন, printer-এ দুই পিঠে', per: PER_SHEET },
  { id: 'single', name: 'কার্ড প্রিন্টার', note: 'PVC কার্ড, প্রতি পাতায় এক পাশ', per: 1 },
];

const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

/** দুই পিঠে প্রিন্টে পেছনের কার্ড ঠিক জায়গায় পড়তে প্রতি সারি উল্টো ক্রমে */
const mirrorRows = (list) => chunk([...list, ...Array(PER_SHEET - list.length).fill(null)], 3).flatMap((row) => row.reverse());

/** ছবি লোড না হলে ছবি ছাড়া প্রিন্ট হয়ে যায়; সর্বোচ্চ ৮ সেকেন্ড অপেক্ষা */
const waitForImages = (root) =>
  Promise.race([
    Promise.all([...root.querySelectorAll('img')].map((img) => (img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; })))),
    new Promise((r) => { setTimeout(r, 8000); }),
  ]);

/** বসালেই ছবি লোডের অপেক্ষা করে প্রিন্ট খোলে, শেষ হলে onDone */
const CardPrint = ({ students, inst, options, schoolCode, onDone }) => {
  const ref = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let cancelled = false;
    const finish = () => done.current();
    window.addEventListener('afterprint', finish, { once: true });
    // স্বাক্ষরের বাড়তি সাদা অংশ কাটতে একটু সময় লাগে, তাই ছোট বিরতি
    new Promise((r) => { setTimeout(r, 300); }).then(() => ref.current && waitForImages(ref.current)).then(() => {
      if (cancelled) return;
      document.body.classList.add('sic-printing');
      window.print();
    });
    return () => {
      cancelled = true;
      window.removeEventListener('afterprint', finish);
      document.body.classList.remove('sic-printing');
    };
  }, []);

  const Card = (side, s) => <StudentCard side={side} student={s} inst={inst} options={options} schoolCode={schoolCode} />;
  const { back } = options;
  const layout = options.layout === 'pair' && !back ? 'duplex' : options.layout; // পেছন না থাকলে ৯টা করে
  const page = { pair: 'A4 landscape', duplex: 'A4 portrait', single: '54mm 85.6mm' }[layout];

  return createPortal(
    <div id="student-id-card-print" ref={ref}>
      <style>{`@media print { @page { size: ${page}; margin: 0; } }`}</style>
      {layout === 'single' &&
        students.map((s) => (
          <Fragment key={s.id}>
            <div className="sic-page">{Card('front', s)}</div>
            {back && <div className="sic-page">{Card('back', s)}</div>}
          </Fragment>
        ))}
      {layout === 'pair' &&
        chunk(students, PER_PAIR_SHEET).map((list, i) => (
          <div key={list[0].id} className="tic-sheet tic-sheet--pair">
            <div className="tic-sheet__grid">
              {list.map((s) => (
                <div key={s.id} className="tic-pair">
                  {Card('front', s)}
                  {Card('back', s)}
                </div>
              ))}
            </div>
            <div className="tic-sheet__label">দাগ ধরে কাটুন, ওপরেরটা সামনের দিক আর নিচেরটা পেছনের দিক · পাতা {bn(i + 1)}</div>
          </div>
        ))}
      {layout === 'duplex' &&
        chunk(students, PER_SHEET).map((list, i) => (
          <Fragment key={list[0].id}>
            {(back ? ['front', 'back'] : ['front']).map((side) => (
              <div key={side} className="tic-sheet">
                <div className="tic-sheet__grid">
                  {(side === 'front' ? list : mirrorRows(list)).map((s, k) => (
                    <div key={s?.id ?? `e${k}`} className={`tic-sheet__cell ${s ? '' : 'tic-sheet__cell--empty'}`}>
                      {s && Card(side, s)}
                    </div>
                  ))}
                </div>
                <div className="tic-sheet__label">{side === 'front' ? 'সামনের' : 'পেছনের'} দিক · পাতা {bn(i + 1)}</div>
              </div>
            ))}
          </Fragment>
        ))}
    </div>,
    document.body
  );
};
CardPrint.propTypes = {
  students: PropTypes.array.isRequired,
  inst: PropTypes.object.isRequired,
  options: PropTypes.object.isRequired,
  schoolCode: PropTypes.string,
  onDone: PropTypes.func.isRequired,
};

export default CardPrint;
