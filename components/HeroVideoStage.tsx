'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import {
  defaultPortfolioData,
  type PortfolioProfile,
} from '@/lib/portfolio-types';

interface LeaderPath {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  d: string;
  delay: number;
}

const LEADER_PATHS: LeaderPath[] = [
  {
    id: 'identity',
    startX: 518,
    startY: 295,
    endX: 320,
    endY: 142,
    d: 'M 518 295 Q 425 205 320 142',
    delay: 0.08,
  },
  {
    id: 'location',
    startX: 655,
    startY: 255,
    endX: 895,
    endY: 142,
    d: 'M 655 255 Q 780 190 895 142',
    delay: 0.2,
  },
  {
    id: 'focus',
    startX: 505,
    startY: 392,
    endX: 315,
    endY: 358,
    d: 'M 505 392 Q 410 370 315 358',
    delay: 0.32,
  },
  {
    id: 'milestone',
    startX: 665,
    startY: 398,
    endX: 890,
    endY: 362,
    d: 'M 665 398 Q 785 376 890 362',
    delay: 0.44,
  },
  {
    id: 'cta-left',
    startX: 525,
    startY: 495,
    endX: 220,
    endY: 622,
    d: 'M 525 495 Q 385 572 220 622',
    delay: 0.56,
  },
  {
    id: 'cta-right',
    startX: 675,
    startY: 495,
    endX: 965,
    endY: 622,
    d: 'M 675 495 Q 815 572 965 622',
    delay: 0.66,
  },
];

export function HeroVideoStage({
  profile = defaultPortfolioData.profile,
}: {
  profile?: PortfolioProfile;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const revealedOnceRef = useRef(true);
  const prefersReducedMotion = useReducedMotion();
  const [detailsRevealed, setDetailsRevealed] = useState(true);
  const [viewportZoomed, setViewportZoomed] = useState(false);

  const showDetails = Boolean(prefersReducedMotion) || detailsRevealed;

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onViewportChange = () => {
      setViewportZoomed(vv.scale > 1.04);
    };
    onViewportChange();
    vv.addEventListener('resize', onViewportChange);
    return () => vv.removeEventListener('resize', onViewportChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mistCurtainOpacity = useTransform(scrollYProgress, [0.55, 0.88], [0, 1]);
  const videoScale = useTransform(scrollYProgress, [0, 0.85], [1, 1.18]);
  const lineLength = useTransform(scrollYProgress, [0, 0.34], [1, 0]);
  const arrowOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const svgOpacity = useTransform(scrollYProgress, [0.18, 0.35], [1, 0]);
  const overlayOpacity = useTransform(scrollYProgress, [0.08, 0.32], [1, 0]);
  const overlayY = useTransform(scrollYProgress, [0.08, 0.32], [0, -18]);

  const revealDetails = useCallback(() => {
    if (revealedOnceRef.current) return;
    revealedOnceRef.current = true;
    setDetailsRevealed(true);
  }, []);

  useEffect(() => {
    const onReplay = () => {
      revealedOnceRef.current = false;
      setDetailsRevealed(false);
      const vid = videoRef.current;
      if (vid && !prefersReducedMotion) {
        vid.currentTime = 0;
        vid.play().catch(() => {
          revealDetails();
        });
      }
    };
    window.addEventListener('pm-replay-hero', onReplay);
    return () => window.removeEventListener('pm-replay-hero', onReplay);
  }, [prefersReducedMotion, revealDetails]);

  useEffect(() => {
    if (prefersReducedMotion || detailsRevealed) return;
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        revealDetails();
      });
    }
    const timer = window.setTimeout(() => {
      revealDetails();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [detailsRevealed, prefersReducedMotion, revealDetails]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || revealedOnceRef.current) return;
    if (vid.currentTime >= 0.35) {
      revealDetails();
    }
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative isolate h-[170svh] bg-[#102130] text-[#D7E5EC] print:h-auto"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
      {/* Subtle Unsharp-Mask Crispness Filter for High-Clarity Zoom */}
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="hero-4k-crisp">
            <feConvolveMatrix
              order="3"
              kernelMatrix="0 -0.22 0 -0.22 1.88 -0.22 0 -0.22 0"
              preserveAlpha="true"
            />
          </filter>
        </defs>
      </svg>

      {/* Native-Quality Full-Bleed Looping Video with Crisp Scroll Zoom */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scale: videoScale }}
        className="no-print pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src={profile.portraitPath}
          alt=""
          fill
          priority
          quality={100}
          sizes="100vw"
          className="object-cover object-center"
        />

        {!prefersReducedMotion && (
          <video
            ref={videoRef}
            src="/hero-animation.mp4"
            poster={profile.portraitPath}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            style={{ filter: 'url(#hero-4k-crisp) contrast(1.04) saturate(1.05)' }}
            className="relative z-[1] h-full w-full object-cover object-center"
          />
        )}
      </motion.div>

      {/* Scroll-driven fade into #D7E5EC */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? { opacity: 0 } : { opacity: mistCurtainOpacity }}
        className="no-print pointer-events-none absolute inset-0 z-30 bg-[var(--bg)]"
      />

      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute inset-x-0 bottom-0 z-30 h-20 bg-gradient-to-b from-transparent to-[var(--bg)]"
      />

      {/* Minimal Skip trigger while initial animation plays */}
      {!showDetails && (
        <motion.button
          type="button"
          onClick={revealDetails}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          data-cursor="SKIP"
          className="no-print absolute bottom-24 right-6 z-20 font-mono text-[11px] uppercase tracking-widest text-[#D7E5EC] drop-shadow-[0_2px_6px_rgba(8,18,28,0.85)] transition-colors hover:text-[#6699C0] sm:right-8"
        >
          Skip →
        </motion.button>
      )}

      {/* Transparent Floating Details + Dotted Arrows Starting From the Character */}
      <AnimatePresence>
        {showDetails && (
          <div
            key="hero-callouts"
            className="relative z-20 transform-gpu mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
          >
            <div className="relative h-[min(80svh,680px)] w-full">
              <motion.svg
                viewBox="0 0 1200 700"
                preserveAspectRatio="none"
                aria-hidden="true"
                style={
                  viewportZoomed ? { opacity: 0 } : { opacity: svgOpacity }
                }
                className="pointer-events-none hidden md:block absolute inset-0 z-10 h-full w-full drop-shadow-[0_2px_6px_rgba(8,18,28,0.85)]"
              >
                <defs>
                  <marker
                    id="arrow-mist"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="9"
                    markerHeight="9"
                    orient="auto-start-reverse"
                  >
                    <path
                      d="M 1 1 L 8.5 5 L 1 9"
                      fill="none"
                      stroke="#102130"
                      strokeOpacity="0.55"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 1 1 L 8.5 5 L 1 9"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </marker>

                  {LEADER_PATHS.map((line) => (
                    <linearGradient
                      key={`grad-${line.id}`}
                      id={`grad-${line.id}`}
                      gradientUnits="userSpaceOnUse"
                      x1={line.startX}
                      y1={line.startY}
                      x2={line.endX}
                      y2={line.endY}
                    >
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                      <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                    </linearGradient>
                  ))}

                  {LEADER_PATHS.map((line) => (
                    <linearGradient
                      key={`grad-dark-${line.id}`}
                      id={`grad-dark-${line.id}`}
                      gradientUnits="userSpaceOnUse"
                      x1={line.startX}
                      y1={line.startY}
                      x2={line.endX}
                      y2={line.endY}
                    >
                      <stop offset="0%" stopColor="#102130" stopOpacity="0.02" />
                      <stop offset="45%" stopColor="#102130" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#102130" stopOpacity="0.6" />
                    </linearGradient>
                  ))}

                  {LEADER_PATHS.map((line) => (
                    <mask
                      key={`trim-mask-${line.id}`}
                      id={`trim-${line.id}`}
                      maskUnits="userSpaceOnUse"
                      x="0"
                      y="0"
                      width="1200"
                      height="700"
                    >
                      <motion.path
                        d={line.d}
                        fill="none"
                        stroke="white"
                        strokeWidth="26"
                        strokeLinecap="round"
                        style={
                          viewportZoomed
                            ? { pathLength: 0 }
                            : prefersReducedMotion
                              ? { pathLength: 1 }
                              : { pathLength: lineLength }
                        }
                      />
                    </mask>
                  ))}
                </defs>

                {LEADER_PATHS.map((line) => (
                  <g key={line.id}>
                    <circle
                      cx={line.startX}
                      cy={line.startY}
                      r="2.6"
                      fill="#FFFFFF"
                      fillOpacity="0.28"
                    />
                    <g mask={`url(#trim-${line.id})`}>
                      <path
                        d={line.d}
                        fill="none"
                        stroke={`url(#grad-dark-${line.id})`}
                        strokeWidth="4.8"
                        strokeDasharray="6 9"
                        strokeLinecap="round"
                        className="hero-dash-flow"
                      />
                      <path
                        d={line.d}
                        fill="none"
                        stroke={`url(#grad-${line.id})`}
                        strokeWidth="2.8"
                        strokeDasharray="6 9"
                        strokeLinecap="round"
                        className="hero-dash-flow"
                      />
                      {!prefersReducedMotion && (
                        <circle
                          r="4"
                          fill="#6699C0"
                          stroke="#FFFFFF"
                          strokeWidth="1.6"
                        >
                          <animateMotion
                            dur="2.2s"
                            begin={`${line.delay}s`}
                            repeatCount="indefinite"
                            path={line.d}
                          />
                        </circle>
                      )}
                    </g>
                    <motion.path
                      d={line.d}
                      fill="none"
                      stroke="transparent"
                      markerEnd="url(#arrow-mist)"
                      style={
                        viewportZoomed
                          ? { opacity: 0 }
                          : { opacity: arrowOpacity }
                      }
                    />
                  </g>
                ))}
              </motion.svg>

              <motion.div
                style={
                  prefersReducedMotion
                    ? { opacity: overlayOpacity }
                    : { opacity: overlayOpacity, y: overlayY }
                }
                className="absolute inset-0 z-20"
              >
              {/* 1. Upper-Left: Name & Degree */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 }}
                className="z-20 absolute top-[2%] md:top-[7%] left-0 max-w-[165px] sm:max-w-[230px] md:max-w-[270px] drop-shadow-[0_2px_10px_rgba(8,18,28,0.9)]"
              >
                <h1 className="text-base font-semibold tracking-tight text-[#D7E5EC] sm:text-xl md:text-2xl">
                  {profile.name}
                </h1>
                <p className="mt-0.5 font-mono text-[9px] text-[#D7E5EC]/95 sm:text-[10px] md:text-[11px]">
                  B.E. Computer Science &amp; Engineering
                </p>
              </motion.div>

              {/* 2. Upper-Right: Location & College */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35 }}
                className="z-20 absolute top-[2%] md:top-[8%] right-0 max-w-[165px] sm:max-w-[225px] md:max-w-[255px] text-right drop-shadow-[0_2px_10px_rgba(8,18,28,0.9)]"
              >
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#D7E5EC]/80 sm:text-[9px] md:text-[10px]">
                  {profile.location}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#D7E5EC] sm:text-sm">
                  {profile.heroCollege}
                </p>
                <p className="font-mono text-[9px] text-[#D7E5EC]/95 sm:text-[10px] md:text-[11px]">
                  {profile.heroYears}
                </p>
              </motion.div>

              {/* 3. Mid-Left: Focus */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -10 }
                }
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.45 }}
                className="z-20 absolute top-[18%] md:top-[43%] left-0 max-w-[155px] sm:max-w-[210px] md:max-w-[255px] drop-shadow-[0_2px_10px_rgba(8,18,28,0.9)]"
              >
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#D7E5EC]/80 sm:text-[9px] md:text-[10px]">
                  Focus
                </p>
                <p className="mt-1 text-xs font-medium leading-snug text-[#D7E5EC] sm:text-sm">
                  {profile.heroFocus}
                </p>
              </motion.div>

              {/* 4. Mid-Right: Achievement & CGPA */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }
                }
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.55 }}
                className="z-20 absolute top-[18%] md:top-[44%] right-0 max-w-[155px] sm:max-w-[210px] md:max-w-[255px] text-right drop-shadow-[0_2px_10px_rgba(8,18,28,0.9)]"
              >
                <p className="text-xs font-semibold text-[#D7E5EC] sm:text-sm">
                  {profile.heroHighlightTitle}
                </p>
                <p className="font-mono text-[10px] text-[#D7E5EC]/95 sm:text-xs">
                  {profile.heroHighlightSubtitle}
                </p>
              </motion.div>

              {/* 5. Bottom-Left: View Details */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className="z-20 absolute bottom-[3%] left-0"
              >
                <Link
                  href="#about"
                  data-cursor="SCROLL"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#102130]/20 bg-[#EEF5F9]/90 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#102130] shadow-sm transition-colors hover:border-[#6699C0] hover:text-[#3D6D93] md:rounded-none md:border-0 md:border-b-2 md:border-[#102130]/75 md:bg-transparent md:px-0 md:py-0 md:pb-1 md:shadow-none sm:text-xs"
                >
                  <span>View Details</span>
                  <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
                </Link>
              </motion.div>

              {/* 6. Bottom-Right: GitHub & LinkedIn */}
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.72 }}
                className="z-20 absolute bottom-[3%] right-0 flex items-center gap-3 sm:gap-5"
              >
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="GITHUB"
                  className="inline-flex items-center gap-1 rounded-full border border-[#102130]/20 bg-[#EEF5F9]/90 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#102130] shadow-sm transition-colors hover:border-[#6699C0] hover:text-[#3D6D93] md:rounded-none md:border-0 md:border-b-2 md:border-[#102130]/75 md:bg-transparent md:px-0 md:py-0 md:pb-1 md:shadow-none sm:text-xs"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LINKEDIN"
                  className="inline-flex items-center gap-1 rounded-full border border-[#102130]/20 bg-[#EEF5F9]/90 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#102130] shadow-sm transition-colors hover:border-[#6699C0] hover:text-[#3D6D93] md:rounded-none md:border-0 md:border-b-2 md:border-[#102130]/75 md:bg-transparent md:px-0 md:py-0 md:pb-1 md:shadow-none sm:text-xs"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </motion.div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </section>
  );
}
