// Renders the pencil-and-manga preview image for every post into
// public/og/posts/<slug>.jpg. Needs Playwright with Chromium:
//   node scripts/og-art/render.js            (all posts)
//   node scripts/og-art/render.js <slug>     (one post)
// A new post needs a drawing in MOTIFS and a stamp in STAMPS (art.js).
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { page, STAMPS } = require('./art.js');

const root = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'app/b/posts.ts'), 'utf8');
const posts = [...src.matchAll(/slug: '([^']+)',\s*title: '([^']+)'/g)].map((m) => ({ slug: m[1], title: m[2] }));
const outDir = path.join(root, 'public/og/posts');
const only = process.argv[2];

(async () => {
  const missing = posts.filter((p) => !STAMPS[p.slug]).map((p) => p.slug);
  if (missing.length) console.warn('No drawing yet for:', missing.join(', '));

  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const post of posts) {
    if ((only && post.slug !== only) || !STAMPS[post.slug]) continue;
    await tab.setContent(page(post), { waitUntil: 'networkidle' });
    await tab.evaluate(() => document.fonts.ready);
    // Put the pencil underline right under the title, once the font has loaded.
    await tab.evaluate(() => {
      const h = document.getElementById('t').getBoundingClientRect();
      document.querySelector('svg.bg > g:last-child').setAttribute('transform', `translate(730 ${Math.round(h.bottom + 16 - 236)})`);
    });
    await tab.waitForTimeout(150);
    const file = path.join(outDir, `${post.slug}.jpg`);
    await tab.screenshot({ path: file, type: 'jpeg', quality: 82 });
    console.log(`${post.slug}.jpg`, Math.round(fs.statSync(file).size / 1024), 'KB');
  }
  await browser.close();
})();
