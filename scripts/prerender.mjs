// After `vite build`: give every case study a real HTML file, so GitHub Pages
// answers 200 (not the 404 fallback) and each page has its own title,
// description and canonical address. Old addresses from the previous
// multi-page site forward to the matching section. Writes sitemap.xml too.
//
// The page data is read from the same TypeScript the app uses, through Vite.

import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const SITE = 'https://tokiledev.github.io/portfolio';
const DIST = path.resolve('dist');

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { CLIENT_SITES } = await vite.ssrLoadModule('/src/data/client-sites.ts');
const { caseStudyMeta } = await vite.ssrLoadModule('/src/data/seo.ts');
await vite.close();

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The shell with this page's title, description and address swapped in. */
function page({ title, description, url }) {
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta name="twitter:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`);
}

function write(rel, html) {
  const file = path.join(DIST, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// 1. Case studies
const urls = [`${SITE}/`];
for (const s of CLIENT_SITES) {
  const copy = s.copy.en;
  // GitHub Pages serves a folder at its address with a trailing slash
  const url = `${SITE}/projects/${s.id}/`;
  write(`projects/${s.id}`, page({ ...caseStudyMeta(s.title, copy.industry), url }));
  urls.push(url);
}

// 2. Addresses of the old multi-page site → the section that replaced them
const MOVED = {
  me: 'about',
  skills: 'stack',
  contact: 'contact',
  projects: 'work',
  'projects/websites': 'work',
  'projects/web-apps': 'work',
  'projects/automations': 'work',
  'projects/shopify': 'work',
  'projects/agents': 'work',
};
for (const [from, hash] of Object.entries(MOVED)) {
  const to = `${SITE}/#${hash}`;
  write(
    from,
    `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Moved</title>` +
      `<meta name="robots" content="noindex">` +
      `<meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)})</script>` +
      `</head><body><a href="${to}">Continue to the portfolio</a></body></html>`,
  );
}

// 3. Sitemap
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`,
);

// 4. The 404 fallback keeps the app working for any other address, but is not a page to index
fs.writeFileSync(
  path.join(DIST, '404.html'),
  shell.replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'),
);

console.log(`prerender: ${CLIENT_SITES.length} case studies, ${Object.keys(MOVED).length} forwards, sitemap with ${urls.length} URLs`);
