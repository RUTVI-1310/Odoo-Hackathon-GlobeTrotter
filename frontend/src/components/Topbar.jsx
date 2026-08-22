import { useState } from 'react';
import { IconSearch, IconFilter, IconSort } from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function Dropdown({ icon: Icon, label, options }) {
    const [open, setOpen] = useState(false);
    return (
        <div style={{ position: 'relative' }} onMouseLeave={() => setOpen(false)}>
            <button className="btn btn--soft btn--sm" onClick={() => setOpen(!open)}>
                <Icon width={14} height={14} /> {label}
            </button>
            {open && (
                <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, background: 'var(--surface)', border: '1px solid var(--line-soft)', borderRadius: 8, boxShadow: 'var(--shadow-md)', zIndex: 10, minWidth: 150, padding: '4px 0' }}>
                    {options.map((o) => (
                        <div key={o} onClick={() => setOpen(false)} style={{ padding: '8px 14px', fontSize: 13, cursor: 'pointer', transition: 'background 0.1s' }} onMouseEnter={(e) => e.target.style.background = 'var(--paper-dim)'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>
                            {o}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Topbar({ placeholder = 'Search trips, places, activities…', onQueryChange, showFilters = true }) {
    const { user } = useAuth();
    const initials = user ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase() : '??';
    return (
        <header className="topbar">
            <div className="topbar__search">
                <IconSearch width={16} height={16} style={{ opacity: 0.6 }} />
                <input
                    type="text"
                    placeholder={placeholder}
                    onChange={(e) => onQueryChange?.(e.target.value)}
                    aria-label="Search"
                />
            </div>

            {showFilters && (
                <div className="row gap-8">
                    <Dropdown icon={IconFilter} label="Group by" options={['Status', 'Destination', 'Month']} />
                    <Dropdown icon={IconFilter} label="Filter" options={['All Trips', 'Upcoming Only', 'Completed Only']} />
                    <Dropdown icon={IconSort} label="Sort by" options={['Date (Newest)', 'Date (Oldest)', 'Budget (High to Low)']} />
                </div>
            )}

            <div className="topbar__actions">
                <span className="avatar">{initials}</span>
            </div>
        </header>
    );
}
