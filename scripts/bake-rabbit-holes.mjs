/**
 * Bake each rabbit-hole essay under content/rabbit-holes/*.md into a full
 * HTML page under site/writing/rabbit-holes/<slug>/index.html.
 *
 * Layout: a sticky thin vertical timeline down the left side listing every
 * era heading. The right column is the essay. IntersectionObserver marks the
 * current era as the user scrolls.
 *
 * On mobile the timeline collapses to a horizontal strip above the article.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CONTENT_DIR = resolve(ROOT, 'content', 'rabbit-holes');
const OUT_DIR = resolve(ROOT, 'site', 'writing', 'rabbit-holes');

// Explicit sections list per essay. A block whose exact text matches
// `name` becomes a new section; every other block is body content of the
// current section. `date` is an optional era range shown under the heading
// in both the timeline nav and the article.
const META = {
  'dear-parents': {
    title: 'Dear parents,',
    subtitle: 'this is how I would educate my kid.',
    reading: '~9 min',
    substack: 'https://jamesfloyd.substack.com/p/dear-parents',
    sections: [
      { name: 'Philosophy' },
      { name: 'Recommendations:' },
      { name: 'In ages 0-3',   sub: true },
      { name: 'In ages 3-6',   sub: true },
      { name: 'In ages 6-12',  sub: true },
      { name: 'In ages 12-18', sub: true },
      { name: 'In ages 18-24', sub: true },
      { name: 'Considerations' },
      { name: 'What if I have absolutely no other choice than public school?' },
      { name: 'Tools mentioned' },
      { name: 'Sources' },
    ],
  },
  'the-future-of-assessments': {
    title: 'The Future of Assessments',
    subtitle: 'Every story about a genius has the same scene in it. Nobody tests for it.',
    reading: '~8 min',
    sections: [
      { name: 'The future of assessments',   date: 'the missing half' },
      { name: 'So how is it tested?',        date: 'Ender, Darrow, Katniss' },
      { name: 'Has this been made for schools already?', date: 'no' },
      { name: 'The age of the captain',      date: '26 sheep, 10 goats' },
      { name: 'The nine dot problem',        date: 'since the 1930s' },
      { name: 'PISA, 2012',                  date: 'buttons that do nothing' },
      { name: 'Matchstick arithmetic',       date: 'Ohlsson' },
      { name: 'Each test is one time use',   date: 'the big issue' },
      { name: 'So I built one',              date: 'the MVP',
        href: '/builds/paradigm-shifts/' },
    ],
  },
  'state-of-american-schooling': {
    title: 'The State of American Schooling',
    subtitle: '60 million kids, a trillion dollars a year, and what the numbers actually say.',
    reading: '~20 min',
    sections: [
      { name: 'How many kids',                     date: '~60 million' },
      { name: 'Where they go to school',           date: '80% district' },
      { name: 'Governance and funding',            date: '$1T a year' },
      { name: 'Funding trends',                    date: '26x since 1920' },
      { name: 'School expenses and spending',      date: '79% people' },
      { name: 'Student academic performance',      date: 'PISA, TIMSS, PIRLS, PIAAC' },
      { name: 'The distribution of the losses',    date: 'what averages hide' },
      { name: 'Time in school',                    date: '20% of a childhood' },
      { name: 'Chronic absenteeism',               date: '22%' },
      { name: 'Teachers',                          date: '1 in 8 uncertified' },
      { name: 'Phonics',                           date: '2013 onward' },
      { name: 'Grade inflation',                   date: 'GPA up, ACT down' },
      { name: 'AI and tech adoption',              date: '2,982 apps' },
      { name: 'Birthrates and the future of school', date: '2028 - 2035' },
      { name: 'Summary and insights',              date: 'the takeaways' },
      { name: 'Sources',                           date: '74 references' },
    ],
  },
  'history-of-education': {
    title: 'A History of Education',
    subtitle: 'From play and imitation to Prussian classrooms — how schooling came to be.',
    reading: '~14 min',
    sections: [
      { name: 'Pre-Speech',                                   date: '~2M – 100k BCE' },
      { name: 'Writing Emerges',                              date: '~3200 BCE' },
      { name: 'Full Class Systems Emerge',                    date: '~2500 BCE onward' },
      { name: 'Sparta, Han, Confucius, Abbasid, Mesoamerica', date: '~2000 – 500 BCE' },
      { name: "Let's Begin to Follow Greece Now",             date: '~500 – 300 BCE' },
      { name: 'Rome',                                         date: '~300 BCE – 400 CE' },
      { name: 'Then comes the medieval ages',                 date: '~500 – 1400 CE' },
      { name: 'The Renaissance',                              date: '~1400 – 1600 CE' },
      { name: 'The Enlightenment',                            date: '~1680 – 1800' },
      { name: 'The Industrial Revolution',                    date: '~1760 – 1900 CE' },
      { name: 'Modern Era',                                   date: '~1900 – present' },
      { name: 'Myths',                                        date: '' },
    ],
  },
  'montessori-findings': {
    title: 'The Findings of Maria Montessori',
    subtitle: 'Fifty years of watching children, and what she concluded from it.',
    reading: '~10 min',
    sections: [
      { name: 'What did she find?',      date: 'the question' },
      { name: 'The four planes',         date: '0–6, 6–12, 12–18, 18–24' },
      { name: 'Auto-education',          date: 'the girl who did it 42 times' },
      { name: 'The absorbent mind',      date: 'the sensitive periods' },
      { name: 'Normalization',           date: 'her most contested claim' },
      { name: 'The prepared environment', date: 'real tools, child-sized' },
      { name: 'How a lesson works',      date: 'three hours, three steps' },
      { name: 'What each plane needs',   date: 'the prescriptions' },
      { name: 'The five great stories',  date: 'the second plane' },
      { name: 'Erdkinder',               date: 'the third plane' },
    ],
  },
  'maria-montessori': {
    title: 'The Story of Maria Montessori',
    subtitle: 'One of the first Italian women to be a doctor, education pioneer, defied Mussolini.',
    reading: '~9 min',
    sections: [
      { name: 'Chiaravalle, 1870',                date: 'the beginning' },
      { name: 'Getting into medical school',      date: '1890 – 1896' },
      { name: 'The asylum, and the crumbs',       date: 'what nobody else saw' },
      { name: 'The school for the insane',        date: 'Itard & Séguin' },
      { name: 'San Lorenzo',                      date: '6 January 1907' },
      { name: 'The learning explosions',          date: 'writing, then reading' },
      { name: 'Going viral, and then Mussolini',  date: '1909 – 1936' },
      { name: 'India, the Netherlands, and peace', date: '1939 – 1952' },
      { name: 'The method now',                   date: '~0.25 SD' },
      { name: 'Notes on the record',              date: 'sources' },
    ],
  },
  'coaching-and-motivation': {
    title: 'How to win trust and inspire young people',
    subtitle: 'Based on the science of motivating young people',
    reading: '~15 min',
    substack: 'https://jamesfloyd.substack.com/p/how-to-win-trust-and-inspire-people',
    sections: [
      { name: 'Motivating Young People' },
      { name: 'Beliefs' },
      { name: 'Self-Determination Theory',  sub: true },
      { name: 'Scientific Actions' },
      { name: 'Transparency Statement',     sub: true },
      { name: 'Wise Feedback',              sub: true },
      { name: 'Interventions',              sub: true },
      { name: 'Stress Arousal Reappraisal', sub: true },
      { name: 'Implementation Intentions',  sub: true },
      { name: 'Re-Attribution Training',    sub: true },
      { name: 'Guided Mastery',             sub: true },
      { name: 'Positive Welcoming',         sub: true },
      { name: 'Coaching Training',          sub: true },
      { name: 'Counter claims' },
      { name: 'Conclusion' },
      { name: 'TLDR' },
      { name: 'Sources' },
    ],
  },
  'learning-science': {
    title: 'How Humans Learn Best',
    subtitle: 'The science explained for parents',
    reading: '~12 min',
    substack: 'https://jamesfloyd.substack.com/p/how-humans-learn-best',
    sections: [
      { name: 'Step 1: Information consumption' },
      { name: 'Step 2: Hold in your working memory' },
      { name: 'Step 3: Encoding' },
      { name: 'Step 4: Retrieval' },
      { name: '1. Worked examples with faded support.', date: '~0.5–0.6 SD' },
      { name: '2. The ‘testing’ effect',                 date: '~0.50 SD' },
      { name: '3. Mastery sequencing',                   date: '~0.5 SD' },
      { name: '4. Spaced repetition',                    date: '~0.4–0.6 SD' },
      { name: '5. Interleaving',                         date: '~0.42 SD' },
      { name: '6. Feedback',                             date: '~0.4 SD' },
      { name: '7. Tutoring',                             date: '~0.37 SD' },
      { name: '8. Self Explanation',                     date: 'g ~0.55' },
      { name: 'The Bundle Example: Direct Instruction',  date: '~0.5–0.6 SD' },
      { name: 'The important concept: Cognitive Load Theory', date: 'a framework' },
      { name: 'TLDR:' },
      { name: 'Sources' },
    ],
  },
  'social-classes-and-mobility': {
    title: 'Social Classes and Mobility',
    subtitle: 'How class emerged, hardened, and softened across ten thousand years.',
    reading: '~15 min',
    sections: [
      { name: 'Pre-Speech',                         date: '~2M – 100k BCE' },
      { name: 'Speech Emerges',                     date: '~100k – 50k BCE' },
      { name: 'Symbolism Emerges',                  date: '~50k – 12k BCE' },
      { name: 'Social Classes Emerge',              date: '~12k – 4000 BCE' },
      { name: 'Writing Emerges',                    date: '~3200 BCE' },
      { name: 'Full Class Systems Emerge',          date: '~3000 BCE onward' },
      { name: 'Different takes on Social Mobility', date: '~600 BCE – 500 CE' },
      { name: 'Rome',                               date: '~300 BCE – 400 CE' },
      { name: 'Then comes the medieval ages',       date: '~500 – 1400 CE' },
      { name: 'The Renaissance',                    date: '~1400 – 1600 CE' },
      { name: 'The Enlightenment',                  date: '~1680 – 1800' },
      { name: 'The Industrial Revolution',          date: '~1760 – 1980 CE' },
      { name: '1980-2020s',                         date: '~1980 – now' },
      { name: 'Today',                              date: '' },
    ],
  },
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function escAttr(s) { return esc(s); }

// Inline emphasis, applied AFTER escaping so the markdown can never smuggle
// in markup: **bold** and *italic*. Bold runs first, or its pair of stars
// would be eaten by the italic rule.
function emph(s) {
  return String(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    // [text](https://...) — an inline link. Runs on the escaped string like the
    // rest, and only an http(s) address with no quote or bracket in it matches,
    // so nothing but a plain link can come out of it.
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s()<>"']+)\)/g,
      '<a class="rh-a" href="$2" target="_blank" rel="noopener">$1</a>');
}
// Superscript digit runs in the prose (¹²³⁴⁵...) become links down to the
// numbered source. Applied AFTER escaping, exactly like emph(), so a document
// still cannot smuggle markup through this path.
const SUPS = { '\u2070':'0','\u00b9':'1','\u00b2':'2','\u00b3':'3','\u2074':'4',
               '\u2075':'5','\u2076':'6','\u2077':'7','\u2078':'8','\u2079':'9' };
const SUPRUN = '[\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+';
function sup(s) {
  // A group of citations is written with a thin space between the runs
  // (15\u200916), so consecutive references render as one marker reading
  // "15,16" rather than colliding into the nonexistent source 1516.
  const re = new RegExp(SUPRUN + '(?:\u2009' + SUPRUN + ')*', 'g');
  return String(s).replace(re, (group) => {
    const links = group.split('\u2009').map((run) => {
      const n = Array.from(run).map((c) => SUPS[c]).join('');
      return `<a href="#src-${n}">${n}</a>`;
    }).join(',');
    return `<sup class="rh-fn">${links}</sup>`;
  });
}

// Bare URLs in a source line become links. The string arriving here has
// already been escaped, so `&` is `&amp;` — which is what an href wants
// anyway. Trailing sentence punctuation is left outside the link.
function linkify(escaped) {
  return String(escaped).replace(/(?<!href=")https?:\/\/[^\s<)\]]+/g, (u) => {
    const clean = u.replace(/[.,;:]+$/, '');
    const tail = u.slice(clean.length);
    const label = clean.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return `<a class="rh-src__link" href="${clean}" target="_blank" rel="noopener">${label}</a>${tail}`;
  });
}

function slugify(s) {
  return String(s).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'section';
}

// Parse the markdown into an ordered list of sections using the explicit
// section list from META. Each META entry has `name` (matched against MD
// heading lines) and optional `date` (era range shown in nav + article).
function parse(md, sectionSpec) {
  const dateByName = new Map(sectionSpec.map((s) => [s.name.trim(), s.date || '']));
  /* A section heading can point at the thing the section is about. The URL
     comes from META here, never from the document, so it goes into the page
     without ever passing through the prose path. */
  const hrefByName = new Map(sectionSpec.map((s) => [s.name.trim(), s.href || '']));
  /* `sub: true` marks a heading that sits under the one before it: an h3 in
     the article, an indented dot in the timeline. */
  const subByName = new Map(sectionSpec.map((s) => [s.name.trim(), !!s.sub]));
  const blocks = md
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/g)
    .map((b) => b.replace(/\s+$/g, '').replace(/^\s+/g, ''))
    .filter(Boolean);

  const sections = [];
  let cur = null;

  const startSection = (heading) => {
    cur = { heading, date: dateByName.get(heading) || '',
            href: hrefByName.get(heading) || '',
            sub: subByName.get(heading) || false, blocks: [] };
    sections.push(cur);
  };

  for (const block of blocks) {
    const singleLine = !block.includes('\n');
    if (singleLine && dateByName.has(block.trim())) {
      startSection(block.trim());
      continue;
    }
    if (!cur) startSection(''); // leading un-headed content
    cur.blocks.push(block);
  }
  return sections;
}

function renderBlock(block) {
  const lines = block.split('\n').map((l) => l.replace(/\s+$/, ''));

  /* A standalone figure: `![alt](/path.jpg)` on its own line, with everything
     after it in the same block becoming the caption. Parsed off the RAW line
     before escaping, then both src and alt go through escAttr — same order as
     emph(), so the markdown can never smuggle markup into the page. */
  const fig = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(lines[0] || '');
  if (fig) {
    const alt = fig[1], src = fig[2];
    const caption = lines.slice(1).join(' ').replace(/\s+/g, ' ').trim();
    return '<figure class="rh-figure">' +
      `<img src="${escAttr(src)}" alt="${escAttr(alt)}" loading="lazy" decoding="async">` +
      (caption ? `<figcaption>${emph(esc(caption))}</figcaption>` : '') +
      '</figure>';
  }

  /* A rule between two parts of a section: a block that is exactly `---`. */
  if (lines.length === 1 && lines[0] === '---') return '<hr class="rh-rule">';

  /* A pull quote: every line of the block starting with "> ". */
  if (lines.length && lines.every((l) => /^>\s?/.test(l))) {
    const body = lines.map((l) => l.replace(/^>\s?/, '')).join(' ').replace(/\s+/g, ' ').trim();
    return `<blockquote class="rh-quote">${emph(esc(body))}</blockquote>`;
  }

  /* A markdown table: every line pipe-delimited, with the second line the
     header rule. Wrapped in an overflow-x container so a wide table scrolls
     inside itself on a phone rather than pushing the whole article sideways. */
  if (lines.length > 2 &&
      lines.every((l) => /^\s*\|.*\|\s*$/.test(l)) &&
      /^[\s|:-]+$/.test(lines[1])) {
    const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const head = cells(lines[0]);
    const body = lines.slice(2).map(cells);
    return '<div class="rh-tablewrap"><table class="rh-table"><thead><tr>' +
      head.map((h) => `<th>${emph(esc(h))}</th>`).join('') +
      '</tr></thead><tbody>' +
      body.map((r) => '<tr>' + r.map((c) => `<td>${sup(emph(esc(c)))}</td>`).join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  const bulletLines = lines.filter((l) => /^-\s+/.test(l));
  const numberedLines = lines.filter((l) => /^\d+\.\s+/.test(l));

  // Pure bullet list
  if (bulletLines.length === lines.length && lines.length > 0) {
    return '<ul class="rh-list">' +
      lines.map((l) => `<li>${sup(emph(esc(l.replace(/^-\s+/, ''))))}</li>`).join('') +
      '</ul>';
  }
  // Pure numbered list
  if (numberedLines.length === lines.length && lines.length > 1) {
    return '<ol class="rh-list">' +
      lines.map((l) => `<li>${sup(emph(esc(l.replace(/^\d+\.\s+/, ''))))}</li>`).join('') +
      '</ol>';
  }
  // Mixed: first line intro, remainder bullets/numbers → intro <p> then list
  if ((bulletLines.length > 0 || numberedLines.length > 0) && lines.length > 1) {
    const intro = [];
    const rest = [];
    let inList = false;
    for (const l of lines) {
      const isBullet = /^-\s+/.test(l);
      const isNumbered = /^\d+\.\s+/.test(l);
      if (isBullet || isNumbered) inList = true;
      if (!inList) intro.push(l);
      else rest.push(l);
    }
    const allNumbered = rest.every((l) => /^\d+\.\s+/.test(l));
    const tag = allNumbered ? 'ol' : 'ul';
    const items = rest.map((l) => `<li>${emph(esc(l.replace(/^(-\s+|\d+\.\s+)/, '')))}</li>`).join('');
    return (intro.length ? `<p>${emph(esc(intro.join(' ')))}</p>` : '') +
      `<${tag} class="rh-list">${items}</${tag}>`;
  }
  // Plain paragraph — collapse internal line breaks into spaces (soft wrap)
  const paragraph = sup(emph(esc(lines.join(' ').replace(/\s+/g, ' ').trim())));
  return `<p>${paragraph}</p>`;
}

// A section named exactly "Sources" is rendered as one collapsed <details>
// rather than as prose. Each block of the form `N. text` becomes a numbered
// item the superscript markers can jump to. Kept shut by default because 70-odd
// citations under an essay is a wall; anyone who wants them is one click away.
const SOURCES_HEADING = 'Sources';
function renderSourcesSection(s) {
  /* A source list written as plain bullets (labels and links) keeps its own
     shape inside the same collapsed box. A bullet that opens with a superscript
     number is the source that footnote in the prose jumps to. */
  if (!s.blocks.some((b) => /^\d+\.\s/.test(b.trim()))) {
    const count = s.blocks.join('\n').split('\n').filter((l) => /^-\s+/.test(l.trim())).length;
    return `        <section id="${slugify(s.heading)}" class="rh-section">
          <details class="rh-sources">
            <summary><span class="rh-sources__k">Sources</span><span class="rh-sources__n">${count} references &mdash; tap to open</span></summary>
            <div class="rh-sources__body">
            ${s.blocks.map(renderBlock).join('\n            ').replace(
              /<li><sup class="rh-fn"><a href="#src-(\d+)">\d+<\/a><\/sup>\s*/g,
              '<li id="src-$1"><span class="rh-src__n">$1</span> ')}
            </div>
          </details>
        </section>`;
  }
  const items = s.blocks.map((block) => {
    const raw = block.split('\n').map((l) => l.trim()).join(' ').replace(/\s+/g, ' ').trim();
    const m = /^(\d+)\.\s*(.*)$/.exec(raw);
    if (!m) return `<li class="rh-src__note">${linkify(emph(esc(raw)))}</li>`;
    return `<li id="src-${m[1]}" value="${m[1]}">${linkify(emph(esc(m[2])))}</li>`;
  }).join('\n            ');
  const n = s.blocks.filter((b) => /^\d+\.\s/.test(b.trim())).length;
  return `        <section id="${slugify(s.heading)}" class="rh-section">
          <details class="rh-sources">
            <summary><span class="rh-sources__k">Sources</span><span class="rh-sources__n">${n} references &mdash; tap to open</span></summary>
            <ol class="rh-sources__list">
            ${items}
            </ol>
          </details>
        </section>`;
}

function renderSections(sections) {
  const withIds = sections.map((s, i) => ({
    ...s,
    id: s.heading ? slugify(s.heading) : `intro-${i}`,
  }));
  const timelineItems = withIds
    .filter((s) => s.heading)
    .map(
      (s, idx) => `        <li class="rh-timeline__item${s.sub ? ' rh-timeline__item--sub' : ''}${idx === 0 ? ' is-active' : ''}" data-section="${s.id}">
          <a class="rh-timeline__link" href="#${s.id}">
            <span class="rh-timeline__name">${esc(s.heading)}</span>${s.date ? `
            <span class="rh-timeline__date">${esc(s.date)}</span>` : ''}
          </a>
        </li>`
    )
    .join('\n');

  const articleHtml = withIds
    .map((s) => {
      if (s.heading === SOURCES_HEADING) return renderSourcesSection(s);
      const name = s.href
        ? `<a class="rh-section__to" href="${escAttr(s.href)}">${esc(s.heading)}</a>`
        : esc(s.heading);
      const heading = s.heading
        ? `<${s.sub ? 'h3' : 'h2'}>${name}${s.date ? ` <span class="rh-section__date">${esc(s.date)}</span>` : ''}</${s.sub ? 'h3' : 'h2'}>`
        : '';
      const body = s.blocks.map(renderBlock).join('\n');
      return `        <section id="${s.id}" class="rh-section${s.sub ? ' rh-section--sub' : ''}">\n${heading ? `          ${heading}\n` : ''}          ${body.split('\n').join('\n          ')}\n        </section>`;
    })
    .join('\n');

  return { timelineItems, articleHtml };
}

function pageTemplate(slug, meta, timelineItems, articleHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.subtitle)}">
  <link rel="canonical" href="https://jamesfloyds.world/writing/rabbit-holes/${slug}/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": "https://jamesfloyds.world/writing/rabbit-holes/${slug}/#article",
    "headline": "${esc(meta.title)}",
    "url": "https://jamesfloyds.world/writing/rabbit-holes/${slug}/",
    "isPartOf": { "@id": "https://jamesfloyds.world/#website" },
    "author": { "@id": "https://jamesfloyds.world/#james" },
    "publisher": { "@id": "https://jamesfloyds.world/#james" }
  }
  </script>

  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.subtitle)}">
  <meta property="og:url" content="https://jamesfloyds.world/writing/rabbit-holes/${slug}/">

  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=DM+Mono:wght@300;400&family=Lora:ital,wght@0,400;0,500;1,400&family=Space+Mono:wght@400;700&display=swap">
  <link rel="stylesheet" href="/css/site.css">

  <style>
    .rh-shell {
      display: grid;
      grid-template-columns: 220px minmax(0, 720px);
      gap: 56px;
      max-width: 1080px;
      margin: 0 auto;
      padding: 0 clamp(16px, 4vw, 24px);
    }

    /* Timeline (left column, sticky) */
    .rh-timeline {
      position: sticky;
      top: 96px;
      align-self: start;
      max-height: calc(100vh - 120px);
      max-height: calc(100dvh - 120px);
      overflow-y: auto;
      padding-right: 8px;
      scrollbar-width: thin;
    }
    .rh-timeline__list {
      list-style: none;
      padding: 0;
      margin: 0;
      position: relative;
    }
    .rh-timeline__list::before {
      content: '';
      position: absolute;
      left: 4px;
      top: 6px;
      bottom: 6px;
      width: 1px;
      background: var(--fg-15);
    }
    .rh-timeline__item {
      position: relative;
      padding: 0 0 12px 22px;
    }
    .rh-timeline__item::before {
      content: '';
      position: absolute;
      left: 1px;
      top: 6px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--bg, #000);
      border: 1px solid var(--fg-35);
      box-sizing: border-box;
      transition: background 0.2s, border-color 0.2s;
    }
    /* The dot for the section you are in. Sage, like everything else on the
       page you can act on, and the one saturated thing in the left column. */
    .rh-timeline__item.is-active::before {
      background: var(--green);
      border-color: var(--green);
    }
    .rh-timeline__item--sub { padding-left: 34px; }
    .rh-timeline__item--sub::before { left: 14px; top: 7px; width: 5px; height: 5px; }
    .rh-timeline__link {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--fg-45);
      text-decoration: none;
      line-height: 1.5;
      transition: color 0.2s;
    }
    .rh-timeline__link:hover { color: var(--fg-80); }
    .rh-timeline__item.is-active .rh-timeline__link { color: var(--fg); }
    .rh-timeline__name { display: block; }
    .rh-timeline__date {
      display: block;
      font-size: 0.62rem;
      letter-spacing: 0.05em;
      color: var(--brown-45);
      text-transform: none;
      margin-top: 2px;
    }
    .rh-timeline__item.is-active .rh-timeline__date { color: var(--brown); }

    /* Article (right column) */
    .rh-article { max-width: 680px; min-width: 0; }
    .rh-article__masthead {
      margin-bottom: 48px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--fg-15);
    }
    .rh-article__eyebrow {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--brown);
      margin-bottom: 12px;
    }
    .rh-article__title {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 700;
      font-size: clamp(2rem, 5vw, 3rem);
      line-height: 1.15;
      margin: 0 0 12px 0;
      color: var(--fg);
    }
    .rh-article__subtitle {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 1.05rem;
      line-height: 1.5;
      color: var(--fg-70);
      margin: 0 0 8px 0;
    }
    .rh-article__meta {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--brown-70);
    }
    .rh-article__ss { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
    .rh-article__ss:hover { color: var(--fg); }
    .rh-rule { border: 0; border-top: 1px solid var(--fg-15); margin: 36px 0; }

    .rh-section { margin-bottom: 40px; scroll-margin-top: 96px; }
    .rh-section h2 {
      font-family: var(--font-mono);
      font-size: 0.85rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--fg-80);
      margin: 0 0 20px 0;
      padding-top: 16px;
      border-top: 1px solid var(--fg-15);
    }
    /* A sub-heading: same face as the h2, smaller, and without the rule, so it
       reads as part of the section above it. */
    .rh-section h3 {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: var(--fg-70);
      margin: 0 0 16px 0;
    }
    .rh-a { color: inherit; text-decoration: none; border-bottom: 1px solid var(--fg-35); }
    .rh-a:hover, .rh-a:focus-visible { color: var(--green); border-bottom-color: var(--green); }
    /* A heading that goes somewhere says so, quietly — the arrow is the tell,
       since an underline on a heading this small reads as a mistake. */
    .rh-section__to { color: inherit; text-decoration: none; border-bottom: 1px solid var(--green-30); }
    .rh-section__to::after { content: ' →'; }
    .rh-section__to:hover, .rh-section__to:focus-visible {
      color: var(--green); border-bottom-color: var(--green); }
    .rh-section__date {
      display: inline-block;
      margin-left: 10px;
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      color: var(--brown);
      text-transform: none;
      font-weight: normal;
    }
    .rh-section p {
      font-family: 'Lora', Georgia, serif;
      font-size: 1.02rem;
      line-height: 1.8;
      color: var(--fg-80);
      margin: 0 0 1rem 0;
    }
    .rh-quote {
      margin: 1.8rem 0;
      padding: 0 0 0 20px;
      border-left: 2px solid var(--brown-45);
      font-family: 'Lora', Georgia, serif;
      font-size: 1.18rem;
      line-height: 1.65;
      font-style: italic;
      color: var(--fg);
    }
    /* Footnote markers. Small, dim, and out of the way — the prose has to read
       without them, and a reader who wants the receipt clicks through. */
    .rh-fn { font-size: 0.62em; line-height: 0; vertical-align: super; margin-left: 1px; }
    .rh-fn a { color: var(--fg-40); text-decoration: none; }
    .rh-fn a:hover { color: var(--green); }

    /* Sources, collapsed. Seventy-odd citations under an essay is a wall, so it
       stays shut until asked for. */
    .rh-sources { border: 1px solid var(--fg-12); border-radius: 10px; margin: 2.4rem 0 0;
      background: hsl(0 0% 3%); }
    .rh-sources > summary { list-style: none; cursor: pointer; display: flex; flex-wrap: wrap;
      align-items: baseline; gap: 12px; padding: 16px 18px; min-height: 44px;
      box-sizing: border-box; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
    .rh-sources > summary::-webkit-details-marker { display: none; }
    .rh-sources > summary:focus-visible { outline: 2px solid var(--fg-40); outline-offset: 2px; border-radius: 10px; }
    .rh-sources__k { font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.2em;
      text-transform: uppercase; color: var(--fg-70); }
    .rh-sources__n { font-family: var(--font-mono); font-size: 0.62rem; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--fg-40); }
    .rh-sources[open] > summary .rh-sources__n::after { content: ''; }
    .rh-sources__list { margin: 0; padding: 0 18px 20px 44px; }
    .rh-sources__list li { font-family: var(--font-serif); font-size: 0.88rem; line-height: 1.65;
      color: var(--fg-60); margin-bottom: 12px; overflow-wrap: anywhere; }
    .rh-sources__list li:target { color: var(--fg-85); }
    .rh-sources__list li strong { color: var(--fg-85); }
    .rh-sources__body { padding: 0 18px 10px; }
    .rh-src__n { font-family: var(--font-mono); font-size: 0.72em; color: var(--fg-40); margin-right: 2px; }
    .rh-sources__body li:target { color: var(--fg-85); }
    .rh-sources li[id] { scroll-margin-top: 96px; }
    .rh-section .rh-sources__body p,
    .rh-section .rh-sources__body .rh-list { font-family: var(--font-serif); font-size: 0.88rem;
      line-height: 1.65; color: var(--fg-60); overflow-wrap: anywhere; }
    .rh-section .rh-sources__body p { margin: 0 0 8px; }
    .rh-section .rh-sources__body p strong { color: var(--fg-85); }
    .rh-section .rh-sources__body .rh-list { margin: 0 0 16px; }
    .rh-sources__body .rh-a { border-bottom-color: var(--fg-20); }
    .rh-src__link { color: var(--fg-50); text-decoration: none; border-bottom: 1px solid var(--fg-20); }
    .rh-src__link:hover { color: var(--fg-85); border-bottom-color: var(--fg-50); }

    .rh-tablewrap { overflow-x: auto; margin: 1.4rem 0; -webkit-overflow-scrolling: touch; }
    .rh-table {
      border-collapse: collapse;
      width: 100%;
      min-width: 420px;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      line-height: 1.55;
    }
    .rh-table th {
      text-align: left;
      font-weight: 600;
      color: var(--fg-55);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-size: 0.66rem;
      padding: 0 14px 8px 0;
      border-bottom: 1px solid var(--fg-15);
      white-space: nowrap;
    }
    .rh-table td {
      padding: 10px 14px 10px 0;
      border-bottom: 1px solid var(--fg-15);
      color: var(--fg-80);
      vertical-align: top;
    }
    .rh-table tr:last-child td { border-bottom: 0; }
    .rh-table td:first-child { color: var(--fg); font-weight: 600; white-space: nowrap; }

    .rh-figure {
      margin: 1.6rem 0;
    }
    .rh-figure img {
      display: block;
      /* natural size, never upscaled — these are 1914 halftones and the
         portrait is only 312px wide, so width:100% blew it up to 680 and
         turned it to mush. max-width still shrinks them on a phone. */
      max-width: 100%;
      height: auto;
      margin: 0 auto;
      border-radius: 3px;
      border: 1px solid var(--fg-15);
      /* these are 1914 halftones — a warm, slightly lifted rendering suits
         them better than pinning them to a pure-black page */
      filter: sepia(0.12) contrast(1.02);
    }
    .rh-figure figcaption {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      line-height: 1.6;
      letter-spacing: 0.02em;
      color: var(--brown-70);
      margin-top: 10px;
    }
    .rh-section .rh-list {
      font-family: 'Lora', Georgia, serif;
      font-size: 1rem;
      line-height: 1.75;
      color: var(--fg-80);
      padding-left: 20px;
      margin: 0 0 1rem 0;
    }
    .rh-section .rh-list li { margin-bottom: 6px; }

    .rh-back {
      display: inline-block;
      margin: 48px 0 24px;
      font-family: var(--font-mono);
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--fg-55);
      text-decoration: none;
    }
    .rh-back:hover { color: var(--fg); }
    .rh-back--top {
      margin: 0 0 24px 0;
      grid-column: 1 / -1;
    }

    /* Mobile: timeline collapses to a horizontal chip row above the article */
    @media (max-width: 900px) {
      .rh-shell {
        /* minmax(0, 1fr), not 1fr. A bare 1fr is minmax(AUTO, 1fr), and an
           auto minimum refuses to shrink below its content — so the table's
           420px min-width grew this column to 420 inside a 320px phone and
           an ancestor quietly clipped the right-hand column off. */
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;
      }
      .rh-timeline {
        position: static;
        max-height: none;
        overflow-x: auto;
        overflow-y: visible;
        padding-right: 0;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--fg-15);
        white-space: nowrap;
      }
      .rh-timeline__list { display: inline-flex; gap: 4px; }
      .rh-timeline__list::before { display: none; }
      .rh-timeline__item {
        display: inline-block;
        padding: 6px 10px;
        border: 1px solid var(--fg-15);
        border-radius: 999px;
        flex-shrink: 0;
      }
      .rh-timeline__item::before { display: none; }
      .rh-timeline__item.is-active {
        background: var(--fg-10, rgba(255,255,255,0.08));
        border-color: var(--fg-35);
      }
      .rh-timeline__link { font-size: 0.68rem; }
      .rh-timeline__date { display: none; }
      .rh-article__title { font-size: 1.75rem; }
      .rh-section__date { display: block; margin-left: 0; margin-top: 4px; }
    }
  </style>
</head>
<body>

  <header class="site-header anim-slide-dn">
    <a href="/" class="site-header__logo" aria-label="Return to home"><img src="/logo.svg" alt="JF"></a>
    <button class="site-header__menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav">Menu</button>
  </header>

  <nav class="site-nav" id="site-nav" aria-label="Main navigation">
    <ul class="site-nav__list">
      <li class="site-nav__item"><a href="/sonder/" class="site-nav__link">Sonder Series</a></li>
      <li class="site-nav__item"><a href="/portfolio/" class="site-nav__link">Portfolio</a></li>
      <li class="site-nav__item" data-has-sub>
        <a href="/projects/" class="site-nav__link">Projects</a>
        <div class="site-nav__sub">
          <a href="/portfolio/" class="site-nav__sub-link">Portfolio</a>
          <a href="/resume/" class="site-nav__sub-link">Resume</a>
          <a href="/references/" class="site-nav__sub-link">References</a>
        </div>
      </li>
      <li class="site-nav__item" data-has-sub>
        <a href="/content/" class="site-nav__link">Content</a>
        <div class="site-nav__sub">
          <a href="/writing/" class="site-nav__sub-link">Writing</a>
          <a href="/poems/" class="site-nav__sub-link">Poems</a>
          <a href="/photography/" class="site-nav__sub-link">Photography</a>
          <a href="/pictures/" class="site-nav__sub-link">Memories</a>
        </div>
      </li>
      <li class="site-nav__item"><a href="/network/" class="site-nav__link">Network</a></li>
      <li class="site-nav__item"><a href="/blueprints/" class="site-nav__link">Blueprints</a></li>
      <li class="site-nav__item" style="margin-top:24px;"><a href="/" class="site-nav__back">Back to Gallery</a></li>
    </ul>
    <button class="site-nav__close" id="nav-close">Close</button>
  </nav>

  <main class="page">
    <div class="rh-shell anim-fade-up" style="animation-delay:0.3s">

      <a href="/writing/#rabbit-holes" class="rh-back rh-back--top">← Back to Writing</a>

      <aside class="rh-timeline" aria-label="Essay timeline">
        <ol class="rh-timeline__list">
${timelineItems}
        </ol>
      </aside>

      <article class="rh-article">
        <header class="rh-article__masthead">
          <span class="rh-article__eyebrow">Rabbit Hole · ${esc(meta.reading)}</span>
          <h1 class="rh-article__title">${esc(meta.title)}</h1>
          <p class="rh-article__subtitle">${esc(meta.subtitle)}</p>
          <p class="rh-article__meta">by James Floyd${meta.substack ? ` · <a class="rh-article__ss" href="${escAttr(meta.substack)}" target="_blank" rel="noopener">Read on Substack ↗</a>` : ''}</p>
        </header>

        <div id="rh-readable">
${articleHtml}
        </div>

        <a href="/writing/#rabbit-holes" class="rh-back">← Back to Writing</a>
      </article>

    </div>
  </main>

  <script>
    // ── Nav (menu open/close), copy of the pattern used across the site
    (function() {
      var btn = document.getElementById('menu-btn');
      var nav = document.getElementById('site-nav');
      var close = document.getElementById('nav-close');
      if (btn && nav) {
        btn.addEventListener('click', function() {
          var open = nav.classList.toggle('is-open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
      if (close && nav) {
        close.addEventListener('click', function() {
          nav.classList.remove('is-open');
          btn && btn.setAttribute('aria-expanded', 'false');
        });
      }
    })();

    // ── Timeline highlight: mark the section whose heading has most recently
    //    crossed a "read line" 30% down from the top of the viewport. Simple
    //    scroll listener beats IntersectionObserver here because a long
    //    section keeps intersecting even after the reader has moved past.
    (function() {
      var sections = Array.from(document.querySelectorAll('.rh-section'));
      var itemMap = new Map();
      document.querySelectorAll('.rh-timeline__item').forEach(function(it) {
        itemMap.set(it.dataset.section, it);
      });
      if (!sections.length || !itemMap.size) return;

      var lastActive = null;
      function update() {
        var readLine = window.innerHeight * 0.3;
        var active = sections[0];
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= readLine) active = sections[i];
          else break;
        }
        if (active === lastActive) return;
        lastActive = active;
        itemMap.forEach(function(it) { it.classList.remove('is-active'); });
        var el = itemMap.get(active.id);
        if (el) {
          el.classList.add('is-active');
          // On mobile the timeline is a horizontal chip strip at the top of the
          // page. Keep the active chip centered by scrolling ONLY the strip
          // horizontally — never el.scrollIntoView(), which also scrolls the
          // window vertically and yanks the reader back up to the top.
          if (window.innerWidth <= 900) {
            var strip = el.closest('.rh-timeline');
            if (strip && strip.scrollWidth > strip.clientWidth) {
              strip.scrollTo({
                left: el.offsetLeft - strip.clientWidth / 2 + el.offsetWidth / 2,
                behavior: 'smooth'
              });
            }
          }
        }
      }
      var ticking = false;
      window.addEventListener('scroll', function() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function() { update(); ticking = false; });
      }, { passive: true });
      update();
    })();

    // ── A footnote number opens the Sources box before jumping to its source
    (function() {
      function reveal(hash) {
        if (!/^#src-\d+$/.test(hash)) return;
        var li = document.getElementById(hash.slice(1));
        var box = li && li.closest('details');
        if (!box) return;
        box.open = true;
        li.scrollIntoView({ block: 'center' });
      }
      document.addEventListener('click', function(e) {
        var a = e.target.closest && e.target.closest('.rh-fn a');
        if (a) reveal(a.getAttribute('href'));
      });
      reveal(location.hash);
    })();
  </script>
  <!-- GoatCounter: pageview counts only. No cookies, nothing stored per visitor.
       Guarded on the hostname so local previews and builds stay out of the stats.
       This template regenerates its pages, so the tag has to live here too. -->
  <script>
    if (location.hostname === 'jamesfloyds.world') {
      var gc = document.createElement('script');
      gc.async = true;
      gc.src = 'https://gc.zgo.at/count.js';
      gc.setAttribute('data-goatcounter', 'https://jamesfloyd.goatcounter.com/count');
      document.head.appendChild(gc);
    }
  </script>
</body>
</html>
`;
}

function bake() {
  if (!existsSync(CONTENT_DIR)) {
    console.log('  ! no content/rabbit-holes/ directory, skipping');
    return;
  }
  const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const meta = META[slug];
    if (!meta) {
      console.warn(`  ! no META entry for ${slug}, skipping`);
      continue;
    }
    const md = readFileSync(resolve(CONTENT_DIR, file), 'utf8');
    const sections = parse(md, meta.sections || []);
    const { timelineItems, articleHtml } = renderSections(sections);
    const html = pageTemplate(slug, meta, timelineItems, articleHtml);
    const outDir = resolve(OUT_DIR, slug);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(resolve(outDir, 'index.html'), html);
    const headingCount = sections.filter((s) => s.heading).length;
    console.log(`✓ baked rabbit-hole "${slug}" — ${headingCount} sections`);
  }
}

bake();
