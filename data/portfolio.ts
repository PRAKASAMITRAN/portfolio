export const profile = {
  name: 'Prakasa Mitran U',
  shortMark: 'PM.',
  role: 'Computer Science Engineering Student & AI / Software Builder',
  headline: 'Engineering practical AI, software, and connected systems.',
  subheadline:
    'B.E. Computer Science and Engineering undergraduate based in Sivaganga, Tamil Nadu — building computer vision tools, IoT prototypes, and clean software architectures.',
  location: 'Sivaganga, Tamil Nadu',
  email: 'prakasamitran2006@gmail.com',
  phone: '9629012006',
  linkedin: 'https://www.linkedin.com/in/prakasa-mitran-72283b356',
  github: 'https://github.com/PRAKASAMITRAN',
  portraitPath: '/IMG_20260615_173348713_HDR.jpg',
  availability: 'B.E. CSE · Class of 2028',
};

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  mode: string;
  highlights: string[];
}

export const experience: ExperienceItem[] = [
  {
    role: 'DEF-SPACE AI Tech Intern',
    organization: 'Bharat Space Education Research Centre',
    period: 'December 2026',
    mode: 'One month · Remote',
    highlights: [
      'Focused on Generative AI fundamentals and Large Language Models (LLMs).',
    ],
  },
];

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
}

export const education: EducationItem[] = [
  {
    degree: 'B.E. Computer Science and Engineering',
    institution: 'K. L. N. College of Engineering',
    location: 'Sivaganga, Tamil Nadu',
    period: '2024 – May 2028',
    scoreLabel: 'CGPA',
    scoreValue: '8.34 / 10 (through 4th sem)',
  },
  {
    degree: 'Higher Secondary Certificate (HSC)',
    institution: 'Oxford Matriculation Higher Secondary School',
    location: 'Sivaganga, Tamil Nadu',
    period: '2022 – 2023',
    scoreLabel: 'Percentage',
    scoreValue: '85.84%',
  },
];

export interface SkillGroup {
  category: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['C', 'Python', 'Java'],
  },
  {
    category: 'Databases',
    items: ['MySQL', 'MongoDB'],
  },
  {
    category: 'Core CS',
    items: [
      'Object-Oriented Programming',
      'Data Structures',
      'Operating Systems',
      'Computer Networks',
    ],
  },
  {
    category: 'Technical Subjects',
    items: [
      'Internet of Things (IoT)',
      'Object-Oriented Software Engineering (OOSE)',
    ],
  },
  {
    category: 'AI',
    items: [
      'Generative AI fundamentals',
      'LLMs',
      'Prompt writing',
      'Context setting',
      'Responsible AI use',
      'Output evaluation',
      'IBM Watson',
    ],
  },
  {
    category: 'Data',
    items: [
      'Data science',
      'Data analysis',
      'Data visualization',
      'Data fundamentals',
    ],
  },
  {
    category: 'Cybersecurity',
    items: ['Network security', 'Threat detection'],
  },
];

export interface AchievementItem {
  title: string;
  detail: string;
  tag: string;
}

export const achievements: AchievementItem[] = [
  {
    title: 'First Prize — AI-thon Hackathon',
    detail: 'For an AI-based online examination anti-cheating system.',
    tag: 'Hackathon Winner',
  },
  {
    title: 'First Prize — Aptitude Competition',
    detail: 'During the first semester of undergraduate studies.',
    tag: 'Academic Honor',
  },
  {
    title: 'Executive Member — ACE',
    detail: 'CSE Department Association, K.L.N. College of Engineering.',
    tag: 'Leadership',
  },
];

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  badgeImage: string;
  verifyUrl?: string;
}

export const certifications: CertificationItem[] = [
  {
    title: 'Data Fundamentals',
    issuer: 'IBM SkillsBuild',
    date: 'December 2026',
    badgeImage: '/badges/ibm-data-fundamentals.png',
    verifyUrl:
      'https://www.credly.com/badges/482ccada-2d2e-4e55-a4fd-bb5181b7bcf2/linked_in_profile',
  },
  {
    title: 'Claude 101',
    issuer: 'Claude Academy (Anthropic)',
    date: 'December 15, 2026',
    badgeImage: '/badges/claude-101.svg',
    verifyUrl:
      'https://academy.claude.com/verify/beb5f34d8d8ede682e9a490f5044cefa',
  },
  {
    title: 'AI Foundations',
    issuer: 'OpenAI Academy',
    date: 'December 2026',
    badgeImage: '/badges/openai-ai-foundations.png',
    verifyUrl:
      'https://oaiacademy.credential.net/19f5852d-a9fa-47fc-82b5-5e0c790dba5d#acc.ObB8pr2C',
  },
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    date: 'December 2026',
    badgeImage: '/badges/cisco-cybersecurity.png',
    verifyUrl:
      'https://www.credly.com/badges/10bca55a-7d0f-49b7-a0b6-8c9b1b921984/linked_in_profile',
  },
  {
    title: 'MongoDB Basics for Students',
    issuer: 'MongoDB',
    date: 'August 2025',
    badgeImage: '/badges/mongodb-basics.png',
    verifyUrl:
      'https://www.credly.com/badges/ad1e82ce-bdbc-492a-83e1-d271b38842e6/linked_in_profile',
  },
];
