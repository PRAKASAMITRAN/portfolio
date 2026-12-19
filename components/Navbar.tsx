'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Briefcase,
  FileDown,
  Layers,
  Menu,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { SecretAdminModal } from '@/components/SecretAdminModal';

const navLinks = [
  {
    num: '01',
    label: 'Experience',
    href: '/#about',
    icon: Briefcase,
    badgeBg: 'bg-[#FDE68A] text-[#B45309]',
  },
  {
    num: '02',
    label: 'Builds',
    href: '/#projects',
    icon: Layers,
    badgeBg: 'bg-[#BAE6FD] text-[#0369A1]',
  },
  {
    num: '03',
    label: 'Skills',
    href: '/#skills',
    icon: Sparkles,
    badgeBg: 'bg-[#DDD6FE] text-[#6D28D9]',
  },
  {
    num: '04',
    label: 'Certificates',
    href: '/#achievements',
    icon: Award,
    badgeBg: 'bg-[#A7F3D0] text-[#047857]',
  },
  {
    num: '05',
    label: 'Contact',
    href: '/#contact',
    icon: Send,
    badgeBg: 'bg-[#FBCFE8] text-[#BE185D]',
  },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [resumePdfUrl, setResumePdfUrl] = useState<string>('');
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<number | null>(null);

  const refreshResumeUrl = async () => {
    try {
      const res = await fetch('/api/portfolio', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as {
        profile?: { resumePdfUrl?: string };
      };
      setResumePdfUrl(json.profile?.resumePdfUrl ?? '');
    } catch {
      // Fall back to window.print()
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/portfolio', { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as {
          profile?: { resumePdfUrl?: string };
        };
        if (active) {
          setResumePdfUrl(json.profile?.resumePdfUrl ?? '');
        }
      } catch {
        // Fall back to window.print()
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleStampClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
    }
    if (clickCountRef.current >= 3) {
      e.preventDefault();
      clickCountRef.current = 0;
      setAdminOpen(true);
      return;
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0;
    }, 650);
  };

  const handlePrint = () => {
    setMobileOpen(false);
    window.print();
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b-2 border-[#102130] bg-[#EEF5F9]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Collector Stamp + Issue Tag */}
        <Link
          href="/"
          onClick={handleStampClick}
          className="group inline-flex items-center gap-2.5 shrink-0"
        >
          <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#102130] bg-[#FFD43B] px-2.5 py-1 font-mono text-base font-extrabold tracking-tight text-[#102130] shadow-[2px_2px_0px_#102130] -rotate-2 transition-transform duration-200 group-hover:rotate-0">
            <span>PM</span>
            <span
              className="inline-block h-2 w-2 rounded-full bg-[#102130]"
              aria-hidden="true"
            />
          </span>
          <span className="hidden xl:inline-flex items-center rounded-full border border-[#102130]/20 bg-white/80 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#39556C]">
            PORTFOLIO &apos;26
          </span>
        </Link>

        {/* Center: Aesthetic Poster Tab Pills with Unique Elements */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-2 lg:gap-2.5"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#102130]/25 bg-white/90 py-1 pl-1.5 pr-3 text-xs font-semibold text-[#102130] shadow-[2px_2px_0px_rgba(16,33,48,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#102130] hover:shadow-[3px_3px_0px_#6699C0]"
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#102130]/20 ${item.badgeBg} transition-transform duration-200 group-hover:scale-110`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="hidden lg:inline font-mono text-[10px] text-[#58758D]">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Poster Action Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          {resumePdfUrl ? (
            <motion.a
              href={resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-[#6699C0] px-4 py-1.5 font-mono text-xs font-bold text-white shadow-[3px_3px_0px_#102130] transition-all hover:-translate-y-0.5 hover:bg-[#3D6D93]"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Resume PDF</span>
            </motion.a>
          ) : (
            <motion.button
              type="button"
              onClick={handlePrint}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-[#6699C0] px-4 py-1.5 font-mono text-xs font-bold text-white shadow-[3px_3px_0px_#102130] transition-all hover:-translate-y-0.5 hover:bg-[#3D6D93]"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Resume PDF</span>
            </motion.button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border-2 border-[#102130] bg-white text-[#102130] shadow-[2px_2px_0px_#102130]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t-2 border-[#102130] bg-[#EEF5F9]/98 px-4 py-4 backdrop-blur-md">
          <nav className="flex flex-col gap-2.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-[#102130]/20 bg-white px-3 py-2 text-sm font-semibold text-[#102130] shadow-[2px_2px_0px_rgba(16,33,48,0.1)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#102130]/20 ${item.badgeBg}`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#58758D]">
                    {item.num}
                  </span>
                </Link>
              );
            })}
            {resumePdfUrl ? (
              <a
                href={resumePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#102130] bg-[#6699C0] px-4 py-2.5 font-mono text-xs font-bold text-white shadow-[3px_3px_0px_#102130]"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Resume PDF</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handlePrint}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#102130] bg-[#6699C0] px-4 py-2.5 font-mono text-xs font-bold text-white shadow-[3px_3px_0px_#102130]"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Resume PDF</span>
              </button>
            )}
          </nav>
        </div>
      )}

      <SecretAdminModal
        open={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          void refreshResumeUrl();
        }}
      />
    </header>
  );
}
