import { Suspense } from 'react';
import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { readPortfolioData } from '@/lib/portfolio-store';
import { PortfolioAdminStudio } from '@/components/PortfolioAdminStudio';

export const metadata: Metadata = {
  title: 'Private Studio — Prakasa Mitran U',
  robots: {
    index: false,
    follow: false,
  },
};

async function LiveAdminStudio() {
  const authenticated = await isAdminAuthenticated();
  const initialData = authenticated ? await readPortfolioData() : null;

  return (
    <PortfolioAdminStudio
      initialAuthenticated={authenticated}
      initialData={initialData}
    />
  );
}

export default function SecretAdminStudioPage() {
  return (
    <Suspense fallback={null}>
      <LiveAdminStudio />
    </Suspense>
  );
}
