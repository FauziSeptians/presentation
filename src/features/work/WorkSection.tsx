import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { HorizontalWorkTrack } from '@/components/motion/HorizontalWorkTrack';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioProject } from '@/lib/queries/portfolio';

export function WorkSection({
  projects,
  locale,
}: {
  projects: PortfolioProject[];
  locale: Locale;
}) {
  const t = dictionary[locale].work;

  return (
    <section
      id="work"
      className="border-t border-[var(--border)] py-20 md:py-36"
      aria-labelledby="work-heading"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-widest text-[var(--accent)] uppercase">
              {t.eyebrow}
            </p>
            <SplitHeading
              text={t.title}
              className="max-w-xl text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl"
            />
          </div>

          <Link
            href={`/${locale}/work`}
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
          >
            <span>{t.viewAll}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <HorizontalWorkTrack className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:flex lg:w-max lg:gap-8">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] lg:w-[440px] lg:shrink-0"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg)]">
                {project.coverUrl && (
                  <Image
                    src={project.coverUrl}
                    alt={project.coverAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="line-clamp-1 text-sm text-[var(--muted)]">{project.summary}</p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 3).map((tag) => (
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
                        {t.liveDemo}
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
                        {t.sourceCode}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </HorizontalWorkTrack>
      </div>
    </section>
  );
}
