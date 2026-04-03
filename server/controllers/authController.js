const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper: generates a signed JWT token for the given user ID
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

/**
 * Feature: User Registration
 * POST /api/auth/register
 * Accepts name, email, password, and role from the request body.
 * Validates that the email is not already in use.
 * Assigns the chosen role (defaults to 'viewer' if invalid).
 * Returns a JWT token and basic user info on success.
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email is already registered
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    // Validate role — fall back to 'viewer' if not a recognised value
    const validRoles = ['viewer', 'analyst', 'admin'];
    const assignedRole = validRoles.includes(role) ? role : 'viewer';

    const user = await User.create({ name, email, password, role: assignedRole });
    const token = signToken(user._id);

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: User Login
 * POST /api/auth/login
 * Verifies email and password against the database.
 * Rejects inactive accounts.
 * Returns a JWT token and basic user info on success.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Fetch user with password field (excluded by default in schema)
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or account inactive' });
    }

    // Compare submitted password with stored hash
    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Get Current User Profile
 * GET /api/auth/me
 * Returns the profile of the currently authenticated user.
 * Requires a valid JWT (attached by authenticate middleware).
 */
const me = (req, res) => {
  const { _id, name, email, role, isActive, createdAt } = req.user;
  res.json({ id: _id, name, email, role, isActive, createdAt });
};

module.exports = { register, login, me };
