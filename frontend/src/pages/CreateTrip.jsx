import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function CreateTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', place: '', start_date: '', end_date: '', description: '', is_public: false });
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const submit = async (event) => { event.preventDefault(); setError(''); setLoading(true); try { const trip = await api.createTrip(form); navigate(`/app/trips/itinerary/view?trip=${trip.id}`); } catch (err) { setError(err.message); } finally { setLoading(false); } };
  return <div className="page"><div className="page-head"><div><span className="page-head__eyebrow">New trip</span><h1>Plan a new trip</h1><p className="page-head__sub">This trip will be saved to your account.</p></div></div>
    <form className="card card--pad" onSubmit={submit}><div className="field-row"><div className="field"><label htmlFor="name">Trip name</label><input id="name" value={form.name} onChange={update('name')} required /></div><div className="field"><label htmlFor="place">Destination</label><input id="place" value={form.place} onChange={update('place')} required /></div></div><div className="field-row"><div className="field"><label htmlFor="start_date">Start date</label><input id="start_date" type="date" value={form.start_date} onChange={update('start_date')} required /></div><div className="field"><label htmlFor="end_date">End date</label><input id="end_date" type="date" value={form.end_date} onChange={update('end_date')} required /></div></div><div className="field"><label htmlFor="description">Description</label><textarea id="description" value={form.description} onChange={update('description')} /></div><label className="row gap-6"><input type="checkbox" checked={form.is_public} onChange={(event) => setForm({ ...form, is_public: event.target.checked })} /> Make this trip public</label>{error && <p className="error-text">{error}</p>}<div className="row" style={{ justifyContent: 'flex-end', marginTop: 22 }}><button className="btn btn--primary" disabled={loading}>{loading ? 'Saving…' : 'Create trip'}</button></div></form>
  </div>;
}
