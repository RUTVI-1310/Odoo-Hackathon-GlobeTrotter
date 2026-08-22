// Static mock data standing in for the API. Swap each of these for a
// real fetch/query once the backend endpoints exist — components read
// from here directly so there's a single place to wire up later.

export const regions = [
    { id: 'r1', name: 'Kyoto, Japan' },
    { id: 'r2', name: 'Lisbon, Portugal' },
    { id: 'r3', name: 'Cusco, Peru' },
    { id: 'r4', name: 'Cape Town, S. Africa' },
    { id: 'r5', name: 'Reykjavik, Iceland' },
];

export const previousTrips = [
    { id: 'p1', name: 'Paris Weekend', dates: 'Mar 4 – Mar 8' },
    { id: 'p2', name: 'Bali Retreat', dates: 'Jan 12 – Jan 22' },
    { id: 'p3', name: 'Route 66', dates: 'Nov 2 – Nov 14' },
];

export const trips = [
    {
        id: 't1',
        name: 'NYC Getaway',
        status: 'ongoing',
        dates: 'Jan 15 – Jan 22, 2024',
        summary: '5 sections planned · Broadway, MoMA, and a Hudson River kayak day.',
        budget: 2100,
    },
    {
        id: 't2',
        name: 'Japan Adventure',
        status: 'upcoming',
        dates: 'Apr 3 – Apr 18, 2024',
        summary: '8 sections planned · Tokyo, Kyoto, and a Shinkansen loop.',
        budget: 4200,
    },
    {
        id: 't3',
        name: 'Paris Trip',
        status: 'upcoming',
        dates: 'Jun 5 – Jun 9, 2024',
        summary: '3 sections planned · Louvre, Montmartre, a day trip to Versailles.',
        budget: 1450,
    },
    {
        id: 't4',
        name: 'Saris 10 Reunion',
        status: 'completed',
        dates: 'Nov 4 – Nov 11, 2023',
        summary: '6 sections · a college-friends trip through the Dolomites.',
        budget: 1980,
    },
];

export const itinerarySections = [
    {
        id: 's1',
        title: 'Section 1 — Arrival & Shibuya',
        note: 'Flight lands 10:40, check into the hotel, evening walk through Shibuya crossing and dinner in Dogenzaka.',
        dateRange: '2024-04-03 → 2024-04-04',
        budget: 380,
    },
    {
        id: 's2',
        title: 'Section 2 — Asakusa & Ueno',
        note: 'Senso-ji at opening time before the crowds, Ueno Park, and the National Museum in the afternoon.',
        dateRange: '2024-04-05 → 2024-04-06',
        budget: 260,
    },
    {
        id: 's3',
        title: 'Section 3 — Kyoto by rail',
        note: 'Shinkansen to Kyoto, Fushimi Inari at golden hour, ryokan check-in with kaiseki dinner.',
        dateRange: '2024-04-07 → 2024-04-09',
        budget: 640,
    },
];

export const activityOptions = [
    { id: 'a1', title: 'Fushimi Inari sunrise hike', meta: 'Kyoto · 2.5 hrs · Free' },
    { id: 'a2', title: 'Arashiyama bamboo grove + river boat', meta: 'Kyoto · Half-day · ¥4,500' },
    { id: 'a3', title: 'Nishiki Market food crawl', meta: 'Kyoto · 2 hrs · ¥3,000' },
    { id: 'a4', title: 'Kiyomizu-dera evening light-up', meta: 'Kyoto · 1.5 hrs · ¥400' },
    { id: 'a5', title: 'Gion district walking tour', meta: 'Kyoto · 2 hrs · ¥2,200' },
    { id: 'a6', title: 'Tea ceremony workshop', meta: 'Kyoto · 1 hr · ¥3,800' },
];

export const dayItinerary = [
    {
        day: 'Day 1',
        items: [
            { activity: 'Fushimi Inari sunrise hike', expense: '¥0' },
            { activity: 'Breakfast at Vermillion Cafe', expense: '¥1,400' },
            { activity: 'Check in — Kyoto Ryokan Sakura', expense: '¥18,000' },
        ],
    },
    {
        day: 'Day 2',
        items: [
            { activity: 'Arashiyama bamboo grove', expense: '¥0' },
            { activity: 'River boat ride', expense: '¥4,500' },
            { activity: 'Nishiki Market food crawl', expense: '¥3,000' },
        ],
    },
];

export const communityPosts = [
    {
        id: 'c1',
        author: 'Priya N.',
        initial: 'P',
        trip: 'Kyoto in cherry blossom season',
        body: 'Went in the first week of April — Maruyama Park at night was the highlight, way calmer than Gion. Worth the early alarm.',
    },
    {
        id: 'c2',
        author: 'Marco D.',
        initial: 'M',
        trip: 'Budgeting a 2-week Japan rail trip',
        body: 'The JR Pass paid for itself by day 6. Booked seat reservations a day ahead each time and never stood on a Shinkansen.',
    },
    {
        id: 'c3',
        author: 'Aiko T.',
        initial: 'A',
        trip: 'Best ramen near Kyoto station',
        body: 'Second-floor spot inside the station, no English menu but pointing at the photo works fine. Go before 12 to skip the line.',
    },
    {
        id: 'c4',
        author: 'Sam R.',
        initial: 'S',
        trip: 'Packing light for spring Japan',
        body: 'Layers over one heavy coat — afternoons run warm, mornings don\u2019t. One packing cube per city kept me sane.',
    },
];

// Each entry marks a trip's span on the calendar. `color` maps to a
// token in CalendarView.jsx. Ranges are inclusive of both start/end day.
export const calendarRanges = [
    { id: 'cr1', label: 'Paris Trip', color: 'coral', start: '2024-01-05', end: '2024-01-06' },
    { id: 'cr2', label: 'Saris 10', color: 'gold', start: '2024-01-09', end: '2024-01-11' },
    { id: 'cr3', label: 'NYC Getaway', color: 'sky', start: '2024-01-15', end: '2024-01-22' },
    { id: 'cr4', label: 'Japan Adventure', color: 'success', start: '2024-01-16', end: '2024-01-23' },
    { id: 'cr5', label: 'NYC Getaway', color: 'sky', start: '2024-01-27', end: '2024-01-28' },
];

export const adminUsers = [
    { id: 'u1', name: 'Priya Nair', email: 'priya.n@example.com', trips: 6, status: 'Active' },
    { id: 'u2', name: 'Marco Diaz', email: 'marco.d@example.com', trips: 3, status: 'Active' },
    { id: 'u3', name: 'Aiko Tanaka', email: 'aiko.t@example.com', trips: 11, status: 'Active' },
    { id: 'u4', name: 'Sam Reyes', email: 'sam.r@example.com', trips: 1, status: 'Suspended' },
    { id: 'u5', name: 'Elena Volkov', email: 'elena.v@example.com', trips: 8, status: 'Active' },
];

export const popularCities = [
    { city: 'Kyoto, Japan', trips: 214 },
    { city: 'Lisbon, Portugal', trips: 178 },
    { city: 'Cusco, Peru', trips: 142 },
    { city: 'Reykjavik, Iceland', trips: 121 },
    { city: 'Cape Town, S. Africa', trips: 96 },
];

export const popularActivities = [
    { name: 'Walking tours', share: 32 },
    { name: 'Food & markets', share: 26 },
    { name: 'Museums', share: 18 },
    { name: 'Hiking', share: 14 },
    { name: 'Nightlife', share: 10 },
];

export const monthlyTrend = [12, 18, 15, 22, 27, 24, 31, 29, 34, 30, 38, 41];
