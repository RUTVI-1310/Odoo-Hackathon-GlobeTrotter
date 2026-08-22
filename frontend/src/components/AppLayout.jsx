import { Outlet, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const topbarConfig = {
    '/app': { placeholder: 'Search trips, places, activities…' },
    '/app/trips': { placeholder: 'Search your trips…' },
    '/app/trips/new': { showFilters: false, placeholder: 'Search a destination…' },
    '/app/trips/itinerary': { showFilters: false, placeholder: 'Search a destination…' },
    '/app/trips/itinerary/view': { showFilters: false, placeholder: 'Search this itinerary…' },
    '/app/search': { showFilters: false, placeholder: 'Search a destination or activity…' },
    '/app/calendar': { placeholder: 'Jump to a trip…' },
    '/app/community': { placeholder: 'Search the community…' },
    '/app/profile': { showFilters: false, placeholder: 'Search your saved trips…' },
    '/app/admin': { placeholder: 'Search users, cities, activities…' },
};

export default function AppLayout() {
    const { token } = useAuth();
    const { pathname } = useLocation();
    const config = topbarConfig[pathname] ?? { placeholder: 'Search…' };

    if (!token) return <Navigate to="/login" replace />;
    return (
        <div className="app-shell">
            <Sidebar />
            <div className="app-main">
                <Topbar {...config} />
                <main className="page-wrap">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
