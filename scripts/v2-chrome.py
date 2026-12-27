"""Put the v2 top bar, footer and Ask AI button on the site's main pages.

    python3 scripts/v2-chrome.py            # every page in PAGES
    python3 scripts/v2-chrome.py site/x/index.html

Safe to run again: everything it adds sits between <!-- v2:… --> markers and is
replaced, not duplicated. To take a page back to its old look, delete the marked
blocks (or remove the page from PAGES and run with --strip).
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

PAGES = """
404.html index.html work/index.html projects/index.html world/index.html
writing/index.html
writing/rabbit-holes/*/index.html writing/updates/*/index.html
resume/index.html portfolio/index.html portfolio/events/index.html
projects/tech-builds/index.html references/index.html
education/index.html network/index.html content/index.html
pictures/index.html sidequests/index.html events/index.html
blueprints/index.html blueprints/books/index.html blueprints/mental-models/index.html
mentor-mindset/index.html
""".split()

SOCIAL = """<div class="v2social">
    <a href="https://x.com/jamesfloydswrld" aria-label="X" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
    <a href="https://www.instagram.com/jamesfloydsworld/" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg></a>
    <a href="https://www.linkedin.com/in/jamesfloydl/" aria-label="LinkedIn" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="9" width="4" height="12"/><circle cx="5" cy="5" r="2.2"/><path d="M10 9h3.8v1.8c.6-1.1 2-2.1 4-2.1 3.3 0 4.2 2 4.2 5.2V21h-4v-6.2c0-1.6-.3-2.7-1.9-2.7S14 13.3 14 15v6h-4z"/></svg></a>
    <a href="https://www.youtube.com/@jamesfloydsworld" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none"/></svg></a>
    <a href="https://jamesfloyd.substack.com/" aria-label="Stay updated with James" data-tip="Stay updated with James" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 3h15v2.4h-15zM4.5 7.4h15v2.4h-15zM4.5 11.8h15V21L12 16.9 4.5 21z"/></svg></a>
    <a href="mailto:jamesfloydbiz@gmail.com" aria-label="Email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg></a>
  </div>"""

def bar(home=False):
    why = '<a href="#letter" data-open>Why</a>' if home else '<a href="/#letter">Why</a>'
    return f"""<!-- v2:bar -->
<header class="v2bar">
  <a class="v2bar__logo" href="/" aria-label="James Floyd, home"><img src="/brand/monogram-paper.svg" alt="JF" width="32" height="32"></a>
  <nav class="v2bar__menu" aria-label="Main">
    <span class="v2glass" aria-hidden="true"></span>
    {why}
    <a href="/writing/">Writing</a>
    <a href="/work/">Work</a>
    <a href="/world/">World</a>
  </nav>
  {SOCIAL}
</header>
<!-- /v2:bar -->"""

FOOT = f"""<!-- v2:foot -->
<footer class="v2foot">
  <form class="v2sub" action="https://jamesfloyd.substack.com/api/v1/free?nojs=true" method="post" target="_blank">
    <label for="v2email">Stay updated with James things</label>
    <div class="v2sub__row">
      <input id="v2email" type="email" name="email" placeholder="your@email.com" autocomplete="email" required>
      <button type="submit">Subscribe</button>
    </div>
  </form>
  <div class="v2foot__row"><span>jamesfloyds.world</span><span>&copy; 2026</span>{SOCIAL}</div>
</footer>
<div class="v2ask">
  <form class="v2ask__bar" id="v2ask-bar" autocomplete="off">
    <div class="v2ask__ais" role="radiogroup" aria-label="Ask with">
      <button type="button" role="radio" style="--i:0" data-ai="chatgpt" aria-checked="true">ChatGPT</button>
      <button type="button" role="radio" style="--i:1" data-ai="google" aria-checked="false">Google AI</button>
      <button type="button" role="radio" style="--i:2" data-ai="claude" aria-checked="false">Claude</button>
      <button type="button" role="radio" style="--i:3" data-ai="perplexity" aria-checked="false">Perplexity</button>
      <button type="button" role="radio" style="--i:4" data-ai="grok" aria-checked="false">Grok</button>
    </div>
    <div class="v2ask__field">
      <input type="text" name="q" aria-label="Your question about James" placeholder="Who is James Floyd?" maxlength="300">
      <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
    </div>
  </form>
  <button class="v2ask__btn" type="button" aria-expanded="false" aria-controls="v2ask-bar"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>Ask AI</button>
</div>
<script src="/js/v2.js" defer></script>
<!-- /v2:foot -->"""

HEAD = '<!-- v2:head --><link rel="stylesheet" href="/css/v2.css"><!-- /v2:head -->'

def strip(t):
    return re.sub(r'\n?<!-- v2:(head|bar|foot) -->.*?<!-- /v2:\1 -->\n?', '\n', t, flags=re.S)

def apply(path, do_strip=False):
    t = strip(path.read_text(encoding='utf-8'))
    if not do_strip:
        home = path == ROOT / 'site' / 'index.html'
        t = t.replace('</head>', HEAD + '\n</head>', 1)
        t = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '\n' + bar(home), t, count=1)
        i = t.rfind('</body>')
        t = t[:i] + FOOT + '\n' + t[i:]
    path.write_text(t, encoding='utf-8')

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    do_strip = '--strip' in sys.argv
    files = [pathlib.Path(a).resolve() for a in args] or sorted({p for g in PAGES for p in (ROOT / 'site').glob(g)})
    for f in files:
        apply(f, do_strip)
        print(('stripped ' if do_strip else 'v2 ') + str(f.relative_to(ROOT)))
