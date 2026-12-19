'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from 'motion/react';

export interface StoryChapter {
  id: string;
  num: string;
  label: string;
  caption: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'hero',
    num: '01',
    label: 'Cover',
    caption: 'Sivaganga, Tamil Nadu · B.E. CSE Undergraduate',
  },
  {
    id: 'about',
    num: '02',
    label: 'Experience',
    caption: 'DEF-SPACE AI Intern · K.L.N. College of Engineering',
  },
  {
    id: 'projects',
    num: '03',
    label: 'Builds',
    caption: 'Computer Vision · Piezo Hardware · Geo-AI Architecture',
  },
  {
    id: 'skills',
    num: '04',
    label: 'Skills',
    caption: '7 Technical Domains · Languages, AI, Data & Security',
  },
  {
    id: 'achievements',
    num: '05',
    label: 'Certificates',
    caption: 'Achievements & 5 Verified Credential Badges',
  },
  {
    id: 'finale',
    num: '06',
    label: 'Finale',
    caption: 'Connect on GitHub & LinkedIn',
  },
];

export function getChapterIndexFromProgress(p: number): number {
  if (p < 0.14) return 0;
  if (p < 0.34) return 1;
  if (p < 0.56) return 2;
  if (p < 0.74) return 3;
  if (p < 0.88) return 4;
  return 5;
}

export function StoryHUD({
  scrollYProgress,
}: {
  scrollYProgress: MotionValue<number>;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [percent, setPercent] = useState(0);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setActiveIndex(getChapterIndexFromProgress(latest));
    setPercent(Math.min(100, Math.max(0, Math.round(latest * 100))));
  });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onMove = (e: MouseEvent) => {
      setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [prefersReducedMotion]);

  const active = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];

  return (
    <aside
      aria-label="Portfolio sections navigation"
      className="no-print fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 md:flex items-center gap-4 rounded-full border-2 border-[#102130] bg-[#EEF5F9]/95 px-4 py-2 backdrop-blur-md shadow-[4px_4px_0px_#102130]"
    >
      <div className="flex items-center gap-2 border-r border-[var(--border)] pr-3.5">
        <span className="h-2 w-2 rounded-full bg-[#6699C0]" />
        <span className="font-mono text-[11px] font-semibold text-[#3D6D93]">
          {active.num}
        </span>
        <span className="font-mono text-[11px] text-[var(--fg)] uppercase tracking-wider">
          {active.label}
        </span>
      </div>

      <nav className="flex items-center gap-1.5">
        {STORY_CHAPTERS.map((chap, idx) => {
          const isActive = idx === activeIndex;
          return (
            <a
              key={chap.id}
              href={`#${chap.id}`}
              aria-label={`Jump to ${chap.label}`}
              className="group relative flex h-5 items-center px-1"
            >
              <motion.span
                animate={{
                  width: isActive ? 22 : 6,
                  opacity: isActive ? 1 : 0.45,
                }}
                transition={{ duration: 0.25 }}
                className={`block h-1.5 rounded-full ${
                  isActive
                    ? 'bg-[#6699C0]'
                    : 'bg-[var(--fg-subtle)] group-hover:bg-[var(--fg)]'
                }`}
              />
            </a>
          );
        })}
      </nav>

      <div className="flex items-center gap-3 border-l border-[var(--border)] pl-3.5 font-mono text-[10px] text-[var(--fg-subtle)]">
        <span className="text-[var(--fg)]">{String(percent).padStart(2, '0')}%</span>
        {!prefersReducedMotion && (
          <span className="hidden lg:inline">
            X:{String(coords.x).padStart(4, '0')} Y:{String(coords.y).padStart(4, '0')}
          </span>
        )}
      </div>
    </aside>
  );
}
