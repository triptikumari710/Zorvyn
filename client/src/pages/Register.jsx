import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

/**
 * Feature: User Registration with Role Selection
 * Allows a new user to create an account and choose their own role.
 * Available roles:
 *  - viewer   — can only view records
 *  - analyst  — can view records and access dashboard analytics
 *  - admin    — full access including user and record management
 * On success, stores the JWT token and redirects to the dashboard.
 */
const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Form state — role defaults to 'viewer'
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Generic change handler for all form fields
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  /**
   * Submits the registration form to the backend.
   * On success: saves the token via AuthContext and navigates to /dashboard.
   * On failure: displays the error message from the API response.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await registerApi(form);
      login(res.data.token, res.data.user); // store token and user in context
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white border border-gray-200 rounded-xl p-8 w-full max-w-sm shadow-sm">
        <h1 className="text-2xl font-bold mb-1">Create account</h1>
        <p className="text-gray-500 text-sm mb-6">Choose your role to get started</p>

        {/* Inline error message from API */}
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input name="name" placeholder="Full name" value={form.name}
            onChange={handleChange} required className="input" />
          <input name="email" type="email" placeholder="Email" value={form.email}
            onChange={handleChange} required className="input" />
          <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password}
            onChange={handleChange} required minLength={6} className="input" />

          {/* Role selector — user picks their own access level at signup */}
          <select name="role" value={form.role} onChange={handleChange} className="input">
            <option value="viewer">Viewer — view dashboard data only</option>
            <option value="analyst">Analyst — view records &amp; insights</option>
            <option value="admin">Admin — full access</option>
          </select>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-center mt-4 text-gray-500">
          Have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
