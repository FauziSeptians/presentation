import Image from 'next/image';
import { HoverCard } from '@/components/motion/HoverCard';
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
        <div className="space-y-3 md:col-span-4">
          <p className="text-xs font-medium tracking-widest text-[var(--accent)] uppercase">
            {t.eyebrow}
          </p>
          <SplitHeading
            text={t.title}
            className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl"
          />
        </div>

        <div className="md:col-span-8">
          <Reveal stagger={0.025} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {skills.map((skill) => (
              <HoverCard
                key={skill.id}
                className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--accent)]"
              >
                <div className="relative z-10 flex items-center gap-3 px-3.5 py-3 text-sm font-medium text-[var(--text)]">
                  {skill.iconUrl && (
                    <Image
                      src={skill.iconUrl}
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="h-5 w-5 shrink-0 object-contain transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6"
                    />
                  )}
                  <span className="truncate">{skill.name}</span>
                </div>
              </HoverCard>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
