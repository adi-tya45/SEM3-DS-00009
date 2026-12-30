import { useEffect, useState } from 'react';
import { Activity, BookOpen, Coffee, Calendar, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function LiveCampus() {
  const [statuses, setStatuses] = useState([]);
  const [ongoingEvents, setOngoingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLive = async () => {
      try {
        const { data } = await api.get('/live');
        setStatuses(data.statuses || []);
        setOngoingEvents(data.ongoingEvents || []);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to load live campus data');
      } finally {
        setLoading(false);
      }
    };
    fetchLive();
  }, []);

  const getBarColor = (pct) => {
    if (pct >= 80) return 'bg-rose-500';
    if (pct >= 50) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
          <Activity className="w-6 h-6 text-indigo-400" />
          Live Campus
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Real-time occupancy across campus hotspots and upcoming events this week.
        </p>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Fetching live campus telemetry...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {statuses.map((s) => {
              const Icon = s.location === 'Library' ? BookOpen : Coffee;
              return (
                <div
                  key={s._id || s.location}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-zinc-100">{s.location}</h3>
                        <p className="text-xs text-zinc-500">
                          Updated {new Date(s.updatedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-zinc-100">{s.occupancyPercent}%</span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getBarColor(s.occupancyPercent)}`}
                      style={{ width: `${s.occupancyPercent}%` }}
                    />
                  </div>

                  <p className="text-xs text-zinc-400">
                    {s.occupancyPercent >= 80
                      ? 'Very crowded right now.'
                      : s.occupancyPercent >= 50
                      ? 'Moderate crowd.'
                      : 'Plenty of seats available.'}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-zinc-100">Happening This Week</h2>
            {ongoingEvents.length === 0 ? (
              <p className="text-sm text-zinc-500">No events scheduled for this week.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ongoingEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5"
                  >
                    <h3 className="font-medium text-zinc-100">{ev.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(ev.date).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {ev.venue}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
