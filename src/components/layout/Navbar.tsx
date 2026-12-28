import Link from 'next/link';
import { dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/queries/portfolio';
import { LanguageSwitcher } from '@/components/ui-controls/LanguageSwitcher';
import { MobileMenu } from '@/components/ui-controls/MobileMenu';
import { ThemeToggle } from '@/components/ui-controls/ThemeToggle';

export function Navbar({ name, locale }: { name: string; locale: Locale }) {
  const t = dictionary[locale].nav;

  return (
    <header className="sticky top-0 z-50 px-4 pt-3 sm:px-6">
      <div className="glass-surface mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-[var(--border)] px-5 shadow-lg shadow-black/5">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--text)] transition-colors hover:text-[var(--accent)]"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
          <span>{name}</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          <Link
            href={`/${locale}/#experience`}
            className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            {locale === 'id' ? 'Karir' : 'Experience'}
          </Link>
          <Link
            href={`/${locale}/#work`}
            className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            {t.work}
          </Link>
          <Link
            href={`/${locale}/#contact`}
            className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            {t.contact}
          </Link>
          <div className="flex items-center gap-2 border-l border-[var(--border)] pl-4">
            <LanguageSwitcher locale={locale} />
            <ThemeToggle label={t.toggleTheme} />
          </div>
        </nav>

        <MobileMenu
          locale={locale}
          workLabel={t.work}
          contactLabel={t.contact}
          toggleThemeLabel={t.toggleTheme}
          openLabel={t.openMenu}
          closeLabel={t.closeMenu}
        />
      </div>
    </header>
  );
}
