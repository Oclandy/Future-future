import React, { useState } from 'react';

export default function Login({ onLogin, onLogout }: { onLogin: (e: React.FormEvent) => void; onLogout: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow shadow-sm">
      <h2 className="text-2xl font-bold text-center mb-6">Student Allowance Tracker</h2>

      {loading ? (
        <p className="text-center text-gray-500 mb-4">Signing in...</p>
      ) : (
        <form>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              email
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      )}

      <div className="mt-6 text-center">
        <button
          onClick={onLogout}
          disabled={!loading}
          className="bg-gray-200 text-gray-700 py-1 px-3 rounded hover:bg-gray-300"
        >
          Logout
        </button>
      </div>
    </div>
  );
}