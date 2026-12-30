const express = require('express');
const router = express.Router();
const {
  getStudentHome,
  getStudentPassport,
  updateStudentProfile,
} = require('../controllers/studentController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('student'), checkApproved);

router.get('/home', getStudentHome);
router.get('/passport', getStudentPassport);
router.patch('/profile', updateStudentProfile);

module.exports = router;
