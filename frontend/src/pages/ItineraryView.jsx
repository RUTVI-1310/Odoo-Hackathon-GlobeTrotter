import { dayItinerary } from '../data/mockData.js';
import { IconWallet, IconArrowDown } from '../components/Icons.jsx';

const yen = (s) => Number(s.replace(/[^\d]/g, '')) || 0;

export default function ItineraryView() {
  const total = dayItinerary.reduce(
    (sum, day) => sum + day.items.reduce((s, i) => s + yen(i.expense), 0),
    0
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Kyoto, Japan</span>
          <h1>Itinerary for a selected place</h1>
          <p className="page-head__sub">Day by day, with the running cost of each stop.</p>
        </div>
        <div className="budget-pill">
          <IconWallet width={16} height={16} />
          <span>Trip so far · <strong>¥{total.toLocaleString()}</strong></span>
        </div>
      </div>

      <div className="stack gap-16">
        {dayItinerary.map((day) => (
          <div key={day.day} className="card card--pad">
            <div className="section-label" style={{ marginBottom: 16 }}>{day.day}</div>
            <div className="day-col">
              {day.items.map((item, i) => (
                <div className="day-step" key={item.activity}>
                  <div className="day-step__row">
                    <span className="day-step__activity">{item.activity}</span>
                    <span className="day-step__expense mono">{item.expense}</span>
                  </div>
                  {i < day.items.length - 1 && <IconArrowDown width={14} height={14} className="day-step__arrow" />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .budget-pill {
          display: flex; align-items: center; gap: 8px;
          background: var(--gold-tint); color: #6B5220;
          border-radius: 999px; padding: 9px 16px; font-size: 13px; font-weight: 600; white-space: nowrap;
        }
        .day-col { display: flex; flex-direction: column; }
        .day-step { display: flex; flex-direction: column; align-items: center; }
        .day-step__row {
          display: flex; align-items: center; justify-content: space-between; gap: 20px;
          width: 100%; background: var(--paper); border: 1px solid var(--line-soft);
          border-radius: var(--radius-sm); padding: 11px 16px;
        }
        .day-step__activity { font-size: 13.5px; font-weight: 500; }
        .day-step__expense { font-size: 12.5px; color: var(--ink-soft); }
        .day-step__arrow { color: var(--line); margin: 4px 0; }
      `}</style>
    </div>
  );
}
