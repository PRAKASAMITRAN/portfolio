'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { PortfolioAdminStudio } from '@/components/PortfolioAdminStudio';

interface SecretAdminModalProps {
  open: boolean;
  onClose: () => void;
}

export function SecretAdminModal({ open, onClose }: SecretAdminModalProps) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [authState, setAuthState] = useState<{
    authenticated: boolean;
    data: Parameters<typeof PortfolioAdminStudio>[0]['initialData'];
  }>({ authenticated: false, data: null });

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/portfolio-admin/login', {
          cache: 'no-store',
        });
        const { authenticated } = (await res.json()) as {
          authenticated?: boolean;
        };
        if (authenticated) {
          const pRes = await fetch('/api/portfolio', { cache: 'no-store' });
          const pData = await pRes.json();
          if (active) {
            setAuthState({ authenticated: true, data: pData });
            setChecked(true);
          }
        } else if (active) {
          setAuthState({ authenticated: false, data: null });
          setChecked(true);
        }
      } catch {
        if (active) setChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.refresh();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open, router]);

  if (!open || typeof document === 'undefined') return null;

  const handleClose = () => {
    router.refresh();
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Private Studio Overlay"
      className="no-print fixed inset-0 z-[100] overflow-y-auto bg-[#102130]/75 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close private studio"
        className="fixed top-4 right-4 z-[110] inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#102130] bg-[#FFD43B] text-[#102130] shadow-[3px_3px_0px_#102130] transition-transform hover:scale-105"
      >
        <X className="h-5 w-5" />
      </button>

      {checked ? (
        <PortfolioAdminStudio
          key={authState.authenticated ? 'authed' : 'guest'}
          initialAuthenticated={authState.authenticated}
          initialData={authState.data}
        />
      ) : (
        <div className="flex min-h-screen items-center justify-center">
          <div className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] px-6 py-4 font-mono text-xs font-bold text-[#102130] shadow-[5px_5px_0px_#102130]">
            Opening...
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
