import { useCallback, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import DefaultInput from '../../components/Forms/DefaultInput';
import DefaultSelect from '../../components/Forms/DefaultSelect';
import SvgIcon from '../../components/icons/SvgIcon';

import {
  useGetStudentBySearchQuery,
  useGetStudentExamResultQuery,
  usePostStudentsTransferCertificateMutation,
  useUpdateStudentsTransferCertificateMutation,
} from '../../features/student/studentQuerySlice';
import { setFilteredStudent } from '../../features/student/studentSlice';
import bnBijoy2Unicode from '../../utils/conveter';
import { showModal } from '../../utils/ModalControlar';
import useTranslate from '../../utils/Translate';

import { formatDate, getStudentPhoto, toEnDigit } from '../../Data/certificateConfig';

const API_URL = import.meta.env.VITE_SERVER_URL;
const REQUIRED = 'This Field is required';

const bn = (s) => {
  if (!s) return '';
  try {
    return bnBijoy2Unicode(String(s)) || String(s);
  } catch {
    return String(s);
  }
};

/** শিক্ষার্থীর ঠিকানা — গ্রাম, ডাক, থানা, জেলা (যা আছে শুধু সেগুলো) */
const buildAddress = (u = {}) =>
  [
    u.permanentVill && `গ্রাম: ${bn(u.permanentVill)}`,
    u.permanentPost && `ডাক: ${bn(u.permanentPost)}`,
    u.permanentPoliceStation?.PoliceStationName && `থানা: ${bn(u.permanentPoliceStation.PoliceStationName)}`,
    u.permanentPoliceStation?.District?.DistrictName && `জেলা: ${bn(u.permanentPoliceStation.District.DistrictName)}`,
  ]
    .filter(Boolean)
    .join(', ');

/** সার্চের ফল থেকে ঠিক কোডের শিক্ষার্থীটাই — না মিললে প্রথমটা */
const pickStudent = (list, code) => {
  const arr = Array.isArray(list) ? list : [];
  return (
    arr.find((s) => String(s?.User?.UserCode ?? s?.StudentCode ?? '') === String(code)) || arr[0] || null
  );
};

/**
 * নতুন সার্টিফিকেট তৈরি ও সম্পাদনা — একই ফর্ম।
 *   mode = 'create' → কোড/নাম লিখে বা ফিল্টার দিয়ে শিক্ষার্থী বাছাই
 *   mode = 'edit'   → শিক্ষার্থী বদলায় না, শুধু একাডেমিক তথ্য
 *
 * API তে আগের মতোই যায়: UserID, SessionID, ExamID, ClassIDTo, TotalMark, DivisionName
 */
const CertificateForm = ({ open, mode = 'create', cert = null, lookups, onClose, onSaved }) => {
  const dispatch = useDispatch();
  const translate = useTranslate();
  const methods = useForm();
  const { reset, handleSubmit, watch, setValue, getValues } = methods;
  const editing = mode === 'edit' && cert;

  const { filteredStudent } = useSelector((state) => state.student);

  const [postCertificate, { isLoading: isPosting }] = usePostStudentsTransferCertificateMutation();
  const [updateCertificate, { isLoading: isUpdating }] = useUpdateStudentsTransferCertificateMutation();
  const busy = isPosting || isUpdating;

  const [student, setStudent] = useState(null);
  const [term, setTerm] = useState('');
  const [debounced, setDebounced] = useState('');
  const [typing, setTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  // ফলাফল থেকে শেষবার যে মান অটো বসেছিল — হাতে লেখা মান চিনতে
  const autoRef = useRef({ total: '', division: '' });

  // টাইপ থামার ২৫০ms পরে সার্চ — প্রতি অক্ষরে API ডাকে না
  useEffect(() => {
    const id = setTimeout(() => setDebounced(term.trim()), 250);
    return () => clearTimeout(id);
  }, [term]);

  // সম্পাদনায় শুরুতেই কোড দিয়ে শিক্ষার্থীর পূর্ণ তথ্য (ঠিকানা, জন্ম তারিখ, ছবি)
  const editCode = editing ? String(cert?.User?.UserCode ?? '') : '';
  const searchTerm = editing ? editCode : debounced;

  const { data: searchData, isFetching: searching } = useGetStudentBySearchQuery(
    { search: searchTerm, ClassID: null, SessionID: null },
    { skip: !open || !searchTerm || (!editing && !typing), refetchOnFocus: false }
  );

  const suggestions = Array.isArray(searchData) ? searchData : [];

  useEffect(() => {
    if (!editing && typing) setShowSuggestions(Boolean(debounced && suggestions.length));
  }, [editing, typing, debounced, suggestions.length]);

  // খোলার সময় ফর্ম খালি/পূর্ণ করা
  useEffect(() => {
    if (!open) return;
    autoRef.current = { total: '', division: '' };
    setTyping(false);
    setShowSuggestions(false);
    if (editing) {
      setTerm(editCode);
      reset({
        SessionID: cert.SessionID ?? '',
        ClassID: cert.ClassIDTo ?? '',
        ExamID: cert.ExamID ?? '',
        totalMarks: cert.TotalMark ?? '',
        division: cert.DivisionName ?? '',
      });
      setStudent({ User: cert.User, UserID: cert.UserID });
    } else {
      setTerm('');
      setStudent(null);
      reset({ SessionID: '', ClassID: '', ExamID: '', totalMarks: '', division: '' });
    }
  }, [open, editing, cert, editCode, reset]);

  // সম্পাদনায় সার্চের ফল এলে পূর্ণ তথ্য বসাই
  useEffect(() => {
    if (!editing || searching) return;
    const hit = pickStudent(searchData, editCode);
    // একই শিক্ষার্থী আগেই বসানো থাকলে আর setState নয় (অযথা রেন্ডার এড়াতে)
    if (hit) setStudent((prev) => (prev?.__from === hit ? prev : { ...hit, UserID: prev?.UserID ?? hit.UserID, __from: hit }));
  }, [editing, searching, searchData, editCode]);

  // ফিল্টার পপআপ থেকে শিক্ষার্থী এলে
  useEffect(() => {
    if (!open || editing || !filteredStudent) return;
    setStudent(filteredStudent);
    setTerm(String(filteredStudent?.User?.UserCode ?? ''));
    setTyping(false);
    setShowSuggestions(false);
  }, [open, editing, filteredStudent]);

  const choose = (item) => {
    dispatch(setFilteredStudent(item));
    setStudent(item);
    setTerm(String(item?.User?.UserCode ?? ''));
    setTyping(false);
    setShowSuggestions(false);
  };

  const openFilter = useCallback(() => {
    dispatch(setFilteredStudent(null));
    setShowSuggestions(false);
    showModal('Filter Student', 'STUDENT_FILTER');
  }, [dispatch]);

  const close = () => {
    dispatch(setFilteredStudent(null));
    onClose?.();
  };

  const u = student?.User || {};
  const photo = getStudentPhoto(student, API_URL);
  const userId = student?.UserID ?? u?.UserID ?? cert?.UserID;

  /* ---- পরীক্ষার ফলাফল থেকে মোট নম্বর ও বিভাগ অটো বসানো
     শিক্ষার্থী + শিক্ষাবর্ষ + পরীক্ষা (+ জামাত) বাছলেই আনে। হাতে লেখা মান
     মুছে দেয় না — ঘর ফাঁকা থাকলে বা আগের অটো মানটাই থাকলে তবেই বসায়। */
  const examId = watch('ExamID');
  const classId = watch('ClassID');
  const resultArgs = {
    UserCode: u.UserCode,
    SessionID: watch('SessionID'),
    ClassID: classId || undefined,
    ExamID: examId,
  };
  const { currentData: examResult, error: examResultError, isFetching: examResultLoading } =
    useGetStudentExamResultQuery(resultArgs, {
      skip: !open || !u.UserCode || !resultArgs.SessionID || !examId,
      refetchOnFocus: false,
    });

  useEffect(() => {
    const d = examResult?.data;
    if (!d) return;
    const total = d.TotalMark !== null && d.TotalMark !== undefined ? String(d.TotalMark) : '';
    const division = d.DivisionName || '';
    // একই মান আগেই বসানো হলে কিছু করি না
    if (total === autoRef.current.total && division === autoRef.current.division) return;
    const cur = getValues();
    const free = (v, last) => !String(v ?? '').trim() || String(v) === last;
    if (total && free(cur.totalMarks, autoRef.current.total)) setValue('totalMarks', total);
    if (division && free(cur.division, autoRef.current.division)) setValue('division', division);
    autoRef.current = { total, division };
  }, [examResult, getValues, setValue]);

  // watch() রেন্ডারেই নতুন মান দেয়, তাই memo ছাড়াই
  const sessionId = watch('SessionID');
  const sessionHit = (lookups?.sessions || []).find((s) => String(s.SessionID) === String(sessionId));
  const sessionName = sessionHit ? bn(sessionHit.SessionName) : '';

  const onSubmit = async (data) => {
    if (!userId) {
      Swal.fire('ত্রুটি', 'আগে শিক্ষার্থী নির্বাচন করুন', 'warning');
      return;
    }
    const body = {
      UserID: userId,
      SessionID: data.SessionID,
      ExamID: data.ExamID,
      ClassIDTo: data.ClassID,
      // বাংলা অঙ্কে লিখলেও ইংরেজি অঙ্কে যায়
      TotalMark: toEnDigit(data.totalMarks).replace(/[^\d.]/g, '') || 0,
      DivisionName: String(data.division || '').trim(),
    };
    try {
      if (editing) await updateCertificate({ id: cert.CFID, body }).unwrap();
      else await postCertificate(body).unwrap();
      Swal.fire({
        icon: 'success',
        title: 'সফল',
        text: editing ? 'সার্টিফিকেট আপডেট হয়েছে' : 'সার্টিফিকেট তৈরি হয়েছে',
        timer: 1600,
        showConfirmButton: false,
      });
      dispatch(setFilteredStudent(null));
      onSaved?.();
      onClose?.();
    } catch (err) {
      Swal.fire('ত্রুটি', err?.data?.error || err?.data?.message || 'কোনো একটি সমস্যা হয়েছে', 'error');
    }
  };

  if (!open) return null;

  const info = [
    [translate('Name'), bn(u.UserName)],
    [translate('Father Name'), bn(u.FatherName)],
    [translate('Mother Name'), bn(u.MotherName)],
    ['জন্ম তারিখ', formatDate(u.DateOfBirth, 'bn')],
    [translate('Address'), buildAddress(u)],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 hidden_in_print"
      onClick={() => !busy && close()}
    >
      <div
        className="my-6 w-full max-w-5xl overflow-hidden rounded-xl bg-white font-SolaimanLipi shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-cyan-50 px-6 py-4">
              <h3 className="text-[18px] font-bold text-gray-800">
                {editing ? translate('Certification update') : translate('Create new certificate')}
              </h3>
              <button
                type="button"
                className="text-[26px] leading-none text-gray-500 hover:text-gray-800"
                onClick={close}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-[260px_1fr] md:p-6">
              {/* ---------------- বাঁ: শিক্ষার্থী */}
              <div className="space-y-3">
                <div className="flex justify-center">
                  {photo ? (
                    <img src={photo} alt="" className="h-40 w-32 rounded-lg border border-gray-300 object-cover" />
                  ) : (
                    <div className="flex h-40 w-32 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-sm text-gray-400">
                      Photo
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="mb-1 block text-[13px] font-semibold text-gray-600">
                    {translate('Student Code')}:
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={term}
                      disabled={Boolean(editing)}
                      onChange={(e) => {
                        setTerm(e.target.value);
                        setTyping(true);
                      }}
                      placeholder="কোড বা নাম লিখুন"
                      className="h-[38px] w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-[14px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:text-gray-500"
                    />
                    {editing ? null : (
                      <button type="button" onClick={openFilter} className="shrink-0" title="Filter">
                        <SvgIcon name="TbFilterPlus" size={30} />
                      </button>
                    )}
                  </div>
                  {searching && !editing ? (
                    <p className="mt-1 text-[12px] text-gray-400">খোঁজা হচ্ছে...</p>
                  ) : null}
                  {showSuggestions ? (
                    <div className="absolute z-30 mt-1 max-h-[240px] w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
                      {suggestions.map((item, i) => (
                        <button
                          type="button"
                          key={item?.AdmissionID ?? i}
                          className="block w-full border-b border-gray-100 px-3 py-2 text-start text-[13px] hover:bg-indigo-50"
                          onClick={() => choose(item)}
                        >
                          <span className="font-semibold">{item?.User?.UserCode}</span> — {bn(item?.User?.UserName)}
                          <span className="text-gray-500"> · {bn(item?.Class?.ClassName)}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-gray-50/60 text-[13px]">
                  {info.map(([k, v]) => (
                    <div key={k} className="flex gap-2 px-3 py-2">
                      <span className="w-[86px] shrink-0 font-semibold text-gray-500">{k}</span>
                      <span className="min-w-0 break-words text-gray-800">{v || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ---------------- ডান: একাডেমিক তথ্য */}
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DefaultSelect
                    label="শিক্ষাবর্ষ :"
                    options={lookups?.sessions ?? []}
                    valueField="SessionID"
                    nameField="SessionName"
                    registerKey="SessionID"
                    require={REQUIRED}
                  />
                  <DefaultSelect
                    label="জামাত :"
                    options={lookups?.classes ?? []}
                    valueField="ClassID"
                    nameField="ClassName"
                    registerKey="ClassID"
                    require={REQUIRED}
                  />
                  <DefaultSelect
                    label="পরীক্ষা :"
                    options={lookups?.exams ?? []}
                    valueField="ExamID"
                    nameField="ExamName"
                    registerKey="ExamID"
                    unicode={true}
                    require={REQUIRED}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <DefaultInput label="মোট নম্বর :" type="text" registerKey="totalMarks" />
                    <DefaultInput label="বিভাগ :" type="text" registerKey="division" />
                  </div>
                </div>

                {/* ফলাফল খোঁজার অবস্থা */}
                {u.UserCode && watch('SessionID') && examId ? (
                  <p
                    className={`rounded-lg px-3 py-2 text-[13px] font-medium ${examResultLoading
                      ? 'bg-gray-50 text-gray-500'
                      : examResult?.data
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                      }`}
                  >
                    {examResultLoading
                      ? 'ফলাফল খোঁজা হচ্ছে...'
                      : examResult?.data
                        ? `✓ ফলাফল থেকে বসানো হয়েছে — মোট ${bn(String(examResult.data.TotalMark))}${examResult.data.DivisionName ? `, বিভাগ: ${bn(examResult.data.DivisionName)}` : ''
                        }${examResult.data.position ? `, স্থান: ${bn(String(examResult.data.position))}` : ''}`
                        : examResultError?.data?.message || 'এই পরীক্ষায় ফলাফল পাওয়া যায়নি — নম্বর ও বিভাগ হাতে লিখুন'}
                  </p>
                ) : null}

                {/* বাক্যের প্রিভিউ — যা সার্টিফিকেটে বসবে */}
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 text-[14px] leading-8 text-gray-700">
                  ভর্তি রেজিস্ট্রি অনুযায়ী তার কোড নং{' '}
                  <b>{u.UserCode ? bn(String(u.UserCode)) : '……'}</b> এবং জন্ম তারিখ{' '}
                  <b>{formatDate(u.DateOfBirth, 'bn') || '……'}</b>। সে অত্র প্রতিষ্ঠানে{' '}
                  <b>{sessionName || '……'}</b> শিক্ষাবর্ষে অধ্যয়ন করেছে এবং মোট{' '}
                  <b>{watch('totalMarks') || '……'}</b> নম্বর পেয়ে <b>{watch('division') || '……'}</b> বিভাগে
                  উত্তীর্ণ হয়েছে।
                </div>

                <p className="text-[12px] text-gray-500">
                  সার্টিফিকেটের পুরো লেখা, ধরণ (প্রত্যয়নপত্র/ছাড়পত্র/প্রশংসাপত্র) ও ডিজাইন "টেমপ্লেট ও ডাটা সেটিং" থেকে বদলানো যায়।
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
              <button
                type="button"
                disabled={busy}
                onClick={close}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-[14px] text-gray-700 hover:bg-gray-100 disabled:opacity-60"
              >
                ← {translate('Back')}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-indigo-600 px-6 py-2 text-[14px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {busy ? 'লোড হচ্ছে...' : editing ? translate('Update') : translate('Save')}
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};

export default CertificateForm;