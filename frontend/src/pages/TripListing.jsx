import { Link } from 'react-router-dom';
import { trips } from '../data/mockData.js';
import { IconArrowRight, IconMap } from '../components/Icons.jsx';

const groups = [
  { key: 'ongoing', label: 'Ongoing', stamp: 'stamp--ongoing' },
  { key: 'upcoming', label: 'Upcoming', stamp: 'stamp--upcoming' },
  { key: 'completed', label: 'Completed', stamp: 'stamp--completed' },
];

export default function TripListing() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Your trips</span>
          <h1>My Trips</h1>
          <p className="page-head__sub">Every trip you&apos;ve planned, grouped by where it stands right now.</p>
        </div>
        <Link to="/app/trips/new" className="btn btn--primary">Plan a trip</Link>
      </div>

      <div className="stack gap-16">
        {groups.map((g) => {
          const list = trips.filter((t) => t.status === g.key);
          return (
            <section key={g.key}>
              <div className="section-label">{g.label} <span className="section-label__count">{list.length}</span></div>

              {list.length === 0 ? (
                <div className="card card--pad empty-state">
                  <IconMap width={30} height={30} />
                  <h3>Nothing here yet</h3>
                  <p>Trips will show up in this group once they match — {g.label.toLowerCase()}.</p>
                </div>
              ) : (
                <div className="stack gap-10">
                  {list.map((t) => (
                    <Link to="/app/trips/itinerary" key={t.id} className="trip-row card">
                      <div className="trip-row__thumb" style={{ backgroundImage: `url(${t.imgUrl})` }} />
                      <div className="stack" style={{ flex: 1, gap: 4 }}>
                        <div className="row" style={{ gap: 10 }}>
                          <strong style={{ fontSize: 15 }}>{t.name}</strong>
                          <span className={`stamp ${g.stamp}`}>{g.label}</span>
                        </div>
                        <span className="muted" style={{ fontSize: 13 }}>{t.summary}</span>
                        <span className="mono muted" style={{ fontSize: 11.5 }}>{t.dates} · ${t.budget.toLocaleString()} budget</span>
                      </div>
                      <IconArrowRight width={16} height={16} style={{ opacity: 0.5, flexShrink: 0 }} />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <style>{`
        .trip-row {
          display: flex; align-items: center; gap: 16px; padding: 14px 18px;
          transition: box-shadow 0.15s ease, transform 0.15s ease;
        }
        .trip-row:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
        .trip-row__thumb {
          width: 56px; height: 56px; border-radius: var(--radius-sm); flex-shrink: 0;
          background-size: cover; background-position: center; background-color: var(--primary-light);
        }
      `}</style>
    </div>
  );
}
