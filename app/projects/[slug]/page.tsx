import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Navbar } from '@/components/Navbar';
import { ContactSection } from '@/components/ContactSection';
import { CaseStudyView } from '@/components/CaseStudyView';
import { getProjectBySlug, projects } from '@/data/projects';
import { readPortfolioData } from '@/lib/portfolio-store';

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Case Study — Prakasa Mitran U',
    };
  }

  return {
    title: `${project.title} — Prakasa Mitran U`,
    description: project.summary,
  };
}

async function LiveCaseStudyContent({ slug }: { slug: string }) {
  await connection();
  const data = await readPortfolioData();
  const currentIndex = data.projects.findIndex((p) => p.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const project = data.projects[currentIndex];
  const prevProject =
    data.projects[(currentIndex - 1 + data.projects.length) % data.projects.length];
  const nextProject = data.projects[(currentIndex + 1) % data.projects.length];

  return (
    <>
      <CaseStudyView
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
      />
      <ContactSection profile={data.profile} />
    </>
  );
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={null}>
        <LiveCaseStudyContent slug={slug} />
      </Suspense>
    </div>
  );
}
