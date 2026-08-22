import { useAuth } from '../context/AuthContext.jsx';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { IconUser } from '../components/Icons.jsx';

export default function Profile() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  useEffect(() => { api.trips().then((data) => setTrips(data.trips)).catch(() => {}); }, []);
  const name = user ? `${user.first_name} ${user.last_name}`.trim() : 'Loading profile…';
  const location = [user?.city, user?.country].filter(Boolean).join(', ') || 'Location not provided';
  return <div className="page"><div className="card card--pad profile-head"><div className="profile-head__avatar"><IconUser width={34} height={34} /></div><div className="stack" style={{ flex: 1, gap: 6 }}><h1 style={{ fontSize: 22 }}>{name}</h1><p className="muted" style={{ fontSize: 13.5 }}>{user?.email || ''} · {location}{user?.phone_number ? ` · ${user.phone_number}` : ''}</p>{user?.additional_info && <p className="muted">{user.additional_info}</p>}</div></div><section style={{ marginTop: 28 }}><div className="section-label">Saved trips <span className="section-label__count">{trips.length}</span></div>{trips.length === 0 ? <div className="card card--pad empty-state"><h3>No trips yet</h3><p>Create a trip and it will appear here.</p></div> : <div className="profile-grid">{trips.map((trip) => <div key={trip.id} className="profile-tile"><div className="profile-tile__thumb" /><strong style={{ fontSize: 12.5, padding: '12px' }}>{trip.name}</strong><span className="muted" style={{ padding: '0 12px 12px' }}>{trip.place}</span></div>)}</div>}</section></div>;
}
