const express = require('express');
const router = express.Router();
const { createIssue, getIssues, updateIssueStatus } = require('../controllers/issueController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, checkApproved);

router.post('/', authorizeRoles('student'), createIssue);
router.get('/', authorizeRoles('student', 'faculty'), getIssues);
router.patch('/:id/status', authorizeRoles('faculty'), updateIssueStatus);

module.exports = router;
