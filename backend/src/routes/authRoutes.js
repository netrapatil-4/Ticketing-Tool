const express = require('express');
const { register, login } = require('../controllers/authController');
const { authenticateUser, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../models/User');

const router = express.Router();

// Public login for existing users
router.post('/login', login);

// Admin-only user creation (Requester / Agent)
router.post(
  '/register',
  authenticateUser,
  authorizeRoles(ROLES.ADMIN),
  register
);

module.exports = router;

