import { Reveal } from '@/components/motion/Reveal';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioSkill } from '@/lib/queries/portfolio';

export function StackSection({
  skills,
  locale,
}: {
  skills: PortfolioSkill[];
  locale: Locale;
}) {
  const t = dictionary[locale].stack;

  return (
    <section
      id="stack"
      className="border-t border-[var(--border)] py-20 md:py-36"
      aria-labelledby="stack-heading"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-5">
          <p className="text-xs font-medium tracking-widest text-[var(--accent)] uppercase">
            {t.eyebrow}
          </p>
          <SplitHeading
            text={t.title}
            className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl"
          />
        </div>

        <div className="md:col-span-7">
          <Reveal stagger={0.05} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-sm font-medium text-[var(--text)]"
              >
                <span>{skill.name}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
