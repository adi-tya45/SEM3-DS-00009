import { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events/alerts');
      setAlerts(data.alerts || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResolve = async (id) => {
    try {
      await api.patch(`/events/alerts/${id}/resolve`);
      toast.success('Alert marked as resolved');
      fetchAlerts();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to resolve alert');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
          <ShieldAlert className="w-6 h-6 text-amber-400" />
          Flagged Activity Alerts
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Students who exceed 5 event registrations in 24 hours are automatically flagged for review.
        </p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No flagged student activity alerts.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {alerts.map((alert) => (
              <div
                key={alert._id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-zinc-100">
                      {alert.studentId?.name || 'Unknown Student'}
                    </h3>
                    <StatusBadge
                      status={alert.resolved ? 'resolved' : 'pending'}
                      label={alert.resolved ? 'Resolved' : 'Flagged'}
                    />
                  </div>
                  <p className="text-xs text-zinc-400">
                    {alert.studentId?.email} • Roll: {alert.studentId?.rollNo || 'N/A'}
                  </p>
                  <p className="text-sm text-amber-300/90 mt-1">{alert.reason}</p>
                  <p className="text-[11px] text-zinc-500">
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                {!alert.resolved && (
                  <button
                    onClick={() => handleResolve(alert._id)}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
