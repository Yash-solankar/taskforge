import { useState } from "react";
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { parseError } from "../services/api";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState({ message: '', fields: {} });
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError({ message: '', fields: {} });
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  };

  const field = (name, type, placeholder) => (
    <div>
      <input type={type} placeholder={placeholder} className="w-full border rounded p-2"
        value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      {error.fields[name] && <p className="text-red-600 text-xs">{error.fields[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-sm mx-auto mt-16 bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Create account</h1>
      {error.message && <p className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error.message}</p>}
      <form onSubmit={submit} className="space-y-3">
        {field('name', 'text', 'Name')}
        {field('email', 'email', 'Email')}
        {field('password', 'password', 'Password (min 8 characters)')}
        <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded disabled:opacity-50">
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="text-sm mt-3">Have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
    </div>
  );
}