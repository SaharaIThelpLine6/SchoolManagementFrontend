import { useMemo, useState } from 'react';
import { useGetHomeWorkQuery } from '../../features/student/studentQuerySlice';
import bnBijoy2Unicode from '../../utils/conveter';

/* =====================================================================
   ✅ বাড়ির কাজ দেখা (web) — বাংলা, সাথে "যে শিক্ষার্থীর পড়া হয়নি" তালিকা ও হিসাব
   হিসাব backend (studySummary) থেকে আসে, তাই web / teacher app একই সংখ্যা দেখায়
===================================================================== */

const bnNum = (n) => Number(n || 0).toLocaleString('bn-BD');

const toUnicode = (text) => {
  const t = text ? String(text) : '';
  if (!t) return t;
  try {
    return bnBijoy2Unicode(t);
  } catch {
    return t;
  }
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  });
};

const HomeWorkView = ({ id }) => {
  const { data, isLoading, isError } = useGetHomeWorkQuery(id, { skip: !id });
  const [search, setSearch] = useState('');

  const notDoneList = useMemo(
    () =>
      (Array.isArray(data?.notDoneStudentList) ? data.notDoneStudentList : []).map((s) => ({
        UserID: s.UserID,
        name: toUnicode(s.UserName) || '—',
        code: s.UserCode ? String(s.UserCode) : '',
      })),
    [data]
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notDoneList;
    return notDoneList.filter((s) => `${s.name} ${s.code}`.toLowerCase().includes(q));
  }, [notDoneList, search]);

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        <p className="mt-2 text-gray-600">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (isError || !data?.HWID) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">বাড়ির কাজ পাওয়া যায়নি</p>
      </div>
    );
  }

  const summary = data.studySummary || null;
  const total = summary ? Number(summary.totalStudents || 0) : null;
  const notDone = summary ? Number(summary.notDoneCount || 0) : notDoneList.length;
  const done = summary ? Number(summary.doneCount || 0) : null;
  const donePercent =
    total && total > 0 ? Math.round(((done || 0) / total) * 100) : null;

  return (
    <div className="p-4 md:p-6 space-y-5 font-SolaimanLipi">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">
          {data.Subject?.SubjectName || 'বিষয় নেই'}
        </h1>
        <p className="text-sm text-gray-500">
          শ্রেণি: {data.SubClass?.SubClass || '—'} &nbsp;|&nbsp; শিক্ষাবর্ষ:{' '}
          {data.Session?.SessionName || '—'}
        </p>
      </div>

      {/* বাড়ির কাজ / ক্লাস ওয়ার্ক */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">বাড়ির কাজ</div>
          <div className="text-gray-800 leading-relaxed whitespace-pre-line">
            {data.HomeWork || 'কোনো বাড়ির কাজ দেওয়া হয়নি'}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">ক্লাস ওয়ার্ক</div>
          <div className="text-gray-800 leading-relaxed whitespace-pre-line">
            {data.ClassWork || 'কোনো ক্লাস ওয়ার্ক দেওয়া হয়নি'}
          </div>
        </div>
      </div>

      {/* হিসাব */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center">
          <div className="text-[12px] text-gray-500">মোট শিক্ষার্থী</div>
          <div className="text-xl font-bold text-gray-800">
            {total === null ? '—' : bnNum(total)}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
          <div className="text-[12px] text-emerald-700">পড়া হয়েছে</div>
          <div className="text-xl font-bold text-emerald-700">
            {done === null ? '—' : bnNum(done)}
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-center">
          <div className="text-[12px] text-rose-700">পড়া হয়নি</div>
          <div className="text-xl font-bold text-rose-700">{bnNum(notDone)}</div>
        </div>
      </div>

      {donePercent !== null && (
        <div>
          <div className="flex justify-between text-[12px] text-gray-500 mb-1">
            <span>পড়া হয়েছে</span>
            <span>{bnNum(donePercent)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-rose-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${donePercent}%` }}
            />
          </div>
        </div>
      )}

      {/* যে শিক্ষার্থীর পড়া হয়নি */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-rose-50 to-orange-50 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-rose-500" />
            <span className="font-bold text-[15px] text-gray-800">যে শিক্ষার্থীর পড়া হয়নি</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[12px] font-semibold bg-rose-100 text-rose-700 border border-rose-200">
            {bnNum(notDoneList.length)} জন
          </span>
        </div>

        {notDoneList.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-emerald-600 font-medium">
            ✅ কারো নাম দেওয়া নেই — সবার পড়া হয়েছে
          </p>
        ) : (
          <div className="p-3 space-y-3">
            {notDoneList.length > 8 && (
              <input
                type="text"
                placeholder="নাম বা কোড দিয়ে খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-[38px] px-3 border border-stroke rounded-lg outline-none focus:border-rose-400"
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
              {filteredList.map((s, index) => (
                <div
                  key={s.UserID}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg border border-rose-100 bg-rose-50/60"
                >
                  <span className="w-8 h-8 shrink-0 rounded-full bg-rose-500 text-white flex items-center justify-center text-[13px] font-bold">
                    {bnNum(index + 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-rose-800">
                      {s.name}
                    </span>
                    {s.code && (
                      <span className="block text-[11px] text-gray-500">কোড: {s.code}</span>
                    )}
                  </span>
                </div>
              ))}
              {filteredList.length === 0 && (
                <p className="sm:col-span-2 p-3 text-center text-sm text-gray-400">কোনো শিক্ষার্থী মেলেনি</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* শিক্ষক */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <div className="text-sm text-gray-500 mb-1">শিক্ষক</div>
          <div className="font-medium text-gray-800">{data?.User?.UserName || '—'}</div>
        </div>
        <div className="text-sm text-gray-500">তৈরি: {formatDate(data.CreateAt)}</div>
      </div>
    </div>
  );
};

export default HomeWorkView;
