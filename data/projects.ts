export interface ProjectSlide {
  label: string;
  caption: string;
  visualType: 'telemetry' | 'pipeline' | 'architecture';
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string[];
  stack: string[];
  year: string;
  category: string;
  coverImage: string;
  liveUrl: string;
  repoUrl: string;
  badge?: string;
  slides: ProjectSlide[];
}

export const projects: Project[] = [
  {
    slug: 'ai-anti-cheating-system',
    title: 'AI-Based Anti-Cheating System for Online Examinations',
    summary:
      'AI-assisted online examination monitoring solution built for the AI-thon Hackathon (First Prize), designed for Google Meet integration and browser-extension deployment.',
    description: [
      'Developed an AI-assisted online examination monitoring solution designed for Google Meet integration and browser-extension deployment.',
      'Implemented monitoring to identify multiple faces, looking-away behavior, mobile-phone presence, and browser-tab switching.',
      'Designed suspicious-activity flagging to support review and examination integrity.',
    ],
    stack: [
      'Python',
      'Computer Vision',
      'Browser Extension',
      'Google Meet Integration',
    ],
    year: '2026',
    category: 'AI / Computer Vision',
    coverImage: '/projects/ai-anti-cheating.svg',
    liveUrl: '',
    repoUrl: 'https://github.com/PRAKASAMITRAN/portfolio/tree/main/projects/ai-anti-cheating-system',
    badge: '1st Prize · AI-thon',
    slides: [
      {
        label: '01 / Vision Detection',
        caption:
          'Monitors video feeds to identify multiple faces, looking-away gaze orientation, and mobile-phone presence.',
        visualType: 'telemetry',
      },
      {
        label: '02 / Browser Telemetry',
        caption:
          'Tracks browser-tab switching alongside Google Meet session context via extension deployment.',
        visualType: 'pipeline',
      },
      {
        label: '03 / Integrity Review',
        caption:
          'Flags suspicious events with structured markers to support post-session review and exam integrity.',
        visualType: 'architecture',
      },
    ],
  },
  {
    slug: 'footstep-power-generation',
    title: 'Footstep Power Generation System',
    summary:
      'Footstep-based power-generation prototype using piezoelectric sensors and Arduino Uno, presented at TECHNOZARE.',
    description: [
      'Developed a footstep-based power-generation prototype using piezoelectric sensors and Arduino Uno.',
      'Applied the principle of converting mechanical pressure from footsteps into electrical energy; presented at TECHNOZARE, a college technical fest.',
    ],
    stack: ['Arduino Uno', 'Piezoelectric Sensors', 'Embedded C', 'IoT'],
    year: '2025',
    category: 'IoT / Hardware',
    coverImage: '/projects/footstep-power.svg',
    liveUrl: '',
    repoUrl: 'https://github.com/PRAKASAMITRAN/portfolio/tree/main/projects/footstep-power-generation',
    badge: 'TECHNOZARE Showcase',
    slides: [
      {
        label: '01 / Piezo Transduction',
        caption:
          'Captures mechanical footstep pressure across piezoelectric sensor arrays to generate electrical charge.',
        visualType: 'telemetry',
      },
      {
        label: '02 / Arduino Sensing',
        caption:
          'Interfaces conditioned electrical output with an Arduino Uno microcontroller for signal monitoring.',
        visualType: 'pipeline',
      },
      {
        label: '03 / Fest Prototype',
        caption:
          'Built and demonstrated as a working hardware energy-harvesting prototype at TECHNOZARE.',
        visualType: 'architecture',
      },
    ],
  },
  {
    slug: 'smart-tourist-safety',
    title: 'Smart Tourist Safety Monitoring & Incident Response System',
    summary:
      'Proposed concept combining AI, geo-fencing, and blockchain-based digital identity for location-aware tourist safety.',
    description: [
      'Conceptualized a tourist-safety solution combining artificial intelligence, geo-fencing, and blockchain-based digital identity.',
      'Proposed location-aware safety monitoring and incident-response capabilities to support tourist safety and incident management.',
    ],
    stack: [
      'AI',
      'Geo-fencing',
      'Blockchain Digital Identity',
      'System Architecture',
    ],
    year: '2026',
    category: 'System Concept',
    coverImage: '/projects/smart-tourist-safety.svg',
    liveUrl: '',
    repoUrl: 'https://github.com/PRAKASAMITRAN/portfolio/tree/main/projects/smart-tourist-safety',
    badge: 'System Architecture',
    slides: [
      {
        label: '01 / Geo-Fence Zones',
        caption:
          'Defines location-aware safety boundaries to monitor movement across designated tourist zones.',
        visualType: 'telemetry',
      },
      {
        label: '02 / Digital Identity',
        caption:
          'Integrates blockchain-based digital identity concepts for verifiable traveler identification.',
        visualType: 'pipeline',
      },
      {
        label: '03 / Incident Response',
        caption:
          'Combines AI anomaly awareness with structured incident-response workflows for rapid coordination.',
        visualType: 'architecture',
      },
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
