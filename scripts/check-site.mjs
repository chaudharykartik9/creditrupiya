// Checks a finished build. Usage: node scripts/check-site.mjs dist   (or dist-drafts --drafts)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

const dir = process.argv[2] ?? 'dist';
const drafts = process.argv.includes('--drafts');
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const problems = [];
const fail = (page, text) => problems.push(`${page}: ${text}`);

const site = json('src/data/site.json');
const offers = json('src/data/offers.json');
const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const pages = new Map(files.map((f) => {
  const url = '/' + f.replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  return [url, parse(readFileSync(join(dir, f), 'utf8'))];
}));
const exists = (path) => pages.has(path) || (path !== '/' && existsSync(join(dir, path)));

const expected = ['/', '/credit-cards', '/loans', '/loans/personal', '/loans/home', '/loans/business', '/emi-calculator', '/about', '/contact', '/faq', '/blog', '/become-a-partner', '/privacy', '/terms', '/terms-of-use', '/404'];
for (const p of expected) if (!pages.has(p)) fail(p, 'page is missing');

const sitemapFile = join(dir, 'sitemap-0.xml');
const sitemap = existsSync(sitemapFile) ? readFileSync(sitemapFile, 'utf8') : '';
const inSitemap = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const titles = new Map();
const descriptions = new Map();
const applyLinks = new Set();
const known = new Set([...offers.cards, ...offers.loans].filter((o) => drafts || o.readyToPublish).map((o) => o.applyUrl).filter(Boolean));
let links = 0;

for (const [url, doc] of pages) {
  const text = doc.querySelector('body').innerText;
  const title = doc.querySelector('title')?.text;
  const description = doc.querySelector('meta[name=description]')?.getAttribute('content');
  if (!title || titles.has(title)) fail(url, `title missing or repeated: ${title}`);
  if (!description || descriptions.has(description)) fail(url, `description missing or repeated: ${description}`);
  titles.set(title); descriptions.set(description);
  if (doc.querySelector('link[rel=canonical]')?.getAttribute('href') !== new URL(url, site.domain).href) fail(url, 'canonical URL is wrong');
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image']) if (!doc.querySelector(`meta[property="${p}"]`)) fail(url, `${p} is missing`);
  if (doc.querySelectorAll('h1').length !== 1) fail(url, 'needs exactly one h1');

  const noindex = Boolean(doc.querySelector('meta[name=robots][content=noindex]'));
  if (drafts && !noindex) fail(url, 'drafts build must be noindex');
  if (noindex === inSitemap.includes(url)) fail(url, noindex ? 'noindex page is in the sitemap' : 'page is not in the sitemap');

  if (!drafts) {
    if (/\[[^\]]*\]|\bCONFIRM\b/.test(text)) fail(url, 'unconfirmed [bracket] text is visible');
    if (/>Draft</.test(doc.toString())) fail(url, 'a Draft label is visible');
  }
  for (const img of doc.querySelectorAll('img')) {
    for (const a of ['width', 'height']) if (!img.getAttribute(a)) fail(url, `image without ${a}: ${img.getAttribute('src')}`);
    if (img.getAttribute('alt') === undefined) fail(url, `image without alt: ${img.getAttribute('src')}`);
  }
  // The Content-Security-Policy would block these.
  if (doc.querySelectorAll('script').some((s) => !s.getAttribute('src') && s.getAttribute('type') !== 'application/ld+json')) fail(url, 'inline script');
  if (doc.querySelector('style, [style], iframe, script[src^="http"]')) fail(url, 'inline style, iframe or third-party script');
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) JSON.parse(s.text);

  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    links++;
    if (href.startsWith('/')) { if (!exists(href.split('#')[0])) fail(url, `broken link ${href}`); }
    else if (href.startsWith('#')) { if (!doc.querySelector(href)) fail(url, `broken anchor ${href}`); }
    if ((a.getAttribute('rel') ?? '').includes('sponsored')) {
      applyLinks.add(href);
      if (!known.has(href)) fail(url, `application link is not an approved applyUrl in offers.json: ${href}`);
      if (a.getAttribute('target') !== '_blank' || a.getAttribute('rel') !== 'sponsored noopener') fail(url, `wrong target or rel on ${href}`);
    }
  }
}
for (const u of known) if (!applyLinks.has(u)) fail('offers.json', `applyUrl is not on any page: ${u}`);

// The first, supplied copy of the data is the reference for application links.
const original = 'creditrupya-content/data/offers.json';
if (existsSync(original)) {
  for (const card of json(original).cards) {
    if (offers.cards.find((c) => c.id === card.id)?.applyUrl !== card.applyUrl) fail('offers.json', `applyUrl for ${card.id} differs from ${original}`);
  }
}
const redirects = readFileSync(join(dir, '_redirects'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/));
for (const [from, to] of redirects) if (!exists(to)) fail('_redirects', `${from} goes to a missing page ${to}`);

console.log(`${dir}: ${pages.size} pages, ${links} links, ${applyLinks.size} application links, ${redirects.length} redirects, ${inSitemap.length} pages in the sitemap`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('No problems found.');
