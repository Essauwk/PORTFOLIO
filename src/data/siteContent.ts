import { useEffect, useState } from 'react';
import { PROJECTS, type ProjectItem } from './projects';

export interface ClientItem {
  id: string;
  name: string;
  sector: string;
  logo: string;
  surface: 'clean' | 'matte';
}

export interface SkillItem {
  name: string;
  logo: string;
  invert?: boolean;
  accent: 'cyan' | 'amber';
}

export interface CareerMilestoneItem {
  id: string;
  role: string;
  org: string;
  date: string;
  desc: string;
  logo: string;
  accent: 'amber' | 'cyan';
  orgTint?: string;
}

export interface SiteContent {
  projects: ProjectItem[];
  hero: {
    greeting: string;
    firstName: string;
    lastName: string;
    roles: string[];
    bioLines: [string, string, string];
    ctaPrimary: string;
    ctaSecondary: string;
    taglineLine1: string;
    taglineLine2: string;
  };
  laptopStory: {
    beat1Top: string;
    beat1BottomLead: string;
    beat1BottomAccent: string;
    beat2Line1Lead: string;
    beat2Line1Accent: string;
    beat2Line2: string;
    beat2Line3Lead: string;
    beat2Line3Accent: string;
  };
  corridorStory: {
    beat1Prefix: string;
    beat1Accent: string;
    beat2Line1Lead: string;
    beat2Line1Accent: string;
    beat2Line2Lead: string;
    beat2Line2Accent: string;
    beat3TopLead: string;
    beat3TopAccent: string;
    beat3BotLead: string;
    beat3BotAccent: string;
    beat4Line1: string;
    beat4Line2Pre: string;
    beat4Line2Acc: string;
    beat5Tag: string;
    beat5Chunk1Lead: string;
    beat5Chunk1Accent: string;
    beat5Chunk2Lead: string;
    beat5Chunk2Accent: string;
    beat5Chunk3: string;
    beat5Chunk4: string;
  };
  vrStory: {
    titleLead: string;
    titleAccent: string;
    subLine1: string;
    subLine2Accent: string;
  };
  projectsUi: {
    titleLead: string;
    titleAccent: string;
    subtitleLine1: string;
    subtitleLine2: string;
    rankedLabel: string;
    rankedSub: string;
    exploreCta: string;
    /** How many top projects appear inside the 3D scroll gallery (the rest appear in Explore All) */
    galleryCount: number;
  };
  clients: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    subtitleLine1: string;
    subtitleLine2: string;
    brandsCount: string;
    activationsCount: string;
    trustLine1: string;
    trustLine2: string;
    footerCta: string;
    items: ClientItem[];
  };
  skills: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
    items: SkillItem[];
  };
  about: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    bio: string;
    cvUrl: string;
    stat1Title: string;
    stat1Sub: string;
    stat2Title: string;
    stat2Sub: string;
    stat3Title: string;
    stat3Sub: string;
    journeyLabel: string;
    milestones: CareerMilestoneItem[];
  };
  behance: {
    eyebrow: string;
    titleTop: string;
    titleName: string;
    leadLine1: string;
    leadLine2: string;
    disciplines: string;
    portfolioUrl: string;
    ctaLabel: string;
    footerLabel: string;
  };
  github: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
    username: string;
    profileUrl: string;
    footerText: string;
  };
  contact: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    intro: string;
    email: string;
    location: string;
    responseTime: string;
    availability: string;
    githubUrl: string;
    linkedinUrl: string;
    behanceUrl: string;
    xUrl: string;
    copyright: string;
    creditName: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  projects: PROJECTS,
  hero: {
    greeting: "Hi, I'm",
    firstName: 'Mahmoud',
    lastName: 'Essa',
    roles: [
      'Software Engineer',
      'Full Stack Developer',
      'AI Engineer',
      'Desktop Application Developer',
      'Machine Learning Engineer',
      'Game Developer',
      'Unity Developer',
      'Application Developer',
      'Graphic Designer',
    ],
    bioLines: [
      'From AI-powered solutions to interactive applications, I',
      'combine software engineering, creative technology, and',
      'problem-solving to bring ambitious ideas to life.',
    ],
    ctaPrimary: 'View My Projects',
    ctaSecondary: 'Contact Me',
    taglineLine1: "Let's Build",
    taglineLine2: 'Something Amazing',
  },
  laptopStory: {
    beat1Top: 'IDEAS ARE JUST',
    beat1BottomLead: 'THE ',
    beat1BottomAccent: 'BEGINNING.',
    beat2Line1Lead: 'EXPLORE THE ',
    beat2Line1Accent: 'EXPERIENCES',
    beat2Line2: "I'VE DESIGNED, DEVELOPED,",
    beat2Line3Lead: 'AND ',
    beat2Line3Accent: 'BROUGHT TO LIFE.',
  },
  corridorStory: {
    beat1Prefix: "BEHIND EVERY CREATION, THERE'S A MIND THAT ",
    beat1Accent: 'THINKS DIFFERENTLY.',
    beat2Line1Lead: 'BUILT ON ',
    beat2Line1Accent: 'SKILLS.',
    beat2Line2Lead: 'DRIVEN BY ',
    beat2Line2Accent: 'CURIOSITY.',
    beat3TopLead: 'SHAPED BY ',
    beat3TopAccent: 'CHALLENGES.',
    beat3BotLead: 'DEFINED BY ',
    beat3BotAccent: 'EXPERIENCE.',
    beat4Line1: 'FROM INDIVIDUAL IDEAS TO',
    beat4Line2Pre: 'COLLABORATIONS WITH ',
    beat4Line2Acc: 'GLOBAL BRANDS.',
    beat5Tag: 'NOW,',
    beat5Chunk1Lead: 'DISCOVER THE ',
    beat5Chunk1Accent: 'MIND,',
    beat5Chunk2Lead: 'THE ',
    beat5Chunk2Accent: 'SKILLS,',
    beat5Chunk3: 'AND THE JOURNEY',
    beat5Chunk4: 'BEHIND IT ALL.',
  },
  vrStory: {
    titleLead: 'Step Inside ',
    titleAccent: 'My World',
    subLine1: 'Explore the Experience, Skills, and Collaborations',
    subLine2Accent: 'Behind Every Creation.',
  },
  projectsUi: {
    titleLead: 'Featured',
    titleAccent: 'Projects',
    subtitleLine1: 'Dive into a collection of interactive experiences,',
    subtitleLine2: 'built with creativity and cutting-edge technology.',
    rankedLabel: 'Ranked #1',
    rankedSub: 'MediLearn Project',
    exploreCta: 'EXPLORE ALL PROJECTS',
    galleryCount: 8,
  },
  clients: {
    eyebrow: 'TRUSTED BY LEADING BRANDS',
    titleLead: 'Clients &',
    titleAccent: 'Partners',
    subtitleLine1: 'Working with innovative brands and global companies',
    subtitleLine2: 'to turn ideas into impactful experiences.',
    brandsCount: '17+',
    activationsCount: '68+',
    trustLine1: 'Building long-term partnerships',
    trustLine2: 'with brands that inspire innovation.',
    footerCta: "Let's create something amazing together",
    items: [
      { id: 'talabat', name: 'Talabat', sector: 'Delivery & Tech', logo: '/logos/clients/talabat.webp', surface: 'clean' },
      { id: 'vox', name: 'VOX Cinemas', sector: 'Entertainment', logo: '/logos/clients/vox.svg', surface: 'clean' },
      { id: 'mg', name: 'MG Motor', sector: 'Automotive', logo: '/logos/clients/mg.webp', surface: 'clean' },
      { id: 'etisalat', name: 'Etisalat', sector: 'Telecom', logo: '/logos/clients/etisalat.svg', surface: 'clean' },
      { id: 'hp', name: 'HP', sector: 'Technology', logo: '/logos/clients/hp.svg', surface: 'clean' },
      { id: 'oppo', name: 'OPPO', sector: 'Electronics', logo: '/logos/clients/oppo.png', surface: 'clean' },
      { id: 'palmhills', name: 'Palm Hills', sector: 'Real Estate', logo: '/logos/clients/palmhills.png', surface: 'clean' },
      { id: 'mountainview', name: 'Mountain View', sector: 'Real Estate', logo: '/logos/clients/mountainview.png', surface: 'clean' },
      { id: 'changan', name: 'Changan', sector: 'Automotive', logo: '/logos/clients/changan.webp', surface: 'clean' },
      { id: 'immotors', name: 'IM Motors', sector: 'EV Automotive', logo: '/logos/clients/immotors.png', surface: 'clean' },
      { id: 'mounjaro', name: 'Mounjaro', sector: 'Healthcare', logo: '/logos/clients/mounjaro.webp', surface: 'clean' },
      { id: 'btc', name: 'BTC', sector: 'Precious Metals', logo: '/logos/clients/btc.png', surface: 'clean' },
      { id: 'foundayo', name: 'Foundayo', sector: 'Experiential', logo: '/logos/clients/foundayo.png', surface: 'clean' },
      { id: 'cfc', name: 'Cairo Festival City', sector: 'Retail & Events', logo: '/logos/clients/cfc.gif', surface: 'matte' },
      { id: 'systics', name: 'Systics', sector: 'Enterprise Tech', logo: '/logos/clients/systics.jpg', surface: 'matte' },
      { id: 'twinkies', name: 'Twinkies', sector: 'FMCG', logo: '/logos/clients/extra.jpg', surface: 'matte' },
      { id: 'nile', name: 'Nile University', sector: 'Higher Education', logo: '/logos/exp/nile-university.png', surface: 'clean' },
      { id: 'jotun', name: 'Jotun', sector: 'Global Coatings', logo: '/logos/clients/jotun.png', surface: 'clean' },
    ],
  },
  skills: {
    eyebrow: 'SKILLS & PROGRAMS',
    titleLead: 'My Skills &',
    titleAccent: 'Tools',
    subtitle: 'A versatile skill set across development, AI, and interactive technologies.',
    items: [
      { name: 'Unity', logo: '/logos/skills/unity.png', invert: true, accent: 'cyan' },
      { name: 'C#', logo: '/logos/skills/csharp.png', accent: 'amber' },
      { name: 'Python', logo: '/logos/skills/python.webp', accent: 'cyan' },
      { name: 'Blender', logo: '/logos/skills/blender.webp', accent: 'amber' },
      { name: 'TouchDesigner', logo: '/logos/skills/touchdesigner.png', accent: 'cyan' },
      { name: 'React', logo: '/logos/skills/react.png', accent: 'amber' },
      { name: 'HTML5', logo: '/logos/skills/html5.png', accent: 'amber' },
      { name: 'CSS3', logo: '/logos/skills/css3.png', accent: 'cyan' },
      { name: 'JavaScript', logo: '/logos/skills/javascript.webp', accent: 'amber' },
      { name: 'Node.js', logo: '/logos/skills/nodejs.png', accent: 'cyan' },
      { name: 'GitHub', logo: '/logos/skills/github.png', invert: true, accent: 'amber' },
      { name: 'Photoshop', logo: '/logos/skills/photoshop.webp', accent: 'cyan' },
      { name: 'Illustrator', logo: '/logos/skills/illustrator.webp', accent: 'cyan' },
      { name: 'Premiere Pro', logo: '/logos/skills/premiere.webp', accent: 'amber' },
    ],
  },
  about: {
    eyebrow: '01 // ABOUT ME',
    titleLead: 'About',
    titleAccent: 'Me',
    bio: "I'm Mahmoud Essa, an Artificial Intelligence graduate from Nile University whose graduation project MediLearn VR earned Rank #1 and Grade A+. As a Software Engineer at ARTECH and former intern at Schneider Electric and Siemens Egypt, I build real-time Unity, C#, VR/AR, and AI experiences across 68+ live productions.",
    cvUrl: '/Mahmoud_Essa_CV.pdf',
    stat1Title: 'B.Sc. in AI',
    stat1Sub: 'Nile University',
    stat2Title: 'Software Engineer',
    stat2Sub: 'ARTECH',
    stat3Title: 'Rank #1',
    stat3Sub: 'MediLearn',
    journeyLabel: 'My Journey',
    milestones: [
      {
        id: 'artech',
        role: 'Software Engineer',
        org: 'ARTECH',
        date: 'Feb 2026 – Present',
        desc: 'Developed and maintained interactive applications using Unity and C#.',
        logo: '/logos/exp/artech.png',
        accent: 'amber',
      },
      {
        id: 'siemens',
        role: 'Data Analysis Intern',
        org: 'Siemens Egypt',
        date: 'Jul 2025 – Aug 2025',
        desc: 'Analyzed and cleaned operational data using Python.',
        logo: '/logos/exp/siemens.webp',
        accent: 'cyan',
        orgTint: '#36d6e6',
      },
      {
        id: 'schneider',
        role: 'Software Engineering Intern',
        org: 'Schneider Electric',
        date: 'Aug 2025 – Sep 2025',
        desc: 'Assisted in developing automation scripts and tools.',
        logo: '/logos/exp/schneider.jpg',
        accent: 'amber',
        orgTint: '#4cd97b',
      },
      {
        id: 'nu-design',
        role: 'Graphic Designer',
        org: 'Nile University',
        date: 'Oct 2023 – Present',
        desc: 'Created and designed visuals for Nile University.',
        logo: '/logos/exp/nile-university.png',
        accent: 'cyan',
      },
      {
        id: 'nu-jta',
        role: 'Junior Teaching Assistant (JTA)',
        org: 'Nile University',
        date: 'Feb 2023 – Feb 2024',
        desc: 'Assisted in course delivery and supported students.',
        logo: '/logos/exp/nile-university.png',
        accent: 'amber',
      },
    ],
  },
  behance: {
    eyebrow: '02 // MY OTHER SIDE',
    titleTop: 'Another Side of',
    titleName: 'Mahmoud',
    leadLine1: 'A graphic designer, turning ideas',
    leadLine2: 'into visual experiences.',
    disciplines: 'Graphic Design · Branding · Visual Storytelling',
    portfolioUrl: 'https://www.behance.net/essama10',
    ctaLabel: 'View My Design Portfolio',
    footerLabel: 'Explore More About Me',
  },
  github: {
    eyebrow: 'GITHUB ACTIVITY',
    titleLead: 'GitHub',
    titleAccent: 'Contributions',
    subtitle: 'Consistent contributions, building and exploring ideas.',
    username: 'Essauwk',
    profileUrl: 'https://github.com/Essauwk',
    footerText: "Let's Build Something Great Together",
  },
  contact: {
    eyebrow: "FINAL STATION // LET'S CONNECT",
    titleLine1: "Let's Build",
    titleLine2: 'Something Great.',
    intro: "Have a project in mind, a collaboration opportunity, or just want to say hi? I'm always open to new ideas and interesting conversations.",
    email: 'mahmoudessa@gmail.com',
    location: 'Cairo, Egypt',
    responseTime: 'Usually within 24h',
    availability: 'Available for new opportunities',
    githubUrl: 'https://github.com/Essauwk',
    linkedinUrl: 'https://linkedin.com',
    behanceUrl: 'https://www.behance.net/essama10',
    xUrl: 'https://x.com',
    copyright: '© 2025 Mahmoud Essa. All rights reserved.',
    creditName: 'Mahmoud Essa',
  },
};

const STORAGE_KEY = 'me_portfolio_cms_v2';
const CMS_EVENT = 'me-portfolio-cms-updated';

function deepMerge<T>(base: T, patch: unknown): T {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return (patch !== undefined ? patch : base) as T;
  }
  if (!base || typeof base !== 'object' || Array.isArray(base)) {
    return patch as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) {
      out[k] = v;
    } else if (v && typeof v === 'object' && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = deepMerge(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

let cachedContent: SiteContent = loadInitialContent();
let fetchedPublicJson = false;

function loadInitialContent(): SiteContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return deepMerge(DEFAULT_SITE_CONTENT, parsed);
    }
  } catch {
    /* ignore storage errors */
  }
  return DEFAULT_SITE_CONTENT;
}

export function getSiteContent(): SiteContent {
  return cachedContent;
}

export function saveSiteContent(next: SiteContent): void {
  cachedContent = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  window.dispatchEvent(new CustomEvent(CMS_EVENT));
}

export function resetSiteContent(): SiteContent {
  cachedContent = DEFAULT_SITE_CONTENT;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CMS_EVENT));
  return cachedContent;
}

/** Save to public/site-content.json on localhost OR publish live to GitHub/Vercel for ALL devices */
export async function persistToProjectDisk(
  content: SiteContent,
  cloudCfg?: { githubToken?: string; githubRepo?: string; githubBranch?: string }
): Promise<{ savedToDisk: boolean; needsCloudConfig?: boolean; message: string }> {
  const stamped = { ...content, _publishedAt: Date.now() } as SiteContent & { _publishedAt: number };
  saveSiteContent(stamped);

  // 1. Try local Vite dev-server disk write first (when running on localhost)
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isLocal) {
    try {
      const res = await fetch('/api/cms/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stamped, null, 2),
      });
      if (res.ok) {
        return {
          savedToDisk: true,
          message: 'Saved to public/site-content.json (Push via GitHub Desktop to update Vercel)',
        };
      }
    } catch {
      /* fall through to cloud publish */
    }
  }

  // 2. Production Vercel serverless publish -> commits directly to GitHub so ALL laptops & phones update!
  try {
    const res = await fetch('/api/cms-save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: stamped,
        githubToken: cloudCfg?.githubToken || undefined,
        githubRepo: cloudCfg?.githubRepo || undefined,
        githubBranch: cloudCfg?.githubBranch || 'main',
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      needsConfig?: boolean;
      message?: string;
      error?: string;
    };
    if (res.ok && data.ok) {
      return {
        savedToDisk: true,
        message: data.message || 'Published live! All devices will update in ~25s.',
      };
    }
    if (data.needsConfig) {
      return {
        savedToDisk: false,
        needsCloudConfig: true,
        message: 'Add GitHub Repo & Token in Cloud Sync (or Vercel Env Vars) to publish to all devices.',
      };
    }
    if (data.error) {
      return { savedToDisk: false, message: `Publish failed: ${data.error}` };
    }
  } catch {
    /* offline or static preview */
  }

  return {
    savedToDisk: false,
    message: 'Saved in this browser only. Configure Cloud Sync to publish to all devices.',
  };
}

/** Upload an image/video file to public/uploads/ (dev server) or encode as Data URL fallback */
export async function uploadMediaFile(file: File): Promise<string> {
  try {
    const res = await fetch(`/api/cms/upload?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
    if (res.ok) {
      const json = (await res.json()) as { url?: string };
      if (json.url) return json.url;
    }
  } catch {
    /* fallback to Data URL below */
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/** React hook that subscribes to live CMS updates across tabs & local edits */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(cachedContent);

  useEffect(() => {
    // Always fetch published public/site-content.json on startup; if it's newer than localStorage (or no localStorage), sync it!
    if (!fetchedPublicJson) {
      fetchedPublicJson = true;
      fetch(`/site-content.json?v=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (!json || typeof json !== 'object' || Object.keys(json).length === 0) return;
          const localRaw = localStorage.getItem(STORAGE_KEY);
          const localTs = localRaw ? Number(JSON.parse(localRaw)?._publishedAt || 0) : 0;
          const remoteTs = Number((json as { _publishedAt?: number })._publishedAt || 0);
          if (!localRaw || remoteTs >= localTs) {
            cachedContent = deepMerge(DEFAULT_SITE_CONTENT, json);
            window.dispatchEvent(new CustomEvent(CMS_EVENT));
          }
        })
        .catch(() => {});
    }

    const sync = () => {
      cachedContent = loadInitialContent();
      setContent(cachedContent);
    };
    const onLocal = () => setContent(cachedContent);
    window.addEventListener(CMS_EVENT, onLocal);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CMS_EVENT, onLocal);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return content;
}
