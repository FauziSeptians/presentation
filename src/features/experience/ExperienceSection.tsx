import { HoverCard } from '@/components/motion/HoverCard';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { TimelineProgress } from '@/components/motion/TimelineProgress';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioExperience } from '@/lib/queries/portfolio';

export function ExperienceSection({
  experiences,
  locale,
}: {
  experiences: PortfolioExperience[];
  locale: Locale;
}) {
  const t = dictionary[locale].experience;

  return (
    <section
      id="experience"
      className="border-t border-[var(--border)] py-20 md:py-36"
      aria-labelledby="experience-heading"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 md:grid-cols-12">
        <div className="space-y-3 md:sticky md:top-28 md:col-span-4 md:self-start">
          <p className="text-xs font-medium tracking-widest text-[var(--accent)] uppercase">
            {t.eyebrow}
          </p>
          <SplitHeading
            text={t.title}
            className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl"
          />
        </div>

        <div className="md:col-span-8">
          <TimelineProgress>
            {experiences.map((exp, index) => (
              <div key={exp.id} data-timeline-item className="relative">
                {/* Timeline milestone dot */}
                <span
                  data-timeline-dot
                  aria-hidden="true"
                  className="absolute top-6 -left-8 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg)] text-[10px] font-semibold text-[var(--accent)] ring-4 ring-[var(--accent-soft)] md:-left-10"
                >
                  {index + 1}
                </span>

                <HoverCard className="glass-surface group rounded-2xl border border-[var(--border)] transition-colors duration-300 hover:border-[var(--accent)]">
                  <article className="relative z-10 space-y-4 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold tracking-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                            {exp.role}
                          </h3>
                          <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                            {exp.companyShort}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[var(--muted)]">{exp.company}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-[var(--border)] bg-[var(--bg)]/60 px-2.5 py-0.5 text-xs text-[var(--muted)]">
                          {exp.type === 'intern' ? t.intern : t.fulltime}
                        </span>
                        <span className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs text-[var(--accent)]">
                          {exp.period}
                        </span>
                      </div>
                    </div>

                    {exp.highlights.length > 0 && (
                      <ul className="space-y-2 border-t border-[var(--border)] pt-4 text-sm leading-relaxed text-[var(--muted)]">
                        {exp.highlights.map((item, idx) => (
                          <li key={idx} className="flex gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </HoverCard>
              </div>
            ))}
          </TimelineProgress>
        </div>
      </div>
    </section>
  );
}
