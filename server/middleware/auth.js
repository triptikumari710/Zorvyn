const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the Bearer token from the Authorization header.
// If valid, fetches the user from the DB and attaches them to req.user.
// Inactive accounts are rejected even if their token is technically valid.
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or account is inactive' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Role-based access control.
// Usage: authorize('admin') or authorize('admin', 'analyst')
// Returns a middleware that blocks the request if the user's role isn't in the list.
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Your role (${req.user.role}) doesn't have permission to do that`,
    });
  }
  next();
};

module.exports = { authenticate, authorize };
