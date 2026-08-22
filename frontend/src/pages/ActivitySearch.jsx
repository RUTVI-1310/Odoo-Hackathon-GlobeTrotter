import { useMemo, useState } from 'react';
import { activityOptions } from '../data/mockData.js';
import { IconArrowRight } from '../components/Icons.jsx';

export default function ActivitySearch() {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return activityOptions;
    return activityOptions.filter((a) => a.title.toLowerCase().includes(query.toLowerCase()));
  }, [query]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Discover</span>
          <h1>Activity & city search</h1>
          <p className="page-head__sub">Look up a place or an activity to drop straight into an itinerary section.</p>
        </div>
      </div>

      <div className="topbar__search" style={{ maxWidth: '100%', marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Try “Paragliding”, “Kyoto”, or “night market”…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="section-label">Results <span className="section-label__count">{results.length}</span></div>

      <div className="stack gap-10">
        {results.length === 0 ? (
          <div className="card card--pad empty-state">
            <h3>No matches</h3>
            <p>Try a broader term, or check the spelling of the place you&apos;re after.</p>
          </div>
        ) : results.map((a) => (
          <button key={a.id} className="result-row card">
            <div className="stack" style={{ gap: 3 }}>
              <strong style={{ fontSize: 13.5 }}>{a.title}</strong>
              <span className="mono muted" style={{ fontSize: 11.5 }}>{a.meta}</span>
            </div>
            <IconArrowRight width={15} height={15} style={{ opacity: 0.5 }} />
          </button>
        ))}
      </div>

      <style>{`
        .result-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px; text-align: left; width: 100%;
          transition: border-color 0.15s ease;
        }
        .result-row:hover { border-color: var(--primary); }
      `}</style>
    </div>
  );
}
