const bcrypt = require('bcryptjs');
const { User } = require('../models/User');
const { ROLES } = require('../utils/constants');
const { generateToken } = require('../utils/jwt');

// POST /api/auth/register
// Admin-only: create Requester or Agent accounts (no public registration)
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Only allow Requester or Agent via this endpoint
    let userRole = role;
    const allowedAssignableRoles = [ROLES.REQUESTER, ROLES.AGENT];
    if (!allowedAssignableRoles.includes(userRole)) {
      userRole = ROLES.REQUESTER;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
    });

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};

