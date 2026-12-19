'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';
import type { Project } from '@/data/projects';

interface CaseStudyViewProps {
  project: Project;
  prevProject: Project;
  nextProject: Project;
}

export function CaseStudyView({
  project,
  prevProject,
  nextProject,
}: CaseStudyViewProps) {
  const coverRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: coverRef,
    offset: ['start end', 'end start'],
  });

  const coverScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.12, 1.18]);
  const coverY = useTransform(scrollYProgress, [0, 1], [-12, 16]);

  useEffect(() => {
    if (prefersReducedMotion || project.slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % project.slides.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, project.slides.length]);

  const currentSlide = project.slides[activeSlide] ?? project.slides[0];

  return (
    <main className="relative z-10 flex-1 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <Link
            href="/#projects"
            data-cursor="BACK"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#102130] bg-[#EEF5F9] px-4 py-1.5 font-mono text-xs font-bold text-[#102130] shadow-[3px_3px_0px_#102130] transition-all hover:-translate-y-0.5 hover:bg-[#6699C0] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex items-center gap-2 font-mono text-xs text-[var(--fg-subtle)]">
            <span>{project.category}</span>
            <span>·</span>
            <span className="text-[var(--accent-ink)]">{project.year}</span>
          </div>
        </motion.div>

        <motion.header
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="max-w-4xl space-y-4"
        >
          {project.badge && (
            <span className="inline-block rounded-full border border-[#6699C0]/50 bg-[#6699C0]/14 px-3 py-1 font-mono text-xs font-medium text-[#2E5778]">
              {project.badge}
            </span>
          )}
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-5xl sm:leading-[1.08]">
            {project.title}
          </h1>
          <p className="text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            {project.summary}
          </p>
        </motion.header>

        <div
          ref={coverRef}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-[#102130] bg-[#102130] shadow-[8px_8px_0px_#102130]"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scale: coverScale, y: coverY }
            }
            className="relative h-full w-full will-change-transform"
          >
            {!imgError ? (
              <Image
                src={project.coverImage}
                alt={`${project.title} visual overview`}
                fill
                priority
                sizes="(max-width: 1200px) 100vw, 1152px"
                onError={() => setImgError(true)}
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(102,153,192,0.24),transparent_55%),linear-gradient(135deg,#13283A_0%,#102130_100%)]">
                <span className="font-mono text-sm uppercase tracking-widest text-[#D7E5EC]">
                  {project.category}
                </span>
              </div>
            )}
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102130]/90 via-transparent to-transparent"
          />

          {currentSlide && (
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentSlide.label}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }
                  }
                  transition={{ duration: 0.35 }}
                  className="max-w-2xl space-y-1"
                >
                  <p className="font-mono text-xs uppercase tracking-wider text-[#95C2E3]">
                    {currentSlide.label}
                  </p>
                  <p className="text-sm text-[#D7E5EC]">
                    {currentSlide.caption}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-2">
                {project.slides.map((slide, idx) => (
                  <button
                    key={slide.label}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`View ${slide.label}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeSlide
                        ? 'w-7 bg-[#6699C0]'
                        : 'w-2 bg-[#58758D] hover:bg-[#D7E5EC]'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-10">
            <motion.section
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-4"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                Overview
              </p>
              <p className="text-base leading-relaxed text-[var(--fg-muted)]">
                {project.summary}
              </p>
            </motion.section>

            <motion.section
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                  Implementation Details
                </p>
                <Layers className="h-4 w-4 text-[var(--fg-subtle)]" />
              </div>

              <ul className="space-y-4">
                {project.description.map((point, idx) => (
                  <motion.li
                    key={point}
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.45,
                      delay: prefersReducedMotion ? 0 : idx * 0.08,
                    }}
                    className="flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                  >
                    <span className="font-mono text-xs font-semibold text-[var(--accent-ink)] pt-0.5">
                      0{idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--fg)] sm:text-base">
                      {point}
                    </p>
                  </motion.li>
                ))}
              </ul>
            </motion.section>

            <motion.section
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] sm:p-8 space-y-5"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                System Breakdown Slides
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {project.slides.map((slide, idx) => {
                  const selected = idx === activeSlide;
                  return (
                    <button
                      key={slide.label}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#6699C0] bg-[#6699C0]/14'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[#6699C0]'
                      }`}
                    >
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        {slide.label}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                        {slide.caption}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5 rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130]">
            <div className="space-y-4 border-b border-[var(--border)] pb-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  Category
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--fg)]">
                  {project.category}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  Year
                </p>
                <p className="mt-1 font-mono text-sm font-medium text-[var(--fg)]">
                  {project.year}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                Tech Stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--fg)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <nav
          aria-label="Project pagination"
          className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-8 sm:grid-cols-2"
        >
          <Link
            href={`/projects/${prevProject.slug}`}
            className="group rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-5 shadow-[5px_5px_0px_#102130] transition-all hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#6699C0]"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-subtle)]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              Previous Build
            </span>
            <p className="mt-2 text-base font-semibold text-[var(--fg)] group-hover:text-[var(--accent-ink)]">
              {prevProject.title}
            </p>
          </Link>

          <Link
            href={`/projects/${nextProject.slug}`}
            className="group rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-5 text-left shadow-[5px_5px_0px_#102130] transition-all hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#6699C0] sm:text-right"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-subtle)]">
              Next Build
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <p className="mt-2 text-base font-semibold text-[var(--fg)] group-hover:text-[var(--accent-ink)]">
              {nextProject.title}
            </p>
          </Link>
        </nav>
      </div>
    </main>
  );
}
