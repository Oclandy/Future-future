import React from 'react';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Allowances from './components/Allowances';
import Expenses from './components/Expenses';
import SavingsGoals from './components/SavingsGoals';
import Budgets from './components/Budgets';
import { useAuth } from './hooks/useAuth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token might be expired - clear auth state
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  },
);

function useAuth() {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api.get('/auth/me', { withCredentials: true });
        setUser(res.data.user);
      } catch (err) {
        localStorage.removeItem('user');
      }
    };
    loadUser();
  }, []);

  return { user };
}

export default function App() {
  const { user } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = (e.target as HTMLFormElement).elements['email'].value;
    const password = (e.target as HTMLFormElement).elements['password'].value;
    await api.post('/auth/login', { email, password }, { withCredentials: true });
    const res = await api.get('/auth/me', { withCredentials: true });
    setUser(res.data.user);
    localStorage.setItem('user', JSON.stringify(res.data.user));
  };

  const handleLogout = async () => {
    await api.post('/auth/logout', {}, { withCredentials: true });
    setUser(null);
    localStorage.removeItem('user');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
        <Login onLogin={handleLogin} onLogout={handleLogout} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xl font-bold text-blue-600">
              Student Allowance Tracker
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'text-blue-600 font-medium' : '')}>
              Dashboard
            </NavLink>
            <NavLink to="/allowances" className={({ isActive }) => (isActive ? 'text-blue-600 font-medium' : '')}>
              Allowances
            </NavLink>
            <NavLink to="/expenses" className={({ isActive }) => (isActive ? 'text-blue-600 font-medium' : '')}>
              Expenses
            </NavLink>
            <NavLink to="/budgets" className={({ isActive }) => (isActive ? 'text-blue-600 font-medium' : '')}>
              Budgets
            </NavLink>
            <NavLink to="/savings" className={({ isActive }) => (isActive ? 'text-blue-600 font-medium' : '')}>
              Savings
            </NavLink>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="p-8">
        {user.role === 'admin' && <div className="mb-6">
          <h2 className="text-2xl font-bold mb-3">Admin Panel</h2>
          <p className="text-gray-600">Welcome, {user.name}</p>
        </div>}

        <div id="page-content" className="prose max-w-none">
          {user.role === 'admin' || true ? (
            <Outlet />
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </main>
    </div>
  );
}