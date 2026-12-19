import { Suspense } from 'react';
import { connection } from 'next/server';
import { Navbar } from '@/components/Navbar';
import { StorytellingPortfolio } from '@/components/StorytellingPortfolio';
import { readPortfolioData } from '@/lib/portfolio-store';
import { defaultPortfolioData } from '@/lib/portfolio-types';

async function LivePortfolioContent() {
  await connection();
  const data = await readPortfolioData();

  return (
    <>
      {/* Print-only header block for crisp Resume PDF output */}
      <div className="hidden print:block border-b border-neutral-300 pb-4 mb-6 px-4 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold text-neutral-900">
            {data.profile.name}
          </h1>
          <span className="font-mono text-xs text-neutral-600">
            {data.profile.location}
          </span>
        </div>
        <p className="mt-1 text-xs text-neutral-700">
          {data.profile.email} · {data.profile.phone} · {data.profile.linkedin}{' '}
          · {data.profile.github}
        </p>
      </div>

      <main className="flex-1">
        <StorytellingPortfolio data={data} />
      </main>
    </>
  );
}

export default function PortfolioHomePage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1">
            <StorytellingPortfolio data={defaultPortfolioData} />
          </main>
        }
      >
        <LivePortfolioContent />
      </Suspense>
    </div>
  );
}
