const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware: authenticate
 * Feature: JWT Authentication
 * Extracts the Bearer token from the Authorization header.
 * Verifies the token signature and expiry using JWT_SECRET.
 * Fetches the user from the database and attaches them to req.user.
 * Rejects requests from inactive users even if the token is valid.
 */
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Ensure Authorization header exists and uses Bearer scheme
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    // Verify token and decode the user ID
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    // Reject if user no longer exists or has been deactivated
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    req.user = user; // attach user to request for downstream use
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Middleware: authorize
 * Feature: Role-Based Access Control (RBAC)
 * Factory function that returns a middleware checking if req.user.role
 * is included in the allowed roles list.
 * Usage: authorize('admin') or authorize('admin', 'analyst')
 * Returns 403 Forbidden if the user's role is not permitted.
 */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Role '${req.user.role}' is not permitted to perform this action`,
    });
  }
  next();
};

module.exports = { authenticate, authorize };
