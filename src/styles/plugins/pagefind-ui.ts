import plugin from 'tailwindcss/plugin'

const space = (n: number) => `calc(var(--spacing) * ${String(n)})`

export default plugin((api) => {
  const rawSm: unknown = api.theme('screens.sm')
  const sm = typeof rawSm === 'string' ? rawSm : '40rem'

  api.addComponents({
    '.site-search': {
      '--pf-font': 'var(--font-sans)',
      '--pf-text': 'var(--color-ink)',
      '--pf-text-secondary': 'var(--color-muted)',
      '--pf-text-muted': 'var(--color-muted)',
      '--pf-background': 'var(--color-surface)',
      '--pf-border': 'var(--color-control)',
      '--pf-border-focus': 'var(--color-accent)',
      '--pf-hover': 'var(--color-soft)',
      '--pf-mark': 'var(--color-accent)',
      '--pf-skeleton': 'var(--color-soft)',
      '--pf-skeleton-shine': 'var(--color-canvas)',
      '--pf-error-bg': 'var(--color-danger-soft)',
      '--pf-error-border': 'var(--color-danger)',
      '--pf-error-text': 'var(--color-danger)',
      '--pf-error-text-secondary': 'var(--color-danger)',
      '--pf-outline-focus': 'var(--color-accent)',
      '--pf-outline-width': '2px',
      '--pf-outline-offset': '3px',
      '--pf-input-height': space(11),
      '--pf-input-font-size': 'var(--text-base)',
      '--pf-border-radius': 'var(--radius-control)',
      '--pf-searchbox-max-width': '100%',
      '--pf-searchbox-dropdown-max-height': `min(${space(120)}, 55dvh)`,
      '--pf-shadow-md': 'none',
      '--pf-dropdown-z-index': '1',
      color: 'var(--color-ink)',

      // Pagefind's unlayered three-ID reset requires !important overrides for layout and type.
      '.pf-searchbox-dropdown': {
        position: 'static !important',
      },
      '.pf-searchbox-result-title': {
        fontSize: 'var(--text-base) !important',
        lineHeight: 'var(--leading-normal) !important',
        overflowWrap: 'anywhere !important',
      },
      '.pf-searchbox-result-excerpt': {
        fontSize: 'var(--text-sm) !important',
        lineHeight: 'var(--leading-relaxed) !important',
        whiteSpace: 'normal !important',
        overflowWrap: 'anywhere !important',
      },
      '.pf-searchbox-result:focus-visible': {
        outline: '2px solid var(--color-accent) !important',
        outlineOffset: '-2px !important',
      },

      [`@media (width < ${sm})`]: {
        '--pf-searchbox-dropdown-max-height': `min(${space(120)}, max(${space(30)}, calc(100dvh - ${space(76)})))`,
      },
    },
  })
})
