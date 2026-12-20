import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { parseError } from '../services/api';
import Modal from '../components/Modal';

function ProjectForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    deadline: initial?.deadline ? initial.deadline.slice(0, 10) : '',
  });
  const [error, setError] = useState({ message: '', fields: {} });
  const [saving, setSaving] = useState(false);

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
    <form onSubmit={submit} className="space-y-3">
      {error.message && <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error.message}</p>}
      <div>
        <input placeholder="Project name" className="w-full border rounded p-2" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        {error.fields.name && <p className="text-red-600 text-xs">{error.fields.name}</p>}
      </div>
      <textarea placeholder="Description" className="w-full border rounded p-2" rows={3}
        value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <input type="date" className="w-full border rounded p-2" value={form.deadline}
        onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        <button disabled={saving} className="px-3 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // null | { project?: obj }

  const load = () =>
    api.get('/projects?limit=50')
      .then((r) => { setProjects(r.data.data); setError(''); })
      .catch((e) => setError(parseError(e).message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const save = async (data) => {
    if (modal.project) await api.put(`/projects/${modal.project._id}`, data);
    else await api.post('/projects', data);
    setModal(null);
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}" and all its tasks?`)) return;
    try {
      await api.delete(`/projects/${p._id}`);
      load();
    } catch (e) {
      setError(parseError(e).message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button onClick={() => setModal({})} className="bg-blue-600 text-white px-3 py-2 rounded">
          + New project
        </button>
      </div>

      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {loading && <p>Loading projects...</p>}
      {!loading && !error && projects.length === 0 && (
        <p className="text-center text-slate-500 py-12">No projects yet. Create your first one.</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {projects.map((p) => (
          <div key={p._id} className="bg-white rounded-lg shadow p-4 flex flex-col">
            <Link to={`/projects/${p._id}`} className="font-semibold text-lg text-blue-700 hover:underline">
              {p.name}
            </Link>
            <p className="text-sm text-slate-600 flex-1 mt-1">{p.description || 'No description'}</p>
            {p.deadline && (
              <p className="text-xs text-slate-500 mt-2">Due {new Date(p.deadline).toLocaleDateString()}</p>
            )}
            <div className="flex gap-3 mt-3 text-sm">
              <button onClick={() => setModal({ project: p })} className="text-blue-600">Edit</button>
              <button onClick={() => remove(p)} className="text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={modal.project ? 'Edit project' : 'New project'} onClose={() => setModal(null)}>
          <ProjectForm initial={modal.project} onSubmit={save} onCancel={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}