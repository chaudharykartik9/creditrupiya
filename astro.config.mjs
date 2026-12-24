import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));

// The sitemap reads each finished page and skips the ones marked noindex,
// so a page joins the sitemap by itself once it has approved content.
let outDir;
const rememberOutDir = {
  name: 'remember-out-dir',
  hooks: { 'astro:build:done': ({ dir }) => { outDir = dir; } },
};
const isIndexable = (url) => {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, '') || 'index';
  const html = readFileSync(new URL(`${path}.html`, outDir), 'utf8');
  return !/<meta name="robots" content="noindex/.test(html);
};

export default defineConfig({
  site: site.domain,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  integrations: [rememberOutDir, sitemap({ filter: isIndexable })],
  vite: {
    plugins: [tailwindcss()],
    // Keep scripts in files: the Content-Security-Policy blocks inline ones.
    build: { assetsInlineLimit: 0 },
  },
});
