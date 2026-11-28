# About page

The About page is the opening section and includes the short biography, four tabs, the particle model, and the career summary beneath it.

## Files

- `components/about/about.html` contains the heading, tab labels, biography panels, model stage, and career summary.
- `components/about/about.css` controls the two-column layout, square model stage, small-screen stacking, and career summary grid.
- `components/about/about.js` keeps the selected tab, biography text, model label, and figure caption in sync.
- `components/about/models.js` draws the point clouds in a native WebGL canvas.
- `assets/models/` holds the precomputed point data and a static SVG fallback.

## Tab behavior

The tabs follow the accessible tab pattern. Clicking a tab selects its text panel. The arrow keys move between tabs, and Home and End jump to the first or last tab. The script also updates the small labels around the model. A `portfolio:panel` browser event tells the model renderer which shape to show.

The first panel is visible in the original HTML. This means the page remains readable if JavaScript is disabled or fails.

## Particle model

The models are stored as compressed coordinate data, not large 3D object files. When needed, a tiny JavaScript asset calls `window.portfolioModelReady()` with its base64 data. The renderer decodes the coordinates and sends them to WebGL.

The vertex shader draws points and interpolates each point from the current shape to the next. A short scatter in the middle makes the transition look fluid. If a tab is selected before its data arrives, a request counter makes sure an older response cannot replace the newer selection. If another tab is clicked during a transition, `snapshot()` captures the shape currently on screen and uses it as the next starting point.

The render loop pauses when the stage leaves the viewport or the tab is hidden. Device pixel ratio is capped to limit graphics work. The pointer sets a rotation target, and time-based easing moves the model smoothly toward it. Reduced-motion preferences disable automatic rotation and morph animation. The fallback illustration stays available if WebGL cannot start or its context is lost.

`tools/prepare-models.mjs` is optional offline tooling for rebuilding the compact point data from the original model files. It is not needed to run or deploy the website.
