import 'dotenv/config';
import { getPayload } from 'payload';
import config from '../payload.config';
import blogData from '../data/blog-data.json';
import certificatesData from '../data/certificates-data.json';
import credentialData from '../data/credential-data.json';
import { experienceData } from '../data/experience-data';
import portofolioData from '../data/portofolio-data.json';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function truncate90(text: string): string {
  if (text.length <= 90) return text;
  return `${text.slice(0, 87).trimEnd()}...`;
}

const projectTranslationsId: Record<string, { title: string; summary: string }> = {
  'Frontend Next JS - Boilerplate': {
    title: 'Frontend Next JS - Boilerplate',
    summary: 'Starter kit Next.js dengan Docker, CI/CD GitHub Actions, dan ESLint siap pakai.',
  },
  'ZSANSSUI - UI Library': {
    title: 'ZSANSSUI - Library UI',
    summary: 'Library komponen React reusable berbasis Vite yang dipublikasikan ke NPM.',
  },
  'ND Merbau Landing Page': {
    title: 'Landing Page ND Merbau',
    summary: 'Landing page bersih untuk supplier produk merbau, bambu, dan komposit.',
  },
  'Prestasi Property': {
    title: 'Prestasi Property',
    summary: 'Platform listing properti kurasi di Bandung dan Jawa Barat dengan galeri lengkap.',
  },
  'Polution Detection IOT & WEB Application': {
    title: 'Aplikasi IoT & Web Deteksi Polusi',
    summary: 'Dashboard monitoring polusi berbasis Next.js dan sensor Arduino C++.',
  },
  'Travelies - Travel Service Provider Website': {
    title: 'Travelies - Website Layanan Wisata',
    summary: 'Platform marketplace perjalanan yang menghubungkan traveler dan destinasi.',
  },
  'VACash - Mobile Game Apps TopUp Coin': {
    title: 'VACash - Aplikasi TopUp Game Mobile',
    summary: 'Aplikasi Android top-up koin game dengan desain UI/UX dan kode Java.',
  },
};

const featuredSkillsSeed: Array<{
  name: string;
  category: 'frontend' | 'backend' | 'devops' | 'tools';
  iconUrl: string;
  order: number;
  featured: boolean;
}> = [
  { name: 'JavaScript', category: 'frontend', iconUrl: '/icons/js.svg', order: 1, featured: true },
  { name: 'TypeScript', category: 'frontend', iconUrl: '/icons/typescript.svg', order: 2, featured: true },
  { name: 'HTML', category: 'frontend', iconUrl: '/icons/html5.svg', order: 3, featured: true },
  { name: 'CSS', category: 'frontend', iconUrl: '/icons/css.svg', order: 4, featured: true },
  { name: 'Next.js', category: 'frontend', iconUrl: '/icons/nextjs2.svg', order: 5, featured: true },
  { name: 'React.js', category: 'frontend', iconUrl: '/icons/react.svg', order: 6, featured: true },
  { name: 'Tailwind CSS', category: 'frontend', iconUrl: '/icons/tailwind.svg', order: 7, featured: true },
  { name: 'React Query', category: 'frontend', iconUrl: '/icons/reactquery.svg', order: 8, featured: true },
  { name: 'Zustand', category: 'frontend', iconUrl: '/icons/zustand.svg', order: 9, featured: true },
  { name: 'Axios', category: 'frontend', iconUrl: '/icons/axios.svg', order: 10, featured: true },
  { name: 'i18n', category: 'frontend', iconUrl: '/icons/i18n.svg', order: 11, featured: true },
  { name: 'Vite', category: 'frontend', iconUrl: '/icons/vite.svg', order: 12, featured: true },
  { name: 'Storybook', category: 'frontend', iconUrl: '/icons/storybook.svg', order: 13, featured: true },
  { name: 'PostgreSQL', category: 'backend', iconUrl: '/icons/postgres.svg', order: 14, featured: true },
  { name: 'SQL', category: 'backend', iconUrl: '/icons/sql.svg', order: 15, featured: true },
  { name: 'Redis', category: 'backend', iconUrl: '/icons/redis.svg', order: 16, featured: true },
  { name: 'Swagger', category: 'backend', iconUrl: '/icons/swagger.svg', order: 17, featured: true },
  { name: 'Docker', category: 'devops', iconUrl: '/icons/docker.svg', order: 18, featured: true },
  { name: 'Nginx', category: 'devops', iconUrl: '/icons/nginx.svg', order: 19, featured: true },
  { name: 'GitHub Actions', category: 'devops', iconUrl: '/icons/github-actions.svg', order: 20, featured: true },
  { name: 'Git', category: 'tools', iconUrl: '/icons/git.svg', order: 21, featured: true },
  { name: 'GitHub', category: 'tools', iconUrl: '/icons/github.svg', order: 22, featured: true },
  { name: 'GitLab', category: 'tools', iconUrl: '/icons/gitlab.svg', order: 23, featured: true },
  { name: 'Vitest', category: 'tools', iconUrl: '/icons/vitest.svg', order: 24, featured: true },
  { name: 'ESLint', category: 'tools', iconUrl: '/icons/eslint.svg', order: 25, featured: true },
  { name: 'Prettier', category: 'tools', iconUrl: '/icons/prettier.svg', order: 26, featured: true },
  { name: 'Husky', category: 'tools', iconUrl: '/icons/husky.svg', order: 27, featured: true },
  { name: 'Postman', category: 'tools', iconUrl: '/icons/postman.svg', order: 28, featured: true },
  { name: 'SonarQube', category: 'tools', iconUrl: '/icons/sonarqube.svg', order: 29, featured: true },
  { name: 'Sentry', category: 'tools', iconUrl: '/icons/sentry.svg', order: 30, featured: true },
  { name: 'Markdown', category: 'tools', iconUrl: '/icons/markdown.svg', order: 31, featured: true },
  { name: 'VS Code', category: 'tools', iconUrl: '/icons/vscode.svg', order: 32, featured: true },
];

export async function seed() {
  const payload = await getPayload({ config });

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@fauziseptians.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeInProduction123!';

  const existingUsers = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
  });

  if (existingUsers.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        name: 'Fauzi Septians',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      },
    });
    payload.logger.info(`Created admin user: ${adminEmail}`);
  }

  // Seed Projects
  for (let i = 0; i < portofolioData.length; i++) {
    const item = portofolioData[i];
    const slug = slugify(item.title);
    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: slug } },
      limit: 1,
    });

    if (existing.totalDocs === 0) {
      const created = await payload.create({
        collection: 'projects',
        locale: 'en',
        data: {
          title: item.title,
          slug,
          summary: truncate90(item.description),
          externalCoverUrl: item.image,
          tags: item.tag.slice(0, 3).map((t) => ({ name: t })),
          webUrl: item.url.web || undefined,
          githubUrl: item.url.github || undefined,
          featured: i < 4,
          order: i + 1,
          _status: 'published',
        },
      });

      const idTrans = projectTranslationsId[item.title];
      if (idTrans) {
        await payload.update({
          collection: 'projects',
          id: created.id,
          locale: 'id',
          data: {
            title: idTrans.title,
            summary: truncate90(idTrans.summary),
          },
        });
      }
    }
  }

  // Seed Experiences (chronological from start of career)
  const chronologicalExperiences = [...experienceData].reverse();
  for (let i = 0; i < chronologicalExperiences.length; i++) {
    const exp = chronologicalExperiences[i];
    const existing = await payload.find({
      collection: 'experiences',
      where: {
        and: [
          { company: { equals: exp.company } },
          { period: { equals: exp.period } },
        ],
      },
      limit: 1,
    });

    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'experiences',
        locale: 'en',
        data: {
          company: exp.company,
          companyShort: exp.companyShort,
          role: exp.role,
          period: exp.period,
          type: exp.type,
          highlights: exp.descriptions.slice(0, 4).map((text) => ({ text })),
          order: i + 1,
        },
      });
    }
  }

  // Seed Certificates
  for (let i = 0; i < certificatesData.length; i++) {
    const cert = certificatesData[i];
    const existing = await payload.find({
      collection: 'certificates',
      where: { url: { equals: cert.url } },
      limit: 1,
    });

    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'certificates',
        locale: 'en',
        data: {
          title: cert.title,
          platform: cert.platform,
          url: cert.url,
          featured: i < 5,
          order: i + 1,
        },
      });
    }
  }

  // Seed Skills
  for (const skill of featuredSkillsSeed) {
    const existing = await payload.find({
      collection: 'skills',
      where: { name: { equals: skill.name } },
      limit: 1,
    });

    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'skills',
        data: {
          name: skill.name,
          category: skill.category,
          iconUrl: skill.iconUrl,
          featured: skill.featured,
          order: skill.order,
        },
      });
    } else if (!existing.docs[0].iconUrl) {
      await payload.update({
        collection: 'skills',
        id: existing.docs[0].id,
        data: {
          iconUrl: skill.iconUrl,
          order: skill.order,
        },
      });
    }
  }

  // Seed Video Posts
  for (let i = 0; i < blogData.length; i++) {
    const post = blogData[i];
    const slug = `video-${i + 1}`;
    const existing = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug } },
      limit: 1,
    });

    if (existing.totalDocs === 0) {
      const created = await payload.create({
        collection: 'posts',
        locale: 'en',
        data: {
          title: `Engineering Talk #${i + 1}`,
          slug,
          summary: 'Short technical walkthrough and engineering showcase.',
          videoUrl: post.videoSrc,
          externalThumbnailUrl: post.thumbnailSrc,
          publishedAt: new Date(2025, 0, i + 1).toISOString(),
          _status: 'published',
        },
      });

      await payload.update({
        collection: 'posts',
        id: created.id,
        locale: 'id',
        data: {
          title: `Berbagi Teknikal #${i + 1}`,
          summary: 'Cuplikan pembahasan teknis dan showcase rekayasa perangkat lunak.',
        },
      });
    }
  }

  // Seed Globals (en + id)
  await payload.updateGlobal({
    slug: 'profile',
    locale: 'en',
    data: {
      name: 'Muhammad Fauzi',
      role: 'Software Developer',
      tagline: 'Building fast, server-first web products with clean architecture.',
      externalPhotoUrl: 'https://assets.fauziseptians.com/portofolio/images-porto.webp',
      cvUrl: '/files/cv_new.pdf',
    },
  });
  await payload.updateGlobal({
    slug: 'profile',
    locale: 'id',
    data: {
      role: 'Software Developer',
      tagline: 'Membangun aplikasi web cepat berbasis server dengan arsitektur rapi.',
    },
  });

  await payload.updateGlobal({
    slug: 'contact',
    locale: 'en',
    data: {
      headline: 'Let’s build something reliable together.',
      email: credentialData.email,
      github: credentialData.github,
      linkedin: credentialData.linkedin,
      instagram: `https://www.instagram.com/${credentialData.instagram.replace(/^@/, '')}/`,
    },
  });
  await payload.updateGlobal({
    slug: 'contact',
    locale: 'id',
    data: {
      headline: 'Mari bangun produk yang andal bersama.',
    },
  });

  await payload.updateGlobal({
    slug: 'site',
    locale: 'en',
    data: {
      seoTitle: 'Fauzi Septians — Software Developer',
      seoDescription:
        'Full-stack & frontend software developer crafting fast, accessible, server-first web applications.',
      showWork: true,
      showExperience: true,
      showStack: true,
      showCredentials: true,
      showContact: true,
    },
  });
  await payload.updateGlobal({
    slug: 'site',
    locale: 'id',
    data: {
      seoTitle: 'Fauzi Septians — Software Developer',
      seoDescription:
        'Software developer yang membangun aplikasi web cepat, aksesibel, dan berbasis server.',
    },
  });

  payload.logger.info('Seed completed successfully.');
}

if (process.argv[1]?.endsWith('seed.ts')) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
