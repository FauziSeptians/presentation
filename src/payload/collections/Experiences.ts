import type { CollectionConfig } from 'payload';
import { isAdmin, publicRead } from '../access';
import { createCollectionRevalidateHooks } from '../hooks/revalidate';

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'role', 'period', 'type', 'order'],
  },
  access: {
    read: publicRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: createCollectionRevalidateHooks('experiences'),
  fields: [
    {
      name: 'company',
      type: 'text',
      required: true,
    },
    {
      name: 'companyShort',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'period',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'fulltime',
      options: [
        { label: 'Full-time', value: 'fulltime' },
        { label: 'Internship', value: 'intern' },
      ],
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
};
