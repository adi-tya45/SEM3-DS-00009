import { useEffect, useState, useCallback } from 'react';
import { Check, X, Ban, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const TABS = ['pending', 'approved', 'rejected'];

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState('pending');
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchFaculty = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/superadmin/faculty?status=${activeTab}`);
      setFaculty(data.faculty || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load faculty list');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchFaculty();
  }, [fetchFaculty]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.patch(`/superadmin/faculty/${id}/status`, { status });
      toast.success(`Faculty ${status === 'approved' ? 'approved' : 'rejected'}`);
      fetchFaculty();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
            Faculty Access Control
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Approve, reject, or revoke Faculty accounts across CampusOS.
          </p>
        </div>

        <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading faculty records...</div>
        ) : faculty.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No {activeTab} faculty accounts found.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {faculty.map((member) => (
              <div
                key={member._id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-800/30 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-zinc-100">{member.name}</h3>
                    <StatusBadge status={member.status} />
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {member.email} • Department: {member.department || 'CSE-DS'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {activeTab !== 'approved' && (
                    <button
                      disabled={updatingId === member._id}
                      onClick={() => handleStatusChange(member._id, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}

                  {activeTab === 'pending' && (
                    <button
                      disabled={updatingId === member._id}
                      onClick={() => handleStatusChange(member._id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}

                  {activeTab === 'approved' && (
                    <button
                      disabled={updatingId === member._id}
                      onClick={() => handleStatusChange(member._id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 disabled:opacity-50 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Revoke Access
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
