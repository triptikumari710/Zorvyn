import { useEffect, useState } from 'react';
import { getCategories, getRecent, getSummary, getTrends } from '../api/dashboard';
import StatCard from '../components/StatCard';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

// Helper: formats a number as Indian Rupees with 2 decimal places
const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

// Chart color palette for pie chart slices
const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

/**
 * Feature: Dashboard Summary Page (Analyst + Admin)
 * Fetches and displays:
 *  - Summary stat cards: total income, total expenses, net balance
 *  - Monthly bar chart: income vs expense trends over time
 *  - Category pie chart: spending/earning breakdown by category
 *  - Recent activity list: latest 5 financial records
 * All data is fetched in parallel on mount using Promise.all.
 */
const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all dashboard data in parallel on component mount
  useEffect(() => {
    Promise.all([getSummary(), getTrends(), getCategories(), getRecent({ limit: 5 })])
      .then(([s, t, c, r]) => {
        setSummary(s.data);

        // Merge income and expense entries into one object per month for the bar chart
        const trendMap = {};
        t.data.forEach(({ year, month, type, total }) => {
          const key = `${year}-${String(month).padStart(2, '0')}`;
          if (!trendMap[key]) trendMap[key] = { month: key };
          trendMap[key][type] = total;
        });
        setTrends(Object.values(trendMap).sort((a, b) => a.month.localeCompare(b.month)));

        setCategories(c.data);
        setRecent(r.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-6 text-gray-500">Loading dashboard...</p>;

  return (
    <div className="p-6 space-y-6">

      {/* Summary stat cards — total income, expenses, net balance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Income" value={fmt(summary?.totalIncome ?? 0)} color="text-green-600" />
        <StatCard label="Total Expenses" value={fmt(summary?.totalExpenses ?? 0)} color="text-red-500" />
        <StatCard
          label="Net Balance"
          value={fmt(summary?.netBalance ?? 0)}
          // Green if positive balance, red if negative
          color={summary?.netBalance >= 0 ? 'text-primary' : 'text-red-600'}
        />
      </div>

      {/* Monthly trends bar chart — income vs expense per month */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Monthly Trends</h2>
        {trends.length === 0 ? (
          <p className="text-gray-400 text-sm">No data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Category pie chart — breakdown of totals per category */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Category Breakdown</h2>
          {categories.length === 0 ? (
            <p className="text-gray-400 text-sm">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categories} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category }) => category}>
                  {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent activity list — latest 5 records */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Recent Activity</h2>
          {recent.length === 0 ? (
            <p className="text-gray-400 text-sm">No recent records</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recent.map((r) => (
                <li key={r._id} className="py-2 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium">{r.category}</p>
                    <p className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString()}</p>
                  </div>
                  {/* Green for income, red for expense */}
                  <span className={`text-sm font-semibold ${r.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                    {r.type === 'income' ? '+' : '-'}{fmt(r.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
