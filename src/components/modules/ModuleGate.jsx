// মডিউল চালু না থাকলে পেজের বদলে "চালু নেই" বার্তা দেখায়। আসল আটকানো সার্ভারে (middleware/requireModule.js),
// এটি শুধু পরিষ্কার বার্তার জন্য।
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import SvgIcon from '../icons/SvgIcon';
import { useGetMyModulesQuery } from '../../features/modules/modulesSlice';

const ModuleGate = ({ moduleId, note, children }) => {
  const { data, isLoading, error } = useGetMyModulesQuery(undefined, { refetchOnMountOrArgChange: true });
  const module = data?.modules?.find((m) => Number(m.id) === Number(moduleId));

  if (isLoading) return <p className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</p>;
  // তালিকা আনা না গেলে পেজই দেখায় — সার্ভার নিজেই আটকাবে
  if (error || data?.activeIds?.includes(moduleId) || module?.active) return children;

  return (
    <div className="font-default mx-auto max-w-xl rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <SvgIcon name="FaLock" size={22} />
      </span>
      <h3 className="mt-4 font-SolaimanLipi text-[20px] font-bold text-slate-800">
        {module?.title || 'এই সুবিধাটি'} চালু নেই
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        {module?.allowed && !module.expired
          ? 'মডিউলটি বন্ধ করে রাখা আছে। মডিউল তালিকা থেকে চালু করুন।'
          : `${module?.expired ? 'মডিউলের মেয়াদ শেষ হয়ে গেছে। ' : ''}${
              module?.purchasable ? 'চালু করতে মডিউলটি ক্রয় করুন।' : 'চালু করতে কর্তৃপক্ষের সাথে যোগাযোগ করুন।'
            }`}
      </p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
      {/* লুকানো মডিউল তালিকায় নেই, তাই সেখানে পাঠানো হয় না */}
      {module && (
        <Link
          to="/dashboard/module-lists"
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-blue-600 px-5 text-[15px] font-semibold text-white hover:bg-blue-700"
        >
          মডিউল তালিকায় যান
        </Link>
      )}
    </div>
  );
};

ModuleGate.propTypes = {
  moduleId: PropTypes.number.isRequired,
  note: PropTypes.string,
  children: PropTypes.node,
};

export default ModuleGate;
