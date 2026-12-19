'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react';
import {
  defaultPortfolioData,
  type PortfolioProfile,
} from '@/lib/portfolio-types';
import { Magnetic } from '@/components/MagneticButton';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function ContactSection({
  profile = defaultPortfolioData.profile,
}: {
  profile?: PortfolioProfile;
}) {
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="relative z-10 scroll-mt-20 pt-16 pb-28 sm:pt-20 sm:pb-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-7 shadow-[6px_6px_0px_#102130] transition-shadow duration-300 hover:shadow-[9px_9px_0px_#6699C0] sm:p-10"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                  05 / Contact &amp; Profiles
                </p>
                <span className="inline-flex rotate-2 items-center rounded-full border-2 border-[#102130] bg-[#FFD43B] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#102130]">
                  SIVAGANGA, TN
                </span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102130] sm:text-4xl">
                Connect with {profile.name}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#39556C] sm:text-base">
                Reach out via email, phone, GitHub, or LinkedIn.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    data-cursor="COPY EMAIL"
                    className="inline-flex items-center gap-2.5 rounded-xl border-2 border-[#102130] bg-[#6699C0] px-5 py-3 font-mono text-xs font-bold text-white shadow-[4px_4px_0px_#102130] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#102130] sm:text-sm"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{profile.email}</span>
                    {copied ? (
                      <Check className="h-4 w-4" aria-label="Copied" />
                    ) : (
                      <Copy className="h-4 w-4" aria-label="Copy email" />
                    )}
                  </button>
                </Magnetic>

                <span
                  role="status"
                  aria-live="polite"
                  className="font-mono text-xs text-[var(--accent-ink)]"
                >
                  {copied ? 'Copied to clipboard' : ''}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <a
                href={`tel:${profile.phone}`}
                data-cursor="CALL"
                className="flex items-center justify-between rounded-xl border-2 border-[#102130]/25 bg-white px-4 py-3 text-sm font-semibold text-[#102130] shadow-[3px_3px_0px_rgba(16,33,48,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#102130] hover:shadow-[4px_4px_0px_#6699C0]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[var(--accent-ink)]" />
                  <span className="font-mono text-xs sm:text-sm">
                    {profile.phone}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
              </a>

              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="GITHUB"
                className="flex items-center justify-between rounded-xl border-2 border-[#102130]/25 bg-white px-4 py-3 text-sm font-semibold text-[#102130] shadow-[3px_3px_0px_rgba(16,33,48,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#102130] hover:shadow-[4px_4px_0px_#6699C0]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <GitHubIcon className="h-4 w-4 text-[var(--accent-ink)]" />
                  <span className="font-mono text-xs sm:text-sm">
                    github.com/PRAKASAMITRAN
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="LINKEDIN"
                className="flex items-center justify-between rounded-xl border-2 border-[#102130]/25 bg-white px-4 py-3 text-sm font-semibold text-[#102130] shadow-[3px_3px_0px_rgba(16,33,48,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#102130] hover:shadow-[4px_4px_0px_#6699C0]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LinkedInIcon className="h-4 w-4 text-[var(--accent-ink)]" />
                  <span className="font-mono text-xs sm:text-sm">
                    LinkedIn · Prakasa Mitran
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
              </a>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-8 text-xs text-[var(--fg-subtle)] sm:flex-row sm:items-center">
          <p className="font-mono">© 2026 {profile.name}</p>
          <p className="font-mono">{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
