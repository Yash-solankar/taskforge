import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import api, { parseError } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import FilterBar from '../components/FilterBar';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', type: '', sort: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // { task? }
  const [history, setHistory] = useState(null); // { task, logs }
  const controllerRef = useRef(null); // holds the controller of the latest task request

  const search = useDebounce(filters.search, 400);

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then((r) => setProject(r.data.data))
      .catch((e) => setError(parseError(e).message));
  }, [id]);

  const loadTasks = useCallback(() => {
    controllerRef.current?.abort(); // cancel the previous request
    const controller = new AbortController();
    controllerRef.current = controller;

    const params = { search, status: filters.status, priority: filters.priority, type: filters.type, sort: filters.sort };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    setLoading(true);

    api.get(`/projects/${id}/tasks`, { params, signal: controller.signal })
      .then((r) => { setTasks(r.data.data); setTotal(r.data.meta.total); setError(''); })
      .catch((e) => {
        if (axios.isCancel(e)) return; // a cancelled request is not an error
        setError(parseError(e).message);
      })
      .finally(() => {
        // only the latest request is allowed to turn loading off
        if (controllerRef.current === controller) setLoading(false);
      });
  }, [id, search, filters.status, filters.priority, filters.type, filters.sort]);

  useEffect(() => {
    loadTasks();
    return () => controllerRef.current?.abort(); // cancel on unmount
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

  const removeTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      loadTasks();
    } catch (e) { setError(parseError(e).message); }
  };

  const showHistory = async (task) => {
    try {
      const r = await api.get(`/tasks/${task._id}/activity`);
      setHistory({ task, logs: r.data.data });
    } catch (e) { setError(parseError(e).message); }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Link to="/projects" className="text-sm text-blue-600">&larr; Back to projects</Link>
      <div className="flex justify-between items-start my-3">
        <div>
          <h1 className="text-2xl font-bold">{project?.name || 'Project'}</h1>
          {project?.description && <p className="text-slate-600 text-sm">{project.description}</p>}
        </div>
        <button onClick={() => setModal({})} className="bg-blue-600 text-white px-3 py-2 rounded">
          + Add task
        </button>
      </div>

      <FilterBar filters={filters} setFilters={setFilters} />
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      {loading && <p>Loading tasks...</p>}
      {!loading && !error && tasks.length === 0 && (
        <p className="text-center text-slate-500 py-12">No tasks match. Add one or change the filters.</p>
      )}

      <p className="text-xs text-slate-500 mb-2">{total} task(s)</p>
      <div className="space-y-3">
        {tasks.map((t) => (
          <TaskCard key={t._id} task={t} onStatusChange={changeStatus}
            onEdit={(task) => setModal({ task })} onDelete={removeTask} onHistory={showHistory} />
        ))}
      </div>

      {modal && (
        <Modal title={modal.task ? 'Edit task' : 'New task'} onClose={() => setModal(null)}>
          <TaskForm initial={modal.task} onSubmit={saveTask} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {history && (
        <Modal title={`History: ${history.task.title}`} onClose={() => setHistory(null)}>
          {history.logs.length === 0 && <p className="text-sm">No activity yet.</p>}
          <ul className="space-y-2 text-sm">
            {history.logs.map((l) => (
              <li key={l._id} className="border-b pb-2">
                <span className="font-medium capitalize">{l.action.replace('_', ' ')}</span>
                <span className="text-slate-500"> &middot; {new Date(l.createdAt).toLocaleString()}</span>
                {l.changes?.status && (
                  <div className="text-slate-600">
                    {l.changes.status.from} &rarr; {l.changes.status.to}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}