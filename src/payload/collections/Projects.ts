import type { CollectionConfig } from 'payload';
import { isAdmin, publicReadPublished } from '../access';
import { createCollectionRevalidateHooks } from '../hooks/revalidate';

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'featured', 'order', '_status'],
  },
  versions: {
    drafts: true,
  },
  access: {
    read: publicReadPublished,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: createCollectionRevalidateHooks('projects'),
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'summary',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 90,
      admin: {
        description: 'Maksimal 90 karakter agar desain tetap ringkas.',
      },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'externalCoverUrl',
      type: 'text',
      admin: {
        description: 'Fallback URL gambar eksternal (jika belum upload ke MinIO).',
      },
    },
    {
      name: 'tags',
      type: 'array',
      maxRows: 3,
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'webUrl',
      type: 'text',
    },
    {
      name: 'githubUrl',
      type: 'text',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
};
