import { useState } from 'react';
import { PieChart, TrendLine, BarList } from '../components/MiniCharts.jsx';

const adminUsers = [];
const popularCities = [];
const popularActivities = [];
const monthlyTrend = [];

const TABS = [
  { key: 'users', label: 'Manage Users' },
  { key: 'cities', label: 'Popular Cities' },
  { key: 'activities', label: 'Popular Activities' },
  { key: 'trends', label: 'User Trends and Analytics' },
];

const tabCopy = {
  users: 'This section is responsible for managing users and their actions — the admin can view all trips made by a user, and reach the other moderation tools from here.',
  cities: 'Lists the most-visited cities based on current user trip data, refreshed nightly from completed and upcoming trips.',
  activities: 'Lists the activities users are booking most often, based on current trend data across every planned itinerary.',
  trends: 'A rolling view of signups and trip creation over the last 12 months, plus how that traffic breaks down by activity type.',
};

export default function AdminPanel() {
  const [tab, setTab] = useState('users');

  return (
    <div className="page page--wide">
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Admin</span>
          <h1>Admin Panel</h1>
          <p className="page-head__sub">Manage users and keep an eye on what&apos;s trending across the platform.</p>
        </div>
      </div>

      <div className="row gap-8" style={{ marginBottom: 22, flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            className={'btn btn--sm ' + (tab === t.key ? 'btn--primary' : 'btn--soft')}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-layout">
        <div className="card card--pad">
          {tab === 'users' && (
            <div className="stack gap-20">
              <div>
                <div className="section-label">User Status Distribution</div>
                <PieChart data={[
                  { name: 'Active Users', value: adminUsers.filter(u => u.status === 'Active').length },
                  { name: 'Suspended Users', value: adminUsers.filter(u => u.status === 'Suspended').length }
                ]} size={120} />
              </div>
              <table className="admin-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Trips</th><th>Status</th><th /></tr>
                </thead>
                <tbody>
                  {adminUsers.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td className="muted">{u.email}</td>
                      <td className="mono">{u.trips}</td>
                      <td><span className={`stamp ${u.status === 'Active' ? 'stamp--completed' : 'stamp--draft'}`}>{u.status}</span></td>
                      <td><button className="btn btn--soft btn--sm">View trips</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'cities' && (
            <BarList data={popularCities} valueKey="trips" labelKey="city" />
          )}

          {tab === 'activities' && (
            <PieChart data={popularActivities.map((a) => ({ name: a.name, value: a.share }))} />
          )}

          {tab === 'trends' && (
            <div>
              <div className="section-label">Trips created — last 12 months</div>
              <TrendLine values={monthlyTrend} />
              <div className="flight-divider" style={{ margin: '22px 0' }} />
              <div className="section-label">Activity mix</div>
              <PieChart data={popularActivities.map((a) => ({ name: a.name, value: a.share }))} size={130} />
            </div>
          )}
        </div>

        <aside className="card card--pad admin-note">
          <span className="page-head__eyebrow">{TABS.find((t) => t.key === tab)?.label}</span>
          <p style={{ fontSize: 13, lineHeight: 1.6, marginTop: 8 }}>{tabCopy[tab]}</p>
        </aside>
      </div>

      <style>{`
        .admin-layout { display: grid; grid-template-columns: 1fr 260px; gap: 22px; align-items: flex-start; }
        .admin-note { background: var(--primary-tint); border-color: var(--primary-light); position: sticky; top: 96px; }
        .admin-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .admin-table th {
          text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em;
          color: var(--ink-soft); padding: 0 10px 10px; border-bottom: 1px solid var(--line-soft);
        }
        .admin-table td { padding: 12px 10px; border-bottom: 1px solid var(--line-soft); }
        .admin-table tr:last-child td { border-bottom: none; }
        @media (max-width: 900px) {
          .admin-layout { grid-template-columns: 1fr; }
          .admin-table { display: block; overflow-x: auto; }
        }
      `}</style>
    </div>
  );
}
