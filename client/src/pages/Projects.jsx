import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, FolderKanban, FolderOpen, CalendarDays, Pencil, Trash2, ArrowRight, Loader2,
} from 'lucide-react';
import api, { parseError } from '../services/api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Field from '../components/Field';
import Alert from '../components/Alert';

const accents = [
  { bar: 'bg-indigo-500', tint: 'bg-indigo-50 text-indigo-600' },
  { bar: 'bg-violet-500', tint: 'bg-violet-50 text-violet-600' },
  { bar: 'bg-sky-500', tint: 'bg-sky-50 text-sky-600' },
  { bar: 'bg-emerald-500', tint: 'bg-emerald-50 text-emerald-600' },
  { bar: 'bg-amber-500', tint: 'bg-amber-50 text-amber-600' },
  { bar: 'bg-rose-500', tint: 'bg-rose-50 text-rose-600' },
];
const pick = (name) => accents[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % accents.length];

function ProjectForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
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

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error.message}</Alert>
      <Field label="Project name" placeholder="e.g. Website redesign"
        value={form.name} onChange={set('name')} error={error.fields.name} />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
        <textarea rows={3} placeholder="What is this project about?" className="input resize-none"
          value={form.description} onChange={set('description')} />
        {error.fields.description && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{error.fields.description}</p>
        )}
      </div>
      <Field label="Deadline (optional)" type="date"
        value={form.deadline} onChange={set('deadline')} error={error.fields.deadline} />
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button disabled={saving} className="btn-primary">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? 'Saving...' : 'Save project'}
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
  const [confirm, setConfirm] = useState(null); // project to delete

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

  const remove = async () => {
    try {
      await api.delete(`/projects/${confirm._id}`);
      load();
    } catch (e) {
      setError(parseError(e).message);
    } finally {
      setConfirm(null);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">Create a project, then add tasks and bugs to it.</p>
        </div>
        <button onClick={() => setModal({})} className="btn-primary">
          <Plus className="h-4 w-4" /> New project
        </button>
      </div>

      <div className="mb-4"><Alert>{error}</Alert></div>

      {loading && (
        <div className="grid animate-pulse gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-slate-200" />)}
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <EmptyState
          icon={FolderOpen}
          title="No projects yet"
          text="Projects keep your tasks organised. Create your first one to get started."
          action={<button onClick={() => setModal({})} className="btn-primary"><Plus className="h-4 w-4" /> Create project</button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const a = pick(p.name);
          const overdue = p.deadline && new Date(p.deadline) < new Date();
          return (
            <div key={p._id}
              className="card animate-fade-up flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
              <div className={`h-1.5 ${a.bar}`} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.tint}`}>
                    <FolderKanban className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <Link to={`/projects/${p._id}`}
                      className="block truncate font-semibold text-slate-900 hover:text-indigo-600">
                      {p.name}
                    </Link>
                    <p className="text-xs text-slate-400">
                      Created {new Date(p.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-slate-600">
                  {p.description || 'No description yet.'}
                </p>
                {p.deadline && (
                  <span className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                    overdue ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <CalendarDays className="h-3.5 w-3.5" />
                    Due {new Date(p.deadline).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                <Link to={`/projects/${p._id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-all hover:gap-2">
                  Open <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="flex gap-1">
                  <button onClick={() => setModal({ project: p })} aria-label="Edit project"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => setConfirm(p)} aria-label="Delete project"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal title={modal.project ? 'Edit project' : 'New project'} onClose={() => setModal(null)}>
          <ProjectForm initial={modal.project} onSubmit={save} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete project"
          message={`"${confirm.name}" and all its tasks will be permanently deleted. This cannot be undone.`}
          onConfirm={remove}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}