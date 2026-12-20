const Sel = ({ value, onChange, options, label }) => (
  <select className="border rounded p-2 text-sm bg-white" value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{label}</option>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
  </select>
);

export default function FilterBar({ filters, setFilters }) {
  const set = (k) => (v) => setFilters({ ...filters, [k]: v });
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <input placeholder="Search title..." className="border rounded p-2 text-sm flex-1 min-w-40"
        value={filters.search} onChange={(e) => set('search')(e.target.value)} />
      <Sel label="All status" value={filters.status} onChange={set('status')}
        options={[['todo', 'Todo'], ['in-progress', 'In progress'], ['completed', 'Completed']]} />
      <Sel label="All priority" value={filters.priority} onChange={set('priority')}
        options={[['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]} />
      <Sel label="Task & bug" value={filters.type} onChange={set('type')}
        options={[['task', 'Task'], ['bug', 'Bug']]} />
      <Sel label="Newest first" value={filters.sort} onChange={set('sort')}
        options={[['deadline', 'Deadline (soonest)'], ['-deadline', 'Deadline (latest)'], ['createdAt', 'Oldest first']]} />
    </div>
  );
}