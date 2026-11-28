# Experience page

The Experience section pairs an accordion-style list of roles with a location stage. Selecting a role opens its description and moves the map to the matching location.

## Files

- `components/work/work.html` contains the role entries, their descriptions and skills, plus a static SVG location sketch.
- `components/work/work.css` sets the responsive layout and drawer presentation.
- `components/work/work.js` handles drawer animation, map loading, location selection, and theme changes.
- `assets/work/map-style.js` contains the map style configuration.
- `assets/vendor/maplibre/` contains the locally hosted MapLibre runtime and stylesheets.

## Drawer interaction

Each entry is a native `<details>` element with a `<summary>` heading. The first entry is open in the HTML, so a description is available before JavaScript starts. JavaScript selects one entry at a time and keeps the matching map location in step.

The drawer transition uses the Web Animations API. It animates the measured panel height, opacity, and top and bottom padding together. Padding needs to collapse too, otherwise it leaves a small gap that disappears as a final snap. A `WeakMap` holds one animation per panel so a new selection can cancel or replace the right animation without interrupting another panel's transition. When an animation finishes, temporary inline styles are cleared and the closed panel is hidden. The list aligns each drawer to its own content size, so opening one does not stretch the others.

The reduced-motion path updates the drawers immediately and skips the animation.

## Map loading and fallback

The SVG sketch is included in the HTML and works without a map library. An `IntersectionObserver` waits until the location stage approaches the viewport before loading MapLibre and its stylesheet. Visitors with data-saving enabled can choose when to load it. If the runtime or map tiles fail, the script removes the partial map and keeps the sketch visible.

The map is display-only. Selecting an experience updates the location pin and eases the camera to the corresponding coordinates. The style changes with the site's light or dark theme. The `ResizeObserver` keeps the map canvas fitted to its square stage as the layout changes.
