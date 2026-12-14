# KU Physics Practical Helper

Lab calculators for the Kathmandu University PHYS 101 practicals. Enter your readings and every calculation is done and shown step by step, with the percentage error, so you can check your working before you leave the lab.

**Live site:** https://ku-physics-helper.rajaneeshacharya72.workers.dev

> **Status:** all eight practical pages are built. The sanity checks are still being tuned with real readings.

## What it does

One page per practical, plus a homepage that lists them all. Each practical page has:

- the theory and the procedure
- tables for your readings, with the standard and constant values already filled in
- automatic calculation with every step shown (formula, substituted values, result)
- error calculation against the standard value
- a sanity check that says when a result looks wrong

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

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

then visit <http://localhost:8000>.

## A note on use

This is a study aid. Check the results against your own working and your instructor's guidance before you put them in your practical file.

## License

[MIT](LICENSE), copyright 2026 Rajaneesh Acharya.
