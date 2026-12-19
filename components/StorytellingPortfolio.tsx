'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import {
  defaultPortfolioData,
  type PortfolioData,
} from '@/lib/portfolio-types';
import { Magnetic } from '@/components/MagneticButton';
import { ProjectCoverVisual } from '@/components/ProjectCoverVisual';
import { HeroVideoStage } from '@/components/HeroVideoStage';
import { StoryHUD } from '@/components/StoryHUD';
import { SkillPosterGrid } from '@/components/SkillPosterGrid';
import { CertificationBook } from '@/components/CertificationBook';
import { ContactSection } from '@/components/ContactSection';

export function StorytellingPortfolio({
  data = defaultPortfolioData,
}: {
  data?: PortfolioData;
}) {
  const {
    profile,
    bannerHighlights,
    experience,
    education,
    skillGroups,
    achievements,
    certifications,
    projects,
  } = data;
  const storyRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end'],
  });

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    window.dispatchEvent(new CustomEvent('pm-replay-hero'));
  };

  return (
    <>
      <div ref={storyRef} className="relative">
        <StoryHUD scrollYProgress={scrollYProgress} />

        {/* OPENING SCENE: Full-Quality Looping Animation + Dotted Arrows */}
        <HeroVideoStage profile={profile} />

        {/* EDITORIAL #D7E5EC PORTFOLIO BODY */}
        <div className="relative z-10 bg-[var(--bg)] text-[var(--fg)]">
          {/* Grand Theme-Matched Print-Poster Ribbon Banner */}
          <div className="py-10 sm:py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative mx-auto w-full md:h-[235px]"
              >
                {/* Grand Print-Poster Ribbon SVG */}
                <svg
                  viewBox="0 0 1200 260"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none hidden md:block h-full w-full drop-shadow-[8px_9px_0px_#102130]"
                >
                  <defs>
                    <linearGradient id="grandPosterFace" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="52%" stopColor="#EEF5F9" />
                      <stop offset="100%" stopColor="#CFE2EE" />
                    </linearGradient>
                    <linearGradient id="grandPosterFold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#102130" />
                      <stop offset="100%" stopColor="#3D6D93" />
                    </linearGradient>
                  </defs>

                  {/* Left Swallowtail Ribbon End */}
                  <path
                    d="M10 74 L142 84 L142 184 L10 174 L58 124 Z"
                    fill="url(#grandPosterFace)"
                    stroke="#102130"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {/* Left Shaded Inner Curl Fold */}
                  <path
                    d="M108 78 C148 56 172 90 162 206 L108 184 C118 142 116 106 108 78 Z"
                    fill="url(#grandPosterFold)"
                    stroke="#102130"
                    strokeWidth="2.5"
                  />

                  {/* Right Swallowtail Ribbon End */}
                  <path
                    d="M1190 74 L1058 84 L1058 184 L1190 174 L1142 124 Z"
                    fill="url(#grandPosterFace)"
                    stroke="#102130"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {/* Right Shaded Inner Curl Fold */}
                  <path
                    d="M1092 78 C1052 56 1028 90 1038 206 L1092 184 C1082 142 1084 106 1092 78 Z"
                    fill="url(#grandPosterFold)"
                    stroke="#102130"
                    strokeWidth="2.5"
                  />

                  {/* Main Grand Poster Ribbon Body */}
                  <path
                    d="M134 52 Q600 28 1066 52 L1066 206 Q600 182 134 206 Z"
                    fill="url(#grandPosterFace)"
                    stroke="#102130"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />

                  {/* Steel-Blue Inner Stitching Trim */}
                  <path
                    d="M150 65 Q600 42 1050 65"
                    fill="none"
                    stroke="#6699C0"
                    strokeWidth="2.2"
                    strokeDasharray="8 6"
                  />
                  <path
                    d="M150 193 Q600 170 1050 193"
                    fill="none"
                    stroke="#6699C0"
                    strokeWidth="2.2"
                    strokeDasharray="8 6"
                  />

                  {/* Center Top Collector's Gold Stamp */}
                  <circle cx="600" cy="40" r="16" fill="#FFD43B" stroke="#102130" strokeWidth="2.8" />
                  <polygon points="600,29 603,36 611,36 605,41 607,49 600,44 593,49 595,41 589,36 597,36" fill="#102130" />
                </svg>

                {/* Clear, Centered Typography Strictly Inside the Ribbon */}
                <div className="md:absolute md:inset-0 flex items-center justify-center rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] px-6 py-7 shadow-[6px_6px_0px_#102130] md:rounded-none md:border-0 md:bg-transparent md:px-36 md:py-0 md:shadow-none">
                  <div className="grid w-full grid-cols-1 items-center gap-5 sm:grid-cols-2 md:grid-cols-4 md:gap-4 text-center">
                    {bannerHighlights.map((item, bIdx) => {
                      const colorClass =
                        item.tone === 'blue'
                          ? 'text-[#0F62FE]'
                          : item.tone === 'amber'
                            ? 'text-[#B45309]'
                            : 'text-[#102130]';
                      const hasDivider = bIdx < bannerHighlights.length - 1;
                      return (
                        <div
                          key={`${item.label}-${bIdx}`}
                          className={
                            hasDivider
                              ? 'md:border-r-2 md:border-dashed md:border-[#102130]/20 md:pr-3'
                              : ''
                          }
                        >
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#3D6D93]">
                            ✦ {item.label}
                          </p>
                          <p
                            className={`font-banner mt-1.5 whitespace-nowrap text-sm font-bold tracking-wide lg:text-[15px] ${colorClass}`}
                          >
                            {item.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* 01 / EXPERIENCE & EDUCATION */}
          <section
            id="about"
            className="scroll-mt-20 border-b border-[var(--border)] py-20 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
              >
                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#3D6D93]">
                    01 / Background
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
                    Experience &amp; Education
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--fg-muted)]">
                  Industry internship exposure in Generative AI alongside core
                  Computer Science and Engineering coursework.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
                <motion.div
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45 }}
                  className={`${
                    prefersReducedMotion ? '' : 'lg:-rotate-[0.6deg]'
                  } transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5`}
                >
                  <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] transition-shadow duration-300 hover:shadow-[9px_9px_0px_#6699C0] sm:p-7 print-break-avoid">
                    <div className="space-y-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#39556C]">
                            FIELDWORK &amp; INTERNSHIP
                          </p>
                          <h3 className="mt-0.5 flex items-center gap-2 text-xl font-bold text-[#102130]">
                            <Briefcase className="h-4 w-4 text-[#F59E0B]" />
                            <span>Experience</span>
                          </h3>
                        </div>
                        <span className="inline-flex shrink-0 rotate-3 items-center rounded-full border-2 border-[#102130] bg-[#FDE68A] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#102130]">
                          01 ROLE
                        </span>
                      </div>

                      <div className="aspect-[16/7] w-full overflow-hidden rounded-xl border-2 border-[#102130] bg-[#102130]">
                        <svg viewBox="0 0 360 156" className="h-full w-full" aria-hidden="true">
                          <rect width="360" height="156" fill="#102130" />
                          <circle cx="290" cy="48" r="56" fill="#6699C0" fillOpacity="0.16" />
                          <circle cx="72" cy="116" r="44" fill="#F59E0B" fillOpacity="0.12" />
                          {/* Starfield Dots */}
                          <circle cx="48" cy="34" r="2" fill="#D7E5EC" opacity="0.7" />
                          <circle cx="116" cy="26" r="1.5" fill="#FFD43B" />
                          <circle cx="222" cy="28" r="2" fill="#38BDF8" />
                          <circle cx="322" cy="118" r="2" fill="#D7E5EC" opacity="0.7" />
                          {/* Orbit Ring */}
                          <ellipse cx="180" cy="84" rx="132" ry="34" transform="rotate(-10 180 84)" stroke="#6699C0" strokeOpacity="0.45" strokeWidth="1.8" strokeDasharray="5 5" fill="none" />
                          {/* Space-AI Satellite */}
                          <g transform="translate(86 46) rotate(-14)">
                            <rect x="0" y="12" width="38" height="22" rx="3" fill="#38BDF8" stroke="#D7E5EC" strokeWidth="1.8" />
                            <rect x="86" y="12" width="38" height="22" rx="3" fill="#38BDF8" stroke="#D7E5EC" strokeWidth="1.8" />
                            <rect x="42" y="6" width="40" height="34" rx="6" fill="#FDE68A" stroke="#102130" strokeWidth="2.5" />
                            <circle cx="62" cy="23" r="7" fill="#102130" />
                            <circle cx="62" cy="23" r="3" fill="#FFD43B" />
                          </g>
                          {/* LLM Spark Constellation */}
                          <path d="M268 48 L276 68 L296 76 L276 84 L268 104 L260 84 L240 76 L260 68 Z" fill="#C084FC" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
                          <circle cx="268" cy="76" r="6" fill="#FFD43B" />
                          <path d="M196 86 L240 76" stroke="#D7E5EC" strokeWidth="2" strokeDasharray="4 4" />
                        </svg>
                      </div>

                      {experience.map((item) => (
                        <div
                          key={item.role}
                          className="space-y-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4 shadow-[3px_3px_0px_rgba(16,33,48,0.12)]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-base font-bold text-[#102130]">
                              {item.role}
                            </h4>
                            <span className="rounded-full border border-[#102130]/20 bg-[#EBF3F8] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#2E5778]">
                              {item.period}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#39556C]">
                            {item.organization} ·{' '}
                            <span className="font-mono text-xs text-[#58758D]">
                              {item.mode}
                            </span>
                          </p>
                          <ul className="space-y-1.5 border-t-2 border-dashed border-[#102130]/15 pt-2.5 text-sm text-[#39556C]">
                            {item.highlights.map((h) => (
                              <li key={h}>— {h}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.08 }}
                  className={`${
                    prefersReducedMotion ? '' : 'lg:rotate-[0.6deg]'
                  } transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5`}
                >
                  <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] transition-shadow duration-300 hover:shadow-[9px_9px_0px_#6699C0] sm:p-7 print-break-avoid">
                    <div className="space-y-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#39556C]">
                            ACADEMIC TRACK
                          </p>
                          <h3 className="mt-0.5 flex items-center gap-2 text-xl font-bold text-[#102130]">
                            <GraduationCap className="h-4 w-4 text-[#0EA5E9]" />
                            <span>Education</span>
                          </h3>
                        </div>
                        <span className="inline-flex shrink-0 -rotate-2 items-center rounded-full border-2 border-[#102130] bg-[#BAE6FD] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#102130]">
                          02 DEGREES
                        </span>
                      </div>

                      <div className="aspect-[16/7] w-full overflow-hidden rounded-xl border-2 border-[#102130] bg-[#102130]">
                        <svg viewBox="0 0 360 156" className="h-full w-full" aria-hidden="true">
                          <rect width="360" height="156" fill="#102130" />
                          <circle cx="180" cy="78" r="62" fill="#0EA5E9" fillOpacity="0.16" />
                          {/* Open Code Book */}
                          <path d="M72 118 Q126 96 180 112 Q234 96 288 118 L296 134 Q234 114 180 128 Q126 114 64 134 Z" fill="#D7E5EC" stroke="#6699C0" strokeWidth="2" strokeLinejoin="round" />
                          <line x1="180" y1="112" x2="180" y2="128" stroke="#102130" strokeWidth="2.5" />
                          {/* Graduation Cap */}
                          <polygon points="180,28 258,56 180,84 102,56" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
                          <path d="M134 68 V94 C134 104 226 104 226 94 V68" fill="#1B3C59" stroke="#FFFFFF" strokeWidth="2.2" />
                          <line x1="250" y1="59" x2="250" y2="92" stroke="#FFD43B" strokeWidth="3" strokeLinecap="round" />
                          <circle cx="250" cy="96" r="5" fill="#FFD43B" />
                          {/* Accent Sparkles */}
                          <circle cx="74" cy="48" r="5" fill="#34D399" />
                          <circle cx="294" cy="52" r="6" fill="#FFD43B" />
                          <path d="M90 88 L108 82 M270 88 L252 82" stroke="#6699C0" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </div>

                      <div className="space-y-3.5">
                        {education.map((edu) => (
                          <div
                            key={edu.degree}
                            className="space-y-1.5 rounded-xl border-2 border-[#102130]/20 bg-white p-4 shadow-[3px_3px_0px_rgba(16,33,48,0.12)] transition-colors hover:border-[#6699C0]"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="text-base font-bold text-[#102130]">
                                {edu.degree}
                              </h4>
                              <span className="font-mono text-xs text-[#58758D]">
                                {edu.period}
                              </span>
                            </div>
                            <p className="text-sm text-[#39556C]">
                              {edu.institution}, {edu.location}
                            </p>
                            <span className="inline-flex rounded-full border border-[#102130]/20 bg-[#EBF3F8] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#2E5778]">
                              {edu.scoreLabel}: {edu.scoreValue}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 02 / PROJECTS & PROTOTYPES */}
          <section
            id="projects"
            className="scroll-mt-20 border-b border-[var(--border)] py-20 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
              >
                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#3D6D93]">
                    02 / Engineering Work
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
                    Projects &amp; Prototypes
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--fg-muted)]">
                  Applied builds across computer vision, Arduino hardware, and
                  location-aware system architecture.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((project, index) => {
                  const tiltClass =
                    index % 2 === 0
                      ? 'lg:-rotate-[0.6deg]'
                      : 'lg:rotate-[0.7deg]';
                  const stampBg =
                    index === 0
                      ? 'bg-[#FFD43B] text-[#102130]'
                      : index === 1
                        ? 'bg-[#A7F3D0] text-[#102130]'
                        : 'bg-[#BAE6FD] text-[#102130]';

                  return (
                    <motion.article
                      key={project.slug}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 32 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.55,
                        delay: prefersReducedMotion ? 0 : index * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`${
                        prefersReducedMotion ? '' : tiltClass
                      } transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5`}
                    >
                      <div className="group flex h-full flex-col rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-4 shadow-[6px_6px_0px_#102130] transition-shadow duration-300 hover:shadow-[9px_9px_0px_#6699C0] sm:p-5 print-break-avoid">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#39556C]">
                            {project.category} · {project.year}
                          </span>
                          <span
                            className={`inline-flex shrink-0 rotate-2 items-center rounded-full border-2 border-[#102130] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${stampBg}`}
                          >
                            BUILD 0{index + 1}
                          </span>
                        </div>

                        <Link
                          href={`/projects/${project.slug}`}
                          className="block overflow-hidden rounded-xl border-2 border-[#102130]"
                        >
                          <ProjectCoverVisual
                            project={project}
                            priority={index === 0}
                          />
                        </Link>

                        <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            {project.badge && (
                              <span className="inline-flex rounded-full border border-[#102130]/25 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#2E5778]">
                                {project.badge}
                              </span>
                            )}

                            <Link href={`/projects/${project.slug}`}>
                              <h3 className="text-lg font-bold tracking-tight text-[#102130] transition-colors group-hover:text-[#3D6D93]">
                                {project.title}
                              </h3>
                            </Link>

                            <p className="text-sm leading-relaxed text-[#39556C]">
                              {project.summary}
                            </p>

                            <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-[#39556C]">
                              {project.description.map((line) => (
                                <li key={line}>— {line}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-3.5 border-t-2 border-dashed border-[#102130]/20 pt-3.5">
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-full border border-[#102130]/25 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#102130] shadow-[2px_2px_0px_rgba(16,33,48,0.1)]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <Link
                              href={`/projects/${project.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#102130] bg-white px-3.5 py-1.5 font-mono text-xs font-bold text-[#102130] shadow-[2px_2px_0px_#102130] transition-all hover:bg-[#6699C0] hover:text-white"
                            >
                              <span>Read Case Study</span>
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 03 / TECHNICAL SKILLS */}
          <section
            id="skills"
            className="scroll-mt-20 border-b border-[var(--border)] py-20 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#3D6D93]">
                  03 / Capabilities
                </p>
                <h2 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
                  Technical Skills
                </h2>
              </motion.div>

              <SkillPosterGrid skillGroups={skillGroups} />
            </div>
          </section>

          {/* 04 / ACHIEVEMENTS & CERTIFICATIONS WITH REAL UPLOADED BADGES */}
          <section
            id="achievements"
            className="scroll-mt-20 border-b border-[var(--border)] py-20 sm:py-24"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#3D6D93]">
                  04 / Milestones &amp; Credentials
                </p>
                <h2 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
                  Achievements &amp; Certifications
                </h2>
              </motion.div>

              <div className="space-y-12">
                {/* Achievements Poster Row */}
                <div className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] sm:p-7 print-break-avoid">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#102130] bg-[#102130] text-[#FFD43B]">
                        <Award className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#39556C]">
                          HONORS &amp; LEADERSHIP
                        </p>
                        <h3 className="text-xl font-bold text-[#102130]">
                          Achievements
                        </h3>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 rotate-2 items-center rounded-full border-2 border-[#102130] bg-[#DDD6FE] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#102130]">
                      03 AWARDS
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {achievements.map((item) => (
                      <div
                        key={item.title}
                        className="flex flex-col justify-between rounded-xl border-2 border-[#102130]/20 bg-white p-4 shadow-[3px_3px_0px_rgba(16,33,48,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#102130] hover:shadow-[4px_4px_0px_#6699C0]"
                      >
                        <div className="space-y-2">
                          <span className="inline-flex rounded-full border border-[#102130]/25 bg-[#FDE68A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#102130]">
                            {item.tag}
                          </span>
                          <h4 className="text-sm font-bold text-[#102130]">
                            {item.title}
                          </h4>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#39556C]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dedicated Spacious Stage for the Royal Leather Credential Book */}
                <CertificationBook
                  certifications={certifications}
                  recipientName={profile.name}
                />
              </div>
            </div>
          </section>

          {/* 05 / REPLAY & CONTACT */}
          <div id="finale" className="scroll-mt-20">
            <div className="mx-auto flex max-w-6xl justify-center px-4 pt-14 sm:px-6 lg:px-8">
              <Magnetic>
                <button
                  type="button"
                  onClick={scrollToTop}
                  data-cursor="REPLAY"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--fg-muted)] transition-colors hover:border-[#6699C0] hover:text-[var(--fg)]"
                >
                  <ArrowUp className="h-3.5 w-3.5 text-[#3D6D93]" />
                  <span>Replay Animation</span>
                </button>
              </Magnetic>
            </div>
            <ContactSection profile={profile} />
          </div>
        </div>
      </div>
    </>
  );
}
