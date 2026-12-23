import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Citizen' });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Auth failed');
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl border space-y-4">
      <h2 className="text-xl font-bold">{isRegister ? 'Create Account' : 'Login'}</h2>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {isRegister && (
        <input
          placeholder="Full Name"
          className="w-full border rounded-lg px-3 py-2"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
      )}
      <input
        type="email"
        placeholder="Email"
        className="w-full border rounded-lg px-3 py-2"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />
      <input
        type="password"
        placeholder="Password (min 6 chars)"
        className="w-full border rounded-lg px-3 py-2"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />
      {isRegister && (
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="Citizen">Citizen</option>
          <option value="Admin">Admin</option>
        </select>
      )}
      <button className="w-full bg-emerald-600 text-white py-2 rounded-xl font-semibold">
        {isRegister ? 'Sign Up' : 'Login'}
      </button>
      <button
        type="button"
        onClick={() => setIsRegister((prev) => !prev)}
        className="text-sm text-emerald-700 underline"
      >
        {isRegister ? 'Already have an account? Login' : 'New user? Register'}
      </button>
    </form>
  );
}