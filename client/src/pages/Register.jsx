import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parseError } from '../services/api';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import Alert from '../components/Alert';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState({ message: '', fields: {} });
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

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

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute to get started"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Alert>{error.message}</Alert>
        <Field label="Name" icon={User} autoComplete="name" placeholder="Your name"
          value={form.name} onChange={set('name')} error={error.fields.name} />
        <Field label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com"
          value={form.email} onChange={set('email')} error={error.fields.email} />
        <Field
          label="Password"
          icon={Lock}
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Use at least 8 characters"
          value={form.password}
          onChange={set('password')}
          error={error.fields.password}
          right={
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="text-slate-400 hover:text-slate-600"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <button disabled={loading} className="btn-primary w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}