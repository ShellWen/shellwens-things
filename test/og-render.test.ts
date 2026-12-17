import { describe, expect, it } from 'bun:test'
import sharp from 'sharp'

import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '../src/lib/og/paths'
import {
  escapeHtml,
  getNoto3dEmojiUrl,
  insertChineseWordBreaks,
  renderCategoryOgImage,
  renderHomeOgImage,
  renderPageOgImage,
  renderPostOgImage,
} from '../src/lib/og/render'

describe('OG image utilities', () => {
  it('escapes HTML special characters in titles', () => {
    expect(escapeHtml('<script>"a" & \'b\'</script>')).toBe('&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;')
  })

  it('inserts zero-width spaces at agreed Chinese word boundaries without allowing line-start punctuation', () => {
    const segmented = insertChineseWordBreaks('优衣库 Akamai 有爱系列新品背部 Base64 还原，含「括号」测试。')
    expect(segmented).toContain('\u200B')
    expect(segmented).not.toMatch(/\u200B[，。、：；！？）」』》〉】]/)
    expect(segmented).not.toMatch(/[（「『《〈【]\u200B/)
  })

  it('builds Noto Color Emoji 3D PNG URLs with VS16 stripped and 4-digit hex padding', () => {
    expect(getNoto3dEmojiUrl('✨')).toEndWith('/3D/png/128/emoji_u2728.png')
    expect(getNoto3dEmojiUrl('❤️')).toEndWith('/3D/png/128/emoji_u2764.png')
    expect(getNoto3dEmojiUrl('🏳️‍🌈')).toEndWith('/3D/png/128/emoji_u1f3f3_200d_1f308.png')
    expect(getNoto3dEmojiUrl('#️⃣')).toEndWith('/3D/png/128/emoji_u0023_20e3.png')
  })

  it('renders 1200x630 PNG images for home, post, category, and page variants', async () => {
    const buffers = await Promise.all([
      renderHomeOgImage(),
      renderPostOgImage({
        category: '前端开发',
        title: 'Astro 组件中如何从 HTML 原生元素继承 Props 类型',
        description: '了解在 Astro 框架中，如何通过继承原生 HTML 元素的 Props 类型，使自定义组件能够使用原生 HTML 元素的属性。',
        pubDate: '2023-12-22',
        updatedDate: '2025-02-21',
        minutesRead: '预计 3 分钟',
        pathLabel: '/blog/frontend/astro-inherit-props-from-html',
      }),
      renderCategoryOgImage({
        eyebrow: 'CATEGORY',
        title: '前端开发',
        description: '前端开发相关的文章',
        pathLabel: '/blog/frontend',
        postCount: 128,
      }),
      renderPageOgImage({
        slug: 'about',
        title: '关于我',
        description: '关于 ShellWen 的一些使用说明',
        updatedDate: '2026-11-30',
        showBear: true,
      }),
    ])

    const metas = await Promise.all(buffers.map((buf) => sharp(buf).metadata()))
    for (const meta of metas) {
      expect(meta.format).toBe('png')
      expect(meta.width).toBe(OG_IMAGE_WIDTH)
      expect(meta.height).toBe(OG_IMAGE_HEIGHT)
    }
  })
})
