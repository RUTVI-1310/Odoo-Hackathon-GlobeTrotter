import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { IconPlus, IconCompass } from '../components/Icons.jsx';
import FlightPath from '../components/FlightPath.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [cities, setCities] = useState([]);
  const { user } = useAuth();
  useEffect(() => { api.dashboard().then(setData).catch(() => {}); }, []);
  useEffect(() => { api.cities().then((result) => setCities(result.cities.slice(0, 5))).catch(() => {}); }, []);
  const previousTrips = data?.upcoming_trips || [];
  return (
    <div className="page page--wide">
      <section className="hero-banner">
        <div className="hero-banner__text">
          <span className="page-head__eyebrow">Good afternoon{user ? `, ${user.first_name}` : ''}</span>
          <h1>Where&apos;s the next dotted line on your map?</h1>
          <p className="muted" style={{ maxWidth: '46ch', marginTop: 10, fontSize: 14 }}>
            Build an itinerary section by section, split the budget as you
            go, and keep it all in one place your travel group can see.
          </p>
          <Link to="/app/trips/new" className="btn btn--gold" style={{ marginTop: 18 }}>
            <IconPlus width={16} height={16} /> Plan a trip
          </Link>
        </div>
        <div className="hero-banner__art">
          <IconCompass width={72} height={72} stroke="#F6ECD3" />
        </div>
      </section>

      <FlightPath label="Regions" />

      <section>
        <div className="section-label">Popular destinations <span className="section-label__count">{cities.length}</span></div>
        <div className="tile-row">
          {cities.map((city) => (
            <button key={city.id} className="region-tile" style={{ backgroundImage: city.image_url ? `url(${city.image_url})` : undefined }}>
              <span className="region-tile__name">{city.name}, {city.country}</span>
            </button>
          ))}
        </div>
      </section>

      <FlightPath label="History" />

      <section>
        <div className="section-label">Upcoming trips <span className="section-label__count">{previousTrips.length}</span></div>
        <div className="prev-trip-row">
          {previousTrips.map((t) => (
            <div key={t.id} className="prev-trip-card">
              <div className="prev-trip-card__thumb" />
              <div className="stack" style={{ padding: '12px 14px' }}>
                <strong style={{ fontSize: 13.5 }}>{t.name}</strong>
                <span className="muted mono" style={{ fontSize: 11.5, marginTop: 3 }}>{t.start_date}</span>
              </div>
            </div>
          ))}
          <Link to="/app/trips/new" className="prev-trip-card prev-trip-card--add">
            <IconPlus width={20} height={20} />
            <span style={{ fontSize: 12.5, fontWeight: 600, marginTop: 6 }}>Plan a trip</span>
          </Link>
        </div>
      </section>

      <style>{`
        .hero-banner {
          background: var(--primary-dark);
          background-image: radial-gradient(circle at 85% 20%, rgba(200,155,60,0.18), transparent 50%);
          border-radius: var(--radius-lg);
          padding: 44px 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: #FBF9F1;
          margin-top: 6px;
        }
        .hero-banner h1 { color: #FBF9F1; font-size: 30px; max-width: 18ch; margin-top: 8px; }
        .hero-banner__art {
          width: 120px; height: 120px; border-radius: 50%;
          border: 1.4px dashed rgba(246,236,211,0.4);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .tile-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
        .region-tile {
          background-color: var(--surface); border: none; border-radius: var(--radius-md);
          padding: 18px 12px; text-align: left; box-shadow: var(--shadow-sm);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          display: flex; flex-direction: column; justify-content: flex-end; min-height: 120px;
          background-size: cover; background-position: center; position: relative; overflow: hidden;
          color: #FFF; text-shadow: 0 1px 4px rgba(0,0,0,0.6);
        }
        .region-tile::before {
          content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 70%); z-index: 1;
        }
        .region-tile:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .region-tile__name { position: relative; z-index: 2; font-size: 13px; font-weight: 600; line-height: 1.3; }
        .prev-trip-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .prev-trip-card {
          background: var(--surface); border: 1px solid var(--line-soft); border-radius: var(--radius-md);
          overflow: hidden; box-shadow: var(--shadow-sm); text-align: left;
        }
        .prev-trip-card__thumb { height: 84px; background-size: cover; background-position: center; background-color: var(--primary-light); }
        .prev-trip-card--add {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          border: 1.4px dashed var(--line); color: var(--ink-soft); min-height: 128px;
        }
        .prev-trip-card--add:hover { border-color: var(--primary); color: var(--primary); }
        @media (max-width: 900px) {
          .tile-row, .prev-trip-row { grid-template-columns: repeat(2, 1fr); }
          .hero-banner { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </div>
  );
}
