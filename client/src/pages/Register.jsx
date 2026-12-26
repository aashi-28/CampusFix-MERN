import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getError } from '../api/axios';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setLoading(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate('/student', { replace: true });
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  const cls = 'w-full rounded-lg border border-slate-300 px-3 py-2';
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl bg-white p-8 shadow">
      <h2 className="mb-1 text-2xl font-bold">Create account</h2>
      <p className="mb-6 text-sm text-slate-500">Student registration</p>
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <input name="name" placeholder="Full name" value={form.name} onChange={change} className={cls} />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} className={cls} />
        <input name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={change} className={cls} />
        <input name="confirm" type="password" placeholder="Confirm password" value={form.confirm} onChange={change} className={cls} />
        <button disabled={loading} className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-600">
          Login
        </Link>
      </p>
    </div>
  );
}
