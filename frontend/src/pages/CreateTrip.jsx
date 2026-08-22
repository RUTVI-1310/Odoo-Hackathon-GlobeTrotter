import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { activityOptions, regions } from '../data/mockData.js';
import { IconPlus } from '../components/Icons.jsx';
import FlightPath from '../components/FlightPath.jsx';

export default function CreateTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ startDate: '', place: '', endDate: '' });
  const [selected, setSelected] = useState(new Set());

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">New trip</span>
          <h1>Plan a new trip</h1>
          <p className="page-head__sub">Set the dates and destination, then pick a few activities to seed your itinerary.</p>
        </div>
      </div>

      <div className="card card--pad" style={{ marginBottom: 26 }}>
        <div className="field-row">
          <div className="field">
            <label htmlFor="place">Select a place</label>
            <input id="place" type="text" placeholder="e.g. Kyoto, Japan" value={form.place} onChange={update('place')} />
          </div>
          <div className="field">
            <label htmlFor="budget">Enter budget (Rs.)</label>
            <input id="budget" type="number" min="5000" placeholder="₹5000" value={form.budget || ''} onChange={update('budget')} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="start">Start date</label>
            <input id="start" type="date" value={form.startDate} onChange={update('startDate')} />
          </div>
          <div className="field">
            <label htmlFor="end">End date</label>
            <input id="end" type="date" value={form.endDate} onChange={update('endDate')} />
          </div>
        </div>
      </div>

      <FlightPath label="Suggestions" />

      <div className="section-label">
        Popular destinations
      </div>
      <div className="activity-grid" style={{ marginBottom: 32 }}>
        {regions.map((r) => {
          const isSelected = form.place === r.name;
          return (
            <button key={r.id} className={'activity-card' + (isSelected ? ' is-selected' : '')} onClick={() => setForm(f => ({ ...f, place: r.name }))}>
              <div className="activity-card__thumb" style={{ backgroundImage: `url(${r.imgUrl})` }} />
              <strong style={{ fontSize: 13, paddingBottom: 12 }}>{r.name}</strong>
            </button>
          );
        })}
      </div>

      <div className="section-label">
        Suggestions for places to visit / activities to perform
        <span className="section-label__count">{selected.size} selected</span>
      </div>

      <div className="activity-grid">
        {activityOptions.map((a) => {
          const isSelected = selected.has(a.id);
          return (
            <button key={a.id} className={'activity-card' + (isSelected ? ' is-selected' : '')} onClick={() => toggle(a.id)}>
              <div className="activity-card__thumb" style={{ backgroundImage: `url(${a.imgUrl})` }} />
              <strong style={{ fontSize: 12.5 }}>{a.title}</strong>
              <span className="muted mono" style={{ fontSize: 11 }}>{a.meta}</span>
            </button>
          );
        })}
      </div>

      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 28, gap: 10 }}>
        <button className="btn btn--ghost" onClick={() => navigate('/app')}>Cancel</button>
        <button className="btn btn--primary" onClick={() => navigate('/app/trips/itinerary')}>
          <IconPlus width={16} height={16} /> Build itinerary
        </button>
      </div>

      <style>{`
        .activity-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .activity-card {
          background: var(--surface); border: 1.4px solid var(--line-soft); border-radius: var(--radius-md);
          overflow: hidden; text-align: left; box-shadow: var(--shadow-sm);
          display: flex; flex-direction: column; gap: 3px; padding-bottom: 12px;
          transition: border-color 0.15s ease, transform 0.15s ease;
        }
        .activity-card:hover { transform: translateY(-2px); }
        .activity-card.is-selected { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-tint); }
        .activity-card__thumb { height: 90px; background-color: var(--primary-light); background-size: cover; background-position: center; margin-bottom: 10px; }
        .activity-card strong, .activity-card span { padding: 0 12px; }
        @media (max-width: 900px) { .activity-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>
    </div>
  );
}
