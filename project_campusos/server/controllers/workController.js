const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// --- ASSIGNMENTS ---

const createAssignment = async (req, res) => {
  try {
    const { title, description, subject, deadline, maxMarks } = req.body;
    if (!title || !subject || !deadline) {
      return res.status(400).json({ error: 'Title, subject, and deadline are required' });
    }

    const assignment = await Assignment.create({
      title,
      description: description || '',
      subject,
      deadline,
      maxMarks: maxMarks || 100,
      createdBy: req.user._id,
    });

    return res.status(201).json({ assignment });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to create assignment' });
  }
};

const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('createdBy', 'name email')
      .sort({ deadline: 1 })
      .lean();

    if (req.user.role === 'student') {
      const submissions = await Submission.find({ studentId: req.user._id }).lean();
      const subMap = new Map(submissions.map((s) => [s.assignmentId.toString(), s]));
      const enriched = assignments.map((a) => ({
        ...a,
        mySubmission: subMap.get(a._id.toString()) || null,
      }));
      return res.status(200).json({ assignments: enriched });
    }

    return res.status(200).json({ assignments });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch assignments' });
  }
};

const submitAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Submission content is required' });
    }

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    const existing = await Submission.findOne({
      assignmentId: id,
      studentId: req.user._id,
    });

    if (existing) {
      if (existing.marks !== null) {
        return res.status(400).json({ error: 'Cannot resubmit after grading' });
      }
      existing.content = content.trim();
      existing.submittedAt = new Date();
      await existing.save();
      return res.status(200).json({ submission: existing });
    }

    const submission = await Submission.create({
      assignmentId: id,
      studentId: req.user._id,
      content: content.trim(),
    });

    return res.status(201).json({ submission });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to submit assignment' });
  }
};

const getAssignmentSubmissions = async (req, res) => {
  try {
    const { id } = req.params;
    const submissions = await Submission.find({ assignmentId: id })
      .populate('studentId', 'name email rollNo department')
      .sort({ submittedAt: -1 });

    return res.status(200).json({ submissions });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch submissions' });
  }
};

const gradeSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks, feedback } = req.body;

    if (marks === undefined || marks === null || Number.isNaN(Number(marks))) {
      return res.status(400).json({ error: 'Valid numeric marks are required' });
    }

    const submission = await Submission.findByIdAndUpdate(
      id,
      { marks: Number(marks), feedback: feedback || '' },
      { returnDocument: 'after' }
    ).populate('studentId', 'name email rollNo');

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    return res.status(200).json({ submission });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to grade submission' });
  }
};

// --- TIMED QUIZZES ---

const createQuiz = async (req, res) => {
  try {
    const { title, subject, durationMinutes, activeFrom, activeUntil, questions } = req.body;
    if (!title || !subject || !durationMinutes || !activeFrom || !activeUntil) {
      return res.status(400).json({ error: 'All quiz metadata fields are required' });
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'At least one question is required' });
    }

    const quiz = await Quiz.create({
      title,
      subject,
      durationMinutes: Number(durationMinutes),
      activeFrom,
      activeUntil,
      questions,
      createdBy: req.user._id,
    });

    return res.status(201).json({ quiz });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to create quiz' });
  }
};

const getQuizzes = async (req, res) => {
  try {
    let query = Quiz.find().populate('createdBy', 'name email').sort({ activeUntil: 1 });
    if (req.user.role === 'student') {
      query = query.select('-questions.correctIndex');
    }

    const quizzes = await query.lean();

    if (req.user.role === 'student') {
      const attempts = await QuizAttempt.find({ studentId: req.user._id }).lean();
      const attemptMap = new Map(attempts.map((a) => [a.quizId.toString(), a]));
      const enriched = quizzes.map((q) => ({
        ...q,
        myAttempt: attemptMap.get(q._id.toString()) || null,
      }));
      return res.status(200).json({ quizzes: enriched });
    }

    return res.status(200).json({ quizzes });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to fetch quizzes' });
  }
};

const startQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id).select('-questions.correctIndex').lean();
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const now = new Date();
    if (now < new Date(quiz.activeFrom) || now > new Date(quiz.activeUntil)) {
      return res.status(400).json({ error: 'Quiz is not currently active' });
    }

    let attempt = await QuizAttempt.findOne({ quizId: id, studentId: req.user._id });
    if (attempt) {
      if (attempt.submittedAt) {
        return res.status(400).json({ error: 'Quiz already submitted' });
      }
      return res.status(200).json({ quiz, attempt });
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + quiz.durationMinutes * 60 * 1000);

    attempt = await QuizAttempt.create({
      quizId: id,
      studentId: req.user._id,
      startedAt,
      expiresAt,
      answers: new Array(quiz.questions.length).fill(-1),
    });

    return res.status(201).json({ quiz, attempt });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to start quiz' });
  }
};

const submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers = [] } = req.body;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const attempt = await QuizAttempt.findOne({ quizId: id, studentId: req.user._id });
    if (!attempt) {
      return res.status(404).json({ error: 'Quiz attempt not started' });
    }
    if (attempt.submittedAt) {
      return res.status(400).json({ error: 'Quiz already submitted' });
    }

    // Allow 5s grace for client auto-submit network latency
    const now = Date.now();
    const deadlineMs = new Date(attempt.expiresAt).getTime() + 5000;
    if (now > deadlineMs) {
      return res.status(400).json({ error: 'Quiz time expired' });
    }

    let score = 0;
    quiz.questions.forEach((q, idx) => {
      if (Number(answers[idx]) === q.correctIndex) {
        score += 1;
      }
    });

    attempt.answers = answers;
    attempt.score = score;
    attempt.submittedAt = new Date();
    await attempt.save();

    return res.status(200).json({
      attempt,
      totalQuestions: quiz.questions.length,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to submit quiz' });
  }
};

module.exports = {
  createAssignment,
  getAssignments,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  createQuiz,
  getQuizzes,
  startQuiz,
  submitQuiz,
};
