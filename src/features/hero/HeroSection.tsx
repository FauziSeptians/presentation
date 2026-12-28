import { ArrowUpRight, Download } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ParallaxLayer } from '@/components/motion/ParallaxLayer';
import { dictionary } from '@/lib/i18n';
import type { Locale, PortfolioProfile } from '@/lib/queries/portfolio';

export function HeroSection({
  profile,
  locale,
}: {
  profile: PortfolioProfile;
  locale: Locale;
}) {
  const t = dictionary[locale].hero;

  return (
    <section
      id="hero"
      className="relative overflow-hidden py-18 md:py-32"
      aria-labelledby="hero-heading"
    >
      {/* Layer 1: Accent glow */}
      <ParallaxLayer
        speed={0.08}
        className="pointer-events-none absolute -top-24 right-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent-soft)] blur-3xl"
      >
        <div className="h-full w-full" />
      </ParallaxLayer>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-12">
        {/* Layer 2: Text */}
        <ParallaxLayer speed={0.14} className="md:col-span-7">
          <div className="hero-enter space-y-6">
            <p className="glass-surface inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[var(--text)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {t.available}
            </p>

            <h1
              id="hero-heading"
              className="text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl"
            >
              {profile.name}
              <span className="mt-1 block bg-gradient-to-r from-[var(--text)] via-[var(--accent)] to-[var(--muted)] bg-clip-text text-transparent">
                {profile.role}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              {profile.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90 active:scale-95"
              >
                <Download className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                <span>{t.downloadCv}</span>
              </a>
              <Link
                href={`/${locale}/#contact`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95"
              >
                <span>{t.contactMe}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </ParallaxLayer>

        {/* Layer 3: Photo */}
        <ParallaxLayer speed={0.22} className="md:col-span-5">
          <div className="hero-enter glass-surface group relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-[var(--border)] p-2 transition-colors duration-300 hover:border-[var(--accent)]">
            <div className="relative h-full w-full overflow-hidden rounded-2xl">
              <Image
                src={profile.photoUrl}
                alt={`${profile.name} — ${profile.role}`}
                fill
                priority
                sizes="(max-width: 768px) 90vw, 384px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
