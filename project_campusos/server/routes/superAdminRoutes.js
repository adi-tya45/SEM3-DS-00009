const express = require('express');
const router = express.Router();
const { listFaculty, updateFacultyStatus } = require('../controllers/superAdminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('superadmin'));

router.get('/faculty', listFaculty);
router.patch('/faculty/:id/status', updateFacultyStatus);

module.exports = router;
