import type { APIRoute, GetStaticPaths } from 'astro'
import { getCollection } from 'astro:content'

import { ogBlogId, ogCategoryId, ogHomeId, ogPageId, ogPostId } from '@/lib/og/paths'
import {
  type CategoryOgInput,
  type PageOgInput,
  type PostOgInput,
  renderCategoryOgImage,
  renderHomeOgImage,
  renderPageOgImage,
  renderPostOgImage,
} from '@/lib/og/render'
import { getReadingTime } from '@/lib/reading-time'

export const prerender = true

type OgRouteProps =
  | { kind: 'home' }
  | { kind: 'post'; data: PostOgInput }
  | { kind: 'category'; data: CategoryOgInput }
  | { kind: 'page'; data: PageOgInput }

export const getStaticPaths: GetStaticPaths = async () => {
  const [categories, posts, pages] = await Promise.all([
    getCollection('category'),
    getCollection('post'),
    getCollection('page'),
  ])

  const categoryMap = new Map(categories.map((category) => [category.id, category]))

  const paths: { params: { id: string }; props: OgRouteProps }[] = [
    {
      params: { id: ogHomeId() },
      props: { kind: 'home' },
    },
    {
      params: { id: ogBlogId() },
      props: {
        kind: 'category',
        data: {
          eyebrow: 'BLOG',
          title: '文章',
          description: '全部技术笔记、折腾记录与随笔归档',
          pathLabel: '/blog',
          postCount: posts.length,
          secondaryBadge: `${String(categories.length)} 个分类`,
          accentSurface: 'mint',
        },
      },
    },
    ...categories.map((category) => {
      const count = posts.filter((post) => post.data.category.id === category.id).length
      return {
        params: { id: ogCategoryId(category.id) },
        props: {
          kind: 'category' as const,
          data: {
            eyebrow: 'CATEGORY',
            title: category.data.name,
            description: category.data.description,
            pathLabel: `/blog/${category.id}`,
            postCount: count,
            accentSurface: 'peach' as const,
          },
        },
      }
    }),
    ...posts.map((post) => {
      const categoryName = categoryMap.get(post.data.category.id)?.data.name ?? post.data.category.id
      return {
        params: { id: ogPostId(post.data.category.id, post.id) },
        props: {
          kind: 'post' as const,
          data: {
            category: categoryName,
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            updatedDate: post.data.updatedDate,
            minutesRead: getReadingTime(post.body),
            pathLabel: `/blog/${post.data.category.id}/${post.id}`,
          },
        },
      }
    }),
    ...pages.map((page) => ({
      params: { id: ogPageId(page.id) },
      props: {
        kind: 'page' as const,
        data: {
          slug: page.id,
          title: page.data.title,
          description: page.data.description,
          updatedDate: page.data.updatedDate,
          showBear: page.id === 'about',
        },
      },
    })),
  ]

  return paths
}

export const GET: APIRoute = async ({ props }) => {
  const routeProps = props as OgRouteProps
  let png: Uint8Array
  switch (routeProps.kind) {
    case 'home':
      png = await renderHomeOgImage()
      break
    case 'post':
      png = await renderPostOgImage(routeProps.data)
      break
    case 'category':
      png = await renderCategoryOgImage(routeProps.data)
      break
    case 'page':
      png = await renderPageOgImage(routeProps.data)
      break
  }

  return new Response(Buffer.from(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
