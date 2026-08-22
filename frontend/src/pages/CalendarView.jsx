import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { IconChevronLeft, IconChevronRight } from '../components/Icons.jsx';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const toKey = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function buildMonthGrid(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CalendarView() {
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [trips, setTrips] = useState([]);
  useEffect(() => { api.trips().then((result) => setTrips(result.trips)).catch(() => {}); }, []);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const shiftMonth = (delta) => setCursor(new Date(year, month + delta, 1));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Calendar</span>
          <h1>Your trips at a glance</h1>
          <p className="page-head__sub">Every planned trip, mapped onto the month it happens.</p>
        </div>
        <div className="row gap-10">
          {trips.slice(0, 3).map((trip) => (
            <span key={trip.id} className="legend-dot legend-dot--sky">{trip.name}</span>
          ))}
        </div>
      </div>

      <div className="card card--pad">
        <div className="cal-head">
          <button className="btn btn--icon btn--soft" onClick={() => shiftMonth(-1)} aria-label="Previous month">
            <IconChevronLeft width={16} height={16} />
          </button>
          <div className="row gap-6" style={{ minWidth: 160, justifyContent: 'center' }}>
            <select
              value={month}
              onChange={(e) => setCursor(new Date(year, parseInt(e.target.value, 10), 1))}
              className="cal-select"
            >
              {MONTH_NAMES.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <select
              value={year}
              onChange={(e) => setCursor(new Date(parseInt(e.target.value, 10), month, 1))}
              className="cal-select"
            >
              {Array.from({ length: 11 }, (_, i) => 2020 + i).map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button className="btn btn--icon btn--soft" onClick={() => shiftMonth(1)} aria-label="Next month">
            <IconChevronRight width={16} height={16} />
          </button>
        </div>

        <div className="cal-grid cal-grid--head">
          {WEEKDAYS.map((w) => <div key={w} className="cal-weekday">{w}</div>)}
        </div>

        <div className="cal-grid">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} className="cal-cell cal-cell--empty" />;
            const key = toKey(year, month, day);
            const dayTrips = trips.filter((trip) => key >= trip.start_date && key <= trip.end_date);
            return (
              <div key={idx} className="cal-cell">
                <span className="cal-cell__num">{day}</span>
                <div className="stack gap-4">
                  {dayTrips.slice(0, 2).map((t) => (
                    <span key={t.id + key} className="cal-tag cal-tag--sky">{t.name}</span>
                  ))}
                  {dayTrips.length > 2 && <span className="cal-tag cal-tag--more">+{dayTrips.length - 2} more</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .cal-head { display: flex; align-items: center; justify-content: center; gap: 18px; margin-bottom: 18px; }
        .cal-head h2 { font-size: 18px; min-width: 160px; text-align: center; }
        .cal-select {
          font-family: inherit; font-size: 18px; font-weight: 600; color: var(--ink);
          background: transparent; border: 1px solid transparent; border-radius: 6px;
          padding: 2px 4px; cursor: pointer; outline: none; appearance: auto;
        }
        .cal-select:hover { background: var(--paper-dim); }
        .cal-select:focus { border-color: var(--primary); }
        .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); }
        .cal-grid--head { border-bottom: 1px solid var(--line-soft); padding-bottom: 8px; margin-bottom: 4px; }
        .cal-weekday { text-align: center; font-size: 11px; font-weight: 700; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.04em; }
        .cal-cell {
          min-height: 92px; border: 1px solid var(--line-soft); padding: 8px;
          display: flex; flex-direction: column; gap: 6px;
        }
        .cal-cell--empty { border-color: transparent; }
        .cal-cell__num { font-size: 12px; font-weight: 600; color: var(--ink-soft); }
        .cal-tag {
          font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 5px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .cal-tag--coral { background: var(--coral-tint); color: var(--coral); }
        .cal-tag--gold { background: var(--gold-tint); color: #8A6A22; }
        .cal-tag--sky { background: var(--sky-tint); color: var(--sky); }
        .cal-tag--success { background: var(--success-tint); color: var(--success); }
        .cal-tag--more { color: var(--ink-soft); background: var(--paper-dim); }
        .legend-dot {
          font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px;
        }
        .legend-dot--coral { background: var(--coral-tint); color: var(--coral); }
        .legend-dot--gold { background: var(--gold-tint); color: #8A6A22; }
        .legend-dot--sky { background: var(--sky-tint); color: var(--sky); }
        @media (max-width: 900px) {
          .cal-cell { min-height: 64px; }
          .cal-tag { display: none; }
        }
      `}</style>
    </div>
  );
}
