import { NavLink } from 'react-router-dom';
import {
    IconGlobe, IconHome, IconMap, IconCompass, IconCalendar,
    IconUsers, IconUser, IconShield, IconLogout, IconSearch,
} from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
    { to: '/app', label: 'Home', icon: IconHome, end: true },
    { to: '/app/trips', label: 'My Trips', icon: IconMap, end: true },
    { to: '/app/trips/new', label: 'Plan a Trip', icon: IconCompass },
    { to: '/app/search', label: 'Discover', icon: IconSearch },
    { to: '/app/calendar', label: 'Calendar', icon: IconCalendar },
    { to: '/app/community', label: 'Community', icon: IconUsers },
];

export default function Sidebar() {
    const { user, signOut } = useAuth();
    const name = user ? `${user.first_name} ${user.last_name}`.trim() : 'Traveler';
    const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
    return (
        <aside className="sidebar">
            <div className="sidebar__brand">
                <span className="sidebar__brand-mark"><IconGlobe width={16} height={16} stroke="#EFE9D8" /></span>
                <span className="sidebar__brand-name">GlobalTrotter</span>
            </div>

            <nav className="sidebar__nav">
                {links.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) => 'sidebar__link' + (isActive ? ' is-active' : '')}
                    >
                        <Icon />
                        {label}
                    </NavLink>
                ))}

                <div className="sidebar__divider" />

                <NavLink to="/app/profile" className={({ isActive }) => 'sidebar__link' + (isActive ? ' is-active' : '')}>
                    <IconUser /> Profile
                </NavLink>
                <NavLink to="/app/admin" className={({ isActive }) => 'sidebar__link' + (isActive ? ' is-active' : '')}>
                    <IconShield /> Admin Panel
                </NavLink>
            </nav>

            <div className="sidebar__footer">
                <span className="avatar" style={{ background: 'rgba(200,155,60,0.22)', color: '#F6ECD3' }}>{initials}</span>
                <div className="stack" style={{ flex: 1, minWidth: 0 }}>
                    <span className="sidebar__footer-name">{name}</span>
                    <span className="sidebar__footer-role">Free plan</span>
                </div>
                <NavLink to="/login" title="Log out" onClick={signOut} style={{ color: '#9FB6AE' }}>
                    <IconLogout width={16} height={16} />
                </NavLink>
            </div>
        </aside>
    );
}
