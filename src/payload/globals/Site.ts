import type { GlobalConfig } from 'payload';
import { isAdmin, publicRead } from '../access';
import { createGlobalRevalidateHooks } from '../hooks/revalidate';

export const Site: GlobalConfig = {
  slug: 'site',
  access: {
    read: publicRead,
    update: isAdmin,
  },
  hooks: createGlobalRevalidateHooks('site'),
  fields: [
    {
      name: 'seoTitle',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Fauzi Septians — Software Developer',
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      required: true,
      localized: true,
      defaultValue:
        'Full-stack & frontend software developer crafting fast, accessible, server-first web applications.',
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'showWork',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'showExperience',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'showStack',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'showCredentials',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'showContact',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
};
