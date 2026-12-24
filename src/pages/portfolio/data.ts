/** Fictional people and projects for the portfolio pages. Replace them with your own. */
import { city, hills, pattern, sea, type MediaItem } from '@/plugins/media/sampleImages';

export const OWNER = { name: 'Nila Varman', role: 'Product designer', place: 'Chennai, India', email: 'user@example.com', intro: 'I design tools that people use all day, and I try to make them calm, quick and easy to learn.' };
export const CATEGORIES = ['Web app', 'Mobile app', 'Branding', 'Research'] as const;

export interface PortfolioProject {
  slug: string;
  title: string;
  client: string;
  category: (typeof CATEGORIES)[number];
  year: number;
  summary: string;
  role: string;
  tools: string[];
  problem: string;
  process: string[];
  results: [value: string, label: string][];
  images: MediaItem[];
}
const image = (id: string, src: string, title: string, alt: string): MediaItem => ({ id, src, title, alt, width: 1200, height: 800 });
const extra = (id: string, a: string, b: string) => [image(`${id}-2`, pattern(1200, 800, a, b), 'Colour study', 'Abstract pattern used as a colour study'), image(`${id}-3`, city(1200, 800, [a, b], '#334155'), 'Launch poster', 'Poster with a skyline')];

export const PROJECTS: PortfolioProject[] = [
  { slug: 'clinic-queue', title: 'A calmer clinic queue', client: 'Sample Clinic', category: 'Web app', year: 2026, summary: 'A waiting list that tells patients when to come, so the waiting room stays quiet.', role: 'Lead designer', tools: ['Interviews', 'Prototypes', 'Design system'], problem: 'Patients arrived early because nobody could tell them how long the wait was. The front desk answered the same question all day.', process: ['Spent four days at the front desk and noted every question.', 'Tested three paper versions with twelve patients.', 'Built the list with two developers in five weeks.'], results: [['38%', 'shorter waiting time'], ['6 of 10', 'calls no longer needed'], ['4 weeks', 'from idea to pilot']], images: [image('clinic-1', hills(1200, 800, ['#bae6fd', '#ecfeff'], ['#5eead4', '#14b8a6', '#115e59'], '#fef9c3'), 'Main screen', 'Green hills used as a cover image'), ...extra('clinic', '#0ea5e9', '#a7f3d0')] },
  { slug: 'market-app', title: 'Market day', client: 'Sample Growers', category: 'Mobile app', year: 2026, summary: 'Farmers list what they will bring. Shoppers reserve it the evening before.', role: 'Product designer', tools: ['Field study', 'Mobile design', 'Usability tests'], problem: 'Growers carried unsold vegetables home while shoppers found empty stalls an hour later.', process: ['Joined two markets at five in the morning.', 'Designed for one hand, wet fingers and bright sun.', 'Tested with growers who had never used a selling app.'], results: [['27%', 'less unsold produce'], ['1,900', 'shoppers in the pilot'], ['4.7', 'average rating']], images: [image('market-1', hills(1200, 800, ['#fde68a', '#fdba74'], ['#84cc16', '#4d7c0f', '#1a2e05'], '#fff7ed'), 'Cover', 'Fields at sunrise'), ...extra('market', '#f59e0b', '#bef264')] },
  { slug: 'ferry-brand', title: 'Blue Line ferries', client: 'Sample Ferries', category: 'Branding', year: 2025, summary: 'A name, a mark and signs that can be read from a moving boat.', role: 'Brand designer', tools: ['Naming', 'Identity', 'Signage'], problem: 'Three routes used three different names. Visitors regularly boarded the wrong boat.', process: ['Collected every sign on the three piers.', 'Tried names on the phone with people who did not know the city.', 'Tested the signs from thirty metres away.'], results: [['1', 'name instead of three'], ['52', 'signs replaced'], ['80%', 'fewer wrong boardings']], images: [image('ferry-1', sea(1200, 800, ['#7dd3fc', '#e0f2fe'], '#0369a1', true), 'Cover', 'A boat on a calm sea'), ...extra('ferry', '#0284c7', '#e0f2fe')] },
  { slug: 'night-bus', title: 'Night bus map', client: 'Sample City Transport', category: 'Research', year: 2025, summary: 'What people need to know at a dark bus stop at one in the morning.', role: 'Researcher', tools: ['Diary study', 'Service map', 'Workshops'], problem: 'The night network was good, but people did not trust it. Most took a taxi without checking.', process: ['Rode every night route twice.', 'Asked eighteen people to keep a travel diary.', 'Turned the findings into six rules for signs and the app.'], results: [['18', 'travel diaries'], ['6', 'rules now in use'], ['14%', 'more night riders']], images: [image('night-1', city(1200, 800, ['#1e1b4b', '#4338ca'], '#0f172a'), 'Cover', 'A skyline at night'), ...extra('night', '#4338ca', '#f472b6')] },
  { slug: 'library-kiosk', title: 'The friendly kiosk', client: 'Sample Library', category: 'Web app', year: 2024, summary: 'Borrowing a book in three touches, in four languages.', role: 'Interaction designer', tools: ['Accessibility review', 'Prototypes', 'Writing'], problem: 'The old kiosk had eleven screens. Older visitors gave up and queued at the desk.', process: ['Timed forty visitors.', 'Removed every screen that did not need a decision.', 'Rewrote each text with librarians.'], results: [['3', 'touches to borrow'], ['4', 'languages'], ['65%', 'of loans at the kiosk']], images: [image('library-1', pattern(1200, 800, '#fb7185', '#facc15'), 'Cover', 'Warm pattern of circles'), ...extra('library', '#fb7185', '#fde68a')] },
  { slug: 'trail-badges', title: 'Trail badges', client: 'Sample Hikers Club', category: 'Branding', year: 2024, summary: 'Twelve badges that make people want to walk the next trail.', role: 'Illustrator', tools: ['Illustration', 'Print', 'Stickers'], problem: 'Most members walked one trail and never came back for the others.', process: ['Walked four trails with members.', 'Drew one badge for each place.', 'Printed a small run and listened.'], results: [['12', 'badges'], ['2.4', 'trails for each member'], ['3', 'print runs']], images: [image('trail-1', hills(1200, 800, ['#ddd6fe', '#fbcfe8'], ['#a78bfa', '#7c3aed', '#3b0764'], '#fff7ed'), 'Cover', 'Purple hills at dusk'), ...extra('trail', '#8b5cf6', '#fbcfe8')] },
];
export const projectBySlug = (slug?: string) => PROJECTS.find((p) => p.slug === slug);
export const EXPERIENCE = [
  { id: '1', title: 'Lead product designer, Sample Studio', time: '2024 to now', description: 'Leads design for three health and transport products.' },
  { id: '2', title: 'Product designer, Example Labs', time: '2021 to 2024', description: 'Designed booking tools and started the design system.' },
  { id: '3', title: 'Junior designer, Placeholder Agency', time: '2019 to 2021', description: 'Websites, brands and a lot of posters.' },
];
export const SKILLS: [string, number][] = [['Interface design', 95], ['Research', 85], ['Prototyping', 90], ['Writing', 75]];
export const filterProjects = (category: string, query: string) => {
  const q = query.trim().toLowerCase();
  return PROJECTS.filter((p) => (category === 'All' || p.category === category) && (!q || `${p.title} ${p.summary} ${p.client} ${p.tools.join(' ')}`.toLowerCase().includes(q)));
};
