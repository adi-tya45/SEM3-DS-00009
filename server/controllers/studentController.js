const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Opportunity = require('../models/Opportunity');
const Issue = require('../models/Issue');
const User = require('../models/User');

const getStudentHome = async (req, res) => {
  try {
    const studentId = req.user._id;
    const now = new Date();

    const [assignments, submissions, quizzes, attempts, upcomingEvents, activeIssues] =
      await Promise.all([
        Assignment.find().sort({ deadline: 1 }).lean(),
        Submission.find({ studentId }).lean(),
        Quiz.find({ activeUntil: { $gte: now } })
          .select('-questions.correctIndex')
          .sort({ activeUntil: 1 })
          .lean(),
        QuizAttempt.find({ studentId }).lean(),
        Event.find({ date: { $gte: now } }).sort({ date: 1 }).limit(5).lean(),
        Issue.find({ reportedBy: studentId, status: { $ne: 'resolved' } })
          .sort({ createdAt: -1 })
          .lean(),
      ]);

    const submittedAssignmentIds = new Set(submissions.map((s) => s.assignmentId.toString()));
    const pendingAssignments = assignments.filter(
      (a) => !submittedAssignmentIds.has(a._id.toString())
    );

    const completedQuizIds = new Set(
      attempts.filter((at) => at.submittedAt).map((at) => at.quizId.toString())
    );
    const upcomingQuizzes = quizzes.filter((q) => !completedQuizIds.has(q._id.toString()));

    return res.status(200).json({
      pendingAssignments,
      upcomingQuizzes,
      upcomingEvents,
      activeIssues,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to load home summary' });
  }
};

const getStudentPassport = async (req, res) => {
  try {
    const studentId = req.user._id;

    const [registrations, joinedTeams, submissions, quizAttempts] = await Promise.all([
      Registration.find({ studentId }).populate('eventId').sort({ registeredAt: -1 }).lean(),
      Opportunity.find({ members: studentId }).sort({ deadline: 1 }).lean(),
      Submission.find({ studentId }).populate('assignmentId', 'title subject maxMarks').lean(),
      QuizAttempt.find({ studentId, submittedAt: { $ne: null } })
        .populate('quizId', 'title subject questions')
        .lean(),
    ]);

    return res.status(200).json({
      profile: {
        name: req.user.name,
        email: req.user.email,
        rollNo: req.user.rollNo,
        department: req.user.department,
        skills: req.user.skills || [],
        badges: req.user.badges || [],
      },
      registeredEvents: registrations,
      joinedTeams,
      completedWork: {
        submissions,
        quizAttempts: quizAttempts.map((qa) => ({
          _id: qa._id,
          quizTitle: qa.quizId?.title,
          subject: qa.quizId?.subject,
          score: qa.score,
          total: qa.quizId?.questions?.length || 0,
          submittedAt: qa.submittedAt,
        })),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to load Campus Passport' });
  }
};

const updateStudentProfile = async (req, res) => {
  try {
    const { skills } = req.body;
    const skillsArray = Array.isArray(skills)
      ? skills.map((s) => s.trim()).filter(Boolean)
      : typeof skills === 'string'
      ? skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { skills: skillsArray },
      { returnDocument: 'after' }
    ).select('-password');

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Failed to update profile' });
  }
};

module.exports = { getStudentHome, getStudentPassport, updateStudentProfile };
