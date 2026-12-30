import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Send, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

export default function QuizPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const answersRef = useRef([]);
  const submittedRef = useRef(false);

  const handleSubmit = useCallback(
    async (isAuto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      try {
        const { data } = await api.post(`/work/quizzes/${id}/submit`, {
          answers: answersRef.current,
        });
        setResult(data);
        toast.success(isAuto ? 'Time up! Quiz auto-submitted.' : 'Quiz submitted!');
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to submit quiz');
        submittedRef.current = false;
      } finally {
        setSubmitting(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const start = async () => {
      try {
        const { data } = await api.post(`/work/quizzes/${id}/start`);
        setQuiz(data.quiz);
        setAttempt(data.attempt);
        const initAnswers =
          data.attempt.answers?.length === data.quiz.questions.length
            ? data.attempt.answers
            : new Array(data.quiz.questions.length).fill(-1);
        setAnswers(initAnswers);
        answersRef.current = initAnswers;
      } catch (err) {
        toast.error(err.response?.data?.error || 'Cannot start quiz');
        navigate('/student/work');
      }
    };
    start();
  }, [id, navigate]);

  useEffect(() => {
    if (!attempt?.expiresAt || result) return;

    const tick = () => {
      const diffSec = Math.max(
        0,
        Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diffSec);
      if (diffSec === 0 && !submittedRef.current) {
        handleSubmit(true);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [attempt, result, handleSubmit]);

  const selectOption = (qIdx, oIdx) => {
    const next = [...answers];
    next[qIdx] = oIdx;
    setAnswers(next);
    answersRef.current = next;
  };

  const formatTime = (sec) => {
    if (sec === null) return '--:--';
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (result) {
    return (
      <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-zinc-100">Quiz Submitted!</h1>
        <p className="text-4xl font-extrabold text-indigo-400">
          {result.attempt.score} / {result.totalQuestions}
        </p>
        <p className="text-sm text-zinc-400">Your score has been recorded.</p>
        <button
          onClick={() => navigate('/student/work')}
          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to College Work
        </button>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
        Starting timed quiz...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between sticky top-20 z-10">
        <div>
          <h1 className="text-lg font-bold text-zinc-100">{quiz.title}</h1>
          <p className="text-xs text-zinc-400">{quiz.subject}</p>
        </div>

        <div
          className={`px-4 py-2 rounded-xl border font-mono text-base font-bold flex items-center gap-2 ${
            secondsLeft !== null && secondsLeft <= 60
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
              : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
          }`}
        >
          <Clock className="w-4 h-4" />
          {formatTime(secondsLeft)}
        </div>
      </div>

      <div className="space-y-4">
        {quiz.questions.map((q, qIdx) => (
          <div key={qIdx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-medium text-zinc-100">
              <span className="text-indigo-400 mr-2">Q{qIdx + 1}.</span>
              {q.question}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((opt, oIdx) => {
                const selected = answers[qIdx] === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => selectOption(qIdx, oIdx)}
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                      selected
                        ? 'bg-indigo-600/20 border-indigo-500 text-zinc-100'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        disabled={submitting}
        onClick={() => handleSubmit(false)}
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <Send className="w-4 h-4" />
        {submitting ? 'Submitting...' : 'Submit Quiz'}
      </button>
    </div>
  );
}
