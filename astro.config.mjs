import { defineConfig, envField, fontProviders } from 'astro/config';

// Static, one HTML file per page, the CSS inside the page.
// SITE comes from Coolify while building (COOLIFY_URL, see Dockerfile), so canonical and og:image of a preview point to
// the preview. Coolify passes http://, from the outside it is always https.
const site = ((process.env.SITE || '').split(',')[0].trim() || 'https://notedav.com').replace(/^http:/, 'https:');
// Comments in the CSS belong in the repository, not in the page
const stripComments = { postcssPlugin: 'strip-comments', OnceExit: root => root.walkComments(c => c.remove()) };
// Our own files. Astro adds a fallback font with the same metrics, so nothing jumps while loading
const font = (name, file, weight) => ({
  provider: fontProviders.local(), name, cssVariable: `--${file}`,
  options: { variants: [{ src: [`./src/assets/fonts/${file}.woff2`], weight, style: 'normal' }] },
});
export default defineConfig({
  site,
  build: { format: 'file', inlineStylesheets: 'always' },
  trailingSlash: 'never',
  env: { schema: { IMPRINT_ADDRESS: envField.string({ context: 'server', access: 'public', min: 1 }), IMPRINT_PHONE: envField.string({ context: 'server', access: 'public', min: 1 }) } },
  fonts: [font('Bricolage Grotesque', 'bricolage', '200 800'), font('Roboto', 'roboto', '100 900')],
  vite: { build: { cssMinify: false }, css: { postcss: { plugins: [stripComments] } } },
});
