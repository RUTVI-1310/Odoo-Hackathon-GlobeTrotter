import { useState } from 'react';
import { previousTrips, trips } from '../data/mockData.js';
import { IconEdit, IconUser, IconPlus } from '../components/Icons.jsx';

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const upcoming = trips.filter((t) => t.status !== 'completed').slice(0, 3);
  const completed = trips.filter((t) => t.status === 'completed').concat(previousTrips.map((p) => ({
    id: p.id, name: p.name, dates: p.dates,
  }))).slice(0, 3);

  return (
    <div className="page">
      <div className="card card--pad profile-head">
        <div className="profile-head__avatar"><IconUser width={34} height={34} /></div>
        <div className="stack" style={{ flex: 1, gap: 6 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h1 style={{ fontSize: 22 }}>Aiko Tanaka</h1>
            <button className="btn btn--soft btn--sm" onClick={() => setEditing((e) => !e)}>
              <IconEdit width={14} height={14} /> {editing ? 'Done editing' : 'Edit details'}
            </button>
          </div>
          {editing ? (
            <div className="field-row" style={{ marginTop: 8 }}>
              <div className="field"><label>Email</label><input defaultValue="aiko.t@example.com" /></div>
              <div className="field"><label>City</label><input defaultValue="Osaka, Japan" /></div>
            </div>
          ) : (
            <p className="muted" style={{ fontSize: 13.5 }}>
              aiko.t@example.com · Osaka, Japan · 11 trips planned since 2022
            </p>
          )}
        </div>
      </div>

      <section style={{ marginTop: 28 }}>
        <div className="section-label">Preplanned trips <span className="section-label__count">{upcoming.length + 1}</span></div>
        <div className="profile-grid">
          {upcoming.map((t) => (
            <div key={t.id} className="profile-tile">
              <div className="profile-tile__thumb" />
              <strong style={{ fontSize: 12.5, padding: '0 12px' }}>{t.name}</strong>
              <button className="btn btn--soft btn--sm" style={{ margin: '10px 12px 12px' }}>View</button>
            </div>
          ))}
          <button className="profile-tile profile-tile--add">
            <IconPlus width={18} height={18} />
          </button>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <div className="section-label">Previous trips <span className="section-label__count">{completed.length}</span></div>
        <div className="profile-grid">
          {completed.map((t) => (
            <div key={t.id} className="profile-tile">
              <div className="profile-tile__thumb profile-tile__thumb--muted" />
              <strong style={{ fontSize: 12.5, padding: '0 12px' }}>{t.name}</strong>
              <button className="btn btn--soft btn--sm" style={{ margin: '10px 12px 12px' }}>View</button>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .profile-head { display: flex; align-items: flex-start; gap: 18px; margin-top: 6px; }
        .profile-head__avatar {
          width: 76px; height: 76px; border-radius: 50%; background: var(--primary-light);
          color: var(--primary-dark); display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .profile-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .profile-tile {
          background: var(--surface); border: 1px solid var(--line-soft); border-radius: var(--radius-md);
          overflow: hidden; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; text-align: left;
        }
        .profile-tile__thumb { height: 76px; background: linear-gradient(135deg, var(--sky-tint), var(--gold-tint)); }
        .profile-tile__thumb--muted { background: var(--paper-dim); }
        .profile-tile--add {
          align-items: center; justify-content: center; color: var(--ink-soft);
          border: 1.4px dashed var(--line); min-height: 120px;
        }
        .profile-tile--add:hover { color: var(--primary); border-color: var(--primary); }
        @media (max-width: 900px) { .profile-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>
    </div>
  );
}
