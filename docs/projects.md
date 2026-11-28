# Projects page

The Projects section contains six cards, category filters, expandable descriptions, and pointer lighting effects.

## Files

- `components/projects/projects.html` is the card content. Each card's `data-category` value is used by the filters.
- `components/projects/projects.css` controls card layout, scroll reveals, description clamping, shine, and tilt.
- `components/projects/projects.js` contains the filters, reveal observers, description controls, and pointer effects.
- `assets/projects/` stores the local card images.

## Scroll reveals and filters

`IntersectionObserver` reveals a card the first time it enters the viewport. CSS fades it in while moving it upward a short distance. Cards are staggered slightly across a row. The reveal is disabled for visitors who request reduced motion.

The filter buttons hide cards that do not match their category. The script fades the grid during the change and animates its height to avoid a sudden gap. A revision number handles quick repeated clicks so an older animation cannot finish after a newer selection.

## Read more and pointer lighting

Descriptions are measured after the card and local font have settled. A `ResizeObserver` measures them again when a card changes size. The Read more control only appears when text exceeds three lines. The script allows one expanded card at a time and closes it when the visitor clicks elsewhere, presses Escape, or scrolls it out of view.

On a mouse or pen, pointer coordinates set a gentle card tilt and light position. A request-animation loop eases toward those targets and stops when the card settles. The light is enabled only over the text area, not the image. Touch input and reduced-motion mode skip the effect.
