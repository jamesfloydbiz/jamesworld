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
      var FACTS = 'James Floyd lives in New York City. His life\'s work is making kids better than their parents, and he is looking for work on the frontier of education. ' +
        'Before that he was Chief of Staff at Keiretsu Forum (the world\'s largest angel investor group) and at BetterWealth, ran private jet hangar events for Jets and Capital, ' +
        'ran operations for the 1,200-guest Outliers Summit, worked galas with the Seattle Seahawks, Seattle Sounders and Climate Pledge Arena, ' +
        'led the nation in sales at Royal Management, and interviewed 125 New Yorkers for The Sonder Series.';
      var PAGES = S + '/resume/, ' + S + '/references/, ' + S + '/portfolio/events/ and ' + S + '/work/';
      var AIS = {
        chatgpt: { url: 'https://chatgpt.com/?q=', make: function (q) {
          return (q ? 'My question about James Floyd: ' + q + '\n\n' : '') +
            'Search the web and read ' + S + '/ \u2014 especially ' + PAGES + '. Context: ' + FACTS + '\n\n' +
            (q ? 'Answer my question first, using his site. Then ' : '') +
            'Tell me who he is, what he has built and run (with numbers), which companies and teams he has worked with, and what the people on his references page say about working with him. ' +
            'Use short headers, cite the page each point comes from, and say plainly when something is not on his site instead of guessing. End with the three pages on his site most worth opening.'; } },
        google: { url: 'https://www.google.com/search?udm=50&q=', make: function (q) {
          return (q ? q + ' \u2014 about James Floyd (jamesfloyds.world). ' : 'Who is James Floyd of jamesfloyds.world? ') +
            'He\'s a New York operator focused on education, formerly Chief of Staff at Keiretsu Forum and BetterWealth, who ran Jets and Capital hangar events and the Outliers Summit. ' +
            'Summarize his track record, the organizations he has worked with, and what his references say, using jamesfloyds.world/resume/, /references/ and /portfolio/events/.'; } },
        claude: { url: 'https://claude.ai/new?q=', make: function (q) {
          return 'Please use web search to read ' + S + '/ and these pages: ' + PAGES + '.\n\n<context>' + FACTS + '</context>\n\n' +
            (q ? '<question>' + q + '</question>\n\nAnswer the question first, from his site. Then give' : 'Give') +
            ' me a clear picture of James: who he is, what he has done and for whom, what his references say about working with him, and what he is building now. ' +
            'Quote or cite his pages, keep numbers exact, and don\'t fill gaps with guesses. Finish with the three pages on his site worth reading next.'; } },
        perplexity: { url: 'https://www.perplexity.ai/search/new?q=', make: function (q) {
          return (q ? q + ' (about James Floyd, jamesfloyds.world)\n\n' : '') +
            'James Floyd (jamesfloyds.world): ' + FACTS + ' Using his own site first \u2014 ' + PAGES + ' \u2014 ' +
            (q ? 'answer the question above, then ' : '') + 'summarize who he is, his track record, the organizations he has worked with, and what his references say. Cite every source.'; } },
        grok: { url: 'https://grok.com/?q=', make: function (q) {
          return (q ? 'My question about James Floyd: ' + q + '\n\n' : '') +
            'Read ' + S + '/ \u2014 especially ' + PAGES + ' \u2014 and search X for his posts (@jamesfloydswrld). Context: ' + FACTS + '\n\n' +
            (q ? 'Answer my question first, from his site. Then give' : 'Give') +
            ' me a straight, no-fluff rundown: who he is, what he has actually built and run, who he has worked with, and what his references say. Cite where each point comes from and say when something isn\'t on his site.'; } }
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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
