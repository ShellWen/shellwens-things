// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_COMMIT_LABEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare namespace App {
  interface Locals {
    runtime: import('@astrojs/cloudflare').Runtime<object>['runtime']
  }
}

declare namespace Astro {
  interface IntegrationHooks {
    'og:collection': (context: import('astro/loaders').LoaderContext) => Promise<void>
  }
}

declare module 'virtual:og-images' {
  const images: Record<string, ImageMetadata>
  export default images
}
