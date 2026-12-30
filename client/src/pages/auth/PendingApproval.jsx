import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, RefreshCw, LogOut, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../components/ProtectedRoute';

export default function PendingApproval() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.status === 'approved') {
      navigate(getRoleHomePath(user));
    }
  }, [user, navigate]);

  const handleCheck = async () => {
    const updated = await refreshUser();
    if (updated?.status === 'approved') {
      toast.success('Your account has been approved!');
      navigate(getRoleHomePath(updated));
    } else if (updated?.status === 'rejected') {
      toast.error('Your faculty request was rejected or revoked.');
    } else {
      toast('Still pending Super Admin approval.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isRejected = user?.status === 'rejected';

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
        <div
          className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-5 ${
            isRejected
              ? 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
              : 'bg-amber-500/15 border border-amber-500/30 text-amber-400'
          }`}
        >
          {isRejected ? <XCircle className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
        </div>

        <h1 className="text-xl font-bold text-zinc-100 mb-2">
          {isRejected ? 'Access Rejected / Revoked' : 'Approval Pending'}
        </h1>

        <p className="text-sm text-zinc-400 mb-6">
          {isRejected
            ? 'Your Faculty account access has been rejected or revoked by the Super Admin. Please contact administration.'
            : `Hi ${user?.name || 'Faculty'}, your account is awaiting verification by the CampusOS Super Admin.`}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleCheck}
            className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Check Status
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
