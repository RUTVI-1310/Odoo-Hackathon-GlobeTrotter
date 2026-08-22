import { useState } from 'react';
import { itinerarySections } from '../data/mockData.js';
import { IconPlus, IconWallet } from '../components/Icons.jsx';

let nextId = 100;

export default function BuildItinerary() {
  const [sections, setSections] = useState(itinerarySections);

  const addSection = () => {
    nextId += 1;
    setSections((s) => [
      ...s,
      {
        id: `new-${nextId}`,
        title: `Section ${s.length + 1}`,
        note: '',
        dateRange: '',
        budget: 0,
      },
    ]);
  };

  const updateSection = (id, key, value) => {
    setSections((s) => s.map((sec) => (sec.id === id ? { ...sec, [key]: value } : sec)));
  };

  const totalBudget = sections.reduce((sum, s) => sum + Number(s.budget || 0), 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Japan Adventure</span>
          <h1>Build the itinerary</h1>
          <p className="page-head__sub">Break the trip into sections — a section can be a city, a stretch of days, or a single big activity.</p>
        </div>
        <div className="budget-pill">
          <IconWallet width={16} height={16} />
          <span>Total budget · <strong>${totalBudget.toLocaleString()}</strong></span>
        </div>
      </div>

      <div className="stack gap-16">
        {sections.map((sec, i) => (
          <div key={sec.id} className="card card--pad section-card">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <input
                className="section-card__title"
                value={sec.title}
                onChange={(e) => updateSection(sec.id, 'title', e.target.value)}
                aria-label={`Section ${i + 1} title`}
              />
              <span className="mono muted" style={{ fontSize: 11 }}>#{String(i + 1).padStart(2, '0')}</span>
            </div>

            <p className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
              All the necessary information about this section — this can be anything like travel details, hotel, or any other activity.
            </p>

            <div className="field">
              <textarea
                placeholder="Describe this leg of the trip…"
                value={sec.note}
                onChange={(e) => updateSection(sec.id, 'note', e.target.value)}
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label>Date range</label>
                <input
                  type="text"
                  placeholder="xxx to yyy"
                  value={sec.dateRange}
                  onChange={(e) => updateSection(sec.id, 'dateRange', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Budget for this section</label>
                <input
                  type="number"
                  placeholder="0"
                  value={sec.budget}
                  onChange={(e) => updateSection(sec.id, 'budget', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="btn btn--ghost btn--block" style={{ marginTop: 16 }} onClick={addSection}>
        <IconPlus width={16} height={16} /> Add another section
      </button>

      <div className="row" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 28 }}>
        <button className="btn btn--soft">Save as draft</button>
        <button className="btn btn--primary">Save itinerary</button>
      </div>

      <style>{`
        .budget-pill {
          display: flex; align-items: center; gap: 8px;
          background: var(--gold-tint); color: #6B5220;
          border-radius: 999px; padding: 9px 16px; font-size: 13px; font-weight: 600;
          white-space: nowrap;
        }
        .section-card { border-left: 3px solid var(--primary); }
        .section-card__title {
          border: none; background: none; font-family: var(--font-display);
          font-size: 17px; font-weight: 600; color: var(--ink); padding: 2px 0; flex: 1;
        }
        .section-card__title:focus { outline: none; border-bottom: 1.4px solid var(--primary); }
      `}</style>
    </div>
  );
}
