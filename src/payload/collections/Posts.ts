import type { CollectionConfig } from 'payload';
import { isAdmin, publicReadPublished } from '../access';
import { createCollectionRevalidateHooks } from '../hooks/revalidate';

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status'],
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
  hooks: createCollectionRevalidateHooks('posts'),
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
      localized: true,
      maxLength: 160,
    },
    {
      name: 'videoUrl',
      type: 'text',
      required: true,
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'externalThumbnailUrl',
      type: 'text',
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
    },
  ],
};
