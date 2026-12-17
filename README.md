# KU Physics Practical Helper

Lab calculators for the Kathmandu University PHYS 101 practicals. Enter your readings and every calculation is done and shown step by step, with the percentage error, so you can check your working before you leave the lab.

**Live site:** https://ku-physics-helper.rajaneeshacharya72.workers.dev

> **Status:** all eight practical pages are built. The sanity checks are still being tuned with real readings.

## Why this exists

In a lab practical you get one chance to take your readings. A wrong reading or a slipped formula usually shows up later, at your desk, when it is too late to repeat the measurement. This site brings that check forward: type in your readings, see every step and the percentage error straight away, and repeat a measurement while the apparatus is still in front of you.

It also shows the working, not only the answer. Each step lists the formula, the values put into it and the result, so you can follow the method and write it up in your own words.

## Features

- **One page per practical**, plus a homepage that lists all eight.
- **Theory and procedure** on every page.
- **Reading tables** with the standard and constant values already filled in.
- **Automatic calculation with every step shown**: formula, substituted values, result.
- **Error calculation** against the standard value, as a percentage.
- **A sanity check** that says when a result looks wrong.
- **Full precision inside, rounded for display.**
- **No account required for calculations.** The pages remain static and calculate in your browser.
- **Works offline.** After one visit online the whole site is saved on the device (`sw.js`).
- **Share links** carry the readings inside the link, so they also open offline on any device that has visited before.

## Install

There is nothing to install. Open the live site in any modern browser:
https://ku-physics-helper.rajaneeshacharya72.workers.dev

To run your own copy, for example to use it offline:

1. Download the repository (**Code**, then **Download ZIP**, and unzip it) or clone it:
   ```
   git clone https://github.com/rajaneeshacharya321/ku-physics-practical-helper.git
   ```
2. Open `index.html` in a browser, or serve the folder so every page loads the same way it does online:
   ```
   python -m http.server 8000
   ```
   then visit <http://localhost:8000>.

## How to use

1. Open the homepage and choose your practical from the list.
2. Read the theory and procedure, then take your readings in the lab as usual.
3. Type your readings into the table. The standard and constant values are already there.
4. Read the calculation. Every step shows the formula, the values substituted into it and the result.
5. Check the percentage error against the standard value. If the sanity check flags a result, recheck your readings, and repeat the measurement if you still can, before you leave the lab.
6. Use the steps to write up your practical file in your own words.

## Sharing readings

Use the share button on any practical page to copy a link with the readings inside it (`#share=`). These links open offline on a device that has visited the site. Older short `#db=` links still load from Supabase and need internet. Separately, readings that give a good result are autosaved to Supabase without a name (`shared/js/autosave.js`); example readings are skipped, and offline entries upload later. When you add a new file to the site, add it to the list in `sw.js`.

The browser uses the project's publishable key from `shared/js/config.js`. This key is designed for public clients; never put a Supabase secret or service-role key in the static site. Database access is controlled by the table's RLS policies.

To recreate the database, apply the SQL migration in `supabase/migrations/` to a new Supabase project, then update `supabaseUrl` and `supabaseKey` in `shared/js/config.js`.

## Practicals

1. g by compound pendulum
2. Wavelength of sodium light, Newton's rings
3. Young's modulus by bending
4. Refractive index of sugar solution
5. Viscosity of water by capillary tube method
6. Wavelength of light by plane diffraction grating
7. Thermal conductivity of a bad conductor by Lee's method
8. Specific rotation with a Laurent half-shade polarimeter

## How it is built

- Plain HTML, CSS and JavaScript. No framework, no build step, nothing to install.
- A static site, so nothing needs a server to calculate. It is hosted as static files on Cloudflare.
- Calculations keep full precision internally and round only for display.
- Shared code lives in `shared/` (styles, maths, graphing); each practical lives in its own folder under `practicals/` and only describes its own formulas and tables.

## A note on use

This is a study aid. Check the results against your own working and your instructor's guidance before you put them in your practical file.

## License

[MIT](LICENSE), copyright 2026 Rajaneesh Acharya.

## Change log: 2026-12-17

- Phone layout rules added in shared/css/styles.css.
- PDF: tables fit the page width; practicals 1, 4 and 7 print both Data and Smooth graphs (shared/js/smooth.js).
- Not yet tested on a phone; not committed.
