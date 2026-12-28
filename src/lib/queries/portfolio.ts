import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import config from '@payload-config';
import blogData from '@/data/blog-data.json';
import certificatesData from '@/data/certificates-data.json';
import credentialData from '@/data/credential-data.json';
import { experienceData } from '@/data/experience-data';
import portofolioData from '@/data/portofolio-data.json';

export type Locale = 'en' | 'id';

export type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverUrl: string;
  coverAlt: string;
  tags: string[];
  webUrl?: string;
  githubUrl?: string;
  featured: boolean;
};

export type PortfolioCertificate = {
  id: string;
  title: string;
  platform: string;
  url: string;
  featured: boolean;
};

export type PortfolioExperience = {
  id: string;
  company: string;
  companyShort: string;
  role: string;
  period: string;
  type: 'fulltime' | 'intern';
  highlights: string[];
};

export type PortfolioSkill = {
  id: string;
  name: string;
  category: string;
  iconUrl?: string;
  featured: boolean;
};

export type PortfolioPost = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  videoUrl: string;
  thumbnailUrl: string;
  publishedAt: string;
};

export type PortfolioProfile = {
  name: string;
  role: string;
  tagline: string;
  photoUrl: string;
  cvUrl: string;
};

export type PortfolioContact = {
  headline: string;
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
};

export type PortfolioSite = {
  seoTitle: string;
  seoDescription: string;
  ogImageUrl?: string;
  showWork: boolean;
  showExperience: boolean;
  showStack: boolean;
  showCredentials: boolean;
  showContact: boolean;
};

function resolveMediaUrl(
  media: unknown,
  fallbackUrl?: string | null
): { url: string; alt: string } {
  if (media && typeof media === 'object' && 'url' in media) {
    const m = media as { url?: string | null; alt?: string | null };
    return {
      url: m.url || fallbackUrl || '',
      alt: m.alt || '',
    };
  }
  return {
    url: fallbackUrl || '',
    alt: '',
  };
}

function getFallbackProjects(): PortfolioProject[] {
  return portofolioData.map((item, i) => ({
    id: `fallback-project-${i}`,
    title: item.title,
    slug: item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    summary:
      item.description.length > 90
        ? `${item.description.slice(0, 87).trimEnd()}...`
        : item.description,
    coverUrl: item.image,
    coverAlt: item.title,
    tags: item.tag.slice(0, 3),
    webUrl: item.url.web,
    githubUrl: item.url.github,
    featured: i < 4,
  }));
}

function getFallbackCertificates(): PortfolioCertificate[] {
  return certificatesData.map((c, i) => ({
    id: `fallback-cert-${i}`,
    title: c.title,
    platform: c.platform,
    url: c.url,
    featured: i < 5,
  }));
}

const skillIconByName: Record<string, string> = {
  JavaScript: '/icons/js.svg',
  TypeScript: '/icons/typescript.svg',
  HTML: '/icons/html5.svg',
  CSS: '/icons/css.svg',
  'Next.js': '/icons/nextjs2.svg',
  React: '/icons/react.svg',
  'React.js': '/icons/react.svg',
  'Tailwind CSS': '/icons/tailwind.svg',
  'React Query': '/icons/reactquery.svg',
  Zustand: '/icons/zustand.svg',
  Axios: '/icons/axios.svg',
  i18n: '/icons/i18n.svg',
  Vite: '/icons/vite.svg',
  Storybook: '/icons/storybook.svg',
  PostgreSQL: '/icons/postgres.svg',
  SQL: '/icons/sql.svg',
  Redis: '/icons/redis.svg',
  Swagger: '/icons/swagger.svg',
  Docker: '/icons/docker.svg',
  Nginx: '/icons/nginx.svg',
  'GitHub Actions': '/icons/github-actions.svg',
  Git: '/icons/git.svg',
  GitHub: '/icons/github.svg',
  GitLab: '/icons/gitlab.svg',
  Vitest: '/icons/vitest.svg',
  ESLint: '/icons/eslint.svg',
  Prettier: '/icons/prettier.svg',
  Husky: '/icons/husky.svg',
  Postman: '/icons/postman.svg',
  SonarQube: '/icons/sonarqube.svg',
  Sentry: '/icons/sentry.svg',
  Markdown: '/icons/markdown.svg',
  'VS Code': '/icons/vscode.svg',
};

function getFallbackSkills(): PortfolioSkill[] {
  return Object.entries(skillIconByName)
    .filter(([name]) => name !== 'React')
    .map(([name, iconUrl], i) => ({
      id: `skill-${i + 1}`,
      name,
      category: 'tools',
      iconUrl,
      featured: true,
    }));
}

function getFallbackPosts(locale: Locale): PortfolioPost[] {
  return blogData.map((b, i) => ({
    id: `fallback-post-${i}`,
    title: locale === 'id' ? `Berbagi Teknikal #${i + 1}` : `Engineering Talk #${i + 1}`,
    slug: `video-${i + 1}`,
    summary:
      locale === 'id'
        ? 'Cuplikan pembahasan teknis dan showcase rekayasa perangkat lunak.'
        : 'Short technical walkthrough and engineering showcase.',
    videoUrl: b.videoSrc,
    thumbnailUrl: b.thumbnailSrc,
    publishedAt: new Date(2025, 0, i + 1).toISOString(),
  }));
}

export const getProjects = (locale: Locale, featuredOnly = false) =>
  unstable_cache(
    async (): Promise<PortfolioProject[]> => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: 'projects',
          locale,
          overrideAccess: false,
          sort: 'order',
          limit: featuredOnly ? 4 : 50,
          where: featuredOnly ? { featured: { equals: true } } : undefined,
        });
        if (result.docs.length === 0) {
          const fallback = getFallbackProjects();
          return featuredOnly ? fallback.filter((p) => p.featured).slice(0, 4) : fallback;
        }
        return result.docs.map((doc) => {
          const { url, alt } = resolveMediaUrl(doc.cover, doc.externalCoverUrl);
          return {
            id: String(doc.id),
            title: doc.title,
            slug: doc.slug,
            summary: doc.summary,
            coverUrl: url,
            coverAlt: alt || doc.title,
            tags: Array.isArray(doc.tags)
              ? doc.tags.map((t: { name?: string }) => t.name || '').filter(Boolean).slice(0, 3)
              : [],
            webUrl: doc.webUrl || undefined,
            githubUrl: doc.githubUrl || undefined,
            featured: Boolean(doc.featured),
          };
        });
      } catch {
        const fallback = getFallbackProjects();
        return featuredOnly ? fallback.filter((p) => p.featured).slice(0, 4) : fallback;
      }
    },
    ['projects', locale, String(featuredOnly)],
    { tags: ['projects'] }
  )();

export const getCertificates = (locale: Locale, featuredOnly = false) =>
  unstable_cache(
    async (): Promise<PortfolioCertificate[]> => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: 'certificates',
          locale,
          overrideAccess: false,
          sort: 'order',
          limit: featuredOnly ? 5 : 50,
          where: featuredOnly ? { featured: { equals: true } } : undefined,
        });
        if (result.docs.length === 0) {
          const fallback = getFallbackCertificates();
          return featuredOnly ? fallback.filter((c) => c.featured).slice(0, 5) : fallback;
        }
        return result.docs.map((doc) => ({
          id: String(doc.id),
          title: doc.title,
          platform: doc.platform,
          url: doc.url,
          featured: Boolean(doc.featured),
        }));
      } catch {
        const fallback = getFallbackCertificates();
        return featuredOnly ? fallback.filter((c) => c.featured).slice(0, 5) : fallback;
      }
    },
    ['certificates', locale, String(featuredOnly)],
    { tags: ['certificates'] }
  )();

function getFallbackExperiences(): PortfolioExperience[] {
  return [...experienceData].reverse().map((exp, i) => ({
    id: `fallback-exp-${i}`,
    company: exp.company,
    companyShort: exp.companyShort,
    role: exp.role,
    period: exp.period,
    type: exp.type,
    highlights: exp.descriptions.slice(0, 4),
  }));
}

export const getExperiences = (locale: Locale) =>
  unstable_cache(
    async (): Promise<PortfolioExperience[]> => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: 'experiences',
          locale,
          overrideAccess: false,
          sort: 'order',
          limit: 20,
        });
        if (result.docs.length === 0) return getFallbackExperiences();
        return result.docs.map((doc) => ({
          id: String(doc.id),
          company: doc.company,
          companyShort: doc.companyShort,
          role: doc.role,
          period: doc.period,
          type: doc.type as 'fulltime' | 'intern',
          highlights: Array.isArray(doc.highlights)
            ? doc.highlights.map((h: { text?: string }) => h.text || '').filter(Boolean)
            : [],
        }));
      } catch {
        return getFallbackExperiences();
      }
    },
    ['experiences', locale],
    { tags: ['experiences'] }
  )();

export const getSkills = () =>
  unstable_cache(
    async (): Promise<PortfolioSkill[]> => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: 'skills',
          overrideAccess: false,
          sort: 'order',
          limit: 50,
          where: { featured: { equals: true } },
        });
        if (result.docs.length === 0) return getFallbackSkills();
        return result.docs.map((doc) => {
          const { url } = resolveMediaUrl(
            doc.logo,
            doc.iconUrl || skillIconByName[doc.name]
          );
          return {
            id: String(doc.id),
            name: doc.name,
            category: doc.category,
            iconUrl: url || undefined,
            featured: Boolean(doc.featured),
          };
        });
      } catch {
        return getFallbackSkills();
      }
    },
    ['skills'],
    { tags: ['skills'] }
  )();

export const getPosts = (locale: Locale) =>
  unstable_cache(
    async (): Promise<PortfolioPost[]> => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: 'posts',
          locale,
          overrideAccess: false,
          sort: '-publishedAt',
          limit: 20,
        });
        if (result.docs.length === 0) return getFallbackPosts(locale);
        return result.docs.map((doc) => {
          const { url } = resolveMediaUrl(doc.thumbnail, doc.externalThumbnailUrl);
          return {
            id: String(doc.id),
            title: doc.title,
            slug: doc.slug,
            summary: doc.summary || '',
            videoUrl: doc.videoUrl,
            thumbnailUrl: url,
            publishedAt: doc.publishedAt,
          };
        });
      } catch {
        return getFallbackPosts(locale);
      }
    },
    ['posts', locale],
    { tags: ['posts'] }
  )();

export const getProfile = (locale: Locale) =>
  unstable_cache(
    async (): Promise<PortfolioProfile> => {
      const fallback: PortfolioProfile = {
        name: 'Muhammad Fauzi',
        role: 'Software Developer',
        tagline:
          locale === 'id'
            ? 'Membangun aplikasi web cepat berbasis server dengan arsitektur rapi.'
            : 'Building fast, server-first web products with clean architecture.',
        photoUrl: 'https://assets.fauziseptians.com/portofolio/images-porto.webp',
        cvUrl: '/files/cv_new.pdf',
      };
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({
          slug: 'profile',
          locale,
          overrideAccess: false,
        });
        const { url: photoUrl } = resolveMediaUrl(doc.photo, doc.externalPhotoUrl);
        const { url: cvFileUrl } = resolveMediaUrl(doc.cvFile, doc.cvUrl);
        return {
          name: doc.name || fallback.name,
          role: doc.role || fallback.role,
          tagline: doc.tagline || fallback.tagline,
          photoUrl: photoUrl || fallback.photoUrl,
          cvUrl: cvFileUrl || fallback.cvUrl,
        };
      } catch {
        return fallback;
      }
    },
    ['profile', locale],
    { tags: ['profile'] }
  )();

export const getContact = (locale: Locale) =>
  unstable_cache(
    async (): Promise<PortfolioContact> => {
      const fallback: PortfolioContact = {
        headline:
          locale === 'id'
            ? 'Mari bangun produk yang andal bersama.'
            : 'Let’s build something reliable together.',
        email: credentialData.email,
        github: credentialData.github,
        linkedin: credentialData.linkedin,
        instagram: `https://www.instagram.com/${credentialData.instagram.replace(/^@/, '')}/`,
      };
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({
          slug: 'contact',
          locale,
          overrideAccess: false,
        });
        return {
          headline: doc.headline || fallback.headline,
          email: doc.email || fallback.email,
          github: doc.github || fallback.github,
          linkedin: doc.linkedin || fallback.linkedin,
          instagram: doc.instagram || fallback.instagram,
        };
      } catch {
        return fallback;
      }
    },
    ['contact', locale],
    { tags: ['contact'] }
  )();

export const getSite = (locale: Locale) =>
  unstable_cache(
    async (): Promise<PortfolioSite> => {
      const fallback: PortfolioSite = {
        seoTitle: 'Fauzi Septians — Software Developer',
        seoDescription:
          locale === 'id'
            ? 'Software developer yang membangun aplikasi web cepat, aksesibel, dan berbasis server.'
            : 'Full-stack & frontend software developer crafting fast, accessible, server-first web applications.',
        showWork: true,
        showExperience: true,
        showStack: true,
        showCredentials: true,
        showContact: true,
      };
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({
          slug: 'site',
          locale,
          overrideAccess: false,
        });
        const { url: ogImageUrl } = resolveMediaUrl(doc.ogImage);
        return {
          seoTitle: doc.seoTitle || fallback.seoTitle,
          seoDescription: doc.seoDescription || fallback.seoDescription,
          ogImageUrl: ogImageUrl || undefined,
          showWork: doc.showWork ?? true,
          showExperience: doc.showExperience ?? true,
          showStack: doc.showStack ?? true,
          showCredentials: doc.showCredentials ?? true,
          showContact: doc.showContact ?? true,
        };
      } catch {
        return fallback;
      }
    },
    ['site', locale],
    { tags: ['site'] }
  )();
