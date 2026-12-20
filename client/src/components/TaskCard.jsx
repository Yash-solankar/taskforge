const priorityColor = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete, onHistory }) {
  const overdue = task.deadline && task.status !== 'completed' && new Date(task.deadline) < new Date();

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex justify-between gap-2">
        <h3 className={`font-semibold ${task.status === 'completed' ? 'line-through text-slate-400' : ''}`}>
          {task.type === 'bug' && <span className="text-red-600 mr-1">[BUG]</span>}
          {task.title}
        </h3>
        <span className={`text-xs px-2 py-1 rounded h-fit capitalize ${priorityColor[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      {task.description && <p className="text-sm text-slate-600 mt-1">{task.description}</p>}
      {task.deadline && (
        <p className={`text-xs mt-2 ${overdue ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
          Due {new Date(task.deadline).toLocaleDateString()} {overdue && '(overdue)'}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
        <select value={task.status} onChange={(e) => onStatusChange(task, e.target.value)}
          className="border rounded p-1 text-sm">
          <option value="todo">Todo</option>
          <option value="in-progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
        <button onClick={() => onEdit(task)} className="text-blue-600">Edit</button>
        <button onClick={() => onHistory(task)} className="text-slate-600">History</button>
        <button onClick={() => onDelete(task)} className="text-red-600">Delete</button>
      </div>
    </div>
  );
}