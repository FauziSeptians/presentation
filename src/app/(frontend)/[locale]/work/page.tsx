import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { dictionary, isValidLocale } from '@/lib/i18n';
import { getProfile, getProjects } from '@/lib/queries/portfolio';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = dictionary[locale].pages;
  return {
    title: t.allWorkTitle,
    description: t.allWorkSubtitle,
  };
}

export default async function WorkArchivePage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const [profile, projects] = await Promise.all([
    getProfile(locale),
    getProjects(locale, false),
  ]);

  const t = dictionary[locale];

  return (
    <>
      <Navbar name={profile.name} locale={locale} />
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <Link
          href={`/${locale}`}
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.pages.backHome}</span>
        </Link>

        <div className="mb-12 space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            {t.pages.allWorkTitle}
          </h1>
          <p className="max-w-2xl text-base text-[var(--muted)]">{t.pages.allWorkSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg)]">
                {project.coverUrl && (
                  <Image
                    src={project.coverUrl}
                    alt={project.coverAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-[var(--text)]">{project.title}</h2>
                  <p className="text-sm text-[var(--muted)]">{project.summary}</p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 text-xs font-medium">
                    {project.webUrl && (
                      <a
                        href={project.webUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {t.work.liveDemo}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[var(--muted)] hover:text-[var(--text)]"
                      >
                        {t.work.sourceCode}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
