import { revalidateTag } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload';

function safeRevalidate(tag: string) {
  try {
    revalidateTag(tag, { expire: 0 });
  } catch {
    // Seed scripts or CLI runs outside Next.js request context can ignore revalidateTag errors.
  }
}

export function createCollectionRevalidateHooks(tag: string): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc }) => {
        safeRevalidate(tag);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        safeRevalidate(tag);
        return doc;
      },
    ],
  };
}

export function createGlobalRevalidateHooks(tag: string): {
  afterChange: GlobalAfterChangeHook[];
} {
  return {
    afterChange: [
      ({ doc }) => {
        safeRevalidate(tag);
        return doc;
      },
    ],
  };
}
