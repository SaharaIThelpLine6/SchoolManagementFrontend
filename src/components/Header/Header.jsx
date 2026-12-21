import { Buffer } from "buffer";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import TranslateButton from "../../components/Header/TranslateButton";
import { useGetUserInfoQuery } from "../../features/payment/paymentSlice";
import { useGetInstitutionInfoQuery } from "../../features/settings/settingsQuerySlice";
import { toggleDesktopSidebar, toggleSidebar } from "../../features/sidebar/sideBarSlice";
import { useGetCheckBalanceQuery } from "../../features/sms/smsSlice";
import bnBijoy2Unicode from "../../utils/conveter";
import { showModal } from "../../utils/ModalControlar";
import useTranslate from "../../utils/Translate";
import Button from "../Button/Button";
import SvgIcon from "../icons/SvgIcon";
import DropdownNotification from "./DropdownNotification";
import DropdownUser from "./DropdownUser";
import LogoAvater from "/saharait-preview.png";
import { Link } from "react-router-dom";

// ✅ Sidebar এর প্রস্থ (Sidebar component এর width এর সাথে মিলিয়ে রাখুন)
const SIDEBAR_WIDTH = "250px";

const Header = () => {
  const dispatch = useDispatch();
  const translate = useTranslate();
  const isOpen = useSelector((state) => state.sideBar.isOpen);
  const isDesktopOpen = useSelector((state) => state.sideBar.isDesktopOpen);
  const { data: userPayInfo, refetch } = useGetUserInfoQuery();
  const { data: institutionInfo } = useGetInstitutionInfoQuery();
  // SMS balance: পেজ লোড হলেই দেখাবে, বাটনে ক্লিক করলে আবার রিফ্রেশ হবে
  const {
    data: smsBalanceData,
    isFetching: smsBalanceLoading,
    error: smsBalanceError,
    refetch: refetchSmsBalance,
  } = useGetCheckBalanceQuery();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false);
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    if (institutionInfo?.Logo?.data) {
      const buffer = Buffer.from(institutionInfo.Logo.data);
      const base64String = buffer.toString("base64");
      const imageSrc = `data:image/png;base64,${base64String}`;
      setLogo(imageSrc);
    }
  }, [institutionInfo]);

  const smsBalance = smsBalanceData
    ? Math.max(
      ...["mask", "nonmask", "voice"].map((k) => {
        const n = Number(smsBalanceData?.[k] ?? 0);
        return Number.isFinite(n) ? n : 0;
      })
    )
    : null;

  const smsBalanceText = smsBalanceLoading
    ? "..."
    : smsBalanceError
      ? 0
      : smsBalance !== null
        ? smsBalance
        : null;

  const smsBalanceTitle = smsBalanceError
    ? smsBalanceError?.data?.error || "SMS balance check failed"
    : smsBalanceData
      ? `Mask: ${smsBalanceData.mask ?? 0} | Non-mask: ${smsBalanceData.nonmask ?? 0}`
      : translate("SMS Balance");

  const handleOpenModal = useCallback(() => {
    showModal("Payment", "PAYMENT");
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <header className="w-full bg-white shadow-sm sticky top-0 z-30 font-SolaimanLipi">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 sm:py-3 md:px-6 2xl:px-11 sm:hidden">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="text-2xl text-gray-700"
        >
          {isOpen ? (
            <SvgIcon name={"Close"} size={20} />
          ) : (
            <SvgIcon name={"IoReorderThreeOutline"} size={20} />
          )}
        </button>

        <div className="ml-16 sm:ml-0">
          <img
            src={logo ? logo : LogoAvater}
            alt="Logo"
            className="w-15 h-15 object-cover rounded-full"
          />
          {institutionInfo?.InstitutionCode && (
            <span className="ml-2 text-[12px] sm:text-[14px] font-semibold text-gray-700">
              কোড : {institutionInfo.InstitutionCode}
            </span>
          )}
        </div>

        <div className="flex flex-row gap-2">

          <button
            onClick={handleOpenModal}
            className="text-white bg-cyan-500 hover:bg-cyan-600 font-medium rounded-full text-xs px-4 py-1.5"
          >
            {translate("Buy Now")}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-xl text-gray-700"
          >
            {mobileMenuOpen ? (
              <SvgIcon name={"Close"} size={20} />
            ) : (
              <SvgIcon name={"BsThreeDotsVertical"} size={20} />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Mobile Menu */}
      {mobileMenuOpen && (
        <div className="px-4 pb-4 flex flex-col gap-3 sm:hidden origin-top animate-scaleFadeIn">
          <h2 className="text-center text-base font-semibold text-gray-800">
            {institutionInfo?.InstitutionName || ""}
          </h2>
          <form className="w-full relative max-w-[250px]">
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 512 512"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
              height="20"
              width="20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M505 442.7L405.3 343c-4.5-4.5-10.6-7-17-7H372c27.6-35.3 44-79.7 44-128C416 93.1 322.9 0 208 0S0 93.1 0 208s93.1 208 208 208c48.3 0 92.7-16.4 128-44v16.3c0 6.4 2.5 12.5 7 17l99.7 99.7c9.4 9.4 24.6 9.4 33.9 0l28.3-28.3c9.4-9.4 9.4-24.6.1-34zM208 336c-70.7 0-128-57.2-128-128 0-70.7 57.2-128 128-128 70.7 0 128 57.2 128 128 0 70.7-57.2 128-128 128z" />
            </svg>

            <input
              type="text"
              placeholder="Search"
              className="w-full rounded-full bg-[#EDEDED] h-9 pl-10 pr-4 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00aeef]"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2 justify-center">
            {userPayInfo && (
              <p
                className={`text-white py-1 px-2 rounded-full text-xs font-semibold ${userPayInfo.RenewDays > 60
                  ? "bg-green-500"
                  : userPayInfo.RenewDays > 30
                    ? "bg-yellow-500"
                    : "bg-rose-500"
                  }`}
              >
                Days: {userPayInfo.RenewDays}
              </p>
            )}
            {userPayInfo && (
              <p
                className={`text-white py-1 px-2 rounded-full text-xs font-semibold ${userPayInfo.BalanceDr - userPayInfo.BalanceCr > 20
                  ? "bg-green-500"
                  : userPayInfo.BalanceDr - userPayInfo.BalanceCr > 10
                    ? "bg-yellow-500"
                    : "bg-rose-500"
                  }`}
              >
                Quota: {userPayInfo.BalanceDr - userPayInfo.BalanceCr}
              </p>
            )}
            <div className="block sm:hidden">
              <TranslateButton />
            </div>
            <DropdownNotification />
            <DropdownUser />
          </div>
        </div>
      )}

      {/* Desktop Header */}
      <div
        className="relative hidden sm:flex items-center justify-between px-5 py-2 gap-3 2xl:px-11 print:hidden"
        style={{ "--sb-w": SIDEBAR_WIDTH }}
      >
        {/* লোগো ব্লক: lg তে ঠিক sidebar এর শেষ পর্যন্ত (header এর padding বাদ দিয়ে) */}
        <div className="flex justify-center items-center w-full max-w-[200px] sm:max-w-[220px] md:max-w-[200px] lg:max-w-none lg:w-[calc(var(--sb-w)_-_1.25rem)] 2xl:w-[calc(var(--sb-w)_-_2.75rem)] flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="opacity-70 lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={24}
                height={24}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            </button>
            {/* লোগোর উপর ক্লিক করলে প্রতিষ্ঠানের তথ্য পাতায় চলে যাবে */}
            <Link className='text-center flex flex-col items-center justify-center' to={"/dashboard/general-info/institution-info"}>
              <img
                src={logo ? logo : LogoAvater}
                alt="Logo"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full object-cover"
              />
              {institutionInfo?.InstitutionCode && (
                <span className="ml-2 text-[12px] sm:text-[14px] font-semibold text-gray-700">
                  কোড : {institutionInfo.InstitutionCode}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* ✅ Sidebar on/off: ঠিক sidebar এর শেষ রেখার মাঝখানে (অর্ধেক sidebar এ, অর্ধেক content এ) */}
        <button
          type="button"
          onClick={() => dispatch(toggleDesktopSidebar())}
          aria-label={isDesktopOpen ? "Hide Sidebar" : "Show Sidebar"}
          aria-expanded={isDesktopOpen}
          title={isDesktopOpen ? "Hide Sidebar" : "Show Sidebar"}
          className="group hidden lg:flex absolute top-1/2 left-[var(--sb-w)] -translate-x-1/2 -translate-y-1/2 z-10 items-center justify-center w-9 h-9 rounded-full border border-gray-200 bg-white text-gray-500 shadow-md transition-all duration-200 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600 hover:shadow-lg active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            // বন্ধ থাকলে ১৮০° ঘুরে » হয়ে যায়
            className={`transition-transform duration-300 ${isDesktopOpen ? "" : "rotate-180"}`}
          >
            <path d="M11 7l-5 5l5 5" />
            <path d="M17 7l-5 5l5 5" className="opacity-60 group-hover:opacity-100 transition-opacity" />
          </svg>
        </button>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-3 min-w-0 lg:pl-5">
            <h2 className="text-sm sm:text-base md:text-[20px] font-semibold text-gray-800 text-center sm:text-left truncate">
              {institutionInfo?.InstitutionName || ""}
            </h2>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {userPayInfo && (
              <p
                className={`text-white py-[6px] px-[10px] md:px-[20px] rounded-[10px] mb-0 text-nowrap text-[14px] font-semibold  ${userPayInfo.RenewDays > 60
                  ? "bg-green-500"
                  : userPayInfo.RenewDays > 30
                    ? "bg-yellow-500"
                    : "bg-rose-500"
                  }`}
              >
                Days: {userPayInfo.RenewDays}
              </p>
            )}
            {userPayInfo && (
              <p
                className={`text-white py-[6px] px-[10px] md:px-[20px] rounded-[10px] mb-0 text-nowrap text-[14px] font-semibold  ${userPayInfo.BalanceDr - userPayInfo.BalanceCr > 20
                  ? "bg-green-500"
                  : userPayInfo.BalanceDr - userPayInfo.BalanceCr > 10
                    ? "bg-yellow-500"
                    : "bg-rose-500"
                  }`}
              >
                Quota: {userPayInfo.BalanceDr - userPayInfo.BalanceCr}
              </p>
            )}

            {smsBalanceError?.status !== 403 && (
            <button
              type="button"
              onClick={() => refetchSmsBalance()}
              disabled={smsBalanceLoading}
              title={smsBalanceTitle}
              className={`py-[6px] px-[10px] md:px-[20px] rounded-[10px] mb-0 text-[14px] text-white whitespace-nowrap flex items-center gap-2 font-bold disabled:opacity-70 ${smsBalanceError
                ? "bg-rose-500 hover:bg-rose-600"
                : smsBalance === null
                  ? "bg-green-500 hover:bg-green-600"
                  : smsBalance < 20
                    ? "bg-rose-500 hover:bg-rose-600"
                    : smsBalance < 50
                      ? "bg-yellow-500 hover:bg-yellow-600"
                      : "bg-green-500 hover:bg-green-600"
                }`}
            >
             
              {smsBalanceText !== null
                ? `SMS: ${smsBalanceText}`
                : translate("SMS Balance")}
            </button>
            )}

            <Button onClick={handleOpenModal} className="!rounded-[10px] !font-bold !text-[14px] !py-[7px]">
              {translate("Buy Now")}
            </Button>
            <TranslateButton />
            <DropdownNotification />
            <DropdownUser />
          </div>
        </div>

      </div>
    </header>
  );
};

Header.propTypes = {
  sidebarOpen: PropTypes.bool,
  setSidebarOpen: PropTypes.func,
};

export default Header;