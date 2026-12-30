import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function IssueManager() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updates, setUpdates] = useState({});

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/issues');
      const list = data.issues || [];
      setIssues(list);
      const init = {};
      list.forEach((i) => {
        init[i._id] = { status: i.status, note: '' };
      });
      setUpdates(init);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleUpdate = async (id) => {
    const payload = updates[id];
    try {
      await api.patch(`/issues/${id}/status`, payload);
      toast.success('Issue status updated');
      fetchIssues();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update issue');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Issue Manager</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Review student-reported campus issues and publish status updates.
        </p>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Loading campus issues...
        </div>
      ) : issues.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No issues reported.
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <div
              key={issue._id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-indigo-400" />
                    <h3 className="font-semibold text-zinc-100">{issue.title}</h3>
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-xs">
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">
                    Reported by {issue.reportedBy?.name} ({issue.reportedBy?.rollNo || issue.reportedBy?.email}) •{' '}
                    {new Date(issue.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-zinc-300 mt-2">{issue.description}</p>
                </div>
                <StatusBadge status={issue.status} />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-zinc-800">
                <select
                  value={updates[issue._id]?.status || issue.status}
                  onChange={(e) =>
                    setUpdates({
                      ...updates,
                      [issue._id]: { ...updates[issue._id], status: e.target.value },
                    })
                  }
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>

                <input
                  type="text"
                  placeholder="Add resolution note..."
                  value={updates[issue._id]?.note || ''}
                  onChange={(e) =>
                    setUpdates({
                      ...updates,
                      [issue._id]: { ...updates[issue._id], note: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                />

                <button
                  onClick={() => handleUpdate(issue._id)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Update Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
