import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { IconUser, IconLock } from '../components/Icons.jsx';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [wasValidated, setWasValidated] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: replace with real auth call
    navigate('/app');
  };

  return (
    <AuthLayout
      eyebrow="Sign in"
      title="Welcome back"
      subtitle="Log in to pick up your trips right where you left them."
    >
      <div className="auth-form-photo"><IconUser width={30} height={30} /></div>

      <form onSubmit={handleSubmit} onInvalid={() => setWasValidated(true)} className={wasValidated ? 'was-validated' : ''}>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" type="text" placeholder="e.g. aiko.t" value={form.username} onChange={update('username')} autoComplete="username" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="••••••••" value={form.password} onChange={update('password')} autoComplete="current-password" required />
        </div>

        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
          <label className="row gap-6" style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
            <input type="checkbox" style={{ width: 14, height: 14 }} /> Remember me
          </label>
          <Link to="#" className="link-btn" style={{ fontSize: 12.5 }}>Forgot password?</Link>
        </div>

        <button type="submit" className="btn btn--primary btn--block">Log in</button>
      </form>

      <p className="auth-foot">
        New to GlobalTrotter? <Link to="/register" className="link-btn">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
