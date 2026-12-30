import { useEffect, useState } from 'react';
import { AlertCircle, Plus, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const CATEGORIES = ['Infrastructure', 'Academics', 'Hostel', 'IT/WiFi', 'Other'];

export default function CampusIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', category: 'Infrastructure', description: '' });

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/issues');
      setIssues(data.issues || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/issues', form);
      toast.success('Issue reported');
      setForm({ title: '', category: 'Infrastructure', description: '' });
      fetchIssues();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit issue');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Campus Issues</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Report campus problems and track resolution progress in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" />
            Report an Issue
          </h2>

          <input
            type="text"
            required
            placeholder="Issue Title (e.g. Lab 3 WiFi Down)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />

          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <textarea
            rows={4}
            required
            placeholder="Describe the issue and exact location..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
          >
            Submit Issue
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-400">
              Loading your issues...
            </div>
          ) : issues.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-500">
              You haven&apos;t reported any issues yet.
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue._id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-semibold text-zinc-100">{issue.title}</h3>
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-xs">
                        {issue.category}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-400 mt-1">{issue.description}</p>
                  </div>
                  <StatusBadge status={issue.status} />
                </div>

                {issue.history?.length > 0 && (
                  <div className="pt-3 border-t border-zinc-800 space-y-2">
                    <p className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Status History
                    </p>
                    <div className="space-y-1.5">
                      {issue.history.map((h, idx) => (
                        <div
                          key={idx}
                          className="text-xs text-zinc-400 flex items-center justify-between bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800/80"
                        >
                          <span>
                            <span className="text-zinc-200 font-medium capitalize">{h.status}</span>
                            {h.note ? ` — ${h.note}` : ''}
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            {new Date(h.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
