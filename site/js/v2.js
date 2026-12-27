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

    // Ask AI: opens a small menu of AI tools, each pre-asked about this site.
    var ask = document.querySelector('.v2ask');
    if (ask) {
      var btn = ask.querySelector('.v2ask__btn'), pop = ask.querySelector('.v2ask__pop');
      var q = encodeURIComponent('Using jamesfloyds.world, tell me about James Floyd.');
      pop.querySelectorAll('a[data-ai]').forEach(function (a) {
        a.href = a.getAttribute('data-ai') + q;
      });
      var close = function () { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        pop.hidden = !pop.hidden;
        btn.setAttribute('aria-expanded', String(!pop.hidden));
        if (!pop.hidden) { var first = pop.querySelector('a'); if (first) first.focus(); }
      });
      document.addEventListener('click', function (e) { if (!ask.contains(e.target)) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
