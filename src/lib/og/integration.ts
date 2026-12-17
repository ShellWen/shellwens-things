import { mkdir, readdir, rename, unlink, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import type { AstroIntegration } from 'astro'
import type { DataStore } from 'astro/loaders'
import type { CollectionEntry } from 'astro:content'

import { getReadingTime } from '../reading-time'
import { ogBlogId, ogCategoryId, ogHomeId, ogPageId, ogPostId } from './paths'
import { renderCategoryOgImage, renderHomeOgImage, renderPageOgImage, renderPostOgImage } from './render'

export default function ogImages(): AstroIntegration {
  const stores = new Map<string, DataStore>()
  const rendered = new Map<string, string>()
  let directory: URL
  let pending = Promise.resolve()

  function entries<K extends 'post' | 'category' | 'page'>(name: K) {
    const store = stores.get(name)
    if (!store) throw new Error(`Missing OG content collection: ${name}`)
    return store.values() as Pick<CollectionEntry<K>, 'id' | 'data' | 'body'>[]
  }

  async function generate() {
    const categories = entries('category')
    const posts = entries('post')
    const pages = entries('page')
    const names = new Map(categories.map(({ id, data }) => [id, data.name]))
    const counts = new Map<string, number>()
    const files = new Map<string, string>()
    await mkdir(directory, { recursive: true })

    async function save<T>(id: string, render: (input: T) => Promise<Uint8Array>, input: T) {
      const file = `og-${Buffer.from(id).toString('base64url')}.png`
      if (files.has(file)) throw new Error(`Duplicate OG image: ${id}`)
      files.set(file, id)
      const key = JSON.stringify(input)
      if (rendered.get(file) === key) return
      const png = await render(input)
      await writeFile(new URL(file, directory), png)
      rendered.set(file, key)
    }

    await save(ogHomeId(), renderHomeOgImage, null)
    await save(ogBlogId(), renderCategoryOgImage, {
      eyebrow: 'BLOG',
      title: '文章',
      description: '全部技术笔记、折腾记录与随笔归档',
      pathLabel: '/blog',
      postCount: posts.length,
      secondaryBadge: `${String(categories.length)} 个分类`,
      accentSurface: 'mint',
    })
    for (const { id, data, body } of posts) {
      const category = data.category.id
      const key = ogPostId(category, id)
      counts.set(category, (counts.get(category) ?? 0) + 1)
      await save(key, renderPostOgImage, {
        ...data,
        category: names.get(category) ?? category,
        minutesRead: getReadingTime(body),
        pathLabel: `/${key}`,
      })
    }
    for (const { id, data } of categories) {
      const key = ogCategoryId(id)
      await save(key, renderCategoryOgImage, {
        eyebrow: 'CATEGORY',
        title: data.name,
        description: data.description,
        pathLabel: `/${key}`,
        postCount: counts.get(id) ?? 0,
        accentSurface: 'peach',
      })
    }
    for (const { id, data } of pages) {
      await save(ogPageId(id), renderPageOgImage, { ...data, slug: id, showBear: id === 'about' })
    }

    const imports: string[] = []
    const images: string[] = []
    for (const [file, id] of files) {
      const symbol = `image${String(imports.length)}`
      imports.push(`import ${symbol} from './${file}'`)
      images.push(`[${JSON.stringify(id)}]: ${symbol}`)
    }
    const source = `${imports.join('\n')}\nexport default {${images.join(',')}}\n`
    const temp = new URL('images.tmp', directory)
    await writeFile(temp, source)
    await rename(temp, new URL('images.mjs', directory))
    for (const file of await readdir(directory)) {
      if (file.startsWith('og-') && file.endsWith('.png') && !files.has(file)) {
        await unlink(new URL(file, directory))
        rendered.delete(file)
      }
    }
  }

  return {
    name: 'og',
    hooks: {
      'astro:config:setup'({ command, createCodegenDir, updateConfig, addWatchFile, config }) {
        if (command !== 'build' && command !== 'dev') return
        directory = new URL(`${command}/`, createCodegenDir())
        addWatchFile(new URL('assets/images/home_front.png', config.srcDir))
        const entry = fileURLToPath(new URL('images.mjs', directory))
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'og-images',
                resolveId(id) {
                  if (id === 'virtual:og-images') return `\0${id}`
                },
                load(id) {
                  if (id === '\0virtual:og-images') return `export { default } from ${JSON.stringify(entry)}`
                },
              },
            ],
          },
        })
      },
      async 'og:collection'({ collection, store, watcher }) {
        stores.set(collection, store)
        if (!watcher || !stores.has('post') || !stores.has('category') || !stores.has('page')) return
        pending = pending.then(generate, generate)
        await pending
      },
      'astro:build:start': generate,
    },
  }
}
