const express = require('express');
const router = express.Router();
const { getLiveStatus, updateLiveStatus } = require('../controllers/liveController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, checkApproved);

router.get('/', getLiveStatus);
router.patch('/:location', authorizeRoles('faculty', 'superadmin'), updateLiveStatus);

module.exports = router;
