import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  monthly_limit: number;
  spent: number;
  remaining: number;
  created_at: string;
  updated_at: string;
  category?: {
    name: string;
  };
}

interface BudgetFormData {
  monthly_limit: number;
  category_id: string;
}

export default function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<BudgetFormData>({
    monthly_limit: 0,
    category_id: '',
  });

  useEffect(() => {
    async function fetchBudgets() {
      try {
        const res = await axios.get('/budgets', { withCredentials: true });
        setBudgets(res.data.budgets);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch budgets');
      } finally {
        setLoading(false);
      }
    }
    fetchBudgets();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">Error: {error}</p>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/budgets', form, { withCredentials: true });
      setForm({ monthly_limit: 0, category_id: '' });
      fetchBudgets();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create budget');
    }
  };

  return (
    <div className="prose">
      <h2 className="text-2xl font-bold mb-6">Budgets</h2>

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow-sm mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="monthly_limit" className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Limit
            </label>
            <input
              id="monthly_limit"
              type="number"
              value={form.monthly_limit}
              onChange={(e) => setForm({ ...form, monthly_limit: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              id="category_id"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select category</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Set Budget
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left py-3 font-medium">Category</th>
              <th className="text-left py-3 font-medium">Monthly Limit</th>
              <th className="text-left py-3 font-medium">Spent</th>
              <th className="text-left py-3 font-medium">Remaining</th>
              <th className="text-left py-3 font-medium">Usage %</th>
            </tr>
          </thead>
          <tbody>
            {budgets.map((b: Budget) => (
              <tr key={b.id} className="border-b">
                <td className="py-3">{b.category?.name || 'Uncategorized'}</td>
                <td className="py-3">${b.monthly_limit}</td>
                <td className="py-3">${b.spent}</td>
                <td className="py-3">${b.remaining}</td>
                <td className="py-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 rounded-full h-2"
                      style={{ width: `${(b.spent / b.monthly_limit) * 100}%` }}
                    ></div>
                  </div>
                  ${((b.spent / b.monthly_limit) * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}