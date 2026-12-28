import path from 'path';
import { fileURLToPath } from 'url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Certificates } from './payload/collections/Certificates';
import { Experiences } from './payload/collections/Experiences';
import { Media } from './payload/collections/Media';
import { Posts } from './payload/collections/Posts';
import { Projects } from './payload/collections/Projects';
import { Skills } from './payload/collections/Skills';
import { Users } from './payload/collections/Users';
import { Contact } from './payload/globals/Contact';
import { Profile } from './payload/globals/Profile';
import { Site } from './payload/globals/Site';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'Bahasa Indonesia', code: 'id' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [Users, Media, Projects, Experiences, Certificates, Skills, Posts],
  globals: [Profile, Contact, Site],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-payload-secret-change-in-production',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URI || 'postgresql://postgres:postgres@127.0.0.1:5432/db_portfolio',
    },
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: Boolean(process.env.S3_ENDPOINT && process.env.S3_BUCKET),
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET || 'portfolio-media',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'us-east-1',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
});
