import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { parseError } from '../services/api';
import Field from './Field';
import Alert from './Alert';

function Segment({ value, options, onChange }) {
  return (
    <div className="grid grid-flow-col gap-1 rounded-xl bg-slate-100 p-1">
      {options.map(([v, label]) => (
        <button
          type="button"
          key={v}
          onClick={() => onChange(v)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            value === v ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const Label = ({ children }) => (
  <label className="mb-1.5 block text-sm font-medium text-slate-700">{children}</label>
);

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    type: initial?.type || 'task',
    priority: initial?.priority || 'medium',
    status: initial?.status || 'todo',
    deadline: initial?.deadline ? initial.deadline.slice(0, 10) : '',
  });
  const [error, setError] = useState({ message: '', fields: {} });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError({ message: '', fields: {} });
    try {
      await onSubmit({ ...form, deadline: form.deadline || null });
    } catch (err) {
      setError(parseError(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error.message}</Alert>
      <Field label="Title" placeholder="What needs to be done?"
        value={form.title} onChange={(e) => set('title', e.target.value)} error={error.fields.title} />
      <div>
        <Label>Description</Label>
        <textarea rows={3} placeholder="Add more details (optional)" className="input resize-none"
          value={form.description} onChange={(e) => set('description', e.target.value)} />
        {error.fields.description && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{error.fields.description}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Type</Label>
          <Segment value={form.type} onChange={(v) => set('type', v)}
            options={[['task', 'Task'], ['bug', 'Bug']]} />
        </div>
        <div>
          <Label>Priority</Label>
          <Segment value={form.priority} onChange={(v) => set('priority', v)}
            options={[['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]} />
        </div>
        <div>
          <Label>Status</Label>
          <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <Field label="Deadline (optional)" type="date"
          value={form.deadline} onChange={(e) => set('deadline', e.target.value)} error={error.fields.deadline} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button disabled={saving} className="btn-primary">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving...' : 'Save task'}
        </button>
      </div>
    </form>
  );
}