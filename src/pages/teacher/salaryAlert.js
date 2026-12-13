// salaryAlert.js — শিক্ষক বেতন অংশের জন্য সুন্দর SweetAlert2 (উইন্ডোজের alert / confirm এর বদলে)
// ব্যবহার:
//   import { salaryAlert } from './salaryAlert';
//   salaryAlert.error('সংরক্ষণ করতে সমস্যা হয়েছে');
//   salaryAlert.success('সেভ হয়েছে');
//   if (!(await salaryAlert.confirm({ title: 'নিশ্চিত?', text: '১২ টি মাস সেভ হবে' }))) return;
import Swal from 'sweetalert2';

// একই ডিজাইন সব জায়গায় — Tailwind ক্লাস দিয়ে বোতাম (buttonsStyling বন্ধ)
const base = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true, // "বাতিল" বামে, মূল বোতাম ডানে
  focusConfirm: true,
  customClass: {
    popup: 'rounded-2xl shadow-2xl px-2 pb-2',
    title: 'text-lg font-bold text-slate-800',
    htmlContainer: 'text-sm text-slate-600 leading-relaxed',
    actions: 'gap-2 mt-2',
    confirmButton:
      'inline-flex items-center justify-center min-w-[96px] px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 focus:outline-none focus:ring-4 focus:ring-indigo-200',
    cancelButton:
      'inline-flex items-center justify-center min-w-[96px] px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200',
  },
});

// কোণায় ছোট টোস্ট — সফল বার্তার জন্য (কাজে বাধা দেয় না)
const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
  customClass: { popup: 'rounded-xl shadow-lg', title: 'text-sm font-semibold text-slate-800' },
  didOpen: (el) => {
    el.addEventListener('mouseenter', Swal.stopTimer);
    el.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

// লেখার ভেতরের "\n" লাইন ভাঙবে, আর HTML নিরাপদে escape হবে (সার্ভারের error বার্তাও আসে)
const escapeHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const toHtml = (s) => escapeHtml(s).replace(/\n/g, '<br/>');

export const salaryAlert = {
  /** সমস্যা / ব্যর্থ */
  error: (text, title = 'দুঃখিত!') =>
    base.fire({ icon: 'error', title, html: toHtml(text), confirmButtonText: 'ঠিক আছে' }),

  /** কিছু বাকি / সিলেক্ট করা হয়নি */
  warning: (text, title = 'লক্ষ্য করুন') =>
    base.fire({ icon: 'warning', title, html: toHtml(text), confirmButtonText: 'ঠিক আছে' }),

  /** বড় সফল বার্তা (ডায়ালগ) */
  success: (text, title = 'সফল হয়েছে') =>
    base.fire({ icon: 'success', title, html: toHtml(text), confirmButtonText: 'ঠিক আছে', timer: 2500, timerProgressBar: true }),

  /** ছোট সফল টোস্ট (উপরে ডান কোণায়) */
  toast: (text, icon = 'success') => toast.fire({ icon, title: text }),

  /**
   * নিশ্চিতকরণ — true / false রিটার্ন করে (window.confirm এর মতো, কিন্তু async)
   * danger: true দিলে লাল বোতাম (মুছে ফেলা / পরিবর্তন হারানো)
   */
  confirm: async ({ title = 'আপনি কি নিশ্চিত?', text = '', confirmText = 'হ্যাঁ, নিশ্চিত', cancelText = 'বাতিল', icon = 'question', danger = false } = {}) => {
    const res = await base.fire({
      icon,
      title,
      html: toHtml(text),
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      ...(danger
        ? {
            customClass: {
              popup: 'rounded-2xl shadow-2xl px-2 pb-2',
              title: 'text-lg font-bold text-slate-800',
              htmlContainer: 'text-sm text-slate-600 leading-relaxed',
              actions: 'gap-2 mt-2',
              confirmButton:
                'inline-flex items-center justify-center min-w-[96px] px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-200',
              cancelButton:
                'inline-flex items-center justify-center min-w-[96px] px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200',
            },
          }
        : {}),
    });
    return res.isConfirmed;
  },
};

export default salaryAlert;
