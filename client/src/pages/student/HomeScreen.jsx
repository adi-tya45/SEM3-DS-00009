import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Calendar, AlertCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function HomeScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const res = await api.get('/student/home');
        setData(res.data);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to load command center');
      } finally {
        setLoading(false);
      }
    };
    fetchHome();
  }, []);

  if (loading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
        Loading your CampusOS Command Center...
      </div>
    );
  }

  const cards = [
    {
      title: 'Pending Assignments',
      count: data?.pendingAssignments?.length || 0,
      icon: BookOpen,
      to: '/student/work',
      color: 'text-indigo-400',
    },
    {
      title: 'Active Quizzes',
      count: data?.upcomingQuizzes?.length || 0,
      icon: Clock,
      to: '/student/work',
      color: 'text-amber-400',
    },
    {
      title: 'Upcoming Events',
      count: data?.upcomingEvents?.length || 0,
      icon: Calendar,
      to: '/student/events',
      color: 'text-emerald-400',
    },
    {
      title: 'Open Issues',
      count: data?.activeIssues?.length || 0,
      icon: AlertCircle,
      to: '/student/issues',
      color: 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Home Command Center</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Your live academic deadlines, quizzes, events, and campus tickets in one view.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              to={c.to}
              className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${c.color}`} />
                <ArrowRight className="w-4 h-4 text-zinc-600" />
              </div>
              <p className="text-2xl font-bold text-zinc-100 mt-3">{c.count}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{c.title}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100">Pending Assignments</h2>
            <Link to="/student/work" className="text-xs text-indigo-400 hover:text-indigo-300">
              View all
            </Link>
          </div>
          {data?.pendingAssignments?.length === 0 ? (
            <p className="text-xs text-zinc-500">All caught up! No pending assignments.</p>
          ) : (
            <div className="space-y-2">
              {data.pendingAssignments.slice(0, 4).map((a) => (
                <div
                  key={a._id}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-zinc-200">{a.title}</p>
                    <p className="text-[11px] text-zinc-500">{a.subject}</p>
                  </div>
                  <span className="text-[11px] text-amber-400">
                    Due {new Date(a.deadline).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100">Active Issues</h2>
            <Link to="/student/issues" className="text-xs text-indigo-400 hover:text-indigo-300">
              View all
            </Link>
          </div>
          {data?.activeIssues?.length === 0 ? (
            <p className="text-xs text-zinc-500">No open campus issues.</p>
          ) : (
            <div className="space-y-2">
              {data.activeIssues.slice(0, 4).map((issue) => (
                <div
                  key={issue._id}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-zinc-200">{issue.title}</p>
                    <p className="text-[11px] text-zinc-500">{issue.category}</p>
                  </div>
                  <StatusBadge status={issue.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
