import plugin from 'tailwindcss/plugin'

const space = (n: number) => `calc(var(--spacing) * ${String(n)})`

export default plugin((api) => {
  const rawSm: unknown = api.theme('screens.sm')
  const sm = typeof rawSm === 'string' ? rawSm : '40rem'

  api.addComponents({
    '.article-prose': {
      // Raise specificity above @tailwindcss/typography's .prose in @layer utilities.
      '&.prose': {
        '--tw-prose-body': 'var(--color-ink)',
        '--tw-prose-headings': 'var(--color-ink)',
        '--tw-prose-lead': 'var(--color-muted)',
        '--tw-prose-links': 'var(--color-accent)',
        '--tw-prose-bold': 'var(--color-ink)',
        '--tw-prose-counters': 'var(--color-muted)',
        '--tw-prose-bullets': 'var(--color-control)',
        '--tw-prose-hr': 'var(--color-line)',
        '--tw-prose-quotes': 'var(--color-ink)',
        '--tw-prose-quote-borders': 'var(--color-accent)',
        '--tw-prose-captions': 'var(--color-muted)',
        '--tw-prose-kbd': 'var(--color-ink)',
        '--tw-prose-kbd-shadows': 'transparent',
        '--tw-prose-code': 'var(--color-accent)',
        '--tw-prose-pre-code': 'var(--color-ink)',
        '--tw-prose-pre-bg': 'var(--color-soft)',
        '--tw-prose-th-borders': 'var(--color-control)',
        '--tw-prose-td-borders': 'var(--color-line)',
        width: '100%',
        maxWidth: '100%',
        minWidth: '0',
        color: 'var(--color-ink)',
        fontSize: 'var(--text-lg)',
        lineHeight: 'var(--leading-loose)',
        overflowWrap: 'anywhere',

        ':where(p, ul, ol, dl, figure, pre, table)': {
          marginBlock: space(6),
        },
        ':where(h1, h2, h3, h4, h5, h6)': {
          position: 'relative',
          marginBlock: `${space(10)} ${space(4)}`,
          color: 'var(--color-ink)',
          fontFamily: 'var(--font-sans)',
          fontWeight: 'var(--font-weight-semibold)',
          letterSpacing: 'var(--tracking-tight)',
          overflowWrap: 'anywhere',
        },
        h1: {
          fontSize: 'var(--text-4xl)',
          lineHeight: 'var(--leading-tight)',
        },
        h2: {
          fontSize: 'var(--text-3xl)',
          lineHeight: 'var(--leading-snug)',
        },
        h3: {
          fontSize: 'var(--text-2xl)',
          lineHeight: 'var(--leading-snug)',
        },
        ':where(h4, h5, h6)': {
          fontSize: 'var(--text-xl)',
          lineHeight: 'var(--leading-snug)',
        },
        a: {
          textUnderlineOffset: space(1),
          textDecorationThickness: '1px',
        },
        'a:hover': {
          textDecorationThickness: '2px',
        },
        'a:focus-visible': {
          outline: '2px solid var(--color-accent)',
          outlineOffset: space(0.75),
          borderRadius: 'var(--radius-xs)',
        },
        blockquote: {
          marginBlock: space(8),
          marginInline: '0',
          paddingBlock: space(5),
          paddingInline: space(6),
          border: '0',
          borderRadius: 'var(--radius-panel)',
          background: 'var(--color-accent-soft)',
          color: 'var(--color-ink)',
          fontSize: 'var(--text-2xl)',
          lineHeight: 'var(--leading-relaxed)',
          fontWeight: 'var(--font-weight-medium)',
          fontStyle: 'normal',
        },
        'blockquote > :first-child': {
          marginTop: '0',
        },
        'blockquote > :last-child': {
          marginBottom: '0',
        },
        'blockquote p::before, blockquote p::after, code::before, code::after': {
          content: 'none',
        },
        ':where(ul, ol)': {
          paddingInlineStart: '1.5em',
        },
        li: {
          marginBlock: space(2),
          paddingInlineStart: '.25em',
        },
        'li > :where(ul, ol)': {
          marginBlock: space(2),
        },
        ':where(img, video, picture, svg)': {
          maxWidth: '100%',
          height: 'auto',
        },
        img: {
          display: 'block',
          marginInline: 'auto',
          borderRadius: 'var(--radius-control)',
        },
        figure: {
          maxWidth: '100%',
        },
        figcaption: {
          marginTop: space(3),
          color: 'var(--color-muted)',
          fontSize: 'var(--text-sm)',
          lineHeight: 'var(--leading-relaxed)',
        },
        ':not(pre) > code': {
          paddingBlock: space(0.5),
          paddingInline: space(1.5),
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-soft)',
          color: 'var(--color-accent)',
          fontFamily: 'var(--font-mono)',
          fontSize: '.85em',
          fontWeight: 'var(--font-weight-normal)',
        },
        pre: {
          maxWidth: '100%',
          padding: space(5),
          overflowX: 'auto',
          border: '1px solid var(--color-line)',
          borderRadius: 'var(--radius-panel)',
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-sm)',
          lineHeight: 'var(--leading-relaxed)',
          overflowWrap: 'normal',
          tabSize: '2',
        },
        'pre code': {
          padding: '0',
          border: '0',
          borderRadius: '0',
          background: 'transparent',
          font: 'inherit',
          whiteSpace: 'pre',
        },
        table: {
          display: 'block',
          width: '100%',
          maxWidth: '100%',
          overflowX: 'auto',
          borderCollapse: 'collapse',
          fontSize: 'var(--text-base)',
          lineHeight: 'var(--leading-relaxed)',
        },
        ':where(th, td)': {
          minWidth: space(30),
          paddingBlock: space(3),
          paddingInline: space(4),
          borderBottom: '1px solid var(--color-line)',
          textAlign: 'start',
          verticalAlign: 'top',
        },
        th: {
          background: 'var(--color-soft)',
          color: 'var(--color-ink)',
          fontWeight: 'var(--font-weight-semibold)',
        },
        hr: {
          marginBlock: space(10),
          borderColor: 'var(--color-line)',
        },
        ':is(h1, h2, h3, h4, h5, h6) > a:has(.icon-link)': {
          position: 'absolute',
          insetInlineStart: space(-5),
          top: '0',
          width: space(5),
          color: 'var(--color-accent)',
          fontSize: 'var(--text-lg)',
          lineHeight: 'inherit',
          textAlign: 'center',
          textDecoration: 'none',
          opacity: '0',
          transition: 'opacity 180ms var(--ease-gentle)',
        },
        ':is(h1, h2, h3, h4, h5, h6):hover > a:has(.icon-link), :is(h1, h2, h3, h4, h5, h6):focus-within > a:has(.icon-link)':
          {
            opacity: '1',
          },
        '.icon-link::before': {
          content: "'#'",
        },

        [`@media (width < ${sm})`]: {
          h2: { fontSize: 'var(--text-2xl)' },
          h3: { fontSize: 'var(--text-xl)' },
          blockquote: {
            paddingBlock: space(4),
            paddingInline: space(5),
          },
          pre: { padding: space(4) },
        },
      },
    },
    ':root[data-theme="dark"] .article-prose .astro-code, :root[data-theme="dark"] .article-prose .astro-code span': {
      color: 'var(--shiki-dark) !important',
      backgroundColor: 'var(--shiki-dark-bg) !important',
      fontStyle: 'var(--shiki-dark-font-style) !important',
      fontWeight: 'var(--shiki-dark-font-weight) !important',
      textDecoration: 'var(--shiki-dark-text-decoration) !important',
    },
  })
})
