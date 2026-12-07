// Admin: Parent / Teacher মোবাইল অ্যাপের version নিয়ন্ত্রণ (force update ও optional update)
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import { setPageName } from '../../features/auth/authSlice';
import { useGetAppVersionsQuery, useUpdateAppVersionMutation } from '../../features/Admin/appVersionSlice';

const APP_LABEL = { parent: 'Parent অ্যাপ', teacher: 'Teacher অ্যাপ' };
const errorText = (error, fallback) => error?.data?.error || error?.data?.message || fallback;

// Same rules as backend utils/appVersion.js (backend validates again on save)
const isValidVersion = (value) => /^\d+(\.\d+){0,3}$/.test(String(value || '').trim());
const compareVersions = (a, b) => {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
};

const VersionCard = ({ config }) => {
  const [updateAppVersion, { isLoading }] = useUpdateAppVersionMutation();
  const [form, setForm] = useState({
    MinimumVersion: config.MinimumVersion,
    LatestVersion: config.LatestVersion,
    StoreUrl: config.StoreUrl,
    UpdateMessage: config.UpdateMessage || '',
    IsActive: Boolean(config.IsActive),
  });

  const setField = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  // শুধু "নতুন version publish হয়েছে" এর shortcut: একই version দুই ঘরে বসায়
  const handleForceShortcut = () => setForm((f) => ({ ...f, MinimumVersion: f.LatestVersion }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const minimum = form.MinimumVersion.trim();
    const latest = form.LatestVersion.trim();

    if (!isValidVersion(minimum) || !isValidVersion(latest)) {
      Swal.fire({ icon: 'warning', title: 'Version এর format ঠিক নেই', text: 'যেমন: 1.0.13' });
      return;
    }
    if (compareVersions(minimum, latest) > 0) {
      Swal.fire({ icon: 'warning', title: 'Minimum version, Latest version এর চেয়ে বড় হতে পারবে না' });
      return;
    }

    // Minimum বাড়ালে পুরনো user রা block হবে, তাই আলাদা করে নিশ্চিত করা হয়
    const raisingMinimum = compareVersions(minimum, config.MinimumVersion) > 0;
    const confirmation = await Swal.fire({
      icon: raisingMinimum ? 'warning' : 'question',
      title: `${APP_LABEL[config.AppName] || config.AppName} আপডেট করবেন?`,
      html: raisingMinimum
        ? `<b>${minimum}</b> এর নিচের version এর সব user এর অ্যাপ বন্ধ হয়ে যাবে, আপডেট না করা পর্যন্ত চালাতে পারবে না।<br/><br/><span style="font-size:13px;color:#b45309">নিশ্চিত হোন যে এই version Play Store এ live হয়েছে।</span>`
        : `Minimum: <b>${minimum}</b> · Latest: <b>${latest}</b>`,
      showCancelButton: true,
      confirmButtonText: 'সেভ করুন',
      cancelButtonText: 'বাতিল',
    });
    if (!confirmation.isConfirmed) return;

    try {
      await updateAppVersion({
        ID: config.ID,
        MinimumVersion: minimum,
        LatestVersion: latest,
        StoreUrl: form.StoreUrl.trim(),
        UpdateMessage: form.UpdateMessage.trim(),
        IsActive: form.IsActive,
      }).unwrap();
      Swal.fire({ icon: 'success', title: 'Version আপডেট হয়েছে', timer: 1500, showConfirmButton: false });
    } catch (saveError) {
      Swal.fire({ icon: 'error', title: 'সেভ করা যায়নি', text: errorText(saveError, 'আবার চেষ্টা করুন।') });
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
        <div>
          <h3 className="text-base md:text-lg font-bold text-gray-800">{APP_LABEL[config.AppName] || config.AppName}</h3>
          <p className="text-xs text-gray-500">
            প্ল্যাটফর্ম: {config.Platform} · বর্তমান: Minimum <b>{config.MinimumVersion}</b> / Latest{' '}
            <b>{config.LatestVersion}</b>
          </p>
        </div>
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
            config.IsActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
          }`}
        >
          {config.IsActive ? 'চালু' : 'বন্ধ'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Input
              label="Latest Version (optional popup)"
              name={`latest-${config.ID}`}
              placeholder="1.0.13"
              value={form.LatestVersion}
              onChange={setField('LatestVersion')}
            />
          </div>
          <div>
            <Input
              label="Minimum Version (force update)"
              name={`minimum-${config.ID}`}
              placeholder="1.0.13"
              value={form.MinimumVersion}
              onChange={setField('MinimumVersion')}
            />
          </div>
        </div>

        <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
          <b>Latest</b> এর নিচের user রা "পরে" বাটনসহ popup পাবে। <b>Minimum</b> এর নিচের user দের অ্যাপ আপডেট না করা পর্যন্ত বন্ধ থাকবে।
          <button
            type="button"
            onClick={handleForceShortcut}
            className="ml-2 font-semibold text-indigo-700 underline"
          >
            সবাইকে আপডেট করতে বাধ্য করুন (Minimum = Latest)
          </button>
        </p>

        <div>
          <Input
            label="Store URL"
            name={`store-${config.ID}`}
            value={form.StoreUrl}
            onChange={setField('StoreUrl')}
          />
        </div>

        <div>
          <label htmlFor={`message-${config.ID}`} className="mb-1 block text-sm font-medium text-gray-700">
            User কে দেখানো message (ঐচ্ছিক)
          </label>
          <textarea
            id={`message-${config.ID}`}
            rows={2}
            maxLength={500}
            value={form.UpdateMessage}
            onChange={setField('UpdateMessage')}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.IsActive}
            onChange={(event) => setForm((f) => ({ ...f, IsActive: event.target.checked }))}
          />
          Version check চালু রাখুন (বন্ধ করলে কোনো popup বা block হবে না)
        </label>

        <Button type="submit" loading={isLoading} disabled={isLoading}>
          সেভ করুন
        </Button>
      </form>
    </section>
  );
};

VersionCard.propTypes = {
  config: PropTypes.shape({
    ID: PropTypes.number.isRequired,
    AppName: PropTypes.string.isRequired,
    Platform: PropTypes.string,
    MinimumVersion: PropTypes.string.isRequired,
    LatestVersion: PropTypes.string.isRequired,
    StoreUrl: PropTypes.string.isRequired,
    UpdateMessage: PropTypes.string,
    IsActive: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]),
  }).isRequired,
};

const AdminAppVersion = () => {
  const dispatch = useDispatch();
  const { data = [], isLoading, isError, error, refetch } = useGetAppVersionsQuery();

  useEffect(() => {
    dispatch(setPageName('অ্যাপ ভার্সন'));
  }, [dispatch]);

  return (
    <div className="font-default space-y-4 p-3 md:p-4">
      <div>
        <h2 className="text-lg md:text-xl font-bold text-gray-800">অ্যাপ ভার্সন</h2>
        <p className="text-sm text-gray-600">
          Play Store এ নতুন version publish হওয়ার পর এখানে version বসান। সেভ করার সাথে সাথে কার্যকর হবে।
        </p>
      </div>

      {isLoading && <p className="text-sm text-gray-500">লোড হচ্ছে...</p>}

      {!isLoading && isError && (
        <div role="alert" className="space-y-2">
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorText(error, 'তথ্য আনা যায়নি।')}
          </p>
          <Button type="button" onClick={refetch}>আবার চেষ্টা</Button>
        </div>
      )}

      {!isLoading && !isError && data.length === 0 && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          কোনো config পাওয়া যায়নি। master ডাটাবেসে AppVersions টেবিলের SQL চালানো হয়েছে কি না দেখুন।
        </p>
      )}

      {/* key includes UpdateAt: a card remounts with fresh values only after its own row changes,
          so unsaved edits in the other card are not wiped by the refetch */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        {data.map((config) => (
          <VersionCard key={`${config.ID}-${config.UpdateAt}`} config={config} />
        ))}
      </div>
    </div>
  );
};

export default AdminAppVersion;
