import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useMeta from '../lib/useMeta';
import AuthShell, { PasswordField } from '../components/AuthShell';
import Field from '../components/Field';

const Register = () => {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [mismatch, setMismatch] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  useMeta('Create an account | NOVA Agency', 'Create a NOVA Agency account to request services and follow your projects.');

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name.toLowerCase().includes('password')) setMismatch(false);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setMismatch(true);
      document.getElementById('confirmPassword')?.focus();
      return;
    }
    setLoading(true);
    const { confirmPassword, ...account } = form;
    const result = await register(account);
    if (!result.success) setLoading(false);
  };

  return (
    <AuthShell prop="bag" title="Create your account.">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="Full name" name="full_name" autoComplete="name" maxLength={100} value={form.full_name} onChange={onChange} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={100} value={form.email} onChange={onChange} />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={20} optional value={form.phone} onChange={onChange} />
        <PasswordField label="Password" name="password" autoComplete="new-password" value={form.password} onChange={onChange} />
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={onChange}
          error={mismatch ? 'The two passwords don’t match.' : ''}
        />
        <button type="submit" disabled={loading} className="btn btn-black btn-on-white w-full">
          {loading ? 'Creating account' : 'Create account'}
        </button>
      </form>
      <p className="mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-link">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;
