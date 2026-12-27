import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { dictionary, isValidLocale } from '@/lib/i18n';
import { getPosts, getProfile } from '@/lib/queries/portfolio';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = dictionary[locale].pages;
  return {
    title: t.writingTitle,
    description: t.writingSubtitle,
  };
}

export default async function WritingPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const [profile, posts] = await Promise.all([getProfile(locale), getPosts(locale)]);
  const t = dictionary[locale];

  return (
    <>
      <Navbar name={profile.name} locale={locale} />
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <Link
          href={`/${locale}`}
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.pages.backHome}</span>
        </Link>

        <div className="mb-12 space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            {t.pages.writingTitle}
          </h1>
          <p className="max-w-2xl text-base text-[var(--muted)]">{t.pages.writingSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <a
              key={post.id}
              href={post.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg)]">
                {post.thumbnailUrl && (
                  <Image
                    src={post.thumbnailUrl}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {post.title}
                  </h2>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)]" />
                </div>
                {post.summary && <p className="text-sm text-[var(--muted)]">{post.summary}</p>}
              </div>
            </a>
          ))}
        </div>
      </main>
    </>
  );
}
