'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import type { Project } from '@/data/projects';

interface ProjectCoverVisualProps {
  project: Project;
  priority?: boolean;
  interactiveSlides?: boolean;
  enableScrollParallax?: boolean;
}

export function ProjectCoverVisual({
  project,
  priority = false,
  interactiveSlides = true,
  enableScrollParallax = true,
}: ProjectCoverVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.03, 1.07, 1.03]);

  useEffect(() => {
    if (!interactiveSlides || prefersReducedMotion || project.slides.length <= 1) {
      return;
    }
    const interval = window.setInterval(
      () => {
        setActiveSlide((prev) => (prev + 1) % project.slides.length);
      },
      isHovered ? 2400 : 3800
    );
    return () => window.clearInterval(interval);
  }, [interactiveSlides, isHovered, prefersReducedMotion, project.slides.length]);

  const currentSlide = project.slides[activeSlide] ?? project.slides[0];

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[#102130]"
    >
      <motion.div
        style={
          prefersReducedMotion || !enableScrollParallax
            ? undefined
            : { y: imageY, scale: imageScale }
        }
        className="absolute inset-0 h-full w-full will-change-transform"
      >
        {!imgError ? (
          <Image
            src={project.coverImage}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
            priority={priority}
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(102,153,192,0.24),transparent_55%),linear-gradient(135deg,#13283A_0%,#102130_100%)] p-6">
            <span className="font-mono text-xs uppercase tracking-widest text-[#D7E5EC]">
              {project.category}
            </span>
          </div>
        )}
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102130]/92 via-[#102130]/25 to-transparent"
      />

      {currentSlide && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-4">
          <div className="min-w-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.label}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }
                }
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-0.5"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#95C2E3]">
                  {currentSlide.label}
                </p>
                <p className="truncate text-xs text-[#D7E5EC]/90">
                  {currentSlide.caption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {project.slides.length > 1 && (
            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              {project.slides.map((slide, idx) => (
                <button
                  key={slide.label}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveSlide(idx);
                  }}
                  aria-label={`Show ${slide.label}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide
                      ? 'w-5 bg-[#6699C0]'
                      : 'w-1.5 bg-[#58758D] hover:bg-[#D7E5EC]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
