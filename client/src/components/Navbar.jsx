import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleBadgeColor = { admin: 'bg-red-100 text-red-700', analyst: 'bg-blue-100 text-blue-700', viewer: 'bg-gray-100 text-gray-600' };

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="font-bold text-primary text-lg">FinanceDash</span>
        <Link to="/dashboard" className="text-sm text-gray-600 hover:text-primary">Dashboard</Link>
        <Link to="/records" className="text-sm text-gray-600 hover:text-primary">Records</Link>
        {user?.role === 'admin' && (
          <Link to="/users" className="text-sm text-gray-600 hover:text-primary">Users</Link>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleBadgeColor[user?.role]}`}>
          {user?.role}
        </span>
        <span className="text-sm text-gray-700">{user?.name}</span>
        <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700">Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
