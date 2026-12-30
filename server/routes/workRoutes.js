const express = require('express');
const router = express.Router();
const {
  createAssignment,
  getAssignments,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  createQuiz,
  getQuizzes,
  startQuiz,
  submitQuiz,
} = require('../controllers/workController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, checkApproved);

// Assignments
router.post('/assignments', authorizeRoles('faculty'), createAssignment);
router.get('/assignments', authorizeRoles('student', 'faculty'), getAssignments);
router.post('/assignments/:id/submit', authorizeRoles('student'), submitAssignment);
router.get('/assignments/:id/submissions', authorizeRoles('faculty'), getAssignmentSubmissions);
router.patch('/submissions/:id/grade', authorizeRoles('faculty'), gradeSubmission);

// Quizzes
router.post('/quizzes', authorizeRoles('faculty'), createQuiz);
router.get('/quizzes', authorizeRoles('student', 'faculty'), getQuizzes);
router.post('/quizzes/:id/start', authorizeRoles('student'), startQuiz);
router.post('/quizzes/:id/submit', authorizeRoles('student'), submitQuiz);

module.exports = router;
