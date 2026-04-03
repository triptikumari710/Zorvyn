const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Signs a JWT for the given user ID — expires based on env config (default 7 days)
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/register
// Creates a new account. The user picks their own role at signup.
// If they send a role we don't recognise, we just default to 'viewer'.
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'That email is already registered' });
    }

    const validRoles = ['viewer', 'analyst', 'admin'];
    const assignedRole = validRoles.includes(role) ? role : 'viewer';

    const user = await User.create({ name, email, password, role: assignedRole });
    const token = signToken(user._id);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
// Checks credentials and returns a token if everything checks out.
// Inactive accounts are blocked even if the password is correct.
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // password is excluded from queries by default, so we explicitly select it here
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or account inactive' });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
// Returns the currently logged-in user's profile.
// The user object is already attached to req by the authenticate middleware.
const me = (req, res) => {
  const { _id, name, email, role, isActive, createdAt } = req.user;
  res.json({ id: _id, name, email, role, isActive, createdAt });
};

module.exports = { register, login, me };
