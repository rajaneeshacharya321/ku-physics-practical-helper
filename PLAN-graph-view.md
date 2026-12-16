# Plan: graph toggle, fullscreen, zoom (2026-12-16)

1. [ ] `shared/js/smooth.js`: replace Off/Smooth/Extra with two 50/50 buttons, "Data graph" (default, straight lines) and "Smooth graph" (smooth curve within 3 px, i.e. inside every dot). New localStorage key.
2. [ ] New `shared/js/graphview.js`: zoom (+ / - / reset, Ctrl+wheel, pinch, drag to pan) and fullscreen for `#plot`, `#plotBox`, `#coolPlot`. SVG stays vector, so no quality loss.
3. [ ] `practicals/01-compound-pendulum/graph.js`: use `host.dataset.baseW` so a redraw while zoomed keeps the same layout.
4. [ ] Add the script tag to practicals 01, 03, 04, 05, 07; bump `?v=` on smooth.js.
5. [ ] Check in a browser.
