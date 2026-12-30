import { useEffect, useState } from 'react';
import { Users, Plus, Clock, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function OpportunityEngine() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    maxTeamSize: 4,
    deadline: '',
  });

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/opportunities');
      setOpportunities(data.opportunities || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/opportunities', form);
      toast.success('Team listing created!');
      setForm({ title: '', description: '', requiredSkills: '', maxTeamSize: 4, deadline: '' });
      setShowForm(false);
      fetchOpportunities();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create listing');
    }
  };

  const handleJoin = async (id) => {
    try {
      await api.post(`/opportunities/${id}/join`);
      toast.success('Joined team!');
      fetchOpportunities();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not join team');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Opportunity Engine</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Find hackathon teammates and competitions sorted by closest deadline.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Cancel' : 'Create Team Listing'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Project / Team Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
            />
            <input
              type="text"
              placeholder="Skills (comma-separated: React, Python)"
              value={form.requiredSkills}
              onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={2}
                max={10}
                value={form.maxTeamSize}
                onChange={(e) => setForm({ ...form, maxTeamSize: e.target.value })}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
            </div>
          </div>
          <textarea
            rows={2}
            placeholder="Describe what you're building and who you need..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
          >
            Publish Listing
          </button>
        </form>
      )}

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Loading opportunities...
        </div>
      ) : opportunities.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No active team listings yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opportunities.map((opp) => {
            const isMember = opp.members?.some((m) => m._id === user?._id);
            const isFull = (opp.members?.length || 0) >= opp.maxTeamSize;

            return (
              <div
                key={opp._id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-lg text-zinc-100">{opp.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs bg-zinc-800 text-zinc-300 flex items-center gap-1 shrink-0">
                      <Users className="w-3 h-3" />
                      {opp.members?.length || 0} / {opp.maxTeamSize}
                    </span>
                  </div>

                  {opp.description && <p className="text-xs text-zinc-400">{opp.description}</p>}

                  {opp.requiredSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {opp.requiredSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 text-[11px]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Deadline: {new Date(opp.deadline).toLocaleDateString()}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-400 truncate">
                    Members: {opp.members?.map((m) => m.name).join(', ') || 'None yet'}
                  </span>

                  {isMember ? (
                    <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-medium shrink-0">
                      Joined
                    </span>
                  ) : (
                    <button
                      disabled={isFull}
                      onClick={() => handleJoin(opp._id)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isFull ? 'Team Full' : 'Join Team'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
