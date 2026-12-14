
/*
 * EXAMPLE READINGS helper (shared; was called "test tools"). Used by practicals/NN-name/testdata.js.
 * It adds a bar with "Load example readings" and "Clear readings" buttons above the observation tables.
 * The example numbers in each testdata.js are MADE UP from a model of the experiment plus small fixed
 * scatter. They are NOT real measurements: never copy them into a lab file. The bar says so on screen.
 *
 * HIDE: set showTestTools to false in shared/js/config.js (no bar is created on any page).
 * REMOVE FOR GOOD: delete the "TEST TOOLS HOOK" line at the end of each practical's index.html,
 * delete each practical's testdata.js, this file and config.js. (The bar's styles are injected from
 * this file, so there is no CSS to remove; the old .test-bar rules in styles.css are only a fallback.)
 *
 * The class "test-bar" is kept on the bar on purpose: styles.css hides it when printing.
 */
window.PhysTest = (function () {
  'use strict';
  function enabled() {
    var cfg = window.PHYS_CONFIG || { showTestTools: true };
    return cfg.showTestTools !== false;
  }
  function el(x) { return typeof x === 'string' ? document.getElementById(x) : x; }
  // Put a value in an input and fire an input event so the page recalculates as if it was typed.
  function set(x, v) {
    var e = el(x);
    if (!e) return;
    e.value = (v === null || v === undefined) ? '' : v;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // set many inputs: list of [idOrElement, value]
  function setAll(list) { list.forEach(function (p) { set(p[0], p[1]); }); }
  // clear every input and select inside a container (or the whole <main>) through input events
  function clearInputs(root) {
    var r = el(root) || document.querySelector('main') || document.body;
    Array.prototype.forEach.call(r.querySelectorAll('input'), function (i) {
      if (i.type === 'checkbox' || i.type === 'radio') { i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }
      else if (i.type !== 'button' && i.type !== 'submit') { set(i, ''); }
    });
  }

  // Styles for the bar, added once. Quiet blue card that matches the rest of the site.
  function addStyle() {
    if (document.getElementById('phys-example-bar-style')) return;
    var s = document.createElement('style');
    s.id = 'phys-example-bar-style';
    s.textContent =
      '.test-bar.example-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:12px 0;padding:12px 14px;' +
        'background:var(--accent-soft,#e6effc);border:1px solid var(--line,#cfd8e6);border-left:5px solid var(--accent,#1f5fbf);border-radius:10px}' +
      '.example-bar .eb-text{flex:1 1 260px;min-width:0}' +
      '.example-bar .eb-title{display:block;font-weight:700;color:var(--accent-dark,#143f82);margin-bottom:2px}' +
      '.example-bar .eb-desc{margin:0;color:var(--text,#1c2430);font-size:.92rem;line-height:1.4}' +
      '.example-bar .eb-note{margin:4px 0 0;color:var(--muted,#5d6b7c);font-size:.85rem;line-height:1.4}' +
      '.example-bar .eb-btns{display:flex;flex-wrap:wrap;gap:8px}' +
      '.example-bar .btn{margin:0}' +
      '@media (max-width:520px){.example-bar .eb-btns{width:100%}.example-bar .eb-btns .btn{flex:1 1 140px}}';
    document.head.appendChild(s);
  }

  // Page texts in testdata.js may start with a lower-case word ("fills ..."): capitalise it.
  function sentence(t) {
    t = t || '';
    return /^[a-z]/.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }

  // opts: { before: idOrElement (the bar is inserted before it), text: string, fill: fn, clear: fn }
  function mount(opts) {
    if (!enabled()) return null;
    function go() {
      var anchor = el(opts.before);
      if (!anchor || !anchor.parentNode) return;
      addStyle();
      var bar = document.createElement('div');
      bar.className = 'test-bar example-bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'Example readings');
      bar.innerHTML =
        '<div class="eb-text">' +
          '<strong class="eb-title">Want to see how it works first?</strong>' +
          '<p class="eb-desc">' + sentence(opts.text) + '</p>' +
          '<p class="eb-note">These are example numbers, not real measurements. Clear them and enter your own readings before you use the results or save a PDF.</p>' +
        '</div>' +
        '<div class="eb-btns">' +
          '<button type="button" class="btn" data-t="fill">Load example readings</button>' +
          '<button type="button" class="btn secondary" data-t="clear">Clear readings</button>' +
        '</div>';
      anchor.parentNode.insertBefore(bar, anchor);
      bar.querySelector('[data-t="fill"]').addEventListener('click', opts.fill);
      bar.querySelector('[data-t="clear"]').addEventListener('click', opts.clear || function () { clearInputs(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
    return true;
  }
  return { enabled: enabled, set: set, setAll: setAll, clearInputs: clearInputs, mount: mount };
})();
