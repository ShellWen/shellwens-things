import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import type { FontLoader } from 'takumi-js'

const require = createRequire(import.meta.url)

function parseUnicodeRange(raw: string): [number, number][] {
  const ranges: [number, number][] = []
  for (const part of raw.split(',')) {
    const token = part.trim()
    if (!token.toUpperCase().startsWith('U+')) continue
    const body = token.slice(2)
    if (body.includes('-')) {
      const [startHex, endHex] = body.split('-')
      if (!startHex || !endHex) continue
      ranges.push([Number.parseInt(startHex, 16), Number.parseInt(endHex, 16)])
    } else if (body.includes('?')) {
      ranges.push([Number.parseInt(body.replaceAll('?', '0'), 16), Number.parseInt(body.replaceAll('?', 'F'), 16)])
    } else {
      const cp = Number.parseInt(body, 16)
      ranges.push([cp, cp])
    }
  }
  return ranges
}

async function loadFontsourceCss(
  pkgName: string,
  cssFile: string,
  familyName: string,
  weight?: number,
): Promise<FontLoader[]> {
  const pkgDir = dirname(require.resolve(`${pkgName}/package.json`))
  const css = await readFile(join(pkgDir, cssFile), 'utf8')
  const loaders: FontLoader[] = []
  const blockRe = /@font-face\s*\{([^}]*)\}/g

  for (const match of css.matchAll(blockRe)) {
    const block = match[1]
    const srcMatch = /url\(([^)]+\.woff2)\)/.exec(block)
    if (!srcMatch?.[1]) continue
    const relPath = srcMatch[1].replace(/^['"]|['"]$/g, '')
    const fullPath = join(pkgDir, relPath)
    const rangeMatch = /unicode-range:\s*([^;]+)/.exec(block)
    const unicodeRange = rangeMatch?.[1] ? parseUnicodeRange(rangeMatch[1]) : undefined

    loaders.push({
      key: `${familyName}-${weight !== undefined ? String(weight) : 'var'}-${relPath}`,
      name: familyName,
      style: 'normal',
      ...(weight !== undefined ? { weight } : {}),
      ...(unicodeRange && unicodeRange.length > 0 ? { unicodeRange } : {}),
      data: () => readFile(fullPath),
    })
  }

  return loaders
}

let cachedFonts: Promise<FontLoader[]> | undefined

export function getOgFonts(): Promise<FontLoader[]> {
  cachedFonts ??= Promise.all([
    loadFontsourceCss('@fontsource-variable/inter', 'index.css', 'Inter'),
    loadFontsourceCss('@fontsource/noto-sans-sc', '400.css', 'Noto Sans SC', 400),
    loadFontsourceCss('@fontsource/noto-sans-sc', '500.css', 'Noto Sans SC', 500),
    loadFontsourceCss('@fontsource/noto-sans-sc', '700.css', 'Noto Sans SC', 700),
  ]).then((groups) => groups.flat())
  return cachedFonts
}
