const express = require('express');
const router = express.Router();
const {
  getOpportunities,
  createOpportunity,
  joinOpportunity,
} = require('../controllers/opportunityController');
const { verifyToken, authorizeRoles, checkApproved } = require('../middleware/authMiddleware');

router.use(verifyToken, checkApproved);

router.get('/', getOpportunities);
router.post('/', createOpportunity);
router.post('/:id/join', authorizeRoles('student'), joinOpportunity);

module.exports = router;
