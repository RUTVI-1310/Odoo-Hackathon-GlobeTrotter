import { IconGlobe, IconPlane } from './Icons.jsx';

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
    return (
        <div className="auth-shell">
            <aside className="auth-side">
                <div className="auth-side__brand">
                    <span className="sidebar__brand-mark"><IconGlobe width={16} height={16} stroke="#EFE9D8" /></span>
                    <span className="sidebar__brand-name" style={{ color: '#FBF9F1' }}>GlobalTrotter</span>
                </div>

                <div className="auth-side__quote">
                    <p className="auth-side__quote-mark">“</p>
                    <h2>Every trip starts as a dotted line on someone&apos;s map.</h2>
                    <p className="muted" style={{ color: '#B9CDC5', marginTop: 12 }}>
                        Plan the route, split it into sections, and keep the whole
                        group looking at the same itinerary.
                    </p>
                </div>

                <svg className="auth-side__path" viewBox="0 0 420 200" fill="none">
                    <path d="M20 170 C 120 40, 260 220, 400 60" stroke="#3E6E64" strokeWidth="1.6" strokeDasharray="1 8" strokeLinecap="round" />
                    <circle cx="20" cy="170" r="4" fill="#C89B3C" />
                    <circle cx="400" cy="60" r="4" fill="#C89B3C" />
                    <g transform="translate(220,110) rotate(-25)">
                        <IconPlane width={22} height={22} stroke="#F2F0E6" />
                    </g>
                </svg>
            </aside>

            <main className="auth-form-panel">
                <div className="auth-form-inner">
                    {eyebrow && <span className="page-head__eyebrow">{eyebrow}</span>}
                    <h1 style={{ fontSize: 26, marginBottom: subtitle ? 6 : 22 }}>{title}</h1>
                    {subtitle && <p className="muted" style={{ fontSize: 13.5, marginBottom: 26 }}>{subtitle}</p>}
                    {children}
                </div>
            </main>
        </div>
    );
}
