// Small inline icon set — kept dependency-free so the project builds
// without pulling an icon package. Each icon accepts standard svg props.
const base = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};

export const IconGlobe = (p) => (
    <svg {...base} {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.6 4 6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-6-4-9s1.4-6.4 4-9z" />
    </svg>
);

export const IconHome = (p) => (
    <svg {...base} {...p}>
        <path d="M4 11.5 12 4l8 7.5" />
        <path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" />
    </svg>
);

export const IconCompass = (p) => (
    <svg {...base} {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="m14.5 9.5-1.8 5-5 1.8 1.8-5z" />
    </svg>
);

export const IconMap = (p) => (
    <svg {...base} {...p}>
        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
        <path d="M9 4v14M15 6v14" />
    </svg>
);

export const IconCalendar = (p) => (
    <svg {...base} {...p}>
        <rect x="3.5" y="5" width="17" height="16" rx="2.2" />
        <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </svg>
);

export const IconUsers = (p) => (
    <svg {...base} {...p}>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M2.8 19c.7-3.3 3.1-5 6.2-5s5.5 1.7 6.2 5" />
        <circle cx="17.5" cy="7.5" r="2.6" />
        <path d="M15.5 3.2c1.9.3 3.2 1.6 3.7 3.4" />
    </svg>
);

export const IconUser = (p) => (
    <svg {...base} {...p}>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6" />
    </svg>
);

export const IconShield = (p) => (
    <svg {...base} {...p}>
        <path d="M12 3.5 5 6v6c0 4.4 3 7.7 7 8.5 4-.8 7-4.1 7-8.5V6l-7-2.5Z" />
        <path d="m9.2 12 1.9 1.9 3.7-3.9" />
    </svg>
);

export const IconSearch = (p) => (
    <svg {...base} {...p}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.3-4.3" />
    </svg>
);

export const IconPlus = (p) => (
    <svg {...base} {...p}>
        <path d="M12 5v14M5 12h14" />
    </svg>
);

export const IconArrowRight = (p) => (
    <svg {...base} {...p}>
        <path d="M4 12h16M13 5l7 7-7 7" />
    </svg>
);

export const IconArrowDown = (p) => (
    <svg {...base} {...p}>
        <path d="M12 4v16M5 13l7 7 7-7" />
    </svg>
);

export const IconChevronLeft = (p) => (
    <svg {...base} {...p}><path d="m15 5-7 7 7 7" /></svg>
);

export const IconChevronRight = (p) => (
    <svg {...base} {...p}><path d="m9 5 7 7-7 7" /></svg>
);

export const IconPlane = (p) => (
    <svg {...base} {...p}>
        <path d="M3 13.5 21 6l-7.5 18-2-7.5L3 13.5Z" />
    </svg>
);

export const IconLock = (p) => (
    <svg {...base} {...p}>
        <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
        <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
);

export const IconMail = (p) => (
    <svg {...base} {...p}>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="m4.5 6.5 7.5 6 7.5-6" />
    </svg>
);

export const IconPhone = (p) => (
    <svg {...base} {...p}>
        <path d="M6.5 3.5h3l1.2 4.3-2.2 1.7a13 13 0 0 0 5.9 5.9l1.7-2.2 4.3 1.2v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
);

export const IconCamera = (p) => (
    <svg {...base} {...p}>
        <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
        <circle cx="12" cy="13" r="3.4" />
    </svg>
);

export const IconFilter = (p) => (
    <svg {...base} {...p}>
        <path d="M4 5h16M7 12h10M10 19h4" />
    </svg>
);

export const IconSort = (p) => (
    <svg {...base} {...p}>
        <path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0 3 3m-3-3-3 3" />
    </svg>
);

export const IconHeart = (p) => (
    <svg {...base} {...p}>
        <path d="M12 20s-7.5-4.6-9.4-9.6C1.5 6.7 3.4 4 6.5 4c1.9 0 3.5 1.1 4.3 2.7C11.6 5.1 13.2 4 15.1 4c3.1 0 5 2.7 3.9 6.4C17.5 15.4 12 20 12 20Z" />
    </svg>
);

export const IconMessage = (p) => (
    <svg {...base} {...p}>
        <path d="M4 5h16v11H8l-4 4Z" />
    </svg>
);

export const IconTrendUp = (p) => (
    <svg {...base} {...p}>
        <path d="m3 16 6-6 4 4 8-9" />
        <path d="M15 5h6v6" />
    </svg>
);

export const IconWallet = (p) => (
    <svg {...base} {...p}>
        <rect x="3" y="6.5" width="18" height="12" rx="2.2" />
        <path d="M16.5 12.5h2.5" />
        <path d="M3 9.5h18" />
    </svg>
);

export const IconEdit = (p) => (
    <svg {...base} {...p}>
        <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
    </svg>
);

export const IconLogout = (p) => (
    <svg {...base} {...p}>
        <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 16l4-4-4-4M19 12H9" />
    </svg>
);

export const IconGrid = (p) => (
    <svg {...base} {...p}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.4" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.4" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.4" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.4" />
    </svg>
);
