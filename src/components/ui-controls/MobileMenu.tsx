'use client';

import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import type { Locale } from '@/lib/queries/portfolio';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

export function MobileMenu({
  locale,
  workLabel,
  contactLabel,
  toggleThemeLabel,
  openLabel,
  closeLabel,
}: {
  locale: Locale;
  workLabel: string;
  contactLabel: string;
  toggleThemeLabel: string;
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-2 md:hidden">
      <LanguageSwitcher locale={locale} />
      <ThemeToggle label={toggleThemeLabel} />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? closeLabel : openLabel}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-16 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 px-6 py-6 backdrop-blur-md"
          >
            <nav className="flex flex-col gap-4 text-lg font-medium">
              <Link
                href={`/${locale}/#work`}
                onClick={() => setOpen(false)}
                className="py-1 text-[var(--text)] hover:text-[var(--accent)]"
              >
                {workLabel}
              </Link>
              <Link
                href={`/${locale}/#contact`}
                onClick={() => setOpen(false)}
                className="py-1 text-[var(--text)] hover:text-[var(--accent)]"
              >
                {contactLabel}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
