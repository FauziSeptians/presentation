'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/queries/portfolio';

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const targetLocale: Locale = locale === 'en' ? 'id' : 'en';
  const targetHref = pathname.replace(/^\/(en|id)(?=\/|$)/, `/${targetLocale}`);

  return (
    <Link
      href={targetHref === pathname ? `/${targetLocale}` : targetHref}
      aria-label={`Switch language to ${targetLocale.toUpperCase()}`}
      className="inline-flex h-9 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium tracking-wide text-[var(--text)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      {targetLocale.toUpperCase()}
    </Link>
  );
}
