'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [isPressed, setIsPressed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isTextField, setIsTextField] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const tagX = useSpring(mouseX, { stiffness: 360, damping: 28, mass: 0.35 });
  const tagY = useSpring(mouseY, { stiffness: 360, damping: 28, mass: 0.35 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    const root = document.documentElement;
    root.classList.add('poster-cursor-enabled');

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const textInput = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      setIsTextField(textInput);
      if (textInput) {
        root.classList.remove('poster-cursor-enabled');
      } else {
        root.classList.add('poster-cursor-enabled');
      }

      const cursorNode = target?.closest<HTMLElement>('[data-cursor]');
      const interactiveNode = target?.closest<HTMLElement>(
        'a, button, [role="button"], label, [data-cursor]'
      );
      setLabel(cursorNode?.dataset.cursor ?? '');
      setIsInteractive(Boolean(interactiveNode));
    };

    const handleLeave = () => {
      setVisible(false);
      root.classList.remove('poster-cursor-enabled');
    };
    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      root.classList.remove('poster-cursor-enabled');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY, prefersReducedMotion]);

  if (prefersReducedMotion || !visible || isTextField) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[200] overflow-hidden"
    >
      {/* Trailing Poster Ink Stamp Halo */}
      <motion.div
        style={{ x: tagX, y: tagY }}
        animate={{
          scale: isPressed ? 0.8 : isInteractive ? 1.15 : 1,
          rotate: isInteractive ? 12 : 0,
        }}
        transition={{ duration: 0.18 }}
        className="fixed top-0 left-0 ml-4 mt-4"
      >
        {label || isInteractive ? (
          <div className="whitespace-nowrap rounded-md border-2 border-[#102130] bg-[#FFD43B] px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#102130] shadow-[2px_2px_0px_#102130]">
            {label || 'OPEN ↗'}
          </div>
        ) : (
          <div className="h-3 w-3 rounded-full border-2 border-[#102130]/75 bg-[#6699C0]/35" />
        )}
      </motion.div>

      {/* Primary Poster Nib / Comic-Ink Pointer Icon */}
      <motion.div
        style={{ x: mouseX, y: mouseY }}
        animate={{
          scale: isPressed ? 0.84 : isInteractive ? 1.12 : 1,
          rotate: isInteractive ? -8 : 0,
        }}
        transition={{ duration: 0.14 }}
        className="fixed top-0 left-0 -ml-1 -mt-1 origin-top-left drop-shadow-[2px_2px_0px_#102130]"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Poster Pointer Body */}
          <path
            d="M3 2.5L23.5 11.2L14.8 14.3L11.7 23L3 2.5Z"
            fill={isInteractive ? '#FFD43B' : '#EEF5F9'}
            stroke="#102130"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner Poster Accent Facet */}
          <path
            d="M7.2 6.8L17.4 11.3L12.6 13L10.9 17.8L7.2 6.8Z"
            fill="#6699C0"
          />
          {/* Sparkle Star on Interactive Hover */}
          {isInteractive && (
            <path
              d="M22.5 2L23.4 4.1L25.5 5L23.4 5.9L22.5 8L21.6 5.9L19.5 5L21.6 4.1L22.5 2Z"
              fill="#FFD43B"
              stroke="#102130"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}
