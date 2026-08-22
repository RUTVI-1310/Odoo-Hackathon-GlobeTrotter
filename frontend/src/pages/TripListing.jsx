import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { IconArrowRight, IconMap } from '../components/Icons.jsx';

const groups = [
  { key: 'ongoing', label: 'Ongoing', stamp: 'stamp--ongoing' },
  { key: 'upcoming', label: 'Upcoming', stamp: 'stamp--upcoming' },
  { key: 'completed', label: 'Completed', stamp: 'stamp--completed' },
];

export default function TripListing() {
  const [trips, setTrips] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api.trips().then((data) => setTrips(data.trips)).catch((err) => setError(err.message)); }, []);
  return <div className="page">
    <div className="page-head"><div><span className="page-head__eyebrow">Your trips</span><h1>My Trips</h1><p className="page-head__sub">Every trip you&apos;ve planned, grouped by status.</p></div><Link to="/app/trips/new" className="btn btn--primary">Plan a trip</Link></div>
    {error && <p className="error-text">{error}</p>}
    <div className="stack gap-16">{groups.map((group) => { const list = trips.filter((trip) => trip.status === group.key); return <section key={group.key}>
      <div className="section-label">{group.label} <span className="section-label__count">{list.length}</span></div>
      {list.length === 0 ? <div className="card card--pad empty-state"><IconMap width={30} height={30} /><h3>Nothing here yet</h3></div> : <div className="stack gap-10">{list.map((trip) => <Link to={`/app/trips/itinerary/view?trip=${trip.id}`} key={trip.id} className="trip-row card"><div className="stack" style={{ flex: 1, gap: 4 }}><div className="row" style={{ gap: 10 }}><strong style={{ fontSize: 15 }}>{trip.name}</strong><span className={`stamp ${group.stamp}`}>{group.label}</span></div><span className="muted">{trip.place}</span><span className="mono muted" style={{ fontSize: 11.5 }}>{trip.start_date} · {trip.end_date}</span></div><IconArrowRight width={16} height={16} /></Link>)}</div>}
    </section>; })}</div>
  </div>;
}
