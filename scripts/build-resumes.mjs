/**
 * The three one-page resumes offered on /resume/.
 *
 *   bun scripts/build-resumes.mjs
 *
 * content/resumes/<version>.html + highlights.html + style.css
 *   -> public/resume/James-Floyd-Resume-<Version>.pdf   (the buttons)
 *   -> public/resume/print/<version>.html               (what Cmd+P on /resume/ prints)
 *
 * Run by hand after editing, then commit the output: it needs Chrome, so the
 * deploy does not run it. Exits 1 if any version is not exactly one page.
 * highlights.html is shared; each version lists which rows it shows, and in what order.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'content', 'resumes');
const OUT = resolve(ROOT, 'public', 'resume');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BUDGET = 960; // px of content on a Letter page with these margins
const FILL = 935;    // aim here; the rest is slack for other people's fonts

const read = (f) => readFileSync(resolve(SRC, f), 'utf8');
const css = read('style.css');
const highlights = read('highlights.html').trim();
mkdirSync(resolve(OUT, 'print'), { recursive: true });

let bad = false;
for (const v of ['events', 'education', 'business']) {
  const V = v[0].toUpperCase() + v.slice(1);
  const src = read(`${v}.html`);
  const meta = (k) => new RegExp(`<!-- ${k}: (.*?) -->`).exec(src)[1];
  // Highlights are shared rows; each version picks its own, in its own order.
  const rows = meta('highlights').split(', ').map((k) => {
    const row = highlights.split('\n').find((l) => l.startsWith(`<div class="hl"><b>${k}</b>`));
    if (!row) throw new Error(`${v}: no highlight row "${k}"`);
    return '  ' + row;
  });
  const ordered = `<section>\n  <h2>Highlights</h2>\n${rows.join('\n')}\n</section>`;
  const body = src.replace(/<!--.*?-->\n/g, '').replace('{{highlights}}', () => ordered).trim();
  const page = (extra = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>James Floyd — Resume (${V})</title>
<style>
@page { size: Letter; margin: 0.5in 0.55in; }
body { margin: 0; }
${css}${extra}</style>
</head>
<body>
<div class="r">
<header>
  <div class="name">JAMES FLOYD</div>
  <div class="tagline">${meta('tagline')}</div>
  <div class="contact">New York, NY · jamesfloydbiz@gmail.com · linkedin.com/in/jamesfloydl · ${meta('link')} · jamesfloyds.world/references</div>
</header>
${body}
</div>
</body>
</html>
`;
  const html = resolve(OUT, 'print', `${v}.html`);
  const pdf = resolve(OUT, `James-Floyd-Resume-${V}.pdf`);
  const chrome = (...a) => execFileSync(CHROME, ['--headless', '--disable-gpu', ...a], { stdio: ['ignore', 'pipe', 'ignore'] }).toString();

  // Measure at print width, through a throwaway copy.
  const measure = (extra = '') => {
    writeFileSync(html, page(`${extra}.r { width: 710px; }`).replace('</body>',
      '<script>document.title = "H" + Math.ceil(document.querySelector(".r").getBoundingClientRect().height)</script></body>'));
    return Number(/<title>H(\d+)/.exec(chrome('--dump-dom', `file://${encodeURI(html)}`))[1]);
  };
  // Share spare room out between the blocks, so a short version fills its page.
  const gaps = (body.match(/<section>|class="role"/g) || []).length;
  const air = Math.max(0, (FILL - measure()) / gaps).toFixed(2);
  const spaced = `.r { --air: ${air}px; }\n`;
  const height = measure(spaced);

  writeFileSync(html, page(spaced));
  chrome('--no-pdf-header-footer', `--print-to-pdf=${pdf}`, `file://${encodeURI(html)}`);
  const pages = (readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`${pages === 1 ? '✓' : '✗'} ${v}: ${pages} page, ${height}px of ${BUDGET}px`);
  if (pages !== 1) bad = true;
}
process.exit(bad ? 1 : 0);
