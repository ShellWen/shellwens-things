import { glob, type Loader } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection, reference } from 'astro:content'

function ogGlob(options: Parameters<typeof glob>[0]): Loader {
  const loader = glob(options)
  return {
    ...loader,
    async load(context) {
      const { store, config, watcher, logger } = context
      const sync = config.integrations.find(({ name }) => name === 'og')?.hooks['og:collection']
      if (!watcher || !sync) {
        await loader.load(context)
        return sync?.(context)
      }

      let loading = true
      const refresh = () => {
        if (loading) return
        sync(context).catch((error: unknown) => {
          logger.error(String(error))
        })
      }
      await loader.load({
        ...context,
        store: {
          ...store,
          set(entry) {
            const changed = store.set(entry)
            if (changed) refresh()
            return changed
          },
          delete(id) {
            store.delete(id)
            refresh()
          },
        },
      })
      loading = false
      await sync(context)
    },
  }
}

const generateIdIgnorePath = ({ entry, data }: { entry: string; base: URL; data: Record<string, unknown> }) => {
  if (data.slug) {
    return data.slug as string
  }
  const regex = /[^/\\]*(?=\.[^.]*$)|[^/\\]*$/
  const slug = entry.match(regex)?.[0]
  if (!slug) throw new Error(`Failed to generate ID for ${entry}`)
  return slug
}

const post = defineCollection({
  loader: ogGlob({ pattern: '**/*.{md,mdx}', base: './src/content/post', generateId: generateIdIgnorePath }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.iso.date(),
    updatedDate: z.iso.date(),
    category: reference('category'),
  }),
})

const page = defineCollection({
  loader: ogGlob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/page',
    generateId: generateIdIgnorePath,
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.iso.date(),
    updatedDate: z.iso.date(),
  }),
})

const category = defineCollection({
  loader: ogGlob({ pattern: '**/*.yml', base: './src/content/category' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    sortOrder: z.number(),
  }),
})

export const collections = { post, page, category }
