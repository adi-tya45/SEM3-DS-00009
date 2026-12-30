const express = require('express');
const router = express.Router();
const {
  getEvents,
  createEvent,
  registerForEvent,
  getAlerts,
  resolveAlert,
} = require('../controllers/eventController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, checkApproved);

router.get('/alerts', authorizeRoles('faculty'), getAlerts);
router.patch('/alerts/:id/resolve', authorizeRoles('faculty'), resolveAlert);

router.get('/', getEvents);
router.post('/', authorizeRoles('faculty', 'student'), createEvent);
router.post('/:id/register', authorizeRoles('student'), registerForEvent);

module.exports = router;
