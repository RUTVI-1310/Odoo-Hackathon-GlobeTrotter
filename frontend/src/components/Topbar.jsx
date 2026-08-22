import { IconSearch, IconFilter, IconSort } from './Icons.jsx';

export default function Topbar({ placeholder = 'Search trips, places, activities…', onQueryChange, showFilters = true }) {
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
                    <button className="btn btn--soft btn--sm"><IconFilter width={14} height={14} /> Group by</button>
                    <button className="btn btn--soft btn--sm"><IconFilter width={14} height={14} /> Filter</button>
                    <button className="btn btn--soft btn--sm"><IconSort width={14} height={14} /> Sort by</button>
                </div>
            )}

            <div className="topbar__actions">
                <span className="avatar">AT</span>
            </div>
        </header>
    );
}
