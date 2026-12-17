import cloudflare from '@astrojs/cloudflare'
import { satteri } from '@astrojs/markdown-satteri'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import svelte from '@astrojs/svelte'
import sentry from '@sentry/astro'
import tailwindcss from '@tailwindcss/vite'
import pagefind from 'astro-pagefind'
import { defineConfig } from 'astro/config'
import 'dotenv/config'
// eslint-disable-next-line import/no-extraneous-dependencies
import { visualizer } from 'rollup-plugin-visualizer'
import Icons from 'unplugin-icons/vite'

import { getGitRevision } from './git-revision.js'
import { satteriContentLinks } from './satteri-links.js'
import ogImages from './src/lib/og/integration.ts'

const isVitest = Boolean(process.env.VITEST)
const gitRevision = getGitRevision()
const sentryRelease = `shellwens-things@${process.env.npm_package_version ?? 'unknown'}`
const isLocalDev = process.env.SENTRY_ENVIRONMENT === 'local-dev'
const sentryDsn = 'https://7df36d7c0ed618e59ae41c6ded5b9a7c@o4506401530511360.ingest.sentry.io/4506401532018688'

// https://astro.build/config
export default defineConfig({
  site: 'https://shellwen.com',
  output: isVitest ? 'static' : 'server',
  adapter: isVitest
    ? undefined
    : cloudflare({
        imageService: process.env.NODE_ENV === 'development' ? 'passthrough' : 'compile',
        platformProxy: {
          configPath: 'wrangler.toml',
        },
        prerenderEnvironment: 'node', // FIXME: https://github.com/withastro/astro/issues/15923
      }),
  integrations: [
    ogImages(),
    mdx(), // https://github.com/getsentry/sentry-javascript/issues/9777
    ...(() => {
      if (isLocalDev) {
        return []
      }
      return [
        sentry({
          enabled: { server: false },
          project: 'shellwens-things',
          authToken: process.env.SENTRY_AUTH_TOKEN,
          release: { name: sentryRelease },
        }),
      ]
    })(),
    sitemap(),
    svelte(),
    pagefind(),
  ],
  markdown: {
    processor: satteri({
      hastPlugins: [satteriContentLinks],
    }),
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: {
        light: 'one-light',
        dark: 'one-dark-pro',
      },
    },
  },
  experimental: {
    contentIntellisense: true,
  },
  image: {
    responsiveImages: true,
    layout: 'constrained',
  },
  vite: {
    define: {
      'import.meta.env.PUBLIC_COMMIT_LABEL': JSON.stringify(gitRevision),
      __SENTRY_RELEASE__: JSON.stringify(sentryRelease),
      __SENTRY_DSN__: isLocalDev ? 'undefined' : JSON.stringify(sentryDsn),
    },
    plugins: [
      tailwindcss(),
      Icons({
        compiler: 'svelte',
      }),
      visualizer({
        template: 'sunburst',
        gzipSize: true,
        brotliSize: true,
      }),
    ],
  },
})
