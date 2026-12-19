'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Crown,
} from 'lucide-react';
import {
  certifications as defaultCertifications,
  type CertificationItem,
} from '@/data/portfolio';

interface PageTheme {
  roman: string;
  shortLabel: string;
  ribbonHex: string;
  sealBg: string;
  motif: string;
}

const PAGE_THEMES: PageTheme[] = [
  {
    roman: 'I',
    shortLabel: 'IBM',
    ribbonHex: '#8C1D40',
    sealBg: 'bg-[#FBCFE8] text-[#831843]',
    motif: 'DATA & ANALYTICS',
  },
  {
    roman: 'II',
    shortLabel: 'Claude',
    ribbonHex: '#B45309',
    sealBg: 'bg-[#FDE68A] text-[#78350F]',
    motif: 'AI & PROMPTING',
  },
  {
    roman: 'III',
    shortLabel: 'OpenAI',
    ribbonHex: '#5B21B6',
    sealBg: 'bg-[#DDD6FE] text-[#4C1D95]',
    motif: 'AI FOUNDATIONS',
  },
  {
    roman: 'IV',
    shortLabel: 'Cisco',
    ribbonHex: '#065F46',
    sealBg: 'bg-[#A7F3D0] text-[#064E3B]',
    motif: 'CYBERSECURITY',
  },
  {
    roman: 'V',
    shortLabel: 'MongoDB',
    ribbonHex: '#166534',
    sealBg: 'bg-[#BBF7D0] text-[#14532D]',
    motif: 'NOSQL DATABASES',
  },
];

function GoldCornerFiligree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 60 V14 C4 8 8 4 14 4 H60"
        stroke="#F5D061"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M11 46 V18 C11 14 14 11 18 11 H46"
        stroke="#D4AF37"
        strokeWidth="1.4"
        strokeOpacity="0.85"
      />
      <circle cx="11" cy="11" r="2.8" fill="#F5D061" />
    </svg>
  );
}

const GREETINGS = [
  "Hi! I'm Prakasa 👋 Welcome to my Codex!",
  '5 verified badges inside — flip to explore!',
  "AI-thon 1st Prize · B.E. CSE '28 ✨",
];

export function CertificationBook({
  certifications = defaultCertifications,
  recipientName = 'Prakasa Mitran U',
}: {
  certifications?: CertificationItem[];
  recipientName?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const wizardVideoRef = useRef<HTMLVideoElement>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [flipKey, setFlipKey] = useState(0);
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [waveNonce, setWaveNonce] = useState(0);

  const handleCharacterInteract = () => {
    setGreetingIdx((prev) => (prev + 1) % GREETINGS.length);
    setWaveNonce((prev) => prev + 1);
    const vid = wizardVideoRef.current;
    if (vid && !prefersReducedMotion) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    }
  };

  const totalPages = certifications.length;

  const goToPage = (next: number) => {
    const clamped = Math.max(0, Math.min(totalPages, next));
    if (clamped === pageIndex) return;
    setDirection(clamped > pageIndex ? 1 : -1);
    setPageIndex(clamped);
    setFlipKey((k) => k + 1);
  };

  const activeCert = pageIndex > 0 ? certifications[pageIndex - 1] : null;
  const activeTheme =
    pageIndex > 0
      ? (PAGE_THEMES[pageIndex - 1] ?? PAGE_THEMES[0])
      : PAGE_THEMES[0];

  return (
    <div className="mx-auto w-full max-w-5xl rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-5 shadow-[7px_7px_0px_#102130] sm:p-8 print-break-avoid">
      {/* Top Archive Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#39556C]">
            Royal Credential Archive
          </p>
          <h3 className="mt-0.5 flex items-center gap-2 text-xl font-bold text-[#102130] sm:text-2xl">
            <BookOpen className="h-5 w-5 text-[#9E7B23]" />
            <span>Certifications &amp; Badges Tome</span>
          </h3>
        </div>

        <span className="inline-flex shrink-0 -rotate-1 items-center gap-1.5 rounded-full border-2 border-[#102130] bg-[#F5D061] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#102130] shadow-[2px_2px_0px_#102130]">
          <Crown className="h-3.5 w-3.5" />
          <span>
            {pageIndex === 0
              ? 'ROYAL JACKET COVER'
              : `FOLIO ${activeTheme.roman} · 0${pageIndex} / 0${totalPages}`}
          </span>
        </span>
      </div>

      {/* Quick Bookmark Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => goToPage(0)}
          className={`rounded-full border-2 px-3 py-1 font-mono text-[11px] font-bold transition-all ${
            pageIndex === 0
              ? 'border-[#102130] bg-[#162B42] text-[#F5D061] shadow-[2px_2px_0px_#102130]'
              : 'border-[#102130]/20 bg-white text-[#39556C] hover:border-[#102130]'
          }`}
        >
          Book Cover
        </button>
        {certifications.map((cert, idx) => {
          const pNum = idx + 1;
          const theme = PAGE_THEMES[idx] ?? PAGE_THEMES[0];
          const active = pageIndex === pNum;
          return (
            <button
              key={cert.title}
              type="button"
              onClick={() => goToPage(pNum)}
              className={`rounded-full border-2 px-3 py-1 font-mono text-[11px] font-bold transition-all ${
                active
                  ? `border-[#102130] ${theme.sealBg} shadow-[2px_2px_0px_#102130]`
                  : 'border-[#102130]/20 bg-white text-[#39556C] hover:border-[#102130]'
              }`}
            >
              {theme.roman}. {theme.shortLabel}
            </button>
          );
        })}
      </div>

      {/* 3D Book Stage */}
      <div className="relative mx-auto w-full" style={{ perspective: '2200px' }}>
        <AnimatePresence mode="wait" initial={false}>
          {pageIndex === 0 ? (
            /* FULL WRAP-AROUND HARRY POTTER STYLE COVER WITH CHARACTER & STORY */
            <motion.div
              key="royal-wrap-cover"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, rotateY: -65, scale: 0.97 }
              }
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -85, scale: 0.96 }
              }
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: 'left center',
              }}
              className="relative overflow-hidden rounded-2xl border-2 border-[#102130] bg-[#0E1E30] text-[#F5E6C8] shadow-[10px_12px_28px_rgba(16,20,30,0.42)]"
            >
              {/* Atmospheric Storybook Backdrop Texture */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <Image
                  src="/book/cover-backdrop.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-cover object-center opacity-22 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_40%,rgba(212,175,55,0.16),transparent_55%),linear-gradient(135deg,rgba(12,26,42,0.92)_0%,rgba(22,42,66,0.85)_50%,rgba(14,24,38,0.95)_100%)]" />
              </div>

              {/* 3-Panel Wrap-Around Jacket: Back Story | Spine | Front Character Cover */}
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12">
                {/* LEFT PANEL: BACK COVER — PRAKASA'S STORY BLURB */}
                <div className="relative flex flex-col justify-between border-b-2 border-[#D4AF37]/35 p-6 md:col-span-5 md:border-b-0 md:border-r md:border-r-[#D4AF37]/35 sm:p-7">
                  <GoldCornerFiligree className="pointer-events-none absolute top-2 left-2 h-8 w-8" />
                  <GoldCornerFiligree className="pointer-events-none absolute bottom-2 left-2 h-8 w-8 -rotate-90" />

                  <div className="space-y-3 pl-2 pt-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#F5D061]">
                      ✦ The Chronicle ✦
                    </p>
                    <p className="text-xs leading-relaxed text-[#F5E6C8]/95 sm:text-[13px]">
                      From <span className="font-semibold text-[#F5D061]">Sivaganga, Tamil Nadu</span> to
                      building AI-powered online examination proctoring, piezoelectric
                      footstep energy harvesters, and geo-fenced tourist safety
                      architectures—Prakasa Mitran U charts his journey in Computer
                      Science &amp; Engineering at{' '}
                      <span className="font-semibold text-white">
                        K. L. N. College of Engineering
                      </span>{' '}
                      (2024–2028).
                    </p>
                    <p className="text-xs leading-relaxed text-[#E7D4B0]/85 sm:text-[13px]">
                      An <span className="font-semibold text-[#F5D061]">AI-thon Hackathon First Prize</span>{' '}
                      winner and <span className="font-semibold text-[#F5D061]">DEF-SPACE AI Tech Intern</span>,
                      each folio inside this tome seals a verified milestone across
                      LLMs, Data Fundamentals, and Cybersecurity.
                    </p>
                  </div>

                  {/* Collector's Edition Barcode Stamp (matching reference back cover) */}
                  <div className="mt-5 flex items-end justify-between gap-3 pl-2">
                    <div className="rounded-lg border-2 border-[#D4AF37] bg-[#FAF4E4] px-3 py-2 text-[#102130] shadow-md">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 items-end gap-[2px]" aria-hidden="true">
                          {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3].map((w, i) => (
                            <span
                              key={i}
                              className="block h-full bg-[#102130]"
                              style={{ width: `${w}px` }}
                            />
                          ))}
                        </div>
                        <div className="font-mono text-[8px] font-bold leading-tight">
                          <p>ISBN 2026-8340</p>
                          <p>CGPA · 8.34/10</p>
                        </div>
                      </div>
                    </div>

                    <span className="font-mono text-[9px] uppercase tracking-widest text-[#D4AF37]/80">
                      Vol. I · Edition
                    </span>
                  </div>
                </div>

                {/* CENTER PANEL: RAISED BOOK SPINE */}
                <div className="hidden md:flex md:col-span-1 flex-col items-center justify-between border-x-2 border-[#D4AF37]/45 bg-gradient-to-r from-[#09131F] via-[#1B334D] to-[#09131F] py-6 shadow-[inset_0_0_16px_rgba(0,0,0,0.7)]">
                  <span className="font-mono text-xs font-extrabold text-[#F5D061]">
                    ✦
                  </span>
                  <p
                    className="font-mono text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#F5D061]"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    PRAKASA MITRAN U · CODEX
                  </p>
                  <span className="font-mono text-[10px] font-bold text-[#D4AF37]">
                    01
                  </span>
                </div>

                {/* RIGHT PANEL: FRONT COVER — GOLDEN ARCHWAY + CHARACTER */}
                <div className="relative flex flex-col items-center justify-between p-6 text-center md:col-span-6 sm:p-7">
                  <GoldCornerFiligree className="pointer-events-none absolute top-2 right-2 h-8 w-8 rotate-90" />
                  <GoldCornerFiligree className="pointer-events-none absolute bottom-2 right-2 h-8 w-8 rotate-180" />

                  <div className="space-y-1">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#F5D061]">
                      ✦ Prakasa Mitran U ✦
                    </p>
                    <h4 className="bg-gradient-to-b from-[#FFF3C4] via-[#F5D061] to-[#C29327] bg-clip-text text-2xl font-extrabold tracking-tight text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] sm:text-3xl">
                      Book of Verified Badges
                    </h4>
                  </div>

                  {/* Interactive Out-of-Frame Character Saying "Hi!" (Background Removed) */}
                  <div className="relative my-3 flex w-full items-center justify-center overflow-visible">
                    <svg className="sr-only" aria-hidden="true">
                      <defs>
                        <filter id="book-char-crisp">
                          <feConvolveMatrix
                            order="3"
                            kernelMatrix="0 -0.22 0 -0.22 1.88 -0.22 0 -0.22 0"
                            preserveAlpha="true"
                          />
                        </filter>
                      </defs>
                    </svg>

                    {/* Golden Archway Glow Ring Behind Character */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-64 w-60 rounded-t-full rounded-b-xl border-2 border-[#F5D061]/70 bg-[radial-gradient(circle_at_50%_45%,rgba(245,208,97,0.22),rgba(16,33,48,0.35)_75%)] shadow-[0_0_28px_rgba(245,208,97,0.24)] sm:h-72 sm:w-64"
                    />

                    {/* Speech Bubble Saying Hi */}
                    <motion.div
                      key={`bubble-${greetingIdx}-${waveNonce}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.75, y: 8 }
                      }
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.3 }}
                      transition={{
                        delay: waveNonce > 0 ? 0.05 : 0.45,
                        duration: 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute -top-3 right-0 sm:right-2 z-30 max-w-[175px] rounded-2xl rounded-bl-sm border-2 border-[#102130] bg-[#FAF4E4] px-3 py-1.5 text-left font-mono text-[10px] font-bold leading-snug text-[#102130] shadow-[3px_3px_0px_#F5D061]"
                    >
                      {GREETINGS[greetingIdx]}
                    </motion.div>

                    {/* Crystal-Clear Native Video Character with Feathered Archway Blend */}
                    <motion.button
                      type="button"
                      onClick={handleCharacterInteract}
                      aria-label="Interact with wizard character video"
                      data-cursor="REPLAY HI!"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 88% 92% at 50% 44%, black 56%, transparent 100%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 88% 92% at 50% 44%, black 56%, transparent 100%)',
                      }}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { x: 110, y: 50, rotate: 8, opacity: 0, scale: 0.88 }
                      }
                      whileInView={{
                        x: 0,
                        y: 0,
                        rotate: 0,
                        opacity: 1,
                        scale: 1,
                      }}
                      viewport={{ once: false, amount: 0.3 }}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { scale: 1.05 }
                      }
                      whileTap={
                        prefersReducedMotion
                          ? undefined
                          : { scale: 0.96 }
                      }
                      transition={{
                        duration: 0.7,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group relative z-20 -mt-3 h-72 w-72 cursor-pointer overflow-hidden rounded-t-full rounded-b-2xl focus:outline-none sm:h-80 sm:w-80"
                    >
                      {prefersReducedMotion ? (
                        <Image
                          src="/book/character-wizard.png"
                          alt="Prakasa Mitran U — Interactive Wizard Character"
                          fill
                          quality={100}
                          sizes="320px"
                          priority
                          className="object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.68)]"
                        />
                      ) : (
                        <video
                          ref={wizardVideoRef}
                          src="/book/character-wizard.mp4"
                          poster="/book/character-wizard.png"
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="auto"
                          style={{
                            filter:
                              'url(#book-char-crisp) contrast(1.04) saturate(1.06)',
                          }}
                          className="h-full w-full object-cover object-top"
                        />
                      )}

                      <span className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full border border-[#F5D061]/80 bg-[#102130]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#F5D061] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        Click · Replay ✨
                      </span>
                    </motion.button>

                    {/* Floating Golden Stars */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 left-6 text-lg text-[#F5D061] drop-shadow"
                    >
                      ✦
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 right-4 text-sm text-[#38BDF8] drop-shadow"
                    >
                      ✦
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => goToPage(1)}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFF0B8] bg-gradient-to-b from-[#F5D061] to-[#C69524] px-6 py-2 font-mono text-xs font-extrabold uppercase tracking-wider text-[#102130] shadow-[0_4px_16px_rgba(245,208,97,0.38)] transition-transform hover:-translate-y-0.5 hover:scale-[1.02]"
                  >
                    <span>Open Book &amp; Flip Pages</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* REALISTIC OPEN BOOK WITH HINGED LEAF PAGE-FLIPPING */
            activeCert && (
              <div key="open-book-shell" className="relative">
                {/* Outer Midnight-Navy & Gold Hardcover Frame + Stacked Paper Edges */}
                <div className="rounded-2xl border-2 border-[#09131F] bg-gradient-to-b from-[#1A334D] to-[#0B1726] p-2.5 shadow-[10px_14px_30px_rgba(16,20,30,0.38)] sm:p-3.5">
                  {/* Layered Page Stack Edges */}
                  <div className="rounded-xl border border-[#D4AF37]/60 bg-[#DDD1B8] px-1.5 py-1 shadow-[inset_0_0_10px_rgba(0,0,0,0.22)]">
                    <div
                      className="relative grid min-h-[380px] grid-cols-1 overflow-hidden rounded-lg border border-[#B9A785] bg-[#FAF4E4] sm:grid-cols-2"
                      style={{ perspective: '2000px' }}
                    >
                      {/* Realistic Hinged Page Leaf Sweeping Across the Center Spine */}
                      {!prefersReducedMotion && (
                        <motion.div
                          key={`turning-leaf-${flipKey}`}
                          aria-hidden="true"
                          initial={{
                            rotateY: direction > 0 ? 0 : -180,
                            opacity: 0.95,
                          }}
                          animate={{
                            rotateY: direction > 0 ? -180 : 0,
                            opacity: 0,
                          }}
                          transition={{
                            duration: 0.68,
                            ease: [0.35, 0.05, 0.25, 1],
                          }}
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                          }}
                          className="pointer-events-none hidden sm:block absolute inset-y-0 left-1/2 z-30 w-1/2 rounded-r-lg border-l border-[#B9A785] bg-gradient-to-r from-[#EFE4CB] via-[#FAF4E4] to-[#E5D7BA] shadow-[-8px_0_24px_rgba(16,20,30,0.28)]"
                        />
                      )}

                      {/* Deep Center Spine Gutter Shadow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none hidden sm:block absolute inset-y-0 left-1/2 z-20 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#2A180D]/26 to-transparent"
                      />

                      {/* LEFT PARCHMENT PAGE: Certification Badge */}
                      <motion.div
                        key={`left-page-${pageIndex}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0.35, x: direction > 0 ? 12 : -12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.38, ease: 'easeOut' }}
                        className="relative flex flex-col items-center justify-between border-b-2 border-dashed border-[#B9A785]/70 bg-gradient-to-br from-[#FBF7EC] to-[#EFE5CE] p-6 sm:border-b-0 sm:border-r sm:border-r-[#C8B99B] sm:p-8"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute top-0 left-8 h-9 w-5 rounded-b-sm shadow-sm"
                          style={{ backgroundColor: activeTheme.ribbonHex }}
                        />

                        <div className="flex w-full flex-wrap items-center justify-between gap-2 pl-7 sm:pl-8">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#6B573C]">
                            Folio {activeTheme.roman} · Left
                          </span>
                          <span className="font-mono text-[10px] font-bold text-[#9E7B23]">
                            ✦ {activeTheme.motif}
                          </span>
                        </div>

                        <div className="relative my-5 flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-[#D4AF37]/80 bg-white p-3 shadow-[0_8px_24px_rgba(42,24,13,0.12),inset_0_0_0_3px_#FAF4E4] sm:h-48 sm:w-48">
                          <Image
                            src={activeCert.badgeImage}
                            alt={`${activeCert.title} — ${activeCert.issuer} badge`}
                            fill
                            sizes="192px"
                            unoptimized={
                              activeCert.badgeImage.startsWith('data:') ||
                              activeCert.badgeImage.startsWith('http')
                            }
                            className="object-contain p-2.5"
                          />
                        </div>

                        <p className="font-mono text-[11px] font-semibold text-[#6B573C]">
                          Official Credential Seal
                        </p>
                      </motion.div>

                      {/* RIGHT PARCHMENT PAGE: Certification Details */}
                      <motion.div
                        key={`right-page-${pageIndex}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0.35, x: direction > 0 ? 12 : -12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.38, ease: 'easeOut' }}
                        className="relative flex flex-col justify-between bg-gradient-to-bl from-[#FCF9F0] to-[#F2E9D4] p-6 sm:p-8"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border border-[#102130] px-3 py-0.5 font-mono text-[10px] font-bold shadow-[2px_2px_0px_#102130] ${activeTheme.sealBg}`}
                            >
                              <BadgeCheck className="h-3.5 w-3.5" />
                              <span>VERIFIED CREDENTIAL</span>
                            </span>
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#6B573C]">
                              Folio {activeTheme.roman} · Right
                            </span>
                          </div>

                          <div className="space-y-1.5 pt-1">
                            <h4 className="text-2xl font-extrabold leading-tight text-[#102130]">
                              {activeCert.title}
                            </h4>
                            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#8C1D40]">
                              {activeCert.issuer}
                            </p>
                          </div>

                          <div className="space-y-2 rounded-xl border border-[#C8B99B] bg-white/75 p-4 font-mono text-xs text-[#3D2F20]">
                            <div className="flex items-center justify-between">
                              <span className="text-[#6B573C]">Issued</span>
                              <span className="font-bold text-[#102130]">
                                {activeCert.date}
                              </span>
                            </div>
                            <div className="flex items-center justify-between border-t border-dashed border-[#C8B99B] pt-2">
                              <span className="text-[#6B573C]">Recipient</span>
                              <span className="font-bold text-[#102130]">
                                {recipientName}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#C8B99B] pt-4">
                          {activeCert.verifyUrl && (
                            <a
                              href={activeCert.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-gradient-to-b from-[#F5D061] to-[#D4AF37] px-5 py-2 font-mono text-xs font-extrabold text-[#102130] shadow-[3px_3px_0px_#102130] transition-transform hover:-translate-y-0.5"
                            >
                              <span>Verify Credential</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          )}
                          <span className="font-mono text-[10px] text-[#6B573C]">
                            0{pageIndex} / 0{totalPages}
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Book Page-Turn Controls */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goToPage(pageIndex - 1)}
          disabled={pageIndex === 0}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-white px-4 py-2 font-mono text-xs font-bold text-[#102130] shadow-[3px_3px_0px_#102130] transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Previous Page</span>
        </button>

        <span className="hidden sm:inline font-mono text-xs font-semibold text-[#39556C]">
          {pageIndex === 0
            ? 'Wrap-Around Royal Cover · Click to Open'
            : `Showing Folio ${activeTheme.roman} of ${totalPages}`}
        </span>

        <button
          type="button"
          onClick={() => goToPage(pageIndex === totalPages ? 0 : pageIndex + 1)}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-[#162B42] px-4 py-2 font-mono text-xs font-bold text-[#F5D061] shadow-[3px_3px_0px_#102130] transition-all hover:-translate-y-0.5"
        >
          <span>{pageIndex === totalPages ? 'Close to Cover' : 'Flip Page'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
