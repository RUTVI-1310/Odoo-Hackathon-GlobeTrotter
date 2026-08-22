import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const fallbackImage = 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=85';

export default function ActivitySearch() {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await api.cities(query);
        if (active) { setCities(result.cities); setError(''); }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  const openDestination = async (city) => {
    setSelectedCity(city);
    setActivities([]);
    try {
      const result = await api.discovery(city.id);
      setActivities(result.activities || []);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page discover-page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Discover</span>
          <h1>Find your next place</h1>
          <p className="page-head__sub">Browse destinations and activities from the connected travel catalog.</p>
        </div>
      </div>

      <label className="discover-search">
        <span>⌕</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cities or countries…" />
      </label>
      {error && <p className="error-text">{error}</p>}
      <div className="section-label">Destinations <span className="section-label__count">{loading ? '…' : cities.length}</span></div>

      <div className="destination-grid">
        {cities.map((city) => (
          <article key={city.id} className={`destination-card ${selectedCity?.id === city.id ? 'destination-card--active' : ''}`}>
            <img src={city.image_url || fallbackImage} alt={`${city.name}, ${city.country}`} />
            <div className="destination-card__body">
              <div className="destination-card__title"><h2>{city.name}</h2>{city.is_popular && <span>Popular</span>}</div>
              <p className="muted">{city.country}</p>
              <p>{city.description || 'Explore this destination.'}</p>
              <button className="btn btn--small btn--outline" onClick={() => openDestination(city)}>View activities</button>
            </div>
          </article>
        ))}
      </div>
      {!cities.length && !loading && !error && <div className="card card--pad empty-state"><h3>No destinations found</h3><p className="muted">Try another city or country.</p></div>}

      {selectedCity && <section className="discover-detail card">
        <div className="discover-detail__head"><div><span className="page-head__eyebrow">{selectedCity.country}</span><h2>Things to do in {selectedCity.name}</h2></div><button className="btn btn--small btn--outline" onClick={() => setSelectedCity(null)}>Close</button></div>
        <div className="activity-grid">
          {activities.map((activity) => <article key={activity.id} className="activity-card"><img src={activity.image_url || selectedCity.image_url || fallbackImage} alt={activity.name} /><div><h3>{activity.name}</h3><span className="activity-card__type">{activity.type}</span><p className="muted">{activity.description}</p><small>{Math.round(activity.duration_minutes / 60)}h · ₹{activity.estimated_expense} · ★ {activity.rating}</small></div></article>)}
          {!activities.length && <p className="muted">No activities have been added for this destination yet.</p>}
        </div>
      </section>}

      <style>{`
        .discover-search { display:flex; align-items:center; gap:10px; background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-md); padding:0 16px; margin:4px 0 24px; box-shadow:var(--shadow-sm); }
        .discover-search span { font-size:24px; color:var(--ink-soft); }
        .discover-search input { width:100%; border:0; padding:16px 0; background:transparent; outline:0; font:inherit; }
        .destination-grid, .activity-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(235px, 1fr)); gap:18px; }
        .destination-card, .activity-card { overflow:hidden; background:var(--surface); border:1px solid var(--line-soft); border-radius:var(--radius-md); box-shadow:var(--shadow-sm); }
        .destination-card--active { border-color:var(--primary); box-shadow:0 0 0 2px rgba(29,78,67,.12); }
        .destination-card > img { display:block; width:100%; height:158px; object-fit:cover; }
        .destination-card__body { padding:15px; } .destination-card__body p { margin:7px 0; font-size:13px; line-height:1.45; }
        .destination-card__title { display:flex; align-items:center; justify-content:space-between; gap:8px; } .destination-card h2, .discover-detail h2 { margin:0; font-size:19px; }
        .destination-card__title span, .activity-card__type { color:var(--primary); background:var(--primary-pale); border-radius:99px; padding:4px 8px; font-size:10px; font-weight:700; }
        .btn--small { padding:8px 11px; font-size:11px; margin-top:9px; } .discover-detail { padding:22px; margin-top:28px; } .discover-detail__head { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:18px; }
        .activity-card { display:grid; grid-template-columns:100px 1fr; gap:13px; padding:10px; } .activity-card img { width:100px; height:100%; min-height:105px; object-fit:cover; border-radius:8px; } .activity-card h3 { margin:3px 0 6px; font-size:14px; } .activity-card p { margin:9px 0; font-size:12px; line-height:1.4; } .activity-card small { color:var(--ink-soft); font-size:11px; }
        @media (max-width:600px) { .activity-card { grid-template-columns:1fr; } .activity-card img { width:100%; height:130px; } }
      `}</style>
    </div>
  );
}
