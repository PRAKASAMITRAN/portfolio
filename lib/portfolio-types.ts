import {
  achievements as defaultAchievements,
  certifications as defaultCertifications,
  education as defaultEducation,
  experience as defaultExperience,
  profile as defaultProfile,
  skillGroups as defaultSkillGroups,
  type AchievementItem,
  type CertificationItem,
  type EducationItem,
  type ExperienceItem,
  type SkillGroup,
} from '@/data/portfolio';
import { projects as defaultProjects, type Project } from '@/data/projects';

export interface BannerHighlight {
  label: string;
  value: string;
  tone?: 'ink' | 'blue' | 'amber';
}

export interface PortfolioProfile {
  name: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portraitPath: string;
  heroFocus: string;
  heroHighlightTitle: string;
  heroHighlightSubtitle: string;
  heroCollege: string;
  heroYears: string;
  resumePdfUrl?: string;
  resumeFileName?: string;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  bannerHighlights: BannerHighlight[];
  experience: ExperienceItem[];
  education: EducationItem[];
  skillGroups: SkillGroup[];
  achievements: AchievementItem[];
  certifications: CertificationItem[];
  projects: Project[];
}

export const defaultBannerHighlights: BannerHighlight[] = [
  { label: 'Degree', value: 'B.E. CSE (2024–28)', tone: 'ink' },
  { label: 'Standing', value: '8.34 / 10 CGPA', tone: 'blue' },
  { label: 'Internship', value: 'DEF-SPACE AI Intern', tone: 'ink' },
  { label: 'Recognition', value: 'AI-thon 1st Prize', tone: 'amber' },
];

export const defaultPortfolioData: PortfolioData = {
  profile: {
    ...defaultProfile,
    heroFocus: 'Generative AI · LLMs · Computer Vision · IoT',
    heroHighlightTitle: '1st Prize · AI-thon Hackathon',
    heroHighlightSubtitle: 'CGPA 8.34 / 10',
    heroCollege: 'K. L. N. College of Engineering',
    heroYears: '2024 – May 2028',
  },
  bannerHighlights: defaultBannerHighlights,
  experience: defaultExperience,
  education: defaultEducation,
  skillGroups: defaultSkillGroups,
  achievements: defaultAchievements,
  certifications: defaultCertifications,
  projects: defaultProjects,
};
