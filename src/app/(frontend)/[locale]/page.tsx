import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PortfolioIntroScroll } from '@/components/motion/PortfolioIntroScroll';
import { JsonLd } from '@/components/seo/JsonLd';
import { ContactSection } from '@/features/contact/ContactSection';
import { CredentialsSection } from '@/features/credentials/CredentialsSection';
import { ExperienceSection } from '@/features/experience/ExperienceSection';
import { HeroSection } from '@/features/hero/HeroSection';
import { StackSection } from '@/features/stack/StackSection';
import { WorkSection } from '@/features/work/WorkSection';
import { isValidLocale } from '@/lib/i18n';
import {
  getCertificates,
  getContact,
  getExperiences,
  getProfile,
  getProjects,
  getSite,
  getSkills,
} from '@/lib/queries/portfolio';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};

  const site = await getSite(locale);
  return {
    title: site.seoTitle,
    description: site.seoDescription,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: '/en',
        id: '/id',
      },
    },
    openGraph: {
      title: site.seoTitle,
      description: site.seoDescription,
      type: 'website',
      locale: locale === 'id' ? 'id_ID' : 'en_US',
      images: site.ogImageUrl ? [{ url: site.ogImageUrl }] : undefined,
    },
  };
}

export default async function LocaleHomePage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const [profile, experiences, projects, skills, certificates, contact, site] = await Promise.all([
    getProfile(locale),
    getExperiences(locale),
    getProjects(locale, true),
    getSkills(),
    getCertificates(locale, true),
    getContact(locale),
    getSite(locale),
  ]);

  return (
    <>
      <JsonLd profile={profile} contact={contact} />
      <Navbar name={profile.name} locale={locale} />
      <main>
        <PortfolioIntroScroll
          scrollLabel={locale === 'id' ? 'Gulir untuk masuk' : 'Scroll to explore'}
        >
          <HeroSection profile={profile} locale={locale} />
        </PortfolioIntroScroll>
        {site.showExperience && (
          <ExperienceSection experiences={experiences} locale={locale} />
        )}
        {site.showWork && <WorkSection projects={projects} locale={locale} />}
        {site.showStack && <StackSection skills={skills} locale={locale} />}
        {site.showCredentials && (
          <CredentialsSection certificates={certificates} locale={locale} />
        )}
        {site.showContact && (
          <ContactSection contact={contact} name={profile.name} locale={locale} />
        )}
      </main>
    </>
  );
}
