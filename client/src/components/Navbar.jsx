import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <nav className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link to="/" className="font-bold text-lg">TaskForge</Link>
        <Link to="/" className="text-sm hover:underline">Dashboard</Link>
        <Link to="/projects" className="text-sm hover:underline">Projects</Link>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="hidden sm:inline">{user.name}</span>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="bg-slate-700 px-3 py-1 rounded hover:bg-slate-600"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}