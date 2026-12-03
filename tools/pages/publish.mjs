// Copies the built pages into the repository root, which Cloudflare Pages serves as it is: index.html (the landing page),
// components/, docs/, templates/ and sitemap.xml.
// Anything else in the build is a mistake, so it stops. It also writes _redirects: the library (/library, which tools/site
// builds as library.html) lists every component, so /components and each /components/<section> go there, to that section.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIST = path.join(HERE, 'dist'), ROOT = path.resolve(HERE, '../..');
const expected = new Set(['index.html', 'components', 'docs', 'templates', 'sitemap.xml']);
const extra = fs.readdirSync(DIST).filter(f => !expected.has(f));
if (extra.length) throw new Error('unexpected build output: ' + extra.join(', '));
fs.rmSync(path.join(ROOT, 'components'), { recursive:true, force:true });
fs.cpSync(path.join(DIST, 'components'), path.join(ROOT, 'components'), { recursive:true });
fs.rmSync(path.join(ROOT, 'docs'), { recursive:true, force:true });
fs.cpSync(path.join(DIST, 'docs'), path.join(ROOT, 'docs'), { recursive:true });
// the templates (whole app screens made of the components); indexed and in the sitemap since 9 Nov
fs.rmSync(path.join(ROOT, 'templates'), { recursive:true, force:true });
fs.cpSync(path.join(DIST, 'templates'), path.join(ROOT, 'templates'), { recursive:true });
fs.copyFileSync(path.join(DIST, 'sitemap.xml'), path.join(ROOT, 'sitemap.xml'));
// the landing page at / (owner, 19 Nov); the library it leads to is library.html, from tools/site
fs.copyFileSync(path.join(DIST, 'index.html'), path.join(ROOT, 'index.html'));
fs.rmSync(path.join(ROOT, 'components.html'), { force:true });
const site = JSON.parse(fs.readFileSync(path.join(HERE, 'data/site.json'), 'utf8'));
// the components that aren't live yet (tools/site/live.js) have no page; their pictures (thumbnails, share images, the
// landing page's wall) stay out of the published site too
const LIVE = new Set(site.sections.flatMap(s => s.cards.map(c => c.reg))), UNLISTED = (site.unlisted || []).map(x => x.reg);
for (const dir of ['components/thumbs', 'components/og', ...fs.readdirSync(path.join(ROOT, 'components/wall')).map(d => 'components/wall/' + d)]){
  for (const f of fs.readdirSync(path.join(ROOT, dir))){
    const name = f.replace(/\.[a-z]+$/, '').replace(/-(light|dark)$/, '');
    if (UNLISTED.includes(name)) fs.rmSync(path.join(ROOT, dir, f));
  }
}
// components renamed on 2 Dec (they shared affectUI's names): old name, new name
const RENAMED = { 'agent-tree':'delegation-tree', 'agent-lanes':'parallel-agents', 'agent-inbox':'approval-queue', 'scheduled-runs':'recurring-jobs', 'memory-panel':'team-memory' };
fs.writeFileSync(path.join(ROOT, '_redirects'), [
  '# written by tools/pages/publish.mjs',
  '# the Fundraising CRM template is off the site for now (owner, 9 Nov); its code is in tools/pages/src/templates/fundraising-crm',
  '/templates/fundraising-crm /templates/sales-crm 302',
  '# the library (/library) lists every component: the old list and section pages go there (a section with no live component',
  '# yet, to the library)',
  '/components /library 301', '/components/ /library 301', '/components.html /library 301',
  ...site.sections.map(s => `/components/${s.slug} /library#${s.id} 301`),
  ...(site.emptySections || []).map(slug => `/components/${slug} /library 302`),
  '# the React preview page is retired: each component has its own page with its React usage and code',
  '/packages/react/preview /library 301',
  '# Variant carousel and Image carousel became one component, Carousel, with a switch between the two (owner, 4 Nov)',
  ...(LIVE.has('carousel') ? ['/components/variant-carousel /components/carousel 301', '/components/image-carousel /components/carousel 301',
    '/components/variant-carousel.md /components/carousel.md 301', '/components/image-carousel.md /components/carousel.md 301']
    : ['/components/variant-carousel /library 302', '/components/image-carousel /library 302', '/components/variant-carousel.md /library 302', '/components/image-carousel.md /library 302']),
  '# Agent builder was removed from the library (owner, 15 Nov): its page and its Markdown copy go to the library',
  '/components/agent-builder /library 301', '/components/agent-builder.md /library 301',
  '# components not live yet (tools/site/live.js; owner, 24 Nov): each page and its Markdown copy go to the library until the',
  '# component goes live',
  ...UNLISTED.flatMap(n => [`/components/${n} /library 302`, `/components/${n}.md /library 302`]),
  '# 25 components left the library before launch (owner, 16 Nov: launch with fewer, each one polished): each page goes to the',
  '# section it was in in the library, and its Markdown copy to the library',
  ...[['thread-panel', 's-conversation'], ['image-generation', 's-conversation'], ['tool-call', 's-conversation'], ['voice-capture', 's-conversation'], ['voice-orb', 's-conversation'], ['prompt-starters', 's-conversation'], ['prompt-library', 's-conversation'], ['browser-session', 's-status'], ['run-summary', 's-status'], ['agent-phases', 's-status'], ['action-log', 's-status'], ['run-queue', 's-status'], ['error-recovery', 's-status'], ['change-review', 's-review'], ['human-handoff', 's-review'], ['design-tuner', 's-review'], ['launch-checklist', 's-review'], ['steering', 's-review'], ['design-review', 's-review'], ['code-viewer', 's-data'], ['field-extraction', 's-data'], ['step-inspector', 's-workspace'], ['model-compare', 's-workspace'], ['color-picker', 's-forms'], ['onboarding-checklist', 's-product']]
    .filter(([n]) => !LIVE.has(n) && !UNLISTED.includes(n)).flatMap(([n, s]) => [`/components/${n} /library${site.sections.some(x => x.id === s) ? '#' + s : ''} 301`, `/components/${n}.md /library 301`]),
  '# five components were renamed (owner, 2 Dec): their old pages, Markdown copies and registry files (which the CLI and the',
  '# shadcn CLI fetch) go to the new ones',
  ...Object.entries(RENAMED).flatMap(([o, n]) => LIVE.has(n) ? [`/components/${o} /components/${n} 301`, `/components/${o}.md /components/${n}.md 301`,
    ...['', 'react/', 'astro/', 'shadcn/', 'shadcn/astro/'].map(r => `/r/${r}${o}.json /r/${r}${n}.json 301`)] : [`/components/${o} /library 302`, `/components/${o}.md /library 302`]),
  '# the docs start at their introduction',
  '/docs /docs/introduction 302', '/docs/ /docs/introduction 302',
  '# wildcard rules go last: Cloudflare counts every rule after the first wildcard against its 100 dynamic rules, and drops',
  '# the rest (the old file stopped working 100 rules after this one)',
  '/packages/react/preview/* /library 301', ''
].join('\n'));
// hover styles only apply with a mouse (tools/site/hover-gate.js, run by astro.config.mjs and on the registry's CSS): check
// no page keeps one a tap could leave stuck. The docs' live previews hold their styles in an escaped srcdoc
{
  const { ungated } = createRequire(import.meta.url)('../site/hover-gate.js');
  const unesc = t => t.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  // the landing page (index.html) and every page in components/, docs/ and templates/
  const left = ['.', 'components', 'docs', 'templates'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html') && (d !== '.' || f === 'index.html')).flatMap(f => {
    const t = fs.readFileSync(path.join(ROOT, d, f), 'utf8');
    return [...t.replace(/srcdoc="[^"]*"/g, '').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g), ...[...t.matchAll(/srcdoc="([^"]*)"/g)].flatMap(m => [...unesc(m[1]).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)])]
      .flatMap(m => ungated(m[1]).map(s => `${d}/${f}: ${s}`));
  }));
  if (left.length) throw new Error('hover styles outside (hover:hover) and (pointer:fine): ' + left.slice(0, 5).join(' | '));
}
// the shared files at fixed addresses are linked by a hash of what they hold (src/lib/data.mjs, ASSET): check every page names
// them that way, with the hash of the file as published, so a cache can never pair a page with an old copy
{
  const want = Object.fromEntries(['components/assets/core.css', 'components/assets/core.js', 'art/art.js'].map(f => [f, createHash('sha1').update(fs.readFileSync(path.join(ROOT, f), 'utf8')).digest('hex').slice(0, 10)]));
  const bad = ['.', 'components', 'docs', 'templates'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html') && (d !== '.' || f === 'index.html' || f === 'library.html')).flatMap(f => {
    const t = fs.readFileSync(path.join(ROOT, d, f), 'utf8');
    return [...t.matchAll(/\/(components\/assets\/core\.(?:css|js)|art\/art\.js)(\?v=([0-9a-f]+))?/g)].filter(m => m[3] !== want[m[1]]).map(m => `${d}/${f}: ${m[0]}`);
  }));
  if (bad.length) throw new Error('shared files linked without the hash of what they hold: ' + [...new Set(bad)].slice(0, 5).join(' | '));
}
const count = fs.readdirSync(path.join(ROOT, 'components')).filter(f => f.endsWith('.html')).length;
const docs = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => f.endsWith('.html')).length;
const tpl = fs.readdirSync(path.join(ROOT, 'templates')).filter(f => f.endsWith('.html')).length;
console.log(`published index.html, ${count} pages in components/, ${docs} in docs/, ${tpl} in templates/, sitemap.xml and _redirects`);
