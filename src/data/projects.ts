export type ProjectCategory =
  | 'All'
  | 'Games'
  | 'Interactive'
  | 'VR / AR'
  | 'Data'
  | 'Web'
  | 'Software';

export interface ProjectItem {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  cardSubtitle: string;
  description: string;
  longDescription: string;
  engine: string;
  categories: ProjectCategory[];
  image: string;
  /** Optional local MP4/WebM path (e.g. '/videos/jotun.mp4') for the 16:9 showcase player */
  video?: string;
  /** Optional extra media items (videos & stills) shown in the Media Gallery section */
  gallery?: Array<{
    type: 'image' | 'video';
    src: string;
    caption?: string;
  }>;
  accent: 'cyan' | 'orange' | 'purple';
  glowPrimary: string;
  glowSecondary: string;
  clientOrEvent: string;
  year: string;
  highlights: string[];
  techStack: string[];
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Games',
  'Interactive',
  'VR / AR',
  'Data',
  'Web',
  'Software',
];

const FEATURED_START: ProjectItem[] = [
  {
    id: 'jotun',
    num: '01',
    title: 'Jotun',
    subtitle: 'Memory Game',
    cardSubtitle: 'Memory Game',
    description: 'An interactive memory game with real-world immersive experience.',
    longDescription:
      'Built for live brand activations and exhibition booths, Jotun Memory Game combines high-speed pattern recognition with tactile touch-screen and physical sensor feedback, rewarding players in real time with dynamic visual effects and leaderboard rankings.',
    engine: 'Unity',
    categories: ['All', 'Games', 'Interactive'],
    image: '/projects/jotun.webp',
    accent: 'cyan',
    glowPrimary: '#ff8a14',
    glowSecondary: '#00f0ff',
    clientOrEvent: 'Jotun Brand Activation',
    year: '2025',
    highlights: [
      'Real-time 60fps stylized 3D portal environment & particle VFX',
      'Custom sensor & large-format touch-wall input calibration',
      'Instant leaderboard & prize-tier telemetry dashboard',
    ],
    techStack: ['Unity 3D', 'C#', 'URP Shaders', 'DOTween', 'Touch I/O'],
  },
  {
    id: 'crowdquiz',
    num: '02',
    title: 'CrowdQuiz',
    subtitle: 'Multiplayer',
    cardSubtitle: 'Multiplayer',
    description: 'A real-time multiplayer trivia arena built for live exhibition crowds.',
    longDescription:
      'Designed for high-traffic exhibition stages, CrowdQuiz lets dozens of attendees join simultaneously from tablets or stage podiums to compete in synchronized trivia rounds projected onto a giant LED arena wall.',
    engine: 'Unity',
    categories: ['All', 'Games', 'Interactive', 'Data', 'Web'],
    image: '/projects/crowdquiz.webp',
    accent: 'purple',
    glowPrimary: '#b845ff',
    glowSecondary: '#ff8c1a',
    clientOrEvent: 'Live Stage Events',
    year: '2025',
    highlights: [
      'Low-latency local & WebSocket synchronization for simultaneous players',
      'Dynamic live scoreboard, streak multipliers, and stage lighting cues',
      'CMS-driven question bank with live analytics export',
    ],
    techStack: ['Unity', 'C#', 'WebSockets', 'Node.js', 'Real-Time Telemetry'],
  },
  {
    id: 'compound-viewer',
    num: '03',
    title: 'Compound Viewer',
    subtitle: '3D Real Estate',
    cardSubtitle: '3D Real Estate',
    description: 'Interactive 3D architectural visualization and smart unit explorer.',
    longDescription:
      'An interactive 3D real-estate presentation suite allowing buyers and sales teams to explore masterplans, filter available residential units by floor/view/budget, toggle day-to-night lighting, and walk through interiors in real time.',
    engine: 'Unity',
    categories: ['All', 'Interactive', 'Data', 'Software', 'Web'],
    image: '/projects/compound.webp',
    accent: 'orange',
    glowPrimary: '#ff9419',
    glowSecondary: '#00d8ff',
    clientOrEvent: 'Real Estate Sales Centers',
    year: '2025',
    highlights: [
      'Cinematic orbit, fly-through, and first-person interior camera modes',
      'Live CRM inventory & unit availability data binding',
      'Dynamic sun-study & holographic blueprint overlays',
    ],
    techStack: ['Unity 3D', 'C#', 'HDRP / URP', 'REST API', 'Touch Kiosk UI'],
  },
  {
    id: 'medilearn',
    num: '04',
    title: 'MediLearn',
    subtitle: 'VR + AI Medical',
    cardSubtitle: 'VR + AI Medical',
    description: 'Immersive VR medical anatomy & surgical training platform powered by AI.',
    longDescription:
      'Graduation project (Grade: Excellent) combining Virtual Reality hand-tracked anatomy exploration with an AI-driven medical tutor that guides trainees through clinical procedures, quizzes diagnostic decisions, and evaluates surgical precision.',
    engine: 'Unity',
    categories: ['All', 'VR / AR', 'Software', 'Data'],
    image: '/projects/medilearn.webp',
    accent: 'cyan',
    glowPrimary: '#00f0ff',
    glowSecondary: '#1e90ff',
    clientOrEvent: 'Graduation Project (Excellent)',
    year: '2025',
    highlights: [
      'Full 6DoF VR interaction for multi-layer anatomical dissection',
      'Conversational AI clinical assistant with voice & diagnostic feedback',
      'Automated trainee performance scoring and analytics',
    ],
    techStack: ['Unity XR', 'C#', 'Meta Quest SDK', 'AI / LLM Integration', '3D Medical Modeling'],
  },
];

const FEATURED_END: ProjectItem[] = [
  {
    id: 'slot-machine',
    num: '67',
    title: 'Slot Machine',
    subtitle: 'Interactive Game',
    cardSubtitle: 'Interactive Game',
    description: 'High-energy neon arcade reward game engineered for event booths.',
    longDescription:
      'An eye-catching interactive arcade experience deployed at major corporate booths where visitors pull a physical or touch lever to spin custom-branded 3D reels, complete with configurable prize probability curves and celebratory lighting effects.',
    engine: 'Unity',
    categories: ['All', 'Games', 'Interactive', 'Software'],
    image: '/projects/slotmachine.webp',
    accent: 'purple',
    glowPrimary: '#d938ff',
    glowSecondary: '#ff9019',
    clientOrEvent: 'Exhibition & Booth Activations',
    year: '2025',
    highlights: [
      'Physically simulated reel momentum with customizable reward odds',
      'Inventory-aware prize stock management dashboard',
      'Vibrant cyberpunk neon shaders and spatial audio feedback',
    ],
    techStack: ['Unity', 'C#', 'Custom Shaders', 'JSON Config', 'Hardware Trigger I/O'],
  },
  {
    id: 'slingshot',
    num: '68',
    title: 'SlingShot',
    subtitle: 'Interactive Game',
    cardSubtitle: 'Interactive Game',
    description: 'Physics-driven gyroscope & touch slingshot challenge for live booths.',
    longDescription:
      'Players aim with a gyroscope-controlled launcher or large touch screen to fire projectiles into dynamic 3D targets across a vibrant arena. Engineered for instant pick-up-and-play fun at high-footfall exhibitions and brand activations.',
    engine: 'Unity',
    categories: ['All', 'Games', 'Interactive'],
    image: '/projects/slingshot.webp',
    accent: 'orange',
    glowPrimary: '#ff981a',
    glowSecondary: '#00e5ff',
    clientOrEvent: 'Interactive Brand Activation',
    year: '2025',
    highlights: [
      'Custom 3D trajectory physics and destructible target environments',
      'Supports both giant touch screens and gyroscope hardware sensors',
      '60fps crowd-pleasing visual effects and instant replay camera',
    ],
    techStack: ['Unity Physics', 'C#', 'URP', 'Gyroscope Sensor', 'Particle Systems'],
  },
];

interface RawPortfolioEntry {
  title: string;
  type: string;
  cats: ProjectCategory[];
  engine: string;
  img: string;
}

/** Complete real project archive from Mahmoud_Project_List.pdf (62 additional unique projects) */
const PORTFOLIO_ARCHIVE_RAW: RawPortfolioEntry[] = [
  { title: 'Claw Machine', type: 'Physical-Digital Hybrid Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Word Scramble', type: 'Touch Interactive Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'HeadGoal VR', type: 'Virtual Reality Game', cats: ['VR / AR', 'Games'], engine: 'Unity XR', img: '/projects/medilearn.webp' },
  { title: 'Swap the Card', type: 'Interactive Card Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Control Screen', type: 'Central Control Interface', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Myvi Memory Game', type: 'Touch Interactive Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Penalty Game', type: 'Intel RealSense Depth Sensing', cats: ['Games', 'Interactive', 'VR / AR'], engine: 'RealSense', img: '/projects/slingshot.webp' },
  { title: 'XO Game', type: 'Touch Interactive Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Ebook', type: 'Swipe-Page Digital Reader', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Gift Boxes', type: 'Interactive 3D Cubes', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Gyroscope Control', type: '3D Model Gyroscope Rotation', cats: ['Interactive', 'Software'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Body Shadow Effect', type: 'TouchDesigner Real-Time Visuals', cats: ['Interactive', 'VR / AR'], engine: 'TouchDesigner', img: '/projects/crowdquiz.webp' },
  { title: 'Hand Detection', type: 'Photo-to-Video Transformation', cats: ['Interactive', 'Data', 'Software'], engine: 'AI / CV', img: '/projects/medilearn.webp' },
  { title: 'BTC Slot Machine', type: 'Touch Interactive Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Monjaro Control Screen', type: 'Central Control Interface', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'FindTheWord', type: 'Immersive Room Control', cats: ['Interactive', 'Games'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Immersive Room Card', type: 'Immersive Room Control', cats: ['Interactive', 'Software'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Immersive Room Questions', type: 'Immersive Room Control', cats: ['Interactive', 'Data'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Maze', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slingshot.webp' },
  { title: 'AI Avatar', type: 'AI Web Experience', cats: ['Web', 'Data', 'Software'], engine: 'Web / AI', img: '/projects/medilearn.webp' },
  { title: 'Mg AR', type: 'Web AR Experience', cats: ['VR / AR', 'Web'], engine: 'WebAR', img: '/projects/compound.webp' },
  { title: 'AR Image to 3D', type: 'Web AR 3D Pipeline', cats: ['VR / AR', 'Web'], engine: 'WebAR', img: '/projects/medilearn.webp' },
  { title: 'Mg Strike a Light', type: 'Strike a Light Hardware Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'IM Strike a Light', type: 'Strike a Light Hardware Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Talabat Strike a Light', type: 'Strike a Light Hardware Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Vox Strike a Light', type: 'Strike a Light Hardware Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Glade QA', type: 'Touch Screen Activation', cats: ['Interactive', 'Data'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Collect the Words', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Race to Fill', type: 'Intel RealSense Game', cats: ['Games', 'Interactive', 'VR / AR'], engine: 'RealSense', img: '/projects/slingshot.webp' },
  { title: 'Photo to Video Content', type: 'Intel RealSense Experience', cats: ['Interactive', 'Software'], engine: 'RealSense', img: '/projects/crowdquiz.webp' },
  { title: 'Mg Timer Challenge', type: 'Push Button Hardware Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Real Estate Spots', type: 'Touch Screen Showcase', cats: ['Interactive', 'Data'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Sandwich Maker', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Video Spots', type: 'Intel RealSense Interactive', cats: ['Interactive', 'Software'], engine: 'RealSense', img: '/projects/crowdquiz.webp' },
  { title: 'Twinkez', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slingshot.webp' },
  { title: 'Squash VR', type: 'Virtual Reality Sports Game', cats: ['VR / AR', 'Games'], engine: 'Unity XR', img: '/projects/medilearn.webp' },
  { title: 'Maze CIC', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slingshot.webp' },
  { title: 'Tap Rash CIC', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Talabat Delivery AR', type: 'Augmented Reality Experience', cats: ['VR / AR', 'Interactive'], engine: 'Unity AR', img: '/projects/medilearn.webp' },
  { title: 'Talabat Alarms', type: 'Touch Screen Experience', cats: ['Interactive', 'Games'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Foundayo Spots', type: 'Interactive Spots Activation', cats: ['Interactive', 'Software'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Foundayo Control Screen', type: 'Central Control Screen', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Foundayo Control Screen 2', type: 'Multi-Zone Control Screen', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Foundayo Spin Wheel', type: 'Touch Screen Activation', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Foundayo Telescope', type: 'Interactive Unity Experience', cats: ['Interactive', 'VR / AR'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Foundayo Instagram Post', type: 'Touch Social Kiosk', cats: ['Interactive', 'Web'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Colorox', type: 'Touch Screen Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'OPPO AI Photobooth', type: 'AI Photobooth Website', cats: ['Web', 'Data', 'Interactive'], engine: 'Web / AI', img: '/projects/crowdquiz.webp' },
  { title: 'Barcode to Name', type: 'Event Web Utility', cats: ['Web', 'Data', 'Software'], engine: 'Web', img: '/projects/compound.webp' },
  { title: 'Valemore Voting', type: 'Live Voting Web App', cats: ['Web', 'Data'], engine: 'Web', img: '/projects/crowdquiz.webp' },
  { title: 'Caricature Photobooth', type: 'AI Caricature Website', cats: ['Web', 'Interactive'], engine: 'Web / AI', img: '/projects/jotun.webp' },
  { title: '3 Screens Saudia', type: 'Multi-Screen Unity Sync', cats: ['Interactive', 'Software'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Egyptian Society Control', type: 'Exhibition Control Screen', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'CFC Christmas', type: 'Seasonal Unity Activation', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/jotun.webp' },
  { title: 'Foundayo RealSense', type: 'RealSense Unity Project', cats: ['VR / AR', 'Interactive'], engine: 'RealSense', img: '/projects/medilearn.webp' },
  { title: 'Etisalat Tap Rash', type: 'Fast-Paced Unity Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slotmachine.webp' },
  { title: 'Saudia Endless Runner', type: '3D Endless Runner Game', cats: ['Games', 'Interactive'], engine: 'Unity', img: '/projects/slingshot.webp' },
  { title: 'Changgai Control', type: 'Unity Control System', cats: ['Software', 'Interactive'], engine: 'Unity', img: '/projects/compound.webp' },
  { title: 'Alamia', type: 'Flutter Mobile Application', cats: ['Software', 'Web'], engine: 'Flutter', img: '/projects/compound.webp' },
  { title: 'Systics', type: 'Interactive Unity Project', cats: ['Software', 'Data'], engine: 'Unity', img: '/projects/medilearn.webp' },
  { title: 'Ejada Mohanned', type: 'Interactive Unity Project', cats: ['Interactive', 'Software'], engine: 'Unity', img: '/projects/crowdquiz.webp' },
  { title: 'Voting', type: 'Real-Time Voting Website', cats: ['Web', 'Data'], engine: 'Web', img: '/projects/crowdquiz.webp' },
];

const ACCENTS: ('cyan' | 'orange' | 'purple')[] = ['cyan', 'orange', 'purple'];

const ARCHIVE_PROJECTS: ProjectItem[] = PORTFOLIO_ARCHIVE_RAW.map((entry, idx) => {
  const n = idx + 5;
  const accent = ACCENTS[idx % ACCENTS.length];
  return {
    id: entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    num: n < 10 ? `0${n}` : `${n}`,
    title: entry.title,
    subtitle: entry.type,
    cardSubtitle: entry.type,
    description: `${entry.type} engineered for live events, exhibitions, and real-time interaction.`,
    longDescription: `Developed as part of ARTECH's production portfolio, ${entry.title} (${entry.type}) delivers responsive real-time performance, custom hardware/screen integration, and polished visual feedback built for high-traffic audiences.`,
    engine: entry.engine,
    categories: ['All', ...entry.cats],
    image: entry.img,
    accent,
    glowPrimary: accent === 'purple' ? '#b845ff' : accent === 'orange' ? '#ff9018' : '#ff8412',
    glowSecondary: accent === 'purple' ? '#00e5ff' : '#00f0ff',
    clientOrEvent: 'ARTECH Production',
    year: '2025',
    highlights: [
      `Engineered with ${entry.engine} for stable 60fps exhibition deployment`,
      `Tailored ${entry.type.toLowerCase()} interaction flow & visual polish`,
      'Configurable telemetry, branding assets, and zero-downtime kiosk stability',
    ],
    techStack: [entry.engine, 'C# / TypeScript', 'Real-Time UI', 'Interactive Hardware'],
  };
});

/**
 * Full 68-project collection ordered so index 0 (`Jotun`) displays the exact 5 reference cards:
 *   offset -2 (last-1): Slot Machine
 *   offset -1 (last)  : SlingShot
 *   offset  0 (0)     : Jotun
 *   offset +1 (1)     : CrowdQuiz
 *   offset +2 (2)     : Compound Viewer
 */
export const PROJECTS: ProjectItem[] = [
  ...FEATURED_START,
  ...ARCHIVE_PROJECTS,
  ...FEATURED_END,
];
