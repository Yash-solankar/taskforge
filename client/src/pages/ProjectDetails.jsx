import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Plus, FolderKanban, CalendarDays, ClipboardList, SearchX } from 'lucide-react';
import api, { parseError } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Alert from '../components/Alert';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import FilterBar from '../components/FilterBar';

const emptyFilters = { search: '', status: '', priority: '', type: '', sort: '' };

const describe = (l) => {
  if (l.action === 'created') return 'Task created';
  if (l.action === 'status_changed' && l.changes?.status) {
    return `Status changed: ${l.changes.status.from} → ${l.changes.status.to}`;
  }
  const fields = Object.keys(l.changes || {}).join(', ');
  return fields ? `Updated ${fields}` : 'Task updated';
};

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // { task? }
  const [history, setHistory] = useState(null); // { task, logs }
  const [confirm, setConfirm] = useState(null); // task to delete
  const controllerRef = useRef(null);

  const search = useDebounce(filters.search, 400);
  const hasFilters = Object.values(filters).some(Boolean);

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then((r) => setProject(r.data.data))
      .catch((e) => setError(parseError(e).message));
  }, [id]);

  const loadTasks = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const params = { search, status: filters.status, priority: filters.priority, type: filters.type, sort: filters.sort };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    setLoading(true);

    api.get(`/projects/${id}/tasks`, { params, signal: controller.signal })
      .then((r) => { setTasks(r.data.data); setTotal(r.data.meta.total); setError(''); })
      .catch((e) => {
        if (axios.isCancel(e)) return;
        setError(parseError(e).message);
      })
      .finally(() => {
        if (controllerRef.current === controller) setLoading(false);
      });
  }, [id, search, filters.status, filters.priority, filters.type, filters.sort]);

  useEffect(() => {
    loadTasks();
    return () => controllerRef.current?.abort();
  }, [loadTasks]);

  const saveTask = async (data) => {
    if (modal.task) await api.put(`/tasks/${modal.task._id}`, data);
    else await api.post(`/projects/${id}/tasks`, data);
    setModal(null);
    loadTasks();
  };

  const changeStatus = async (task, status) => {
    try {
      await api.patch(`/tasks/${task._id}/status`, { status });
      loadTasks();
    } catch (e) { setError(parseError(e).message); }
  };

  const removeTask = async () => {
    try {
      await api.delete(`/tasks/${confirm._id}`);
      loadTasks();
    } catch (e) {
      setError(parseError(e).message);
    } finally {
      setConfirm(null);
    }
  };

  const showHistory = async (task) => {
    try {
      const r = await api.get(`/tasks/${task._id}/activity`);
      setHistory({ task, logs: r.data.data });
    } catch (e) { setError(parseError(e).message); }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-4xl px-4 py-8">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </Link>

      <div className="card my-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 items-center gap-4">
          <span className="bg-brand flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md shadow-indigo-500/30">
            <FolderKanban className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900">
              {project?.name || 'Project'}
            </h1>
            {project?.description && <p className="text-sm text-slate-500">{project.description}</p>}
            {project?.deadline && (
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" />
                Due {new Date(project.deadline).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
        <button onClick={() => setModal({})} className="btn-primary">
          <Plus className="h-4 w-4" /> Add task
        </button>
      </div>

      <FilterBar filters={filters} setFilters={setFilters} />
      <div className="mb-3"><Alert>{error}</Alert></div>

      <p className="mb-3 text-sm font-medium text-slate-500">{total} task(s)</p>

      {loading && tasks.length === 0 && (
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 rounded-2xl bg-slate-200" />)}
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No tasks match your filters"
            text="Try a different search or clear the filters."
            action={<button onClick={() => setFilters(emptyFilters)} className="btn-secondary">Clear filters</button>}
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No tasks yet"
            text="Add your first task or bug to start tracking this project."
            action={<button onClick={() => setModal({})} className="btn-primary"><Plus className="h-4 w-4" /> Add task</button>}
          />
        )
      )}

      <div className={`space-y-3 transition ${loading && tasks.length > 0 ? 'opacity-60' : ''}`}>
        {tasks.map((t) => (
          <TaskCard key={t._id} task={t} onStatusChange={changeStatus}
            onEdit={(task) => setModal({ task })} onDelete={setConfirm} onHistory={showHistory} />
        ))}
      </div>

      {modal && (
        <Modal title={modal.task ? 'Edit task' : 'New task'} onClose={() => setModal(null)}>
          <TaskForm initial={modal.task} onSubmit={saveTask} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete task"
          message={`"${confirm.title}" and its history will be permanently deleted.`}
          onConfirm={removeTask}
          onCancel={() => setConfirm(null)}
        />
      )}

      {history && (
        <Modal title={`History: ${history.task.title}`} onClose={() => setHistory(null)}>
          {history.logs.length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
          <ol className="relative ml-2 space-y-5 border-l-2 border-slate-100 pl-6">
            {history.logs.map((l) => (
              <li key={l._id} className="relative">
                <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-indigo-500 ring-2 ring-indigo-100" />
                <p className="text-sm font-medium text-slate-800">{describe(l)}</p>
                <p className="text-xs text-slate-400">{new Date(l.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ol>
        </Modal>
      )}
    </div>
  );
}