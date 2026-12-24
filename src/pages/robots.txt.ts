import type { APIRoute } from 'astro';
import { showDrafts, site } from '../lib/data';

// Drafts builds stay crawlable on purpose: search engines must be able to read the noindex tag.
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n${showDrafts ? '' : `\nSitemap: ${site.domain}/sitemap-index.xml\n`}`);
