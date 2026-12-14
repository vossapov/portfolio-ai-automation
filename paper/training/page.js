/* /paper/training/: copy of /paper/biz/page.js — keeps the chosen language in links to other paper pages and shows a placeholder if the hero art is missing. */
(function () {
  'use strict';
  var d = document;
  var lang = d.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ua';
  /* keep the chosen language when moving between paper pages (demos stay Ukrainian, so they are left alone) */
  d.querySelectorAll('a[href="/"], a[href^="/paper/"], a[href^="/sab-paper/"]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href.indexOf('/demo/') !== -1) return;
    var u = new URL(href, location.origin); u.searchParams.set('lang', lang);
    a.setAttribute('href', u.pathname + u.search + u.hash);
  });
  /* hero sheet: if the collage is not on disk yet, show a calm placeholder instead of a broken image */
  var RT = (window.SAB_RT || {})[lang] || {};
  d.querySelectorAll('.hero-sheet-art img').forEach(function (img) {
    var art = img.parentNode;
    var miss = function () { art.classList.add('is-missing'); art.setAttribute('data-missing', RT.missing || ''); };
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) miss();
    img.addEventListener('error', miss);
  });
})();
