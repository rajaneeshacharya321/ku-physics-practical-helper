/* Registers the offline cache (sw.js at the site root). */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) { return; }
  var sw = new URL('../../sw.js', document.currentScript.src).href;
  window.addEventListener('load', function () { navigator.serviceWorker.register(sw).catch(function () {}); });
})();