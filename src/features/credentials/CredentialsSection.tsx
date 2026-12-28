import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioCertificate } from '@/lib/queries/portfolio';

export function CredentialsSection({
  certificates,
  locale,
}: {
  certificates: PortfolioCertificate[];
  locale: Locale;
}) {
  const t = dictionary[locale].credentials;

  return (
    <section
      id="credentials"
      className="border-t border-[var(--border)] py-20 md:py-36"
      aria-labelledby="credentials-heading"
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
          <Reveal stagger={0.05} className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {certificates.map((cert) => (
              <a
                key={cert.id}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-lg px-2 py-4 transition-all duration-200 hover:bg-[var(--surface)] hover:px-3 hover:text-[var(--accent)]"
              >
                <div className="min-w-0 transition-transform duration-200 group-hover:translate-x-1">
                  <p className="truncate text-base font-medium text-[var(--text)] group-hover:text-[var(--accent)]">
                    {cert.title}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{cert.platform}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--muted)] group-hover:text-[var(--accent)]">
                  {t.verify}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
