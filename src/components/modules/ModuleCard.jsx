import PropTypes from 'prop-types';
import { audiences, formatPrice, icons, themes } from './moduleData';

export const Svg = ({ paths, className = 'h-5 w-5', strokeWidth = 2 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={strokeWidth}
  >
    {paths.map((d, i) => (
      <path key={i} strokeLinecap="round" strokeLinejoin="round" d={d} />
    ))}
  </svg>
);

Svg.propTypes = {
  paths: PropTypes.arrayOf(PropTypes.string).isRequired,
  className: PropTypes.string,
  strokeWidth: PropTypes.number,
};

export const Switch = ({ checked, onChange, label, disabled = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative h-[30px] w-[54px] shrink-0 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${checked ? 'bg-emerald-500 shadow-[0_6px_16px_-4px_rgba(16,185,129,0.65)]' : 'bg-slate-300'}`}
  >
    <span
      className={`absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none ${checked ? 'translate-x-6' : 'translate-x-0'}`}
    />
  </button>
);

Switch.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
};

/* ───────────── মডিউল কার্ড — মাদ্রাসা ও অ্যাডমিন দুই পেজেই ব্যবহার হয় ─────────────
   on: false হলে ধূসর দেখায়; headerAction: নামের ডানে; badges: মূল্যের পাশে; children: নিচের বোতাম */
export const ModuleCard = ({ module, on, headerAction, badges, children }) => {
  const t = themes[module.theme] || themes.orange;
  const audience = audiences[module.audience] || audiences.both;
  const iconPaths = (icons[module.icon] || icons.star).paths;

  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_12px_40px_-14px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-14px_rgba(15,23,42,0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* উপরের গ্লো ও অ্যাকসেন্ট — বন্ধ করলে ধূসর হয়ে যায় */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 transition-all duration-500 motion-reduce:transition-none ${on ? '' : 'opacity-60 grayscale'}`}
      >
        <div className={`h-1.5 bg-gradient-to-r ${t.bar}`} />
        <div className={`h-36 bg-gradient-to-b ${t.glow} to-transparent`} />
      </div>

      <div className="relative flex flex-1 flex-col">
        {/* হেডার */}
        <div className="flex items-center gap-3.5 px-5 pb-5 pt-8">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ring-white/50 transition-all duration-500 motion-reduce:transition-none ${t.tile} ${on ? '' : 'opacity-60 grayscale'}`}
          >
            <Svg paths={iconPaths} className="h-7 w-7 text-white" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <h2 className="text-lg font-bold leading-tight text-slate-800">{module.title}</h2>
            <span
              className={`rounded-full px-2.5 text-sm py-0.5 font-semibold ring-1 ring-inset ${audience.cls}`}
            >
              {audience.label}
            </span>
          </div>

          {headerAction}
        </div>

        {/* ফিচার বক্স — লেখা বেশি হলে ভেতরে স্ক্রল হবে */}
        <div className="flex-1 px-5 pb-5">
          <div className="h-full rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-100">
            <div className="mb-2.5 flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.featBg}`}>
                <Svg paths={icons.attendance.paths} className={`h-6 w-6 ${t.featText}`} />
              </div>
              <span className="text-base font-bold text-slate-800">বিস্তারিত</span>
            </div>

            <ul
              tabIndex={0}
              className="max-h-52 space-y-2 overflow-y-auto rounded pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5"
            >
              {module.features.map((feature, idx) => (
                <li key={idx} className="flex gap-2 text-[13px] leading-relaxed text-slate-600">
                  <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ফুটার */}
        <div className="border-t border-slate-100 px-5 pb-5 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`rounded-xl px-3.5 py-2 text-xs text-slate-600 ring-1 ring-inset ${t.verPill}`}>
              সংস্করণ <b className={`ml-0.5 ${t.verText}`}>{module.version}</b>
            </span>
            <span className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs text-slate-600 ring-1 ring-inset ring-emerald-200/70">
              মূল্য <b className="ml-0.5 text-emerald-700">{formatPrice(module.price, module.priceType)}</b>
            </span>
            {badges}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

ModuleCard.propTypes = {
  module: PropTypes.object.isRequired,
  on: PropTypes.bool.isRequired,
  headerAction: PropTypes.node,
  badges: PropTypes.node,
  children: PropTypes.node,
};
