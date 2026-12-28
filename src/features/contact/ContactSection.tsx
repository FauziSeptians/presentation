import { ArrowUpRight } from 'lucide-react';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { CopyEmail } from '@/components/ui-controls/CopyEmail';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioContact } from '@/lib/queries/portfolio';

export function ContactSection({
  contact,
  name,
  locale,
}: {
  contact: PortfolioContact;
  name: string;
  locale: Locale;
}) {
  const t = dictionary[locale].contact;

  const socials = [
    { label: 'GitHub', href: contact.github },
    { label: 'LinkedIn', href: contact.linkedin },
    { label: 'Instagram', href: contact.instagram },
  ].filter((item) => Boolean(item.href));

  return (
    <footer
      id="contact"
      className="border-t border-[var(--border)] py-20 md:py-36"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="space-y-6">
          <p className="text-xs font-medium tracking-widest text-[var(--accent)] uppercase">
            {t.eyebrow}
          </p>

          <SplitHeading
            text={contact.headline}
            className="max-w-2xl text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl"
          />

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href={`mailto:${contact.email}`}
              className="text-xl font-semibold tracking-tight text-[var(--text)] underline decoration-[var(--border)] underline-offset-8 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] sm:text-2xl"
            >
              {contact.email}
            </a>
            <CopyEmail
              email={contact.email}
              copyLabel={t.copyEmail}
              copiedLabel={t.copied}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[var(--border)] pt-8 text-sm text-[var(--muted)]">
            <div className="flex flex-wrap items-center gap-6">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--text)]"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>

            <p>© {new Date().getFullYear()} {name}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
