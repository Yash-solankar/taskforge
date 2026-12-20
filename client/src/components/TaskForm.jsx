import { useState } from "react";
import { parseError } from '../services/api'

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

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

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

  const select = (k, options) => (
    <select className="border rounded p-2 w-full capitalize" value={form[k]} onChange={set(k)}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      {error.message && <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error.message}</p>}
      <div>
        <input placeholder="Title" className="w-full border rounded p-2" value={form.title} onChange={set('title')} />
        {error.fields.title && <p className="text-red-600 text-xs">{error.fields.title}</p>}
      </div>
      <div>
        <textarea placeholder="Description" rows={3} className="w-full border rounded p-2"
          value={form.description} onChange={set('description')} />
        {error.fields.description && <p className="text-red-600 text-xs">{error.fields.description}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {select('type', ['task', 'bug'])}
        {select('priority', ['low', 'medium', 'high'])}
        {select('status', ['todo', 'in-progress', 'completed'])}
        <input type="date" className="border rounded p-2" value={form.deadline} onChange={set('deadline')} />
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        <button disabled={saving} className="px-3 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}