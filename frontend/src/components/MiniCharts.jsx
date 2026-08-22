// Small dependency-free SVG charts. Enough for the admin dashboard's
// summary visuals — swap for a charting library later if the data
// gets richer than "a handful of categories."

const PIE_COLORS = ['#1E5F56', '#C89B3C', '#3E7CA6', '#D8583D', '#8B6BB0'];

export function PieChart({ data, size = 160 }) {
    const total = data.reduce((s, d) => s + d.value, 0);
    const r = size / 2;
    let angle = -90;

    const slices = data.map((d, i) => {
        const fraction = total ? d.value / total : 0;
        const sweep = fraction * 360;
        const start = angle;
        const end = angle + sweep;
        angle = end;

        const large = sweep > 180 ? 1 : 0;
        const toXY = (deg) => {
            const rad = (deg * Math.PI) / 180;
            return [r + r * Math.cos(rad), r + r * Math.sin(rad)];
        };
        const [x1, y1] = toXY(start);
        const [x2, y2] = toXY(end);

        return (
            <path
                key={d.name}
                d={`M ${r} ${r} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
                fill={PIE_COLORS[i % PIE_COLORS.length]}
                opacity={0.92}
            />
        );
    });

    return (
        <div className="row gap-16" style={{ alignItems: 'center' }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {slices}
                <circle cx={r} cy={r} r={r * 0.52} fill="var(--surface)" />
            </svg>
            <div className="stack gap-8">
                {data.map((d, i) => (
                    <div key={d.name} className="row gap-8" style={{ fontSize: 12 }}>
                        <span style={{ width: 9, height: 9, borderRadius: 3, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                        <span className="muted">{d.name}</span>
                        <strong style={{ marginLeft: 'auto' }}>{d.value}%</strong>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function TrendLine({ values, width = 320, height = 110 }) {
    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = max - min || 1;
    const stepX = width / (values.length - 1);

    const points = values.map((v, i) => {
        const x = i * stepX;
        const y = height - ((v - min) / span) * (height - 16) - 8;
        return [x, y];
    });

    const path = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
    const area = `${path} L ${width} ${height} L 0 ${height} Z`;

    return (
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            <path d={area} fill="var(--primary-light)" opacity={0.6} />
            <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {points.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 3.4 : 2.2} fill="var(--gold)" />
            ))}
        </svg>
    );
}

export function BarList({ data, valueKey, labelKey }) {
    const max = Math.max(...data.map((d) => d[valueKey]));
    return (
        <div className="stack gap-10">
            {data.map((d) => (
                <div key={d[labelKey]} className="stack gap-4">
                    <div className="row" style={{ justifyContent: 'space-between', fontSize: 12 }}>
                        <span>{d[labelKey]}</span>
                        <span className="mono muted">{d[valueKey]}</span>
                    </div>
                    <div style={{ height: 7, background: 'var(--paper-dim)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(d[valueKey] / max) * 100}%`, background: 'var(--sky)', borderRadius: 4 }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
