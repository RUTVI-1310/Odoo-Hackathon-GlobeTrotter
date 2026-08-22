import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function ItineraryView() {
  const [params] = useSearchParams(); const tripId = params.get('trip');
  const [data, setData] = useState(null); const [error, setError] = useState('');
  useEffect(() => { if (tripId) api.itinerary(tripId).then(setData).catch((err) => setError(err.message)); }, [tripId]);
  if (!tripId) return <div className="page"><p className="error-text">Select a trip first.</p><Link to="/app/trips">Back to trips</Link></div>;
  return <div className="page"><div className="page-head"><div><span className="page-head__eyebrow">Itinerary</span><h1>{data?.trip?.name || 'Loading itinerary…'}</h1><p className="page-head__sub">{data?.trip?.place}</p></div><Link to="/app/trips" className="btn btn--soft">All trips</Link></div>{error && <p className="error-text">{error}</p>}{data?.itinerary?.length === 0 && <div className="card card--pad empty-state"><h3>No itinerary sections yet</h3><p>Add sections from the itinerary builder.</p></div>}<div className="stack gap-16">{data?.itinerary?.map(({ section, days }) => <section className="card card--pad" key={section.id}><h2>{section.title}</h2><p className="muted">{section.description || `${section.date_range_start} – ${section.date_range_end}`}</p>{days?.map((day) => <div className="stack gap-6" key={day.day}><div className="section-label">Day {day.day}</div>{day.activities?.map((activity) => <div className="row" style={{ justifyContent: 'space-between' }} key={activity.id}><strong>{activity.name}</strong><span className="muted">{activity.type} · ₹{activity.expense}</span></div>)}</div>)}</section>)}</div></div>;
}
