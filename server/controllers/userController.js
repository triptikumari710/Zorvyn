const User = require('../models/User');

/**
 * Feature: List All Users (Admin Only)
 * GET /api/users
 * Returns a paginated list of users.
 * Supports optional filtering by role and isActive status via query params.
 */
const listUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isActive } = req.query;
    const filter = {};

    // Apply optional filters if provided
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-__v')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);
    res.json({ total, page: Number(page), limit: Number(limit), users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Get Single User (Admin Only)
 * GET /api/users/:id
 * Returns the full profile of a specific user by their MongoDB ID.
 */
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Update User Role or Status (Admin Only)
 * PATCH /api/users/:id
 * Allows an admin to change a user's role or toggle their active status.
 * Prevents an admin from deactivating their own account.
 */
const updateUser = async (req, res) => {
  try {
    const { role, isActive } = req.body;

    // Safety check: admin cannot deactivate themselves
    if (req.params.id === req.user._id.toString() && isActive === false) {
      return res.status(400).json({ message: 'Cannot deactivate your own account' });
    }

    // Only update fields that were actually provided in the request
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...(role && { role }), ...(isActive !== undefined && { isActive }) },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Delete User (Admin Only)
 * DELETE /api/users/:id
 * Permanently removes a user from the database.
 * Prevents an admin from deleting their own account.
 */
const deleteUser = async (req, res) => {
  try {
    // Safety check: admin cannot delete themselves
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { listUsers, getUser, updateUser, deleteUser };
