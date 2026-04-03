import { useEffect, useState } from 'react';
import { deleteUser, getUsers, updateUser } from '../api/users';
import { useAuth } from '../context/AuthContext';

// Available roles for the role change dropdown
const ROLES = ['viewer', 'analyst', 'admin'];

// Tailwind badge styles per role for visual distinction
const roleBadge = {
  admin: 'bg-red-100 text-red-700',
  analyst: 'bg-blue-100 text-blue-700',
  viewer: 'bg-gray-100 text-gray-600',
};

/**
 * Feature: User Management Page (Admin Only)
 * Displays a paginated table of all registered users.
 * Admins can:
 *  - Change any user's role via an inline dropdown
 *  - Activate or deactivate any user (except themselves)
 *  - Delete any user (except themselves)
 * The current admin's own row shows a read-only role badge and no action buttons.
 */
const Users = () => {
  const { user: me } = useAuth(); // currently logged-in admin
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 15;
  const [loading, setLoading] = useState(false);

  // Fetch paginated user list from the API
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers({ page, limit });
      setUsers(res.data.users);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when page changes
  useEffect(() => { fetchUsers(); }, [page]);

  /**
   * Feature: Change User Role
   * Sends a PATCH request to update the user's role.
   * Refreshes the list after the update.
   */
  const handleRoleChange = async (id, role) => {
    await updateUser(id, { role });
    fetchUsers();
  };

  /**
   * Feature: Toggle User Active Status
   * Flips the isActive flag for the target user.
   * Inactive users cannot log in even with valid credentials.
   */
  const handleToggleActive = async (id, isActive) => {
    await updateUser(id, { isActive: !isActive });
    fetchUsers();
  };

  /**
   * Feature: Delete User
   * Permanently removes the user from the database.
   * Asks for confirmation before proceeding.
   */
  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    await deleteUser(id);
    fetchUsers();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-bold">User Management</h1>

      {/* Users table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>
            ) : users.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50">
                {/* Show "(you)" label next to the current admin's own name */}
                <td className="px-4 py-3 font-medium">
                  {u.name} {u._id === me._id && <span className="text-xs text-gray-400">(you)</span>}
                </td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3">
                  {/* Current admin sees a read-only badge; others get an editable dropdown */}
                  {u._id === me._id ? (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleBadge[u.role]}`}>{u.role}</span>
                  ) : (
                    <select value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="text-xs border border-gray-200 rounded px-2 py-1">
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  )}
                </td>
                {/* Active/Inactive status badge */}
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                {/* Action buttons — hidden for the current admin's own row */}
                <td className="px-4 py-3 text-right space-x-2">
                  {u._id !== me._id && (
                    <>
                      <button onClick={() => handleToggleActive(u._id, u.isActive)}
                        className="text-xs text-yellow-600 hover:underline">
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => handleDelete(u._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 justify-end text-sm">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary disabled:opacity-40">Prev</button>
          <span className="text-gray-500">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
};

export default Users;
