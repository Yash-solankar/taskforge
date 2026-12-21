import { useEffect, useState } from 'react';
import api, { parseError } from '../services/api';

const Stat = ({ label, value, color }) => (
  <div className="bg-white rounded-lg shadow p-4">
    <p className="text-sm text-slate-500">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
  </div>
);

const Bars = ({ title, data, total }) => (
  <div className="bg-white rounded-lg shadow p-4">
    <h3 className="font-semibold mb-3">{title}</h3>
    {Object.entries(data).map(([k, v]) => (
      <div key={k} className="mb-2">
        <div className="flex justify-between text-sm capitalize"><span>{k}</span><span>{v}</span></div>
        <div className="h-2 bg-slate-200 rounded">
          <div className="h-2 bg-blue-500 rounded" style={{ width: total ? `${(v / total) * 100}%` : '0%' }} />
        </div>
      </div>
    ))}
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((r) => setStats(r.data.data))
      .catch((e) => setError(parseError(e).message));
  }, []);

  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!stats) return <p className="p-8">Loading dashboard...</p>;

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
        <Stat label="Projects" value={stats.totalProjects} color="text-slate-800" />
        <Stat label="Total tasks" value={stats.totalTasks} color="text-slate-800" />
        <Stat label="Completed" value={stats.completed} color="text-green-600" />
        <Stat label="Pending" value={stats.pending} color="text-amber-600" />
        <Stat label="Overdue" value={stats.overdue} color="text-red-600" />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <Bars title="Tasks by status" data={stats.byStatus} total={stats.totalTasks} />
        <Bars title="Tasks by priority" data={stats.byPriority} total={stats.totalTasks} />
      </div>
    </div>
  );
}