import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { ICON_NAMES } from './lib/icons';

// The default generateId slugifies the file path, turning `family-petitions.es`
// into `family-petitionses` (dots are stripped). The pairing logic detects
// Spanish files by a `.es` suffix on the id, so a mangled id would hide the
// Spanish file. We derive ids from filenames to preserve the suffix.
const fromFilename = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services', generateId: fromFilename }),
  schema: z.object({
    key: z.string(),
    title: z.string(),
    summary: z.string(),
    icon: z.enum(ICON_NAMES).optional(),
    order: z.number().int(),
  }),
});

export const collections = { services };
