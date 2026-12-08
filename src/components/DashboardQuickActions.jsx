import { useEffect, useRef, useState } from 'react';
import { BsChatDotsFill } from 'react-icons/bs';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiInfo, FiLoader, FiUser, FiX } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { permissionsDataList } from '../Data/permissions';
import { useGetAllUserPermissionsQuery } from '../features/permission/permissionSlice';
import { setEditUserID } from '../features/settings/settingsSlice';
import { setEditMode } from '../features/userInfo/userInfoSlice';
import { useLazyQuickUserSearchQuery } from '../features/userType/userTypeSlice';
import { useGetInstitutionInfoQuery } from '../features/settings/settingsQuerySlice';
import bnBijoy2Unicode from '../utils/conveter';
import useTranslate from '../utils/Translate';

// Defaults to the support number already used on the website's contact page.
const whatsappNumber = (import.meta.env.VITE_SUPPORT_WHATSAPP_NUMBER);
const whatsappMessage = import.meta.env.VITE_SUPPORT_WHATSAPP_MESSAGE ||
  'আসসালামু আলাইকুম। আমি Qmmsoft ড্যাশবোর্ড ব্যবহার করছি। আমার কিছু সহায়তা প্রয়োজন।';
const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

// How long the launcher stays fully visible after the last pointer move or scroll
const IDLE_DELAY = 2200;

// Error messages are Translate.js keys
const ERRORS = {
  required: 'Please enter a user code, name or mobile number.',
  short: 'Type at least 2 letters of the name.',
  missing: 'No user found. Check and try again.',
  failed: 'Unable to find the user. Please try again.',
};

// The server returns at most this many matches (see /quick_user_search)
const RESULT_LIMIT = 20;

// Shared Tailwind classes
const focusRing =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#38bdf8] focus-visible:outline-offset-[5px]';
const actionIcon =
  'grid size-11 shrink-0 place-items-center rounded-full border-2 border-white text-white transition-transform duration-[180ms] group-hover/action:scale-[1.08] sm:size-12';
const actionLabel =
  'rounded-xl border border-[#e2edf5] bg-white px-3 py-[7px] text-[13px] text-[#334155] shadow-[0_4px_18px_#1e3a5f12] sm:px-3.5 sm:py-2 sm:text-[14px]';

const normalizeCode = (value) => String(value ?? '').trim()
  .replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));

// Names are stored in Bijoy
const toUnicode = (value) => {
  if (!value) return '';
  try {
    return bnBijoy2Unicode(String(value)) || String(value);
  } catch {
    return String(value);
  }
};

export default function DashboardQuickActions() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const translate = useTranslate();
  const { data: permissions } = useGetAllUserPermissionsQuery();
  const canEdit = permissions?.data?.some((permission) =>
    permission.PermissionListID === permissionsDataList.user_entry && permission.PermissionEdit);
  const [searchUsers, { isFetching }] = useLazyQuickUserSearchQuery();
  const [view, setView] = useState('closed');
  const [query, setQuery] = useState('');
  // null = not searched yet; an array = matches to pick from
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  // While reading, the launcher tucks itself against the right edge so it
  // never covers a table cell or a line of text (see `resting` below).
  const [idle, setIdle] = useState(false);
  const rootRef = useRef(null);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const requestRef = useRef(null);
  const { data: institutionInfo, isSuccess } = useGetInstitutionInfoQuery();

  const close = (restoreFocus = true) => {
    requestRef.current?.abort();
    requestRef.current = null;
    setView('closed');
    setError('');
    setResults(null);
    if (restoreFocus) launcherRef.current?.focus();
  };

  useEffect(() => {
    if (view === 'user') inputRef.current?.focus();
    if (view === 'closed') return undefined;
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) close(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [view]);

  // Wake on scroll or pointer movement, tuck away again once both stop.
  useEffect(() => {
    if (view !== 'closed') {
      setIdle(false);
      return undefined;
    }

    let timer;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), IDLE_DELAY);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true, capture: true });
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('touchstart', wake, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', wake, { capture: true });
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('touchstart', wake);
    };
  }, [view]);

  useEffect(() => () => {
    requestRef.current?.abort();
    requestRef.current = null;
  }, []);

  const openUser = (user) => {
    const code = normalizeCode(user.UserCode);
    dispatch(setEditMode(1));
    dispatch(setEditUserID(user.UserID));
    requestRef.current = null;
    close();
    setQuery('');
    // The history page reads the code from the query string and keeps it in its own field.
    navigate(`/dashboard/general-info/user-history?code=${encodeURIComponent(code)}`, {
      state: { userCode: code, userID: user.UserID },
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canEdit || requestRef.current) return;
    const term = normalizeCode(query);
    if (!term) {
      setError('required');
      inputRef.current?.focus();
      return;
    }
    // A single letter would match half the institution
    if (!/^\d+$/.test(term) && term.length < 2) {
      setError('short');
      inputRef.current?.focus();
      return;
    }
    setError('');
    setResults(null);
    const request = searchUsers(term);
    requestRef.current = request;
    try {
      const users = (await request.unwrap()).filter((user) => user.UserID);
      if (requestRef.current !== request) return;
      if (!users.length) {
        setError('missing');
        return;
      }
      // An exact code match, or the only match, opens straight away.
      const exact = users.filter((user) => normalizeCode(user.UserCode) === term);
      if (exact.length === 1) return openUser(exact[0]);
      if (users.length === 1) return openUser(users[0]);
      setResults(users);
    } catch {
      if (requestRef.current === request) setError('failed');
    } finally {
      if (requestRef.current === request) requestRef.current = null;
    }
  };

  // Resting: while the page is being read the launcher slides most of the way
  // off the right edge and fades. Pointer, scroll or focus brings it back.
  const resting = idle && view === 'closed';
  const launcherLabel = translate(view === 'closed' ? 'Support & quick actions' : 'Close quick actions');

  return (
    <div
      ref={rootRef}
      className="font-default fixed bottom-[calc(max(16px,env(safe-area-inset-bottom))+18px)] right-[max(12px,env(safe-area-inset-right))] z-[100] text-[#24344b] [--quick-size:50px] [-webkit-tap-highlight-color:transparent] motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none motion-reduce:[&_*]:before:!transition-none sm:bottom-[max(28px,env(safe-area-inset-bottom))] sm:right-[max(20px,env(safe-area-inset-right))] sm:[--quick-size:56px] print:hidden"
    >
      {view === 'user' && canEdit && (
        <section
          id="dashboard-quick-actions-panel"
          role="dialog"
          aria-labelledby="quick-user-title"
          aria-describedby="quick-user-hint"
          className="absolute bottom-[calc(var(--quick-size)+20px)] right-0 max-h-[calc(100dvh-var(--quick-size)-48px)] w-[min(360px,calc(100vw-32px))] origin-bottom-right animate-quick-enter overflow-y-auto rounded-[18px] border border-[#dcebf5] bg-white shadow-[0_18px_60px_#193b6026,0_4px_16px_#0b7ed314] sm:max-h-[calc(100dvh-var(--quick-size)-60px)]"
        >
          <div className="flex items-center gap-3 bg-[linear-gradient(115deg,#0969b2,#0b7ed3_65%,#0ca8c5)] p-[18px] text-white">
            <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] border border-[#ffffff40] bg-[#ffffff1a]">
              <FiUser size={23} aria-hidden="true" />
            </span>
            <div>
              <h2 id="quick-user-title" className="m-0 text-[18px] font-semibold">{translate('User Information')}</h2>
              <p className="mt-[3px] text-[12px] text-[#e0f2fe]">{translate('Find a user in your institution')}</p>
            </div>
            <button
              type="button"
              onClick={() => close()}
              aria-label={translate('Close quick actions')}
              className={`ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-[#ffffff1a] hover:bg-[#ffffff33] ${focusRing}`}
            >
              <FiX size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate aria-busy={isFetching}>
            <div className="px-5 py-[22px]">
              <label htmlFor="quick-user-code" className="mb-[9px] block text-[14px] font-semibold">
                {translate('User code, name or mobile')}
              </label>
              <div className="relative">
                <FiUser size={18} aria-hidden="true" className="absolute left-[13px] top-[15px] text-[#8c9fb1]" />
                <input
                  ref={inputRef}
                  id="quick-user-code"
                  name="userSearch"
                  type="search"
                  autoComplete="off"
                  maxLength={50}
                  value={query}
                  disabled={isFetching}
                  placeholder={translate('Enter code, name or mobile number')}
                  aria-invalid={Boolean(error)}
                  aria-describedby={`quick-user-hint${error ? ' quick-user-error' : ''}`}
                  onChange={(event) => { setQuery(event.target.value); setError(''); setResults(null); }}
                  // 16px keeps iOS from zooming the page on focus
                  className={`h-12 w-full rounded-[10px] border bg-[#fbfdff] py-2.5 pl-10 pr-3 text-[16px] text-[#24344b] outline-none focus:shadow-[0_0_0_3px_#0b7ed31a] ${error ? 'border-[#dc4545]' : 'border-[#cfdde8] focus:border-theme-color'}`}
                />
              </div>
              <p id="quick-user-hint" className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-[1.6] text-[#64748b]">
                <FiInfo size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{translate('Search by user code, name or mobile number and pick the user.')}</span>
              </p>
              {error && (
                <p id="quick-user-error" role="alert" className="mt-3 text-[13px] text-[#b42318]">
                  {translate(ERRORS[error])}
                </p>
              )}

              {results?.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-[13px] font-semibold text-[#334155]" aria-live="polite">
                    {translate('Select a user to open')} ({results.length})
                  </p>
                  <ul className="max-h-[240px] space-y-1.5 overflow-y-auto pr-1">
                    {results.map((user) => (
                      <li key={user.UserID}>
                        <button
                          type="button"
                          onClick={() => openUser(user)}
                          className={`flex w-full items-center gap-3 rounded-[10px] border border-[#e2edf5] bg-[#fbfdff] px-3 py-2 text-left hover:border-theme-color hover:bg-[#eef7fd] ${focusRing}`}
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e0f2fe] text-theme-color">
                            <FiUser size={17} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14px] font-semibold text-[#24344b]">
                              {toUnicode(user.UserName) || '—'}
                            </span>
                            <span className="block truncate text-[12px] text-[#64748b]">
                              {translate('Code')}: {user.UserCode}
                              {user.Mobile1 ? ` · ${user.Mobile1}` : ''}
                              {user.TypeName ? ` · ${user.TypeName}` : ''}
                            </span>
                          </span>
                          <FiArrowRight size={16} aria-hidden="true" className="shrink-0 text-[#8c9fb1]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {results.length >= RESULT_LIMIT && (
                    <p className="mt-2 text-[12px] text-[#64748b]">
                      {translate('Showing the first 20 matches. Type more to narrow the search.')}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#edf2f7] bg-[#f8fbfe] px-5 py-3.5">
              <button
                type="button"
                onClick={() => close()}
                className={`rounded-[9px] px-3.5 py-2.5 text-[14px] text-[#64748b] hover:bg-[#eaf1f7] ${focusRing}`}
              >
                {translate('Cancel')}
              </button>
              <button
                type="submit"
                disabled={isFetching}
                className={`flex items-center gap-2 rounded-[9px] bg-theme-color px-[18px] py-2.5 text-[14px] text-white shadow-[0_3px_8px_#0b7ed326] hover:bg-[#0969b2] disabled:cursor-wait disabled:opacity-65 ${focusRing}`}
              >
                {isFetching ? <FiLoader className="animate-spin" aria-hidden="true" /> : <FiArrowRight aria-hidden="true" />}
                <span aria-live="polite">{translate(isFetching ? 'Searching…' : 'Search')}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {view === 'menu' && (
        <div
          id="dashboard-quick-actions-panel"
          role="group"
          aria-label={translate('Support & quick actions')}
          className="absolute bottom-[calc(var(--quick-size)+18px)] right-[5px] flex w-max max-w-[calc(100vw-32px)] animate-quick-enter flex-col items-end gap-3.5"
        >
          {canEdit && (
            <button
              type="button"
              onClick={() => { setError(''); setView('user'); }}
              className={`group/action flex items-center gap-3 rounded-[30px] ${focusRing}`}
            >
              <span className={actionLabel}>{translate('User Information')}</span>
              <span className={`${actionIcon} bg-[linear-gradient(140deg,#38bdf8,#0b7ed3)] shadow-[0_5px_18px_#0b7ed338]`}>
                <FiUser size={23} aria-hidden="true" />
              </span>
            </button>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => close()}
            className={`group/action flex items-center gap-3 rounded-[30px] no-underline ${focusRing}`}
          >
            <span className={actionLabel}>{translate('Chat on WhatsApp')}</span>
            <span className={`${actionIcon} bg-[linear-gradient(140deg,#32d879,#16a361)] shadow-[0_5px_18px_#22c55e40]`}>
              <FaWhatsapp size={27} aria-hidden="true" />
            </span>
          </a>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        aria-label={launcherLabel}
        title={launcherLabel}
        aria-expanded={view !== 'closed'}
        aria-controls={view !== 'closed' ? 'dashboard-quick-actions-panel' : undefined}
        onPointerEnter={() => setIdle(false)}
        onFocus={() => setIdle(false)}
        onClick={() => (view === 'closed' ? setView('menu') : close())}
        className={`relative isolate grid size-[var(--quick-size)] place-items-center rounded-full border-2 border-[#ffffffd9] bg-[linear-gradient(140deg,#28c6db_0%,#0b7ed3_58%,#5064d9_100%)] text-white transition-[transform,opacity,box-shadow] duration-[220ms] ease-[ease] before:absolute before:-inset-1.5 before:z-[-1] before:rounded-[inherit] before:bg-[conic-gradient(from_25deg,#22d3ee,#0b7ed3,#a78bfa,#5eead4,#22d3ee)] before:blur-[13px] before:transition-opacity before:duration-[220ms] before:content-[''] ${focusRing} ${resting
          ? 'translate-x-[38%] opacity-40 shadow-none before:opacity-20'
          : 'shadow-[0_8px_22px_#0b7ed345,inset_0_1px_1px_#ffffff66] before:opacity-65 hover:-translate-y-[3px] hover:shadow-[0_10px_30px_#0b7ed35c,inset_0_1px_1px_#ffffff66]'
          }`}
      >
        {view === 'closed' ? <BsChatDotsFill size={28} aria-hidden="true" /> : <FiX size={29} aria-hidden="true" />}
        {view === 'closed' && (
          <span
            aria-hidden="true"
            // the green dot is noise while resting
            className={`absolute right-px top-px size-3 rounded-full border-2 border-white bg-[#4ade80] transition-opacity duration-[220ms] ${resting ? 'opacity-0' : ''}`}
          />
        )}
      </button>
    </div>
  );
}
