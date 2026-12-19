'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  Binary,
  Brain,
  Code2,
  Cpu,
  Database,
  Layers,
  Lock,
  Network,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
} from 'lucide-react';
import {
  skillGroups as defaultSkillGroups,
  type SkillGroup,
} from '@/data/portfolio';

interface PosterTheme {
  issue: string;
  tagline: string;
  accentHex: string;
  stampBg: string;
  tiltClass: string;
}

const POSTER_THEMES: Record<string, PosterTheme> = {
  Languages: {
    issue: 'NO. 01',
    tagline: 'SYNTAX & LOGIC',
    accentHex: '#3776AB',
    stampBg: 'bg-[#FFD43B] text-[#102130]',
    tiltClass: 'lg:-rotate-[0.8deg]',
  },
  Databases: {
    issue: 'NO. 02',
    tagline: 'SCHEMAS & DOCUMENTS',
    accentHex: '#13AA52',
    stampBg: 'bg-[#00ED64] text-[#001E2B]',
    tiltClass: 'lg:rotate-[0.9deg]',
  },
  'Core CS': {
    issue: 'NO. 03',
    tagline: 'SYSTEMS & ARCHITECTURE',
    accentHex: '#6366F1',
    stampBg: 'bg-[#A5B4FC] text-[#102130]',
    tiltClass: 'lg:-rotate-[0.6deg]',
  },
  'Technical Subjects': {
    issue: 'NO. 04',
    tagline: 'HARDWARE & DESIGN',
    accentHex: '#F59E0B',
    stampBg: 'bg-[#FDE68A] text-[#102130]',
    tiltClass: 'lg:rotate-[0.7deg]',
  },
  AI: {
    issue: 'NO. 05',
    tagline: 'MODELS & PROMPTING',
    accentHex: '#8B5CF6',
    stampBg: 'bg-[#DDD6FE] text-[#102130]',
    tiltClass: 'lg:-rotate-[0.9deg]',
  },
  Data: {
    issue: 'NO. 06',
    tagline: 'INSIGHTS & VISUALS',
    accentHex: '#0EA5E9',
    stampBg: 'bg-[#BAE6FD] text-[#102130]',
    tiltClass: 'lg:rotate-[0.6deg]',
  },
  Cybersecurity: {
    issue: 'NO. 07',
    tagline: 'DEFENSE & INTEGRITY',
    accentHex: '#10B981',
    stampBg: 'bg-[#A7F3D0] text-[#102130]',
    tiltClass: 'lg:-rotate-[0.5deg]',
  },
};

function getSkillLogo(skill: string): ReactNode {
  switch (skill) {
    case 'C':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <polygon points="12,1.5 21,6.7 21,17.3 12,22.5 3,17.3 3,6.7" fill="#00599C" />
          <polygon points="12,1.5 21,6.7 21,17.3 12,12" fill="#004482" />
          <path
            d="M15.6 9.4A4.4 4.4 0 1 0 15.6 14.6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Python':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M12 2c-3 0-4.5 1.3-4.5 3.4V8h4.6v1H5.6C3.5 9 2 10.6 2 13c0 2.5 1.5 4 3.6 4H7.5v-2.4c0-2 1.6-3.6 3.7-3.6h4.5c1.5 0 2.8-1.2 2.8-2.8V5.4C18.5 3.3 16.2 2 12 2Zm-2.1 2.2a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"
            fill="#3776AB"
          />
          <path
            d="M12 22c3 0 4.5-1.3 4.5-3.4V16h-4.6v-1h6.5c2.1 0 3.6-1.6 3.6-4 0-2.5-1.5-4-3.6-4h-1.9v2.4c0 2-1.6 3.6-3.7 3.6H8.3c-1.5 0-2.8 1.2-2.8 2.8v2.8C5.5 20.7 7.8 22 12 22Zm2.1-2.2a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"
            fill="#FFD43B"
          />
        </svg>
      );
    case 'Java':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M6.5 12.5h9.5v3.5a4.7 4.7 0 0 1-9.5 0v-3.5Z" fill="#5382A1" />
          <path
            d="M16 13.5h1.8a2 2 0 0 1 0 4H16"
            fill="none"
            stroke="#5382A1"
            strokeWidth="1.9"
          />
          <path
            d="M10.2 3c-1.4 1.5 1.4 2.4 0 4M13.6 3.5c-1.3 1.3 1.3 2.1 0 3.5"
            fill="none"
            stroke="#ED8B00"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M4.5 20.5h13.5" stroke="#E76F00" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'MySQL':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="3" fill="#00758F" />
          <path
            d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"
            fill="none"
            stroke="#00758F"
            strokeWidth="2"
          />
          <path
            d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"
            fill="none"
            stroke="#F29111"
            strokeWidth="2"
          />
        </svg>
      );
    case 'MongoDB':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M12 2.2C8.8 6.4 6.8 9.8 6.8 13.6c0 3.1 2 5.6 4.7 6.6V22h1v-1.8c2.7-1 4.7-3.5 4.7-6.6 0-3.8-2-7.2-5.2-11.4Z"
            fill="#13AA52"
          />
          <path d="M12 2.2v18c2.7-1 4.7-3.5 4.7-6.6 0-3.8-2-7.2-4.7-11.4Z" fill="#00ED64" fillOpacity="0.45" />
          <line x1="12" y1="6.5" x2="12" y2="19.5" stroke="#001E2B" strokeWidth="1.2" />
        </svg>
      );
    case 'IBM Watson':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="#0F62FE" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="3.2" fill="#8A3FFC" />
          <path
            d="M12 2v3M12 19v3M2 12h3M19 12h3"
            stroke="#00BAB6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Object-Oriented Programming':
    case 'Object-Oriented Software Engineering (OOSE)':
      return <Layers className="h-3.5 w-3.5 shrink-0 text-[#6366F1]" />;
    case 'Data Structures':
      return <Binary className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />;
    case 'Operating Systems':
      return <Terminal className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />;
    case 'Computer Networks':
    case 'Network security':
      return <Network className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />;
    case 'Internet of Things (IoT)':
      return <Wifi className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />;
    case 'LLMs':
    case 'Generative AI fundamentals':
      return <Brain className="h-3.5 w-3.5 shrink-0 text-[#8B5CF6]" />;
    case 'Threat detection':
      return <Lock className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" />;
    case 'Data science':
    case 'Data analysis':
    case 'Data visualization':
    case 'Data fundamentals':
      return <BarChart3 className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" />;
    default:
      return <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#EC4899]" />;
  }
}

function PosterArtwork({ category }: { category: string }) {
  switch (category) {
    case 'Languages':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          {/* Halftone Poster Sun */}
          <circle cx="248" cy="56" r="46" fill="#FFD43B" fillOpacity="0.18" />
          <circle cx="248" cy="56" r="30" fill="#FFD43B" />
          {/* Retro Terminal Window */}
          <rect x="26" y="40" width="176" height="128" rx="12" fill="#17334B" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="26" y="40" width="176" height="26" rx="12" fill="#1F4566" />
          <circle cx="44" cy="53" r="4" fill="#FF5F56" />
          <circle cx="58" cy="53" r="4" fill="#FFBD2E" />
          <circle cx="72" cy="53" r="4" fill="#27C93F" />
          <line x1="44" y1="84" x2="122" y2="84" stroke="#FFD43B" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="104" x2="168" y2="104" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="124" x2="146" y2="124" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
          <line x1="44" y1="144" x2="104" y2="144" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
          {/* Floating Sticker Badges */}
          <g transform="translate(216 96) rotate(8)">
            <rect width="74" height="74" rx="18" fill="#3776AB" stroke="#D7E5EC" strokeWidth="2.5" />
            <text x="37" y="48" textAnchor="middle" fill="#FFD43B" fontSize="34" fontWeight="700" fontFamily="monospace">{`</>`}</text>
          </g>
          {/* Decorative Squiggle */}
          <path d="M22 184 Q42 172 62 184 T102 184 T142 184" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Databases':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          <circle cx="98" cy="105" r="76" fill="#00758F" fillOpacity="0.22" />
          <circle cx="222" cy="105" r="68" fill="#13AA52" fillOpacity="0.22" />
          {/* Isometric Cylinder Vault */}
          <ellipse cx="106" cy="58" rx="52" ry="16" fill="#00758F" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M54 58 V142 C54 152 77 160 106 160 C135 160 158 152 158 142 V58" fill="#16354F" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M54 86 C54 96 77 104 106 104 C135 104 158 96 158 86" stroke="#F29111" strokeWidth="3" />
          <path d="M54 114 C54 124 77 132 106 132 C135 132 158 124 158 114" stroke="#38BDF8" strokeWidth="2.5" />
          {/* Giant MongoDB Emerald Leaf */}
          <g transform="translate(188 32) rotate(6)">
            <path d="M44 6 C18 42 4 68 4 98 C4 122 20 140 40 148 V164 H48 V148 C68 140 84 122 84 98 C84 68 70 42 44 6 Z" fill="#13AA52" stroke="#D7E5EC" strokeWidth="2.5" />
            <path d="M44 6 V148 C64 140 84 122 84 98 C84 68 70 42 44 6 Z" fill="#00ED64" fillOpacity="0.4" />
            <line x1="44" y1="32" x2="44" y2="146" stroke="#001E2B" strokeWidth="2.5" />
          </g>
        </svg>
      );
    case 'Core CS':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          {/* Circuit Grid Lines */}
          <path d="M36 58 H114 M36 105 H114 M36 152 H114 M206 58 H284 M206 105 H284 M206 152 H284" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 5" />
          {/* Central Processor Poster Core */}
          <rect x="114" y="54" width="92" height="102" rx="16" fill="#1C3957" stroke="#A5B4FC" strokeWidth="3" />
          <rect x="134" y="74" width="52" height="62" rx="10" fill="#6366F1" stroke="#D7E5EC" strokeWidth="2" />
          <circle cx="160" cy="105" r="14" fill="#FFD43B" />
          {/* Colourful Nodes */}
          <circle cx="36" cy="58" r="10" fill="#38BDF8" stroke="#102130" strokeWidth="2.5" />
          <circle cx="36" cy="105" r="10" fill="#10B981" stroke="#102130" strokeWidth="2.5" />
          <circle cx="36" cy="152" r="10" fill="#F472B6" stroke="#102130" strokeWidth="2.5" />
          <circle cx="284" cy="58" r="10" fill="#F59E0B" stroke="#102130" strokeWidth="2.5" />
          <circle cx="284" cy="105" r="10" fill="#A78BFA" stroke="#102130" strokeWidth="2.5" />
          <circle cx="284" cy="152" r="10" fill="#34D399" stroke="#102130" strokeWidth="2.5" />
        </svg>
      );
    case 'Technical Subjects':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          <circle cx="222" cy="72" r="64" fill="#F59E0B" fillOpacity="0.14" />
          {/* Arduino Board Tilted */}
          <g transform="translate(30 78) rotate(-8)">
            <rect width="142" height="88" rx="10" fill="#00878F" stroke="#D7E5EC" strokeWidth="2.5" />
            <rect x="-10" y="18" width="22" height="26" rx="4" fill="#C4D4DF" stroke="#102130" strokeWidth="2.5" />
            <rect x="44" y="32" width="64" height="24" rx="4" fill="#102130" />
            <circle cx="122" cy="24" r="6" fill="#FFD43B" />
          </g>
          {/* Radiating IoT Waves & Beacon */}
          <circle cx="232" cy="134" r="14" fill="#F59E0B" stroke="#D7E5EC" strokeWidth="2.5" />
          <path d="M200 108 A44 44 0 0 1 264 108" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M180 88 A70 70 0 0 1 284 88" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M162 68 A94 94 0 0 1 302 68" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" fill="none" />
        </svg>
      );
    case 'AI':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          <circle cx="160" cy="105" r="78" fill="#8B5CF6" fillOpacity="0.24" />
          <circle cx="160" cy="105" r="52" stroke="#F472B6" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 5" />
          {/* Constellation Links */}
          <path d="M58 54 L160 105 L262 54 M58 156 L160 105 L262 156" stroke="#A78BFA" strokeWidth="2.2" />
          {/* Giant AI Spark Prism */}
          <path d="M160 36 L176 88 L228 105 L176 122 L160 174 L144 122 L92 105 L144 88 Z" fill="#C084FC" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="160" cy="105" r="12" fill="#FFD43B" />
          <circle cx="58" cy="54" r="10" fill="#38BDF8" />
          <circle cx="58" cy="156" r="10" fill="#F472B6" />
          <circle cx="262" cy="54" r="10" fill="#34D399" />
          <circle cx="262" cy="156" r="10" fill="#FBBF24" />
        </svg>
      );
    case 'Data':
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          {/* Bauhaus / Risograph Rising Bars */}
          <rect x="38" y="114" width="34" height="62" rx="6" fill="#38BDF8" />
          <rect x="84" y="84" width="34" height="92" rx="6" fill="#818CF8" />
          <rect x="130" y="54" width="34" height="122" rx="6" fill="#34D399" />
          {/* Trend Line */}
          <path d="M54 96 L101 66 L147 36 L210 66" stroke="#FFD43B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Golden Magnifier */}
          <circle cx="232" cy="96" r="40" fill="#17334B" stroke="#FBBF24" strokeWidth="5" />
          <line x1="260" y1="124" x2="290" y2="156" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
          <path d="M210 104 L224 88 L236 96 L252 76" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 210" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="210" fill="#102130" />
          {/* Radar Rings */}
          <circle cx="160" cy="105" r="76" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="160" cy="105" r="50" stroke="#34D399" strokeOpacity="0.4" strokeWidth="2" />
          {/* Heroic Cyber Shield */}
          <path d="M160 34 L214 54 V102 C214 140 189 164 160 176 C131 164 106 140 106 102 V54 Z" fill="#18354F" stroke="#34D399" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M138 106 L154 122 L186 86" stroke="#34D399" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Deflected Sparks */}
          <circle cx="62" cy="64" r="6" fill="#FB7185" />
          <circle cx="258" cy="146" r="6" fill="#FB7185" />
          <line x1="74" y1="72" x2="96" y2="84" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="224" y1="124" x2="246" y2="138" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}

function getDomainIcon(category: string) {
  switch (category) {
    case 'Languages':
      return <Code2 className="h-4 w-4 text-[#3776AB]" />;
    case 'Databases':
      return <Database className="h-4 w-4 text-[#13AA52]" />;
    case 'Core CS':
      return <Cpu className="h-4 w-4 text-[#6366F1]" />;
    case 'Technical Subjects':
      return <Wifi className="h-4 w-4 text-[#F59E0B]" />;
    case 'AI':
      return <Brain className="h-4 w-4 text-[#8B5CF6]" />;
    case 'Data':
      return <BarChart3 className="h-4 w-4 text-[#0EA5E9]" />;
    default:
      return <ShieldCheck className="h-4 w-4 text-[#10B981]" />;
  }
}

export function SkillPosterGrid({
  skillGroups = defaultSkillGroups,
}: {
  skillGroups?: SkillGroup[];
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {skillGroups.map((group, gIdx) => {
        const theme = POSTER_THEMES[group.category] ?? POSTER_THEMES.Languages;
        const isLast = gIdx === skillGroups.length - 1;

        return (
          <motion.article
            key={group.category}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 22 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{
              duration: 0.45,
              delay: prefersReducedMotion ? 0 : gIdx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`${isLast ? 'sm:col-span-2 lg:col-span-1 lg:col-start-2' : ''} ${
              prefersReducedMotion ? '' : theme.tiltClass
            } transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5`}
          >
            <div className="relative flex h-full flex-col justify-between rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-4 shadow-[6px_6px_0px_#102130] transition-shadow duration-300 hover:shadow-[9px_9px_0px_#6699C0] print-break-avoid">
              {/* Top Poster Header Strip */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#39556C]">
                      {theme.tagline}
                    </p>
                    <h3 className="mt-0.5 flex items-center gap-2 text-lg font-bold tracking-tight text-[#102130]">
                      {getDomainIcon(group.category)}
                      <span>{group.category}</span>
                    </h3>
                  </div>

                  {/* Rotated Stamp Badge */}
                  <span
                    className={`inline-flex shrink-0 rotate-3 items-center rounded-full border-2 border-[#102130] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${theme.stampBg}`}
                  >
                    {theme.issue}
                  </span>
                </div>

                {/* Full Poster Illustration Frame */}
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-[#102130] bg-[#102130]">
                  <PosterArtwork category={group.category} />
                </div>
              </div>

              {/* Sticker-Style Colourful Skill Chips */}
              <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-[#102130]/20 pt-3.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#102130]/25 bg-white px-2.5 py-1 text-xs font-semibold text-[#102130] shadow-[2px_2px_0px_rgba(16,33,48,0.12)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {getSkillLogo(skill)}
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
