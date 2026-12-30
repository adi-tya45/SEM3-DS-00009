const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  startedAt: {
    type: Date,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  answers: {
    type: [Number],
    default: [],
  },
  score: {
    type: Number,
    default: null,
  },
  submittedAt: {
    type: Date,
    default: null,
  },
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
