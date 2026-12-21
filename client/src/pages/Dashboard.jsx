import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban, ListChecks, CheckCircle2, Hourglass, AlertTriangle, ArrowRight,
} from 'lucide-react';
import api, { parseError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const statCards = [
  { key: 'totalProjects', label: 'Projects', icon: FolderKanban, tone: 'bg-indigo-50 text-indigo-600' },
  { key: 'totalTasks', label: 'Total tasks', icon: ListChecks, tone: 'bg-sky-50 text-sky-600' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
  { key: 'pending', label: 'Pending', icon: Hourglass, tone: 'bg-amber-50 text-amber-600' },
  { key: 'overdue', label: 'Overdue', icon: AlertTriangle, tone: 'bg-red-50 text-red-600' },
];

const labels = {
  todo: 'To do', 'in-progress': 'In progress', completed: 'Completed',
  low: 'Low', medium: 'Medium', high: 'High',
};
const statusColor = { todo: 'bg-slate-400', 'in-progress': 'bg-amber-500', completed: 'bg-emerald-500' };
const priorityColor = { low: 'bg-emerald-500', medium: 'bg-amber-500', high: 'bg-red-500' };

function Bars({ title, data, total, colors }) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 font-semibold text-slate-900">{title}</h3>
      <div className="space-y-4">
        {Object.entries(data).map(([k, v]) => (
          <div key={k}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="text-slate-600">{labels[k] || k}</span>
              <span className="font-semibold text-slate-900">{v}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${colors[k]}`}
                style={{ width: total ? `${(v / total) * 100}%` : '0%' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-8">
      <div className="mb-8 h-10 w-64 rounded-xl bg-slate-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200" />
        ))}
      </div>
      <div className="mt-4 h-40 rounded-2xl bg-slate-200" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((r) => setStats(r.data.data))
      .catch((e) => setError(parseError(e).message));
  }, []);

  if (error) return <div className="mx-auto max-w-6xl px-4 py-8"><Alert>{error}</Alert></div>;
  if (!stats) return <Skeleton />;

  const percent = stats.totalTasks ? Math.round((stats.completed / stats.totalTasks) * 100) : 0;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Hello, {firstName}</h1>
          <p className="mt-1 text-sm text-slate-500">Here is what is happening across your projects.</p>
        </div>
        <Link to="/projects" className="btn-primary">
          View projects <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {statCards.map(({ key, label, icon: Icon, tone }) => (
          <div key={key} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-3xl font-extrabold text-slate-900">{stats[key]}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-brand mt-4 rounded-2xl p-6 text-white shadow-lg shadow-indigo-500/20">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-indigo-100">Overall progress</p>
            <p className="text-4xl font-extrabold">{percent}%</p>
          </div>
          <p className="text-sm text-indigo-100">
            {stats.completed} of {stats.totalTasks} tasks completed
          </p>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Bars title="Tasks by status" data={stats.byStatus} total={stats.totalTasks} colors={statusColor} />
        <Bars title="Tasks by priority" data={stats.byPriority} total={stats.totalTasks} colors={priorityColor} />
      </div>
    </div>
  );
}