import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Allowance {
  id: string;
  user_id: string;
  monthly_amount: number;
  created_at: string;
  updated_at: string;
}

export default function Allowances() {
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAllowances() {
      try {
        const res = await axios.get('/allowances', { withCredentials: true });
        setAllowances(res.data.allowances);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch allowances');
      } finally {
        setLoading(false);
      }
    }
    fetchAllowances();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">Error: {error}</p>;

  return (
    <div className="prose">
      <h2 className="text-2xl font-bold mb-6">Allowances</h2>

      <div className="bg-white p-4 rounded shadow-sm mb-6">
        <h3 className="text-semibold mb-3">Monthly Allowance: ${allowances.reduce((a: Allowance, b: Allowance) => a.monthly_amount + b.monthly_amount, 0)}</h3>
        <p className="text-sm text-gray-500">Total across all allowances</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left py-3 font-medium">Amount</th>
              <th className="text-left py-3 font-medium">Created</th>
              <th className="text-left py-3 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody>
            {allowances.map((a: Allowance) => (
              <tr key={a.id} className="border-b">
                <td className="py-3">{a.monthly_amount}</td>
                <td className="py-3">{a.created_at}</td>
                <td className="py-3">{a.updated_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}