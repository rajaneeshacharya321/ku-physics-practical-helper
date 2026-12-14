
/*
 * Shared switches for the whole site.
 *
 * showTestTools: the "Load example readings" bars (Fill / Clear buttons, shared/js/testtools.js).
 *   Set to false to hide them on every page. They are kept on purpose as a feature (owner decision 2026-12-03);
 *   the bar says on screen that the numbers are examples, not real measurements.
 * showCampaign: the "please vote" banners on every page and on the first page of a downloaded PDF
 *   (shared/js/extras.js). Set to false to hide them everywhere. The wording is below, change it freely.
 */
window.PHYS_CONFIG = {
  showTestTools: true,
  showCampaign: true,
  campaign: {
    name: 'Rajaneesh Acharya',
    headline: 'Found this useful? Vote Rajaneesh Acharya in the KUCEC club elections.',
    text: 'This helper was built by Rajaneesh Acharya, a Kathmandu University student, to make physics practicals ' +
          'faster and less stressful. He is standing in the KUCEC club elections. If it saved you time in the lab, ' +
          'please give him your vote, so he can keep building free tools like this for everyone.',
    short: 'Please vote Rajaneesh Acharya in the KUCEC club elections, so more tools like this keep coming.'
  }
};

/*
 * SEO tags for the practical pages (added 2026-12-03).
 * Every practical page already loads this file, so the meta description, canonical link, robots tag and icons
 * are added here instead of editing 8 big HTML files. The homepage has its own static tags and is not touched.
 * Google runs JavaScript and reads the result. Chat apps (WhatsApp etc.) do not, so a link to one practical shows
 * only its title; the homepage link has the full preview. To get full previews for a practical too, paste the
 * block for it from seo-head-tags-practicals.txt into that page's <head> (then this block skips what exists).
 * The canonical address follows the address the site is served from, so it adapts if a custom domain is added.
 * Safe to load twice (some pages load this file two times) and it never breaks the page if something fails.
 */
(function () {
  'use strict';
  try {
    if (window.__physSeoDone) { return; }
    window.__physSeoDone = true;
    var m = location.pathname.match(/\/practicals\/([^\/]+)\//);
    if (!m) { return; }
    var PAGES = {
      '01-compound-pendulum': ['Compound Pendulum Experiment: Find g Calculator | KU Physics',
        'Enter your compound pendulum readings and get g, every calculation step shown, and your percentage error. Free PHYS 101 lab helper for KU students.'],
      '02-newtons-rings': ['Newton\u2019s Rings Experiment: Wavelength Calculator | KU Physics',
        'Newton\u2019s rings practical helper: enter ring diameters and get the wavelength of sodium light step by step, with percentage error. KU PHYS 101.'],
      '03-youngs-modulus': ['Young\u2019s Modulus by Bending: Calculator | KU Physics',
        'Young\u2019s modulus by bending: enter loads and microscope readings, get the depression, Y and percentage error with every step shown. KU PHYS 101.'],
      '04-refractive-index-sugar': ['Refractive Index of Sugar Solution (Spectrometer) | KU Physics',
        'Refractive index of sugar solution with a spectrometer: enter prism readings, get minimum deviation and refractive index for each concentration, plus the graph.'],
      '05-viscosity-capillary': ['Viscosity of Water by Capillary Tube: Calculator | KU Physics',
        'Viscosity of water by the capillary tube method: enter radius, heights and flow times and get the coefficient of viscosity step by step. KU PHYS 101.'],
      '06-diffraction-grating': ['Diffraction Grating Experiment: Wavelength Calculator | KU Physics',
        'Diffraction grating practical: enter spectrometer readings and get the angle of diffraction and the wavelength of light with percentage error. KU PHYS 101.'],
      '07-lees-method': ['Lee\u2019s Method: Thermal Conductivity Calculator | KU Physics',
        'Lee\u2019s method practical: enter the cooling curve and steady temperatures and get the thermal conductivity of a bad conductor step by step. KU PHYS 101.'],
      '08-laurent-polarimeter': ['Laurent Polarimeter: Specific Rotation Calculator | KU Physics',
        'Laurent polarimeter practical: enter scale readings and get the rotation and specific rotation of sugar solution with percentage error. KU PHYS 101.']
    };
    var p = PAGES[m[1]];
    if (!p) { return; }
    var head = document.head, base = location.origin, url = base + '/practicals/' + m[1] + '/';
    function has(sel) { return !!head.querySelector(sel); }
    function add(tag, attrs) {
      var e = document.createElement(tag), k;
      for (k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { e.setAttribute(k, attrs[k]); } }
      head.appendChild(e);
    }
    if (location.protocol === 'file:') { return; }   // opened from a folder on a computer: nothing to add
    document.title = p[0];
    if (!has('meta[name="description"]')) { add('meta', { name: 'description', content: p[1] }); }
    if (!has('link[rel="canonical"]')) { add('link', { rel: 'canonical', href: url }); }
    if (!has('meta[name="robots"]')) { add('meta', { name: 'robots', content: 'index, follow, max-image-preview:large' }); }
    if (!has('link[rel="icon"]')) {
      add('link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' });
      add('link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' });
      add('link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' });
    }
  } catch (e) { /* never break the page */ }
})();
