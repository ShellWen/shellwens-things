import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadDefaultSimplifiedChineseParser } from 'budoux'
import sharp from 'sharp'
import { type FontLoader, render } from 'takumi-js'

import { getOgFonts } from './fonts'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from './paths'

const PALETTE = {
  canvas: '#faf8f5',
  surface: '#ffffff',
  soft: '#f1ece7',
  ink: '#3e332e',
  muted: '#736259',
  line: '#e4dad2',
  control: '#937d6e',
  accent: '#865840',
  accentSoft: '#f2e6dc',
  mint: '#e7f0e5',
  peach: '#fbe7dc',
} as const

const SITE_DOMAIN = 'ShellWen.com'
const FONT_STACK = "'Inter', 'Noto Sans SC', sans-serif"
const NOTO_3D_EMOJI_BASE =
  'https://raw.githubusercontent.com/googlefonts/noto-emoji/v2026-09-24-unicode18_0/3D/png/128/'

const budouxParser = loadDefaultSimplifiedChineseParser()
const zhSegmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })

const CJK_OR_MARK = /[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/
const NO_LINE_START = /[，。、：；！？）」』》〉】…—.,:;!?)\]]/
const NO_LINE_END = /[（「『《〈【([]/

function collectBoundaries(parts: string[]): Set<number> {
  const set = new Set<number>()
  let offset = 0
  for (const part of parts) {
    offset += part.length
    set.add(offset)
  }
  return set
}

export function insertChineseWordBreaks(text: string): string {
  const icuBoundaries = collectBoundaries([...zhSegmenter.segment(text)].map((s) => s.segment))
  const budouxBoundaries = collectBoundaries(budouxParser.parse(text))
  let out = ''

  for (let i = 0; i < text.length; i++) {
    const after = text[i] ?? ''
    if (i > 0) {
      const before = text[i - 1] ?? ''
      if (
        icuBoundaries.has(i) &&
        budouxBoundaries.has(i) &&
        (CJK_OR_MARK.test(before) || CJK_OR_MARK.test(after)) &&
        !/\s/.test(before + after) &&
        !NO_LINE_START.test(after) &&
        !NO_LINE_END.test(before)
      ) {
        out += '\u200B'
      }
    }
    out += after
  }

  return out
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function weightedLength(text: string): number {
  let len = 0
  for (const ch of text) {
    len += CJK_OR_MARK.test(ch) ? 2 : 1
  }
  return len
}

function truncateWeighted(text: string, maxWeight: number): string {
  let weight = 0
  let out = ''
  for (const ch of text) {
    const next = weight + (CJK_OR_MARK.test(ch) ? 2 : 1)
    if (next > maxWeight) {
      return `${out.replace(/[，。、：；！？,.:;!\s]+$/, '')}…`
    }
    weight = next
    out += ch
  }
  return text
}

function postTitleTypography(title: string, hasDescription: boolean): { fontSize: number; lineHeight: number } {
  const len = weightedLength(title)
  if (hasDescription) {
    if (len <= 24) return { fontSize: 50, lineHeight: 1.24 }
    if (len <= 42) return { fontSize: 44, lineHeight: 1.26 }
    return { fontSize: 38, lineHeight: 1.3 }
  }
  if (len <= 24) return { fontSize: 56, lineHeight: 1.24 }
  if (len <= 42) return { fontSize: 48, lineHeight: 1.26 }
  return { fontSize: 42, lineHeight: 1.3 }
}

let cachedBearPng: Promise<Buffer> | undefined

function getTintedBearPng(): Promise<Buffer> {
  cachedBearPng ??= (async () => {
    const relativePath = fileURLToPath(new URL('../../assets/images/home_front.png', import.meta.url))
    const bearPath = existsSync(relativePath) ? relativePath : resolve(process.cwd(), 'src/assets/images/home_front.png')
    const { data, info } = await sharp(bearPath)
      .resize({ height: 480 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    // Replicates HomeIntro's CSS mask tinting (#3e332e) using the source alpha channel.
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 0x3e
      data[i + 1] = 0x33
      data[i + 2] = 0x2e
    }

    return sharp(data, { raw: info }).png().toBuffer()
  })()
  return cachedBearPng
}

function editorialShell(sectionLabel: string, routePath: string, bodyHtml: string): string {
  return `
<div style="width:1200px;height:630px;background:${PALETTE.canvas};color:${PALETTE.ink};font-family:${FONT_STACK};padding:28px;display:flex;box-sizing:border-box;">
  <div style="flex:1;background:${PALETTE.surface};border:1.5px solid ${PALETTE.control};border-radius:20px;display:flex;flex-direction:column;overflow:hidden;">
    <div style="height:64px;padding:0 36px;border-bottom:1px solid ${PALETTE.line};display:flex;align-items:center;justify-content:space-between;background:${PALETTE.surface};">
      <div style="display:flex;align-items:baseline;font-size:26px;font-weight:800;letter-spacing:-0.045em;color:${PALETTE.ink};"><span>ShellWen</span><span style="color:${PALETTE.accent};">.</span></div>
      <span style="font-size:15px;font-weight:700;letter-spacing:0.12em;color:${PALETTE.muted};">${escapeHtml(sectionLabel)}</span>
      <span style="font-size:18px;font-weight:700;color:${PALETTE.ink};">${SITE_DOMAIN}</span>
    </div>
    <div style="flex:1;display:flex;min-height:0;">
      ${bodyHtml}
    </div>
    <div style="height:48px;padding:0 36px;border-top:1px solid ${PALETTE.line};background:${PALETTE.soft};display:flex;align-items:center;justify-content:space-between;font-size:17px;font-weight:500;color:${PALETTE.muted};">
      <span>${escapeHtml(routePath)}</span>
      <span>ShellWen's Everything</span>
    </div>
  </div>
</div>`
}

function eyebrowHtml(label: string, fontSize = 20): string {
  return `<div style="display:flex;align-items:center;gap:10px;font-size:${String(fontSize)}px;font-weight:700;color:${PALETTE.accent};letter-spacing:0.04em;"><span style="font-weight:800;line-height:1;">&gt;</span><span>${escapeHtml(label)}</span></div>`
}

export function getNoto3dEmojiUrl(grapheme: string): string {
  const codepoints: string[] = []
  for (const ch of grapheme) {
    const cp = ch.codePointAt(0)
    if (cp !== undefined && cp !== 0xfe0f) {
      codepoints.push(cp.toString(16).padStart(4, '0'))
    }
  }
  return `${NOTO_3D_EMOJI_BASE}emoji_u${codepoints.join('_')}.png`
}

function renderOgPng(html: string, fonts: FontLoader[], bearPng?: Buffer | null): Promise<Uint8Array> {
  return render(html, {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    format: 'png',
    fonts,
    loadFallbacks: (fallbacks) =>
      fallbacks.flatMap((fallback) =>
        fallback.type === 'emoji'
          ? [{ type: 'image' as const, grapheme: fallback.grapheme, src: getNoto3dEmojiUrl(fallback.grapheme) }]
          : [],
      ),
    images: bearPng ? { sources: [{ src: 'bear', data: bearPng }], throwOnError: false } : { throwOnError: false },
  })
}

export interface PostOgInput {
  category: string
  title: string
  description: string
  pubDate: string
  updatedDate: string
  minutesRead: string
  pathLabel: string
}

export interface CategoryOgInput {
  eyebrow: string
  title: string
  description: string
  pathLabel: string
  postCount: number
  secondaryBadge?: string
  accentSurface?: 'mint' | 'peach'
}

export interface PageOgInput {
  slug: string
  title: string
  description: string
  updatedDate: string
  showBear?: boolean
}

export async function renderHomeOgImage(): Promise<Uint8Array> {
  const [fonts, bearPng] = await Promise.all([getOgFonts(), getTintedBearPng()])

  const html = editorialShell(
    'HOME',
    '/',
    `<div style="flex:1;padding:42px 52px;display:flex;flex-direction:column;justify-content:center;background:${PALETTE.canvas};">
      <div style="display:flex;flex-direction:column;font-size:96px;font-weight:800;line-height:0.9;letter-spacing:-0.055em;">
        <span>SHELL</span>
        <span style="color:${PALETTE.accent};">WEN</span>
      </div>
      <div style="display:flex;align-items:baseline;gap:14px;margin-top:24px;font-size:24px;">
        <span style="font-weight:700;color:${PALETTE.ink};">颉文</span>
        <span style="color:${PALETTE.muted};">/ xié wén /</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;margin-top:26px;font-size:28px;line-height:1.45;color:${PALETTE.ink};">
        <span>写点不无聊的代码，</span>
        <div style="display:flex;align-items:baseline;">
          <span>有时假装自己是</span>
          <span style="border-bottom:4px solid ${PALETTE.accent};padding-bottom:3px;">小动物。</span>
        </div>
      </div>
    </div>
    <div style="width:370px;border-left:1px solid ${PALETTE.line};background:${PALETTE.surface};display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
      <div style="position:absolute;width:270px;height:290px;bottom:32px;left:50px;background:${PALETTE.mint};border-radius:150px 140px 140px 150px;"></div>
      <img src="bear" width="228" height="390" style="position:relative;object-fit:contain;" />
    </div>`,
  )

  return renderOgPng(html, fonts, bearPng)
}

export async function renderPostOgImage(input: PostOgInput): Promise<Uint8Array> {
  const fonts = await getOgFonts()
  const descText = input.description.trim()
  const hasDesc = descText.length > 0
  const { fontSize, lineHeight } = postTitleTypography(input.title, hasDesc)
  const titleHtml = escapeHtml(insertChineseWordBreaks(input.title))
  const descHtml = hasDesc ? escapeHtml(insertChineseWordBreaks(truncateWeighted(descText, 112))) : ''

  const html = editorialShell(
    'ARTICLE',
    input.pathLabel,
    `<div style="flex:1;padding:38px 48px;display:flex;flex-direction:column;justify-content:center;gap:18px;background:${PALETTE.canvas};min-width:0;">
      ${eyebrowHtml(input.category, 22)}
      <div style="font-size:${String(fontSize)}px;font-weight:800;line-height:${String(lineHeight)};letter-spacing:-0.03em;color:${PALETTE.ink};word-break:keep-all;overflow-wrap:break-word;text-wrap:balance;">${titleHtml}</div>
      ${
        hasDesc
          ? `<div style="font-size:21px;line-height:1.55;color:${PALETTE.muted};word-break:keep-all;overflow-wrap:break-word;">${descHtml}</div>`
          : ''
      }
    </div>
    <div style="width:300px;border-left:1px solid ${PALETTE.line};background:${PALETTE.surface};padding:34px 32px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="display:flex;flex-direction:column;gap:20px;">
        <div style="display:flex;flex-direction:column;gap:5px;">
          <span style="font-size:13px;font-weight:700;letter-spacing:0.1em;color:${PALETTE.muted};">PUBLISHED</span>
          <span style="font-size:22px;font-weight:700;color:${PALETTE.ink};">${escapeHtml(input.pubDate)}</span>
        </div>
        <div style="height:1px;background:${PALETTE.line};"></div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <span style="font-size:13px;font-weight:700;letter-spacing:0.1em;color:${PALETTE.muted};">UPDATED</span>
          <span style="font-size:22px;font-weight:700;color:${PALETTE.ink};">${escapeHtml(input.updatedDate)}</span>
        </div>
        <div style="height:1px;background:${PALETTE.line};"></div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <span style="font-size:13px;font-weight:700;letter-spacing:0.1em;color:${PALETTE.muted};">READING TIME</span>
          <span style="font-size:22px;font-weight:700;color:${PALETTE.ink};">${escapeHtml(input.minutesRead)}</span>
        </div>
      </div>
      <div style="width:60px;height:8px;border-radius:999px;background:${PALETTE.mint};"></div>
    </div>`,
  )

  return renderOgPng(html, fonts)
}

export async function renderCategoryOgImage(input: CategoryOgInput): Promise<Uint8Array> {
  const fonts = await getOgFonts()
  const titleHtml = escapeHtml(insertChineseWordBreaks(input.title))
  const descHtml = escapeHtml(insertChineseWordBreaks(input.description))
  const isMint = input.accentSurface === 'mint'
  const sideBg = isMint ? PALETTE.mint : PALETTE.accentSoft
  const countText = String(input.postCount)

  const html = editorialShell(
    input.eyebrow,
    input.pathLabel,
    `<div style="flex:1;padding:42px 52px;display:flex;flex-direction:column;justify-content:center;gap:18px;background:${PALETTE.canvas};min-width:0;">
      ${eyebrowHtml(input.eyebrow, 18)}
      <div style="font-size:62px;font-weight:800;line-height:1.14;letter-spacing:-0.035em;color:${PALETTE.ink};word-break:keep-all;">${titleHtml}</div>
      <div style="font-size:24px;line-height:1.5;color:${PALETTE.muted};word-break:keep-all;">${descHtml}</div>
    </div>
    <div style="width:310px;border-left:1px solid ${PALETTE.line};background:${sideBg};padding:36px 34px;display:flex;flex-direction:column;justify-content:space-between;">
      <span style="font-size:14px;font-weight:700;letter-spacing:0.1em;color:${PALETTE.muted};">TOTAL ENTRIES</span>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="min-width:210px;font-size:90px;font-weight:800;line-height:1;letter-spacing:-0.04em;font-variant-numeric:tabular-nums;white-space:nowrap;color:${PALETTE.accent};">${countText}</div>
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:24px;font-weight:700;color:${PALETTE.ink};">篇文章</span>
          ${
            input.secondaryBadge
              ? `<span style="padding:5px 14px;border-radius:999px;background:${PALETTE.surface};border:1px solid ${PALETTE.line};font-size:16px;font-weight:600;color:${PALETTE.muted};">${escapeHtml(input.secondaryBadge)}</span>`
              : ''
          }
        </div>
      </div>
    </div>`,
  )

  return renderOgPng(html, fonts)
}

export async function renderPageOgImage(input: PageOgInput): Promise<Uint8Array> {
  const [fonts, bearPng] = await Promise.all([getOgFonts(), input.showBear ? getTintedBearPng() : Promise.resolve(null)])
  const titleHtml = escapeHtml(insertChineseWordBreaks(input.title))
  const descHtml = escapeHtml(insertChineseWordBreaks(input.description))

  const rightPanel = input.showBear
    ? `<div style="width:310px;border-left:1px solid ${PALETTE.line};background:${PALETTE.peach};display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
        <div style="position:absolute;width:220px;height:240px;bottom:24px;left:45px;background:${PALETTE.canvas};border-radius:130px 120px 120px 130px;"></div>
        <img src="bear" width="188" height="320" style="position:relative;object-fit:contain;" />
      </div>`
    : `<div style="width:310px;border-left:1px solid ${PALETTE.line};background:${PALETTE.peach};display:flex;align-items:center;justify-content:center;">
        <div style="width:176px;padding:24px;border-radius:20px;background:${PALETTE.surface};border:1.5px solid ${PALETTE.line};display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;align-items:center;gap:12px;"><span style="width:18px;height:18px;border-radius:6px;background:${PALETTE.accent};"></span><span style="flex:1;height:10px;border-radius:999px;background:${PALETTE.line};"></span></div>
          <div style="display:flex;align-items:center;gap:12px;"><span style="width:18px;height:18px;border-radius:6px;background:${PALETTE.accent};"></span><span style="width:88px;height:10px;border-radius:999px;background:${PALETTE.line};"></span></div>
          <div style="display:flex;align-items:center;gap:12px;"><span style="width:18px;height:18px;border-radius:6px;border:2px solid ${PALETTE.accent};"></span><span style="flex:1;height:10px;border-radius:999px;background:${PALETTE.accentSoft};"></span></div>
        </div>
      </div>`

  const html = editorialShell(
    'PAGE',
    `/${input.slug}`,
    `<div style="flex:1;padding:42px 52px;display:flex;flex-direction:column;justify-content:center;gap:18px;background:${PALETTE.canvas};min-width:0;">
      ${eyebrowHtml(`UPDATED ${input.updatedDate}`, 17)}
      <div style="font-size:58px;font-weight:800;line-height:1.15;letter-spacing:-0.03em;color:${PALETTE.ink};word-break:keep-all;">${titleHtml}</div>
      <div style="display:flex;align-items:stretch;gap:14px;margin-top:4px;">
        <span style="width:4px;border-radius:999px;background:${PALETTE.accent};"></span>
        <span style="font-size:24px;line-height:1.5;color:${PALETTE.muted};word-break:keep-all;">${descHtml}</span>
      </div>
    </div>
    ${rightPanel}`,
  )

  return renderOgPng(html, fonts, bearPng)
}
