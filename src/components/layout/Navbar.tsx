import Link from 'next/link';
import { dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/queries/portfolio';
import { LanguageSwitcher } from '@/components/ui-controls/LanguageSwitcher';
import { MobileMenu } from '@/components/ui-controls/MobileMenu';
import { ThemeToggle } from '@/components/ui-controls/ThemeToggle';

export function Navbar({ name, locale }: { name: string; locale: Locale }) {
  const t = dictionary[locale].nav;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href={`/${locale}`}
          className="text-sm font-semibold tracking-tight text-[var(--text)] transition-colors hover:text-[var(--accent)]"
        >
          {name}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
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
          <LanguageSwitcher locale={locale} />
          <ThemeToggle label={t.toggleTheme} />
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
