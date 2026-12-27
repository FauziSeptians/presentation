import type { GlobalConfig } from 'payload';
import { isAdmin, publicRead } from '../access';
import { createGlobalRevalidateHooks } from '../hooks/revalidate';

export const Contact: GlobalConfig = {
  slug: 'contact',
  access: {
    read: publicRead,
    update: isAdmin,
  },
  hooks: createGlobalRevalidateHooks('contact'),
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Let’s build something reliable together.',
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      defaultValue: 'muhammadfauzi143@gmail.com',
    },
    {
      name: 'github',
      type: 'text',
      defaultValue: 'https://github.com/FauziSeptians',
    },
    {
      name: 'linkedin',
      type: 'text',
      defaultValue: 'https://www.linkedin.com/in/muhammadfauzi14/',
    },
    {
      name: 'instagram',
      type: 'text',
      defaultValue: 'https://www.instagram.com/fauziseptians/',
    },
  ],
};
