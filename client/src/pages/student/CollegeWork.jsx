import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Send, CheckCircle2, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function CollegeWork() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('assignments');
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputs, setInputs] = useState({});

  const fetchWork = async () => {
    setLoading(true);
    try {
      const [aRes, qRes] = await Promise.all([
        api.get('/work/assignments'),
        api.get('/work/quizzes'),
      ]);
      setAssignments(aRes.data.assignments || []);
      setQuizzes(qRes.data.quizzes || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load college work');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWork();
  }, []);

  const handleSubmitAssignment = async (id) => {
    const content = inputs[id];
    if (!content || !content.trim()) {
      return toast.error('Please enter your submission text or link');
    }
    try {
      await api.post(`/work/assignments/${id}/submit`, { content });
      toast.success('Assignment submitted!');
      fetchWork();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">College Work</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Submit assignments, check grades, and attempt timed quizzes.
          </p>
        </div>

        <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1">
          <button
            onClick={() => setTab('assignments')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'assignments' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Assignments ({assignments.length})
          </button>
          <button
            onClick={() => setTab('quizzes')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'quizzes' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Timed Quizzes ({quizzes.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          Loading academic work...
        </div>
      ) : tab === 'assignments' ? (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
              No assignments posted yet.
            </div>
          ) : (
            assignments.map((a) => {
              const sub = a.mySubmission;
              const isGraded = sub && sub.marks !== null;

              return (
                <div
                  key={a._id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-semibold text-zinc-100">{a.title}</h3>
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-xs">
                        {a.subject}
                      </span>
                    </div>

                    {isGraded ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        Graded: {sub.marks} / {a.maxMarks}
                      </span>
                    ) : sub ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Submitted
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        Pending
                      </span>
                    )}
                  </div>

                  {a.description && <p className="text-sm text-zinc-400">{a.description}</p>}
                  <p className="text-xs text-zinc-500">
                    Deadline: {new Date(a.deadline).toLocaleString()} • Max Marks: {a.maxMarks}
                  </p>

                  {sub && (
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1">
                      <p className="text-zinc-400">
                        <span className="text-zinc-200 font-medium">Your submission:</span>{' '}
                        {sub.content}
                      </p>
                      {sub.feedback && (
                        <p className="text-emerald-400">
                          <span className="font-medium">Faculty feedback:</span> {sub.feedback}
                        </p>
                      )}
                    </div>
                  )}

                  {!isGraded && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Paste GitHub/Drive link or answer text..."
                        value={inputs[a._id] ?? sub?.content ?? ''}
                        onChange={(e) => setInputs({ ...inputs, [a._id]: e.target.value })}
                        className="flex-1 px-3.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleSubmitAssignment(a._id)}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sub ? 'Update Submission' : 'Submit Work'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.length === 0 ? (
            <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
              No quizzes available right now.
            </div>
          ) : (
            quizzes.map((q) => {
              const now = new Date();
              const isActive =
                now >= new Date(q.activeFrom) && now <= new Date(q.activeUntil);
              const attempt = q.myAttempt;
              const isCompleted = Boolean(attempt?.submittedAt);

              return (
                <div
                  key={q._id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-zinc-100">{q.title}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {q.durationMinutes} mins
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      {q.subject} • {q.questions?.length || 0} Questions
                    </p>
                    <p className="text-xs text-zinc-500 mt-2">
                      Active until: {new Date(q.activeUntil).toLocaleString()}
                    </p>
                  </div>

                  {isCompleted ? (
                    <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold flex items-center justify-between">
                      <span>Completed</span>
                      <span>
                        Score: {attempt.score} / {q.questions?.length || 0}
                      </span>
                    </div>
                  ) : (
                    <button
                      disabled={!isActive}
                      onClick={() => navigate(`/student/work/quiz/${q._id}`)}
                      className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      {attempt ? 'Resume Quiz' : isActive ? 'Start Quiz' : 'Quiz Not Active'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
