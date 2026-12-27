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

    // Ask AI: hover (or tap) fans out four AI tools, each opening with the same prompt already typed.
    var ask = document.querySelector('.v2ask');
    if (ask) {
      var btn = ask.querySelector('.v2ask__btn'), pop = ask.querySelector('.v2ask__pop'), t;
      var q = encodeURIComponent(ask.getAttribute('data-prompt') || 'Tell me everything about James Floyd: https://jamesfloyds.world/');
      pop.querySelectorAll('a[data-ai]').forEach(function (a) { a.href = a.getAttribute('data-ai') + q; });
      var set = function (on) { clearTimeout(t); ask.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on)); };
      ask.addEventListener('mouseenter', function () { set(true); });
      ask.addEventListener('mouseleave', function () { t = setTimeout(function () { set(false); }, 220); });
      ask.addEventListener('focusin', function () { set(true); });
      ask.addEventListener('focusout', function (e) { if (!ask.contains(e.relatedTarget)) set(false); });
      btn.addEventListener('click', function (e) { e.stopPropagation(); set(!ask.classList.contains('is-open')); });
      document.addEventListener('click', function (e) { if (!ask.contains(e.target)) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ask.classList.contains('is-open')) { set(false); btn.focus(); } });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
