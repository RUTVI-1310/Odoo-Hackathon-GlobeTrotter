import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { IconCamera } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = {
  firstName: '', lastName: '', email: '', phone: '',
  city: '', country: '', info: '',
};

export default function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [wasValidated, setWasValidated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await signUp({ first_name: form.firstName, last_name: form.lastName, email: form.email, password, phone: form.phone || null, city: form.city || null, country: form.country || null, additional_info: form.info || null });
      navigate('/app');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <AuthLayout
      eyebrow="Create account"
      title="Join GlobalTrotter"
      subtitle="Set up your profile so trips and itineraries save under your name."
    >
      <button type="button" className="auth-form-photo" style={{ cursor: 'pointer' }} aria-label="Upload a photo">
        <IconCamera width={26} height={26} />
      </button>

      <form onSubmit={handleSubmit} onInvalid={() => setWasValidated(true)} className={wasValidated ? 'was-validated' : ''}>
        <div className="field-row">
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <input id="firstName" type="text" placeholder="Aiko" value={form.firstName} onChange={update('firstName')} required />
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" type="text" placeholder="Tanaka" value={form.lastName} onChange={update('lastName')} required />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" placeholder="aiko@example.com" value={form.email} onChange={update('email')} required pattern=".*\.com" title="Email must end in .com" />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" placeholder="+1 555 010 2938" value={form.phone} onChange={update('phone')} />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="city">City</label>
            <input id="city" type="text" placeholder="Osaka" value={form.city} onChange={update('city')} />
          </div>
          <div className="field">
            <label htmlFor="country">Country</label>
            <input id="country" type="text" placeholder="Japan" value={form.country} onChange={update('country')} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="info">Additional information</label>
          <textarea id="info" placeholder="Travel style, dietary needs, anything worth knowing before a trip is planned around you." value={form.info} onChange={update('info')} />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" minLength="8" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>{loading ? 'Creating account…' : 'Register'}</button>
      </form>

      <p className="auth-foot">
        Already have an account? <Link to="/login" className="link-btn">Log in</Link>
      </p>
    </AuthLayout>
  );
}
