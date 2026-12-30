import { useEffect, useState } from 'react';
import { Plus, FileText, Clock, Users, CheckCircle2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function WorkManager() {
  const [tab, setTab] = useState('assignments');
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assignment form
  const [aForm, setAForm] = useState({
    title: '',
    subject: '',
    deadline: '',
    maxMarks: 100,
    description: '',
  });

  // Submissions viewer
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [grades, setGrades] = useState({});

  // Quiz form
  const [qForm, setQForm] = useState({
    title: '',
    subject: '',
    durationMinutes: 15,
    activeFrom: '',
    activeUntil: '',
  });
  const [questions, setQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aRes, qRes] = await Promise.all([
        api.get('/work/assignments'),
        api.get('/work/quizzes'),
      ]);
      setAssignments(aRes.data.assignments || []);
      setQuizzes(qRes.data.quizzes || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load academic work');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/work/assignments', aForm);
      toast.success('Assignment published');
      setAForm({ title: '', subject: '', deadline: '', maxMarks: 100, description: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create assignment');
    }
  };

  const openSubmissions = async (assignment) => {
    setSelectedAssignment(assignment);
    try {
      const { data } = await api.get(`/work/assignments/${assignment._id}/submissions`);
      const subs = data.submissions || [];
      setSubmissions(subs);
      const initial = {};
      subs.forEach((s) => {
        initial[s._id] = {
          marks: s.marks ?? '',
          feedback: s.feedback || '',
        };
      });
      setGrades(initial);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load submissions');
    }
  };

  const handleGrade = async (subId) => {
    const g = grades[subId];
    if (g?.marks === '' || g?.marks === undefined) {
      return toast.error('Enter marks first');
    }
    try {
      await api.patch(`/work/submissions/${subId}/grade`, {
        marks: Number(g.marks),
        feedback: g.feedback,
      });
      toast.success('Grade published');
      openSubmissions(selectedAssignment);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to grade');
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctIndex: 0 }]);
  };

  const removeQuestion = (idx) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestionField = (idx, field, value) => {
    const next = [...questions];
    next[idx] = { ...next[idx], [field]: value };
    setQuestions(next);
  };

  const updateOption = (qIdx, oIdx, value) => {
    const next = [...questions];
    const opts = [...next[qIdx].options];
    opts[oIdx] = value;
    next[qIdx] = { ...next[qIdx], options: opts };
    setQuestions(next);
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      await api.post('/work/quizzes', { ...qForm, questions });
      toast.success('Timed quiz published');
      setQForm({ title: '', subject: '', durationMinutes: 15, activeFrom: '', activeUntil: '' });
      setQuestions([{ question: '', options: ['', '', '', ''], correctIndex: 0 }]);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create quiz');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Work Manager</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Publish assignments, grade student submissions, and launch timed quizzes.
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

      {tab === 'assignments' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Assignment */}
          <form
            onSubmit={handleCreateAssignment}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" />
              New Assignment
            </h2>

            <input
              type="text"
              required
              placeholder="Assignment Title"
              value={aForm.title}
              onChange={(e) => setAForm({ ...aForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Subject (e.g. DBMS)"
                value={aForm.subject}
                onChange={(e) => setAForm({ ...aForm, subject: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Max Marks"
                value={aForm.maxMarks}
                onChange={(e) => setAForm({ ...aForm, maxMarks: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Deadline</label>
              <input
                type="datetime-local"
                required
                value={aForm.deadline}
                onChange={(e) => setAForm({ ...aForm, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Instructions / Description"
              value={aForm.description}
              onChange={(e) => setAForm({ ...aForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            >
              Publish Assignment
            </button>
          </form>

          {/* Assignment List & Submissions */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-400">
                Loading assignments...
              </div>
            ) : assignments.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-sm text-zinc-500">
                No assignments published yet.
              </div>
            ) : (
              assignments.map((a) => (
                <div
                  key={a._id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-semibold text-zinc-100">{a.title}</h3>
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-xs">
                        {a.subject}
                      </span>
                    </div>
                    {a.description && <p className="text-xs text-zinc-400 mt-1">{a.description}</p>}
                    <p className="text-xs text-zinc-500 mt-2">
                      Due: {new Date(a.deadline).toLocaleString()} • Max Marks: {a.maxMarks}
                    </p>
                  </div>

                  <button
                    onClick={() => openSubmissions(a)}
                    className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-medium flex items-center gap-1.5 shrink-0"
                  >
                    <Users className="w-3.5 h-3.5" />
                    View Submissions
                  </button>
                </div>
              ))
            )}

            {/* Submissions Panel */}
            {selectedAssignment && (
              <div className="bg-zinc-900 border border-indigo-500/40 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-zinc-100">
                    Submissions: {selectedAssignment.title}
                  </h3>
                  <button
                    onClick={() => setSelectedAssignment(null)}
                    className="text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    Close
                  </button>
                </div>

                {submissions.length === 0 ? (
                  <p className="text-sm text-zinc-500">No student submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {submissions.map((s) => (
                      <div
                        key={s._id}
                        className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-200">
                            {s.studentId?.name} ({s.studentId?.rollNo || s.studentId?.email})
                          </span>
                          <span className="text-zinc-500">
                            {new Date(s.submittedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-300 bg-zinc-900 p-3 rounded-lg border border-zinc-800 break-words">
                          {s.content}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="number"
                            placeholder={`Marks / ${selectedAssignment.maxMarks}`}
                            value={grades[s._id]?.marks ?? ''}
                            onChange={(e) =>
                              setGrades({
                                ...grades,
                                [s._id]: { ...grades[s._id], marks: e.target.value },
                              })
                            }
                            className="w-32 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                          />
                          <input
                            type="text"
                            placeholder="Feedback (optional)"
                            value={grades[s._id]?.feedback ?? ''}
                            onChange={(e) =>
                              setGrades({
                                ...grades,
                                [s._id]: { ...grades[s._id], feedback: e.target.value },
                              })
                            }
                            className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                          />
                          <button
                            onClick={() => handleGrade(s._id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Publish Grade
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Timed Quiz */}
          <form
            onSubmit={handleCreateQuiz}
            className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4"
          >
            <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              Create Timed Quiz
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Quiz Title"
                value={qForm.title}
                onChange={(e) => setQForm({ ...qForm, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
              <input
                type="text"
                required
                placeholder="Subject"
                value={qForm.subject}
                onChange={(e) => setQForm({ ...qForm, subject: e.target.value })}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Duration (mins)"
                value={qForm.durationMinutes}
                onChange={(e) => setQForm({ ...qForm, durationMinutes: e.target.value })}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Active From</label>
                <input
                  type="datetime-local"
                  required
                  value={qForm.activeFrom}
                  onChange={(e) => setQForm({ ...qForm, activeFrom: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Active Until</label>
                <input
                  type="datetime-local"
                  required
                  value={qForm.activeUntil}
                  onChange={(e) => setQForm({ ...qForm, activeUntil: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-400">Question {qIdx + 1}</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIdx)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Enter question prompt"
                    value={q.question}
                    onChange={(e) => updateQuestionField(qIdx, 'question', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() => updateQuestionField(qIdx, 'correctIndex', oIdx)}
                          className="accent-indigo-500"
                        />
                        <input
                          type="text"
                          required
                          placeholder={`Option ${oIdx + 1}`}
                          value={opt}
                          onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={addQuestion}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium"
              >
                + Add Question
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
              >
                Publish Timed Quiz
              </button>
            </div>
          </form>

          {/* Quiz List */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-zinc-100">Published Quizzes</h2>
            {quizzes.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center text-sm text-zinc-500">
                No quizzes published yet.
              </div>
            ) : (
              quizzes.map((q) => (
                <div key={q._id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-zinc-100">{q.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400">
                      {q.durationMinutes}m
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {q.subject} • {q.questions?.length || 0} Questions
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Window: {new Date(q.activeFrom).toLocaleDateString()} –{' '}
                    {new Date(q.activeUntil).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
