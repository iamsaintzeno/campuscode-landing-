import campuscodeLogoMark from '../assets/campuscode-logo-mark.png';

export const rounds = [
  { id: '01', name: 'Round 1 · Recreate', status: 'Completed', date: '6 Nov 2026 · 10:00 PM', note: 'Recreate the CampusCode student flow faithfully: dashboard, login, register and student dashboard. Frontend only; mock data is fine.', submitted: true, ended: true },
  { id: '02', name: 'Round 2 · New UI', status: 'Live', date: '8 Nov 2026 · 10:00 PM', note: 'Create a new interface for the CampusCode participant dashboard. Keep it responsive, clear and focused on the student experience.', submitted: false, deadline: '2026-11-08T22:00:00+05:30', ended: false },
];

// Frontend preview of events linked to the current student's workspace.
// Keep discoverable opportunities in Explore, never in this participation list.
export const myEvents = [
  {
    id: 'rebuild-26',
    name: 'ReBuild ’26',
    organiser: 'CampusCode',
    banner: campuscodeLogoMark,
    registration: 'Confirmed',
    status: 'Ongoing',
    team: 'Individual entry',
    progress: 'Round 2 · Submission pending',
    href: '/events/rebuild-26',
  },
];
