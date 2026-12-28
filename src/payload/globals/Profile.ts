import type { GlobalConfig } from 'payload';
import { isAdmin, publicRead } from '../access';
import { createGlobalRevalidateHooks } from '../hooks/revalidate';

export const Profile: GlobalConfig = {
  slug: 'profile',
  access: {
    read: publicRead,
    update: isAdmin,
  },
  hooks: createGlobalRevalidateHooks('profile'),
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      defaultValue: 'Muhammad Fauzi',
    },
    {
      name: 'role',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Software Developer',
    },
    {
      name: 'tagline',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 100,
      defaultValue: 'Building fast, server-first web products with clean architecture.',
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'externalPhotoUrl',
      type: 'text',
      defaultValue: 'https://assets.fauziseptians.com/portofolio/images-porto.webp',
    },
    {
      name: 'cvFile',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'cvUrl',
      type: 'text',
      defaultValue: '/files/cv_new.pdf',
    },
  ],
};
