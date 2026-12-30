import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Calendar, AlertCircle, ShieldAlert, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function FacultyDashboard() {
  const [stats, setStats] = useState({
    assignments: 0,
    events: 0,
    openIssues: 0,
    unresolvedAlerts: 0,
  });
  const [liveStatuses, setLiveStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [aRes, eRes, iRes, alRes, lRes] = await Promise.all([
        api.get('/work/assignments'),
        api.get('/events'),
        api.get('/issues'),
        api.get('/events/alerts'),
        api.get('/live'),
      ]);

      setStats({
        assignments: aRes.data.assignments?.length || 0,
        events: eRes.data.events?.length || 0,
        openIssues: (iRes.data.issues || []).filter((i) => i.status !== 'resolved').length,
        unresolvedAlerts: (alRes.data.alerts || []).filter((a) => !a.resolved).length,
      });
      setLiveStatuses(lRes.data.statuses || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load faculty overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateOccupancy = async (location, occupancyPercent) => {
    try {
      await api.patch(`/live/${location}`, { occupancyPercent: Number(occupancyPercent) });
      toast.success(`${location} occupancy updated to ${occupancyPercent}%`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update occupancy');
    }
  };

  const cards = [
    {
      title: 'Work Manager',
      value: `${stats.assignments} Assignments`,
      to: '/faculty/work',
      icon: ClipboardList,
      color: 'text-indigo-400',
    },
    {
      title: 'Event Manager',
      value: `${stats.events} Events`,
      to: '/faculty/events',
      icon: Calendar,
      color: 'text-emerald-400',
    },
    {
      title: 'Issue Manager',
      value: `${stats.openIssues} Open Issues`,
      to: '/faculty/issues',
      icon: AlertCircle,
      color: 'text-amber-400',
    },
    {
      title: 'Flagged Alerts',
      value: `${stats.unresolvedAlerts} Unresolved`,
      to: '/faculty/alerts',
      icon: ShieldAlert,
      color: 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Faculty Command Center</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage academic work, events, campus issues, and live occupancy.
        </p>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Loading faculty dashboard...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.title}
                  to={c.to}
                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition-colors"
                >
                  <Icon className={`w-5 h-5 ${c.color}`} />
                  <p className="text-lg font-bold text-zinc-100 mt-3">{c.value}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{c.title}</p>
                </Link>
              );
            })}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              Update Live Campus Occupancy
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveStatuses.map((s) => (
                <div
                  key={s.location}
                  className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-zinc-200">{s.location}</span>
                    <span className="text-sm font-bold text-indigo-400">{s.occupancyPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    defaultValue={s.occupancyPercent}
                    onMouseUp={(e) => updateOccupancy(s.location, e.target.value)}
                    onTouchEnd={(e) => updateOccupancy(s.location, e.target.value)}
                    className="w-full accent-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
