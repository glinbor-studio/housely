import type { ManifestOptions } from 'vite-plugin-pwa'

// The navy of the mascot: it colors the browser bar and the splash of the installed app
const BRAND_COLOR = '#1f3a70'

export const manifest: Partial<ManifestOptions> = {
  name: 'Housely',
  short_name: 'Housely',
  description: 'Share the chores of your flat: a fair weekly rotation for every zone and person.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',
  theme_color: BRAND_COLOR,
  // The grey of the page in light mode (src/theme.ts), behind the icon on the splash screen
  background_color: '#f7f5f1',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: '/icons/icon-maskable-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
}
