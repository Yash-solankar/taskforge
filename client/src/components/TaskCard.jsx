import {
  Bug, ListChecks, CalendarDays, Pencil, Trash2, History, CheckCircle2, Circle,
} from 'lucide-react';

const priority = {
  low: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', edge: 'border-l-emerald-400' },
  medium: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', edge: 'border-l-amber-400' },
  high: { badge: 'bg-red-50 text-red-700 ring-red-200', edge: 'border-l-red-400' },
};
const statusStyle = {
  todo: 'bg-slate-100 text-slate-700',
  'in-progress': 'bg-amber-100 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete, onHistory }) {
  const done = task.status === 'completed';
  const overdue = task.deadline && !done && new Date(task.deadline) < new Date();
  const p = priority[task.priority];

  return (
    <div className={`card animate-fade-up flex gap-3 border-l-4 p-4 transition hover:shadow-md ${p.edge}`}>
      <button
        onClick={() => onStatusChange(task, done ? 'todo' : 'completed')}
        title={done ? 'Mark as to do' : 'Mark as completed'}
        className="mt-0.5 shrink-0 text-slate-300 transition hover:text-emerald-500"
      >
        {done ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : <Circle className="h-6 w-6" />}
      </button>

      <div className="min-w-0 flex-1">
        <h3 className={`font-semibold ${done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
          {task.title}
        </h3>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {task.type === 'bug' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
              <Bug className="h-3.5 w-3.5" /> Bug
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              <ListChecks className="h-3.5 w-3.5" /> Task
            </span>
          )}
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${p.badge}`}>
            {task.priority}
          </span>
          {task.deadline && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
              overdue ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
            }`}>
              <CalendarDays className="h-3.5 w-3.5" />
              {new Date(task.deadline).toLocaleDateString()}
              {overdue && ' (overdue)'}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-200 ${statusStyle[task.status]}`}
          >
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
          <div className="flex gap-1">
            <button onClick={() => onHistory(task)} aria-label="View history"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <History className="h-4 w-4" />
            </button>
            <button onClick={() => onEdit(task)} aria-label="Edit task"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600">
              <Pencil className="h-4 w-4" />
            </button>
            <button onClick={() => onDelete(task)} aria-label="Delete task"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}