import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface ExpenseCategory {
  id: string;
  name: string;
  total_spent: number;
}

interface DashboardStats {
  total_allowance: number;
  total_expenses: number;
  total_income: number;
  remaining_balance: number;
  total_saved: number;
  total_target: number;
  recent_expenses: any[];
  category_spending: ExpenseCategory[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await axios.get('/dashboard/stats', { withCredentials: true });
        setStats(res.data.stats);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">Error: {error}</p>;

  return (
    <div className="prose">
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-xl text-gray-500">Allowance</h3>
          <p className="text-3xl font-bold text-blue-600">${stats!.total_allowance}</p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-xl text-gray-500">Expenses</h3>
          <p className="text-3xl font-bold text-red-600">${stats!.total_expenses}</p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-xl text-gray-500">Income</h3>
          <p className="text-3xl font-bold text-green-600">${stats!.total_income}</p>
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-xl text-gray-500">Remaining</h3>
          <p className="text-3xl font-bold text-teal-600">${stats!.remaining_balance}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded shadow-sm">
          <h4 className="text-semibold mb-2">Saved: ${stats!.total_saved}</h4>
          <p className="text-sm text-gray-500">/${stats!.total_target}</p>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${(stats!.total_saved / stats!.total_target) * 100}%` }}
            ></div>
          </div>
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h4 className="text-semibold mb-2">Recent Expenses</h4>
          <ul className="text-sm text-gray-700 space-y-1">
            {stats!.recent_expenses.slice(0, 5).map((exp: any) => (
              <li key={exp.id}>{exp.category}: ${exp.amount}</li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h4 className="text-semibold mb-2">Category Spending</h4>
          <ul className="text-sm text-gray-700 space-y-1">
            {stats!.category_spending.map((cat: ExpenseCategory) => (
              <li key={cat.id}>
                {cat.name}: ${cat.total_spent}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}