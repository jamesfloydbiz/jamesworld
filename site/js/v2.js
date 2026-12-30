/* jamesfloyds.world — v2.js
   The liquid-glass menu, the current-section dot, and the Ask AI button. */
(function () {
  'use strict';

  // Which menu word this page belongs to.
  var SECTIONS = {
    Writing: ['/writing', '/writings', '/poems'],
    Work: ['/work', '/resume', '/portfolio', '/projects', '/references', '/education', '/builds'],
    World: ['/world', '/pictures', '/photography', '/sidequests', '/sonder', '/events', '/blueprints']
  };

  function init() {
    var menu = document.querySelector('.v2bar__menu');
    if (menu) {
      var path = location.pathname;
      menu.querySelectorAll('a').forEach(function (a) {
        var list = SECTIONS[a.textContent.trim()] || [];
        if (list.some(function (p) { return path === p || path.indexOf(p + '/') === 0; })) a.setAttribute('aria-current', 'page');
      });

      var lens = menu.querySelector('.v2glass');
      var lensTo = function (a) {
        var m = menu.getBoundingClientRect(), r = a.getBoundingClientRect();
        // Coming in from outside the menu: appear under the word instead of sliding in from the edge.
        if (lens.style.opacity !== '1') {
          lens.style.transition = 'opacity .3s ease';
          requestAnimationFrame(function () { requestAnimationFrame(function () { lens.style.transition = ''; }); });
        }
        lens.style.width = r.width + 'px';
        lens.style.transform = 'translateX(' + (r.left - m.left) + 'px)';
        lens.style.opacity = '1';
      };
      if (lens) {
        menu.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('mouseenter', function () { lensTo(a); });
          a.addEventListener('focus', function () { lensTo(a); });
        });
        menu.addEventListener('mouseleave', function () { lens.style.opacity = '0'; });
        menu.addEventListener('focusout', function (e) { if (!menu.contains(e.relatedTarget)) lens.style.opacity = '0'; });
      }
    }

    // Ask AI: the pill opens into a typing bar. Pick an AI, type a question (or don't), send.
    // Each AI gets a prompt shaped for how it works; the visitor's question rides on top.
    var ask = document.querySelector('.v2ask');
    if (ask) {
      var S = 'https://jamesfloyds.world';
      var FACTS = 'James Floyd, New York. Life\'s work: making kids better than their parents, building on the frontier of education. ' +
        'Before: Chief of Staff at Keiretsu Forum and BetterWealth, Jets and Capital private jet hangar events, Outliers Summit operations (1,200 guests), ' +
        'galas with the Seattle Seahawks, Sounders and Climate Pledge Arena, top sales at Royal Management, The Sonder Series (125 interviews).';
      var PAGES = S + '/resume/ and ' + S + '/references/';
      // Every prompt asks for a short answer: a few lines a person will actually read.
      var SHORT = 'Keep it to two short paragraphs at most, with a few concrete highlights (numbers, notable organizations). No headers, no bullets, no preamble.';
      var AIS = {
        chatgpt: { url: 'https://chatgpt.com/?q=', make: function (q) {
          return (q ? 'About James Floyd: ' + q + '\n\n' : 'Who is James Floyd?\n\n') +
            'Search the web and read ' + S + '/, especially ' + PAGES + '. Context: ' + FACTS + '\n\n' +
            (q ? 'Answer my question only. ' : 'Cover what he has run, who he has worked with, and what his references say. ') +
            SHORT + ' Cite the page you used, and say so if it isn\'t on his site.'; } },
        google: { url: 'https://www.google.com/search?udm=50&q=', make: function (q) {
          return (q ? q + ' (James Floyd, jamesfloyds.world)' : 'Who is James Floyd of jamesfloyds.world?') +
            ' New York operator in education; ex-Chief of Staff at Keiretsu Forum and BetterWealth; ran Jets and Capital hangar events and the Outliers Summit. ' +
            'Use jamesfloyds.world/resume/ and /references/. Answer in two short paragraphs at most, with a few concrete highlights.'; } },
        claude: { url: 'https://claude.ai/new?q=', make: function (q) {
          return 'Use web search to read ' + S + '/, especially ' + PAGES + '.\n\n<context>' + FACTS + '</context>\n\n' +
            (q ? '<question>' + q + '</question>\n\nAnswer only the question. ' : 'Tell me who James is: what he has done, for whom, and what his references say. ') +
            SHORT + ' Cite his pages and don\'t guess.'; } },
        perplexity: { url: 'https://www.perplexity.ai/search/new?q=', make: function (q) {
          return (q ? q + ' (about James Floyd, jamesfloyds.world)\n\n' : 'Who is James Floyd (jamesfloyds.world)?\n\n') +
            FACTS + ' Use his site first, especially ' + PAGES + '. ' + SHORT + ' Cite sources.'; } },
        grok: { url: 'https://grok.com/?q=', make: function (q) {
          return (q ? 'About James Floyd: ' + q + '\n\n' : 'Who is James Floyd?\n\n') +
            'Read ' + S + '/, especially ' + PAGES + ', and his X posts (@jamesfloydswrld). Context: ' + FACTS + '\n\n' +
            (q ? 'Answer my question only. ' : 'Give me the straight rundown. ') + SHORT + ' Say where each point comes from.'; } }
      };
      var btn = ask.querySelector('.v2ask__btn'), bar = ask.querySelector('.v2ask__bar'), input = bar.querySelector('input');
      var radios = [].slice.call(bar.querySelectorAll('[role=radio]'));
      var pick = localStorage.getItem('v2ask') || 'chatgpt';
      var choose = function (id) {
        pick = AIS[id] ? id : 'chatgpt';
        radios.forEach(function (r) { r.setAttribute('aria-checked', String(r.dataset.ai === pick)); r.tabIndex = r.dataset.ai === pick ? 0 : -1; });
        try { localStorage.setItem('v2ask', pick); } catch (e) {}
      };
      choose(pick);
      var open = function (on) {
        ask.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on));
        if (on) setTimeout(function () { input.focus(); }, 60); else if (ask.contains(document.activeElement)) btn.focus();
      };
      btn.addEventListener('click', function (e) { e.stopPropagation(); open(true); });
      radios.forEach(function (r, k) {
        r.addEventListener('click', function () { choose(r.dataset.ai); input.focus(); });
        r.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          var n = radios[(k + (e.key === 'ArrowRight' ? 1 : radios.length - 1)) % radios.length]; choose(n.dataset.ai); n.focus();
        });
      });
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        var ai = AIS[pick], q = input.value.trim();
        window.open(ai.url + encodeURIComponent(ai.make(q)), '_blank', 'noopener');
        input.value = ''; open(false);
      });
      document.addEventListener('click', function (e) { if (!ask.contains(e.target)) open(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ask.classList.contains('is-open')) open(false); });
      window.__v2askPrompt = function (id, q) { return AIS[id].make(q || ''); };
    }
  }

  // Hub pages size themselves to one screen; tell the CSS how tall the header bar really is.
  function barHeight() {
    var main = document.querySelector('main.v2hub, .v2work main.page'); if (!main) return;
    document.documentElement.style.setProperty('--v2bar-h', main.offsetTop + 'px');
  }
  window.addEventListener('resize', barHeight);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', barHeight); else barHeight();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
  // Hub rows (Work, World): a photo that trails the cursor while a row is hovered.
  function hubPeek() {
    var rows = document.querySelectorAll('.v2hub li a[data-peek]');
    if (!rows.length || !matchMedia('(hover: hover)').matches) return;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var box = document.createElement('div'); box.className = 'v2peek'; box.setAttribute('aria-hidden', 'true');
    var img = document.createElement('img'); img.alt = ''; box.appendChild(img); document.body.appendChild(box);
    rows.forEach(function (a) { var p = new Image(); p.src = a.dataset.peek; });
    var tx = 0, ty = 0, x = 0, y = 0, r = 0, tr = 0, raf = 0;
    function loop() {
      var k = still ? 1 : 0.12;
      x += (tx - x) * k; y += (ty - y) * k; r += (tr - r) * k;
      box.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + r + 'deg)';
      raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) ? requestAnimationFrame(loop) : 0;
    }
    function move(e) {
      var w = box.offsetWidth, h = box.offsetHeight;
      var nx = e.clientX + 36; if (nx + w > innerWidth - 12) nx = e.clientX - w - 36;
      tr = Math.max(-4, Math.min(4, (e.clientX - tx - w / 2) * 0.02));
      tx = nx; ty = Math.max(12, Math.min(innerHeight - h - 12, e.clientY - h / 2));
      if (!raf) raf = requestAnimationFrame(loop);
    }
    rows.forEach(function (a) {
      a.addEventListener('mouseenter', function (e) {
        if (!box.classList.contains('is-on')) { move(e); x = tx; y = ty; }
        img.src = a.dataset.peek; box.classList.add('is-on');
      });
      a.addEventListener('mousemove', move);
      a.addEventListener('mouseleave', function () { box.classList.remove('is-on'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hubPeek); else hubPeek();

