import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useMeta from '../lib/useMeta';
import AuthShell, { PasswordField } from '../components/AuthShell';
import Field from '../components/Field';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  useMeta('Sign in | NOVA Agency', 'Sign in to follow your projects with NOVA Agency.');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(form.email, form.password);
    // On success the page navigates away; on failure login() has already shown why.
    if (!result.success) setLoading(false);
  };

  return (
    <AuthShell prop="laptop" title="Sign in to your projects.">
      <form onSubmit={onSubmit} className="space-y-6">
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} />
        <PasswordField label="Password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} />
        <button type="submit" disabled={loading} className="btn btn-black btn-on-white w-full">
          {loading ? 'Signing in' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6">
        New here?{' '}
        <Link to="/register" className="text-link">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;
