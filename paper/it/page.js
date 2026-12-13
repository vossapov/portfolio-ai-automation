/* Page layer after /sab-paper/sab.js: art that is not on disk yet shows a quiet paper placeholder instead of an empty box. */
(function () {
  'use strict';
  var d = document;
  var en = d.documentElement.getAttribute('data-lang') === 'en';
  var msg = ((window.SAB_RT || {})[en ? 'en' : 'ua'] || {}).missing || '';
  function miss(img, host) {
    if (host) { host.classList.add('is-missing'); host.setAttribute('data-missing', msg); }
    else img.style.visibility = 'hidden';
  }
  d.querySelectorAll('.scene .ba-img, .hero-img, .demo-art, .dir-art').forEach(function (img) {
    var host = img.classList.contains('ba-img') ? img.closest('.ba-art') : null;
    if (img.complete && img.getAttribute('src') && img.naturalWidth === 0) miss(img, host);
    img.addEventListener('error', function () { miss(img, host); });
  });
})();
