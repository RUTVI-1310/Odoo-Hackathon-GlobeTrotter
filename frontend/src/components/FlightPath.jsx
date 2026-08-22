// The signature motif: a dashed flight-path with a waypoint dot,
// used as a section divider throughout the app.
export default function FlightPath({ label }) {
    return (
        <div className="flight-divider">
            <svg viewBox="0 0 400 14" preserveAspectRatio="none">
                <path
                    d="M0 7 C 100 -3, 300 17, 400 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="1 7"
                    strokeLinecap="round"
                />
                <circle cx="8" cy="6.3" r="3" fill="var(--gold)" />
            </svg>
            {label && <span className="mono muted" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{label}</span>}
        </div>
    );
}
