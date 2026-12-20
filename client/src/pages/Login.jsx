import { useState } from "react";
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { parseError } from "../services/api";

export default function Login(){
    const { user, login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: ''})
    const [error, setError] = useState({ message: '', fields: {}})
    const [loading, setLoading] = useState(false)

    if(user){
        return <Navigate to='/' replace/>
    }

    const submit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError({message: '', fields: {}})
        try {
            await login(form)
            navigate('/')
        } catch(err) {
            setError(parseError(err))
        } finally {
            setLoading(false)
        }
    }

    return (
    <div className="max-w-sm mx-auto mt-16 bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {error.message && <p className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error.message}</p>}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <input type="email" placeholder="Email" className="w-full border rounded p-2"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {error.fields.email && <p className="text-red-600 text-xs">{error.fields.email}</p>}
        </div>
        <div>
          <input type="password" placeholder="Password" className="w-full border rounded p-2"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error.fields.password && <p className="text-red-600 text-xs">{error.fields.password}</p>}
        </div>
        <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded disabled:opacity-50">
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p className="text-sm mt-3">No account? <Link to="/register" className="text-blue-600">Register</Link></p>
    </div>
  )
}