import { Search, X } from 'lucide-react';

const empty = { search: '', status: '', priority: '', type: '', sort: '' };

const Sel = ({ value, onChange, options, label }) => (
  <select className="input sm:w-40" value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{label}</option>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
  </select>
);

export default function FilterBar({ filters, setFilters }) {
  const set = (k) => (v) => setFilters({ ...filters, [k]: v });
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="card mb-4 flex flex-wrap items-center gap-3 p-3">
      <div className="relative min-w-48 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          placeholder="Search tasks..."
          className="input pl-10"
          value={filters.search}
          onChange={(e) => set('search')(e.target.value)}
        />
      </div>
      <Sel label="All status" value={filters.status} onChange={set('status')}
        options={[['todo', 'To do'], ['in-progress', 'In progress'], ['completed', 'Completed']]} />
      <Sel label="All priority" value={filters.priority} onChange={set('priority')}
        options={[['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]} />
      <Sel label="Tasks & bugs" value={filters.type} onChange={set('type')}
        options={[['task', 'Tasks'], ['bug', 'Bugs']]} />
      <Sel label="Newest first" value={filters.sort} onChange={set('sort')}
        options={[['deadline', 'Deadline (soonest)'], ['-deadline', 'Deadline (latest)'], ['createdAt', 'Oldest first']]} />
      {hasFilters && (
        <button onClick={() => setFilters(empty)}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-red-600">
          <X className="h-4 w-4" /> Clear
        </button>
      )}
    </div>
  );
}