'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  cursorLabel?: string;
  maxTilt?: number;
}

export function TiltCard({
  children,
  className = '',
  cursorLabel,
  maxTilt = 5,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 220, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    ry.set((px - 0.5) * maxTilt * 2);
    rx.set(-(py - 0.5) * maxTilt * 2);
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    rx.set(0);
    ry.set(0);
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: '1000px' }}>
      <motion.div
        ref={ref}
        data-cursor={cursorLabel}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-colors duration-300 ${className}`}
      >
        {!prefersReducedMotion && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(460px circle at ${spotlight.x}% ${spotlight.y}%, rgba(102, 153, 192, 0.55), transparent 62%)`,
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'exclude',
                WebkitMaskComposite: 'xor',
                padding: '1px',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(380px circle at ${spotlight.x}% ${spotlight.y}%, rgba(102, 153, 192, 0.09), transparent 60%)`,
              }}
            />
          </>
        )}
        {children}
      </motion.div>
    </div>
  );
}
