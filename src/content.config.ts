import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
const legal = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/legal' }), schema: z.object({ titulo: z.string(), descripcion: z.string(), version: z.coerce.date(), borrador: z.boolean() }) });
const recursos = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/recursos' }), schema: z.object({ titulo: z.string(), seo: z.string(), descripcion: z.string(), fecha: z.coerce.date(), servicio: z.string() }) });
export const collections = { legal, recursos };
