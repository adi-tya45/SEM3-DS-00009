import { useEffect, useState } from 'react';
import { Award, Save, Calendar, Users, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function CampusPassport() {
  const [passport, setPassport] = useState(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPassport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/student/passport');
      setPassport(data);
      setSkillsInput((data.profile?.skills || []).join(', '));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load Campus Passport');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassport();
  }, []);

  const handleSaveSkills = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/student/profile', { skills: skillsInput });
      toast.success('Skills updated!');
      fetchPassport();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update skills');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
        Loading Campus Passport...
      </div>
    );
  }

  const profile = passport?.profile || {};

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-100">{profile.name}</h1>
            <p className="text-xs text-zinc-400">
              {profile.email} • Roll: {profile.rollNo || 'N/A'} • {profile.department}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(profile.badges?.length ? profile.badges : ['CampusOS Member']).map((b, idx) => (
            <span
              key={idx}
              className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30"
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      {/* Skills Editor */}
      <form
        onSubmit={handleSaveSkills}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3"
      >
        <h2 className="text-sm font-semibold text-zinc-100">Skills & Tech Stack</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="e.g. React, Node.js, Python, UI/UX"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Skills'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Registered Events */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Registered Events ({passport?.registeredEvents?.length || 0})
          </h2>
          {passport?.registeredEvents?.length === 0 ? (
            <p className="text-xs text-zinc-500">No events registered yet.</p>
          ) : (
            <div className="space-y-2">
              {passport.registeredEvents.map((r) => (
                <div
                  key={r._id}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-200 truncate">
                      {r.eventId?.title || 'Event'}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {r.eventId?.date ? new Date(r.eventId.date).toLocaleDateString() : ''}
                    </p>
                  </div>
                  <StatusBadge status={r.paymentStatus} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Joined Teams */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Joined Teams ({passport?.joinedTeams?.length || 0})
          </h2>
          {passport?.joinedTeams?.length === 0 ? (
            <p className="text-xs text-zinc-500">No teams joined yet.</p>
          ) : (
            <div className="space-y-2">
              {passport.joinedTeams.map((t) => (
                <div key={t._id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-xs font-medium text-zinc-200">{t.title}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Deadline: {new Date(t.deadline).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Work */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Completed Work
          </h2>
          <div className="space-y-2">
            {passport?.completedWork?.submissions?.map((s) => (
              <div
                key={s._id}
                className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between"
              >
                <span className="text-xs text-zinc-200 truncate">
                  {s.assignmentId?.title || 'Assignment'}
                </span>
                <span className="text-xs font-semibold text-emerald-400">
                  {s.marks !== null ? `${s.marks}/${s.assignmentId?.maxMarks}` : 'Submitted'}
                </span>
              </div>
            ))}
            {passport?.completedWork?.quizAttempts?.map((q) => (
              <div
                key={q._id}
                className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between"
              >
                <span className="text-xs text-zinc-200 truncate">{q.quizTitle || 'Quiz'}</span>
                <span className="text-xs font-semibold text-indigo-400">
                  {q.score}/{q.total}
                </span>
              </div>
            ))}
            {passport?.completedWork?.submissions?.length === 0 &&
              passport?.completedWork?.quizAttempts?.length === 0 && (
                <p className="text-xs text-zinc-500">No completed assignments or quizzes yet.</p>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
