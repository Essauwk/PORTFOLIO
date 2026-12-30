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
  /** Ordered list of project images (#1 is automatically synced as Cover Image) */
  images?: string[];
  /** Optional local MP4/WebM path (e.g. '/projects/videos/jotun-memory-game.mp4') for the 16:9 showcase player */
  video?: string;
  /** Ordered list of project videos (#1 is primary gameplay video, synced with `video`) */
  videos?: string[];
  /** Controls whether Videos or Images appear first in the Project Detail showcase */
  mediaPriority?: 'videos-first' | 'images-first';
  /** When true, marks the project as a Private Activation (NDA) — hides media/videos in Project Details and displays a confidentiality notice alongside the description */
  isPrivateActivation?: boolean;
  /** Optional custom confidentiality note shown in Project Details when isPrivateActivation is enabled */
  privateNotice?: string;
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

/** Complete portfolio collection: 55 real projects with covers & gameplay videos + 7 extra portfolio highlights */
export const PROJECTS: ProjectItem[] = [
  {
    "id": "jotun-memory-game",
    "num": "01",
    "title": "Jotun Memory Game",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Jotun Memory Game (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/jotun-memory-game.webp",
    "video": "/projects/videos/jotun-memory-game.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "crowd-quiz",
    "num": "02",
    "title": "Crowd Quiz",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Crowd Quiz (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/crowd-quiz.webp",
    "video": "/projects/videos/crowd-quiz.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "swap-the-card",
    "num": "03",
    "title": "Swap the Card",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Swap the Card (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/swap-the-card.webp",
    "video": "/projects/videos/swap-the-card.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "word-scramble",
    "num": "04",
    "title": "Word Scramble",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Word Scramble (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/word-scramble.webp",
    "video": "/projects/videos/word-scramble.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "alamia-app",
    "num": "05",
    "title": "Alamia App",
    "subtitle": "Mobile Application",
    "cardSubtitle": "Mobile Application",
    "description": "Mobile Application engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Alamia App (Mobile Application) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Flutter",
    "categories": [
      "All",
      "Software",
      "Web"
    ],
    "image": "/projects/real/alamia-app.webp",
    "video": "/projects/videos/alamia-app.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Flutter for stable 60fps live exhibition deployment",
      "Custom mobile application interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Flutter",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "alamia-scratch",
    "num": "06",
    "title": "Alamia Scratch",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Alamia Scratch (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/alamia-scratch.webp",
    "video": "/projects/videos/alamia-scratch.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "ar-avatar-ai",
    "num": "07",
    "title": "AR Avatar (AI)",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, AR Avatar (AI) (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/ar-avatar-ai.webp",
    "video": "/projects/videos/ar-avatar-ai.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "ar-code-experience",
    "num": "08",
    "title": "AR Code Experience",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, AR Code Experience (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/ar-code-experience.webp",
    "video": "/projects/videos/ar-code-experience.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "ar-image-real",
    "num": "09",
    "title": "AR Image Real",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, AR Image Real (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/ar-image-real.webp",
    "video": "/projects/videos/ar-image-real.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "ar-talabat-delivery",
    "num": "10",
    "title": "AR Talabat Delivery",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, AR Talabat Delivery (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/ar-talabat-delivery.webp",
    "video": "/projects/videos/ar-talabat-delivery.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "body-detection",
    "num": "11",
    "title": "Body Detection",
    "subtitle": "Motion & Depth-Sensing Experience",
    "cardSubtitle": "Motion & Depth-Sensing Experience",
    "description": "Motion & Depth-Sensing Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Body Detection (Motion & Depth-Sensing Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "RealSense",
    "categories": [
      "All",
      "Games",
      "Interactive",
      "VR / AR"
    ],
    "image": "/projects/real/body-detection.webp",
    "video": "/projects/videos/body-detection.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with RealSense for stable 60fps live exhibition deployment",
      "Custom motion & depth-sensing experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "RealSense",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "btc-slot-machine",
    "num": "12",
    "title": "BTC Slot Machine",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, BTC Slot Machine (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/btc-slot-machine.webp",
    "video": "/projects/videos/btc-slot-machine.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "cfc-find-objects",
    "num": "13",
    "title": "CFC Find Objects",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, CFC Find Objects (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/cfc-find-objects.webp",
    "video": "/projects/videos/cfc-find-objects.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "changan-activation",
    "num": "14",
    "title": "Changan Activation",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Changan Activation (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/changan-activation.webp",
    "video": "/projects/videos/changan-activation.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "character-photobooth",
    "num": "15",
    "title": "Character Photobooth",
    "subtitle": "AI Interactive Experience",
    "cardSubtitle": "AI Interactive Experience",
    "description": "AI Interactive Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Character Photobooth (AI Interactive Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Web / AI",
    "categories": [
      "All",
      "Web",
      "Interactive",
      "Data"
    ],
    "image": "/projects/real/character-photobooth.webp",
    "video": "/projects/videos/character-photobooth.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Web / AI for stable 60fps live exhibition deployment",
      "Custom ai interactive experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Web / AI",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "cic-maze",
    "num": "16",
    "title": "CIC Maze",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, CIC Maze (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/cic-maze.webp",
    "video": "/projects/videos/cic-maze.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "cic-tap-rush",
    "num": "17",
    "title": "CIC Tap Rush",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, CIC Tap Rush (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/cic-tap-rush.webp",
    "video": "/projects/videos/cic-tap-rush.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "claw-machine",
    "num": "18",
    "title": "Claw Machine",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Claw Machine (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/claw-machine.webp",
    "video": "/projects/videos/claw-machine.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "collect-the-word",
    "num": "19",
    "title": "Collect the Word",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Collect the Word (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/collect-the-word.webp",
    "video": "/projects/videos/collect-the-word.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "clorox-activation",
    "num": "20",
    "title": "Clorox Activation",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Clorox Activation (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/clorox-activation.webp",
    "video": "/projects/videos/clorox-activation.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "control-screen-3-screens",
    "num": "21",
    "title": "Control Screen (3 Screens)",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Control Screen (3 Screens) (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/control-screen-3-screens.webp",
    "video": "/projects/videos/control-screen-3-screens.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "interactive-ebook",
    "num": "22",
    "title": "Interactive Ebook",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Interactive Ebook (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/interactive-ebook.webp",
    "video": "/projects/videos/interactive-ebook.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "egyptian-society-control-screen",
    "num": "23",
    "title": "Egyptian Society Control Screen",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Egyptian Society Control Screen (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/egyptian-society-control-screen.webp",
    "video": "/projects/videos/egyptian-society-control-screen.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "el-malek-saud-runner",
    "num": "24",
    "title": "El Malek Saud Runner",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, El Malek Saud Runner (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/el-malek-saud-runner.webp",
    "video": "/projects/videos/el-malek-saud-runner.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "endless-runner-realsense",
    "num": "25",
    "title": "Endless Runner RealSense",
    "subtitle": "Motion & Depth-Sensing Experience",
    "cardSubtitle": "Motion & Depth-Sensing Experience",
    "description": "Motion & Depth-Sensing Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Endless Runner RealSense (Motion & Depth-Sensing Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "RealSense",
    "categories": [
      "All",
      "Games",
      "Interactive",
      "VR / AR"
    ],
    "image": "/projects/real/endless-runner-realsense.webp",
    "video": "/projects/videos/endless-runner-realsense.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with RealSense for stable 60fps live exhibition deployment",
      "Custom motion & depth-sensing experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "RealSense",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "etisalat-tap-rush",
    "num": "26",
    "title": "Etisalat Tap Rush",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Etisalat Tap Rush (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/etisalat-tap-rush.webp",
    "video": "/projects/videos/etisalat-tap-rush.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "find-objects-interactive",
    "num": "27",
    "title": "Find Objects Interactive",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Find Objects Interactive (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/find-objects-interactive.webp",
    "video": "/projects/videos/find-objects-interactive.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "find-the-word",
    "num": "28",
    "title": "Find the Word",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Find the Word (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/find-the-word.webp",
    "video": "/projects/videos/find-the-word.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "foundayo-interactive-book",
    "num": "29",
    "title": "Foundayo Interactive Book",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Foundayo Interactive Book (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/foundayo-interactive-book.webp",
    "video": "/projects/videos/foundayo-interactive-book.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "foundayo-control-screen",
    "num": "30",
    "title": "Foundayo Control Screen",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Foundayo Control Screen (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/foundayo-control-screen.webp",
    "video": "/projects/videos/foundayo-control-screen.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "foundayo-spin-wheel",
    "num": "31",
    "title": "Foundayo Spin Wheel",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Foundayo Spin Wheel (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/foundayo-spin-wheel.webp",
    "video": "/projects/videos/foundayo-spin-wheel.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "foundayo-telescope-gyroscope",
    "num": "32",
    "title": "Foundayo Telescope (Gyroscope)",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Foundayo Telescope (Gyroscope) (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/foundayo-telescope-gyroscope.webp",
    "video": "/projects/videos/foundayo-telescope-gyroscope.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "gyroscope-control",
    "num": "33",
    "title": "Gyroscope Control",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Gyroscope Control (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/gyroscope-control.webp",
    "video": "/projects/videos/gyroscope-control.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "gift-boxes",
    "num": "34",
    "title": "Gift Boxes",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Gift Boxes (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/gift-boxes.webp",
    "video": "/projects/videos/gift-boxes.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "glade-activation",
    "num": "35",
    "title": "Glade Activation",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Glade Activation (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/glade-activation.webp",
    "video": "/projects/videos/glade-activation.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "headgoal-vr",
    "num": "36",
    "title": "HeadGoal VR",
    "subtitle": "Virtual Reality Experience",
    "cardSubtitle": "Virtual Reality Experience",
    "description": "Virtual Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, HeadGoal VR (Virtual Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity XR",
    "categories": [
      "All",
      "VR / AR",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/headgoal-vr.webp",
    "video": "/projects/videos/headgoal-vr.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity XR for stable 60fps live exhibition deployment",
      "Custom virtual reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity XR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "immersive-room-card",
    "num": "37",
    "title": "Immersive Room Card",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Immersive Room Card (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/immersive-room-card.webp",
    "video": "/projects/videos/immersive-room-card.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "mg-ar-experience",
    "num": "38",
    "title": "MG AR Experience",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, MG AR Experience (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/mg-ar-experience.webp",
    "video": "/projects/videos/mg-ar-experience.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "mg-timer-challenge",
    "num": "39",
    "title": "MG Timer Challenge",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, MG Timer Challenge (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/mg-timer-challenge.webp",
    "video": "/projects/videos/mg-timer-challenge.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "mounjaro-control-screen",
    "num": "40",
    "title": "Mounjaro Control Screen",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Mounjaro Control Screen (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/mounjaro-control-screen.webp",
    "video": "/projects/videos/mounjaro-control-screen.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "myvi-memory-game",
    "num": "41",
    "title": "Myvi Memory Game",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Myvi Memory Game (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/myvi-memory-game.webp",
    "video": "/projects/videos/myvi-memory-game.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "palm-hills-squash-vr",
    "num": "42",
    "title": "Palm Hills Squash VR",
    "subtitle": "Virtual Reality Experience",
    "cardSubtitle": "Virtual Reality Experience",
    "description": "Virtual Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Palm Hills Squash VR (Virtual Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity XR",
    "categories": [
      "All",
      "VR / AR",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/palm-hills-squash-vr.webp",
    "video": "/projects/videos/palm-hills-squash-vr.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity XR for stable 60fps live exhibition deployment",
      "Custom virtual reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity XR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "penalty-kick",
    "num": "43",
    "title": "Penalty Kick",
    "subtitle": "Motion & Depth-Sensing Experience",
    "cardSubtitle": "Motion & Depth-Sensing Experience",
    "description": "Motion & Depth-Sensing Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Penalty Kick (Motion & Depth-Sensing Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "RealSense",
    "categories": [
      "All",
      "Games",
      "Interactive",
      "VR / AR"
    ],
    "image": "/projects/real/penalty-kick.webp",
    "video": "/projects/videos/penalty-kick.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with RealSense for stable 60fps live exhibition deployment",
      "Custom motion & depth-sensing experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "RealSense",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "race-to-fill",
    "num": "44",
    "title": "Race to Fill",
    "subtitle": "Motion & Depth-Sensing Experience",
    "cardSubtitle": "Motion & Depth-Sensing Experience",
    "description": "Motion & Depth-Sensing Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Race to Fill (Motion & Depth-Sensing Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "RealSense",
    "categories": [
      "All",
      "Games",
      "Interactive",
      "VR / AR"
    ],
    "image": "/projects/real/race-to-fill.webp",
    "video": "/projects/videos/race-to-fill.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with RealSense for stable 60fps live exhibition deployment",
      "Custom motion & depth-sensing experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "RealSense",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "sandwich-maker",
    "num": "45",
    "title": "Sandwich Maker",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Sandwich Maker (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/sandwich-maker.webp",
    "video": "/projects/videos/sandwich-maker.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "slingshot-ar",
    "num": "46",
    "title": "Slingshot AR",
    "subtitle": "Augmented Reality Experience",
    "cardSubtitle": "Augmented Reality Experience",
    "description": "Augmented Reality Experience engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Slingshot AR (Augmented Reality Experience) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity AR",
    "categories": [
      "All",
      "VR / AR",
      "Interactive"
    ],
    "image": "/projects/real/slingshot-ar.webp",
    "video": "/projects/videos/slingshot-ar.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity AR for stable 60fps live exhibition deployment",
      "Custom augmented reality experience interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity AR",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "spots-interactive",
    "num": "47",
    "title": "Spots Interactive",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Spots Interactive (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/spots-interactive.webp",
    "video": "/projects/videos/spots-interactive.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "systics-interactive-booth",
    "num": "48",
    "title": "Systics Interactive Booth",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Systics Interactive Booth (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/systics-interactive-booth.webp",
    "video": "/projects/videos/systics-interactive-booth.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "talabat-alarms-tap-rush",
    "num": "49",
    "title": "Talabat Alarms Tap Rush",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Talabat Alarms Tap Rush (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/talabat-alarms-tap-rush.webp",
    "video": "/projects/videos/talabat-alarms-tap-rush.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "talabat-strike-a-light",
    "num": "50",
    "title": "Talabat Strike a Light",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Talabat Strike a Light (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/talabat-strike-a-light.webp",
    "video": "/projects/videos/talabat-strike-a-light.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "talabat-air-hockey",
    "num": "51",
    "title": "Talabat Air Hockey",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Talabat Air Hockey (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/talabat-air-hockey.webp",
    "video": "/projects/videos/talabat-air-hockey.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "twinkies-control-screen",
    "num": "52",
    "title": "Twinkies Control Screen",
    "subtitle": "Interactive Control & Display System",
    "cardSubtitle": "Interactive Control & Display System",
    "description": "Interactive Control & Display System engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Twinkies Control Screen (Interactive Control & Display System) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Software",
      "Interactive"
    ],
    "image": "/projects/real/twinkies-control-screen.webp",
    "video": "/projects/videos/twinkies-control-screen.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive control & display system interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "valmore-voting",
    "num": "53",
    "title": "Valmore Voting",
    "subtitle": "Real-Time Voting App",
    "cardSubtitle": "Real-Time Voting App",
    "description": "Real-Time Voting App engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, Valmore Voting (Real-Time Voting App) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Web",
    "categories": [
      "All",
      "Web",
      "Data",
      "Interactive"
    ],
    "image": "/projects/real/valmore-voting.webp",
    "video": "/projects/videos/valmore-voting.mp4",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Web for stable 60fps live exhibition deployment",
      "Custom real-time voting app interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Web",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "vox-speed-of-light",
    "num": "54",
    "title": "VOX Speed of Light",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, VOX Speed of Light (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/vox-speed-of-light.webp",
    "video": "/projects/videos/vox-speed-of-light.mp4",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "xo-game",
    "num": "55",
    "title": "XO Game",
    "subtitle": "Interactive Brand Game",
    "cardSubtitle": "Interactive Brand Game",
    "description": "Interactive Brand Game engineered for live brand activations, exhibitions, and real-time interaction.",
    "longDescription": "Developed for live production and interactive exhibition environments, XO Game (Interactive Brand Game) combines responsive 60fps real-time visuals, custom hardware/screen integration, and engaging user feedback.",
    "engine": "Unity",
    "categories": [
      "All",
      "Games",
      "Interactive"
    ],
    "image": "/projects/real/xo-game.webp",
    "video": "/projects/videos/xo-game.mp4",
    "accent": "cyan",
    "glowPrimary": "#ff8412",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Engineered with Unity for stable 60fps live exhibition deployment",
      "Custom interactive brand game interaction flow & visual polish",
      "Configurable branding assets and zero-downtime kiosk stability"
    ],
    "techStack": [
      "Unity",
      "C# / TypeScript",
      "Real-Time UI",
      "Interactive Hardware"
    ]
  },
  {
    "id": "medilearn",
    "title": "MediLearn VR",
    "subtitle": "VR Medical Training",
    "cardSubtitle": "VR Medical Training",
    "description": "Rank #1 Grade A+ graduation project — immersive VR surgical & medical training simulation.",
    "longDescription": "MediLearn VR is a Nile University Rank #1 Grade A+ graduation project combining realistic VR medical procedures, guided anatomical interactions, and real-time student evaluation.",
    "engine": "Unity XR",
    "categories": [
      "All",
      "VR / AR",
      "Software",
      "Interactive"
    ],
    "image": "/projects/medilearn.webp",
    "accent": "cyan",
    "glowPrimary": "#00f0ff",
    "glowSecondary": "#ff8a14",
    "clientOrEvent": "Nile University · Rank #1",
    "year": "2025",
    "highlights": [
      "Rank #1 & Grade A+ Graduation Project",
      "Hand-tracked VR medical simulation & anatomy",
      "Real-time assessment telemetry"
    ],
    "techStack": [
      "Unity XR",
      "C#",
      "Meta Quest",
      "VR Interaction"
    ],
    "num": "56"
  },
  {
    "id": "compound-viewer",
    "title": "Compound Viewer",
    "subtitle": "3D Real Estate Explorer",
    "cardSubtitle": "3D Real Estate Explorer",
    "description": "Interactive 3D architectural visualization and master-plan explorer for luxury real estate.",
    "longDescription": "An interactive 3D master-plan & unit viewer engineered for real estate showrooms, enabling buyers to orbit compounds, filter available units, and inspect interiors in real time.",
    "engine": "Unity",
    "categories": [
      "All",
      "Interactive",
      "Software",
      "Data"
    ],
    "image": "/projects/compound.webp",
    "accent": "cyan",
    "glowPrimary": "#00f0ff",
    "glowSecondary": "#ff8a14",
    "clientOrEvent": "Real Estate Showrooms",
    "year": "2025",
    "highlights": [
      "Real-time 3D masterplan camera & lighting",
      "Live unit availability & filtering",
      "Touch-wall showroom deployment"
    ],
    "techStack": [
      "Unity 3D",
      "C#",
      "URP",
      "Touch UI"
    ],
    "num": "57"
  },
  {
    "id": "oppo-ai-photobooth",
    "title": "OPPO AI Photobooth",
    "subtitle": "AI Photobooth Website",
    "cardSubtitle": "AI Photobooth Website",
    "description": "AI-powered generative photobooth web experience built for OPPO brand activations.",
    "longDescription": "Custom AI photobooth web platform capturing visitor portraits and generating stylized branded visuals with instant QR sharing.",
    "engine": "Web / AI",
    "categories": [
      "All",
      "Web",
      "Data",
      "Interactive"
    ],
    "image": "/projects/crowdquiz.webp",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "OPPO Activation",
    "year": "2025",
    "highlights": [
      "Real-time AI image transformation",
      "Instant QR download & branding overlay",
      "High-throughput event queue handling"
    ],
    "techStack": [
      "React",
      "AI API",
      "Canvas",
      "Web"
    ],
    "num": "58"
  },
  {
    "id": "body-shadow-effect",
    "title": "Body Shadow Effect",
    "subtitle": "TouchDesigner Visuals",
    "cardSubtitle": "TouchDesigner Visuals",
    "description": "Real-time silhouette & generative particle shadow installation built in TouchDesigner.",
    "longDescription": "Interactive projection wall reacting dynamically to visitor silhouettes using depth cameras and real-time GPU particle shaders.",
    "engine": "TouchDesigner",
    "categories": [
      "All",
      "Interactive",
      "VR / AR"
    ],
    "image": "/projects/crowdquiz.webp",
    "accent": "purple",
    "glowPrimary": "#b845ff",
    "glowSecondary": "#00e5ff",
    "clientOrEvent": "Interactive Installation",
    "year": "2025",
    "highlights": [
      "Real-time depth silhouette tracking",
      "60fps GPU particle shaders",
      "Large-scale LED wall projection"
    ],
    "techStack": [
      "TouchDesigner",
      "GLSL",
      "RealSense"
    ],
    "num": "59"
  },
  {
    "id": "hand-detection",
    "title": "Hand Detection AI",
    "subtitle": "Computer Vision Experience",
    "cardSubtitle": "Computer Vision Experience",
    "description": "Touchless hand-tracking photo-to-video interactive transformation.",
    "longDescription": "Computer-vision powered experience allowing visitors to trigger visual sequences and transform photos into animated videos using bare-hand gestures.",
    "engine": "AI / CV",
    "categories": [
      "All",
      "Interactive",
      "Data",
      "Software"
    ],
    "image": "/projects/medilearn.webp",
    "accent": "cyan",
    "glowPrimary": "#00f0ff",
    "glowSecondary": "#ff8a14",
    "clientOrEvent": "ARTECH Production",
    "year": "2025",
    "highlights": [
      "Low-latency hand gesture tracking",
      "Automated photo-to-video pipeline",
      "Touchless exhibition kiosk"
    ],
    "techStack": [
      "Python",
      "OpenCV",
      "MediaPipe",
      "Unity"
    ],
    "num": "60"
  },
  {
    "id": "barcode-to-name",
    "title": "Barcode to Name",
    "subtitle": "Event Web Utility",
    "cardSubtitle": "Event Web Utility",
    "description": "Instant badge barcode scanner & personalized welcome screen web application.",
    "longDescription": "Fast event check-in utility scanning attendee barcodes to display personalized greetings and route guest data to connected booth experiences.",
    "engine": "Web",
    "categories": [
      "All",
      "Web",
      "Data",
      "Software"
    ],
    "image": "/projects/compound.webp",
    "accent": "orange",
    "glowPrimary": "#ff9018",
    "glowSecondary": "#00f0ff",
    "clientOrEvent": "Corporate Events",
    "year": "2025",
    "highlights": [
      "Instant barcode lookup",
      "Live booth screen integration",
      "Offline-resilient database sync"
    ],
    "techStack": [
      "TypeScript",
      "React",
      "Web API"
    ],
    "num": "61"
  },
  {
    "id": "ejada-mohanned",
    "title": "Ejada Interactive",
    "subtitle": "Interactive Unity Showcase",
    "cardSubtitle": "Interactive Unity Showcase",
    "description": "Enterprise interactive Unity showcase engineered for Ejada exhibition booth.",
    "longDescription": "Custom interactive touchscreen presentation and visual showcase built for Ejada corporate exhibitions.",
    "engine": "Unity",
    "categories": [
      "All",
      "Interactive",
      "Software"
    ],
    "image": "/projects/crowdquiz.webp",
    "accent": "cyan",
    "glowPrimary": "#00f0ff",
    "glowSecondary": "#ff8a14",
    "clientOrEvent": "Ejada",
    "year": "2025",
    "highlights": [
      "Polished corporate interactive UI",
      "60fps Unity real-time transitions",
      "Kiosk-ready deployment"
    ],
    "techStack": [
      "Unity",
      "C#",
      "Interactive UI"
    ],
    "num": "62"
  }
];
