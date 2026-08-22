import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function ActivitySearch() {
  const [query, setQuery] = useState(''); const [cities, setCities] = useState([]); const [error, setError] = useState('');
  useEffect(() => { const timer = setTimeout(() => api.cities(query).then((result) => setCities(result.cities)).catch((err) => setError(err.message)), 250); return () => clearTimeout(timer); }, [query]);
  return <div className="page"><div className="page-head"><div><span className="page-head__eyebrow">Discover</span><h1>Destination search</h1><p className="page-head__sub">Search destinations from the connected PostgreSQL catalog.</p></div></div><div className="topbar__search" style={{ maxWidth: '100%', marginBottom: 20 }}><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cities or countries…" /></div>{error && <p className="error-text">{error}</p>}<div className="section-label">Results <span className="section-label__count">{cities.length}</span></div><div className="stack gap-10">{cities.map((city) => <article key={city.id} className="result-row card"><div className="stack" style={{ gap: 3 }}><strong>{city.name}, {city.country}</strong><span className="muted">{city.description || 'Explore this destination.'}</span></div><span className="mono muted">{city.is_popular ? 'Popular' : 'Destination'}</span></article>)}{!cities.length && !error && <div className="card card--pad empty-state"><h3>No destinations found</h3></div>}</div></div>;
}
