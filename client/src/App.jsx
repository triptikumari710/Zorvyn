import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Records from './pages/Records';
import Register from './pages/Register';
import Users from './pages/Users';

/**
 * Layout wrapper — renders the Navbar above every protected page
 */
const Layout = ({ children }) => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
  </div>
);

/**
 * Feature: Application Routing & Role-Based Route Protection
 * Wraps the entire app in AuthProvider so all components can access auth state.
 * Public routes: /login, /register — accessible without a token.
 * Protected routes: wrapped in ProtectedRoute which checks JWT and role.
 *   - /dashboard — all roles (viewer, analyst, admin)
 *   - /records   — all roles
 *   - /users     — admin only
 * Any unknown path redirects to /dashboard.
 */
const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public routes — no auth required */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected: all authenticated roles can view dashboard */}
        <Route path="/dashboard" element={
          <ProtectedRoute roles={['viewer', 'analyst', 'admin']}>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        } />

        {/* Protected: all authenticated roles can view records */}
        <Route path="/records" element={
          <ProtectedRoute roles={['viewer', 'analyst', 'admin']}>
            <Layout><Records /></Layout>
          </ProtectedRoute>
        } />

        {/* Protected: admin only — user management */}
        <Route path="/users" element={
          <ProtectedRoute roles={['admin']}>
            <Layout><Users /></Layout>
          </ProtectedRoute>
        } />

        {/* Fallback: redirect any unknown route to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
