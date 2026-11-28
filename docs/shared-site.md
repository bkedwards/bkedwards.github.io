# Header, footer, and shared styling

The header and footer appear around the page sections. The shared styles and tokens keep typography, spacing, colors, and interaction details consistent.

## Header

Files: `components/header/header.html`, `header.css`, and `header.js`.

The header is sticky. Its outer shell reserves the original space in the document while the visible header compacts after scrolling, which avoids moving the page content. The center navigation stays centered as the header edges move inward. On phones, an icon-only toggle sits beside the “Let’s talk” link. It opens a panel below the header, where links slide down in sequence. The icon becomes a close mark while the panel is open. Its accessible label tracks that state. The script also marks the current section as the visitor scrolls and closes the mobile menu after a selection or Escape.

## Footer and theme

Files: `components/footer/footer.html`, `footer.css`, and `footer.js`, with `theme.js` in the site root.

The theme toggle adds or removes `light-theme` on the root HTML element. `design-tokens.css` supplies the corresponding colors. `theme.js` runs early and restores the saved choice before the page is painted. The toggle saves future choices in local storage and dispatches `portfolio:theme` so components such as the map and particle model can refresh their colors.

## Shared design system

- `design-tokens.css` owns Inter, dark and light color values, borders, radii, shadows, motion timings, page padding, and the maximum content width.
- `shared.css` owns base document rules, section spacing, focus styles, reusable buttons, typography patterns, and layout utilities.
- Each component stylesheet owns its section's grids, cards, controls, and responsive changes.

The main width checkpoints are 1200, 900, 640, and 420 pixels. The content width is capped on very wide displays. A short-height rule reduces vertical spacing on landscape laptops. Keep reduced-motion styles when adding new transitions.
