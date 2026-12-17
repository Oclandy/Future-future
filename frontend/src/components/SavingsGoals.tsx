import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  created_at: string;
  updated_at: string;
}

interface SavingsFormData {
  name: string;
  target_amount: number;
}

export default function SavingsGoals() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<SavingsFormData>({
    name: '',
    target_amount: 0,
  });

  useEffect(() => {
    async function fetchGoals() {
      try {
        const res = await axios.get('/savings-goals', { withCredentials: true });
        setGoals(res.data.goals);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch savings goals');
      } finally {
        setLoading(false);
      }
    }
    fetchGoals();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">Error: {error}</p>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/savings-goals', form, { withCredentials: true });
      setForm({ name: '', target_amount: 0 });
      fetchGoals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create savings goal');
    }
  };

  return (
    <div className="prose">
      <h2 className="text-2xl font-bold mb-6">Savings Goals</h2>

      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow-sm mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Goal Name
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="target_amount" className="block text-sm font-medium text-gray-700 mb-1">
              Target Amount
            </label>
            <input
              id="target_amount"
              type="number"
              value={form.target_amount}
              onChange={(e) => setForm({ ...form, target_amount: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Create Goal
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left py-3 font-medium">Goal</th>
              <th className="text-left py-3 font-medium">Target</th>
              <th className="text-left py-3 font-medium">Current</th>
              <th className="text-left py-3 font-medium">Progress</th>
              <th className="text-left py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {goals.map((g: SavingsGoal) => (
              <tr key={g.id} className="border-b">
                <td className="py-3">{g.name}</td>
                <td className="py-3">${g.target_amount}</td>
                <td className="py-3">${g.current_amount}</td>
                <td className="py-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 rounded-full h-2"
                      style={{ width: `${(g.current_amount / g.target_amount) * 100}%` }}
                    ></div>
                  </div>
                  ${((g.current_amount / g.target_amount) * 100).toFixed(1)}%
                </td>
                <td className="py-3">
                  <button className="text-blue-600 text-sm hover:underline">Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}