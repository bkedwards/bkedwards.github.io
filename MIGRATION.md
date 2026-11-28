# Portfolio migration guide

> **Architecture update: November 26, 2026.** This document records the original migration. Current source organization, editing commands, deployment instructions, and service configuration are documented in [README.md](README.md). Section sources now live in `components/`; shared tokens are in `design-tokens.css`; `index.html` and `styles.css` are assembled outputs. The old `scripts/` paths below describe the historical layout and no longer apply. The pre-reorganization source is archived in `backups/pre-components-20261126/` (source snapshot only, not a standalone asset bundle).

## Intent and current baseline

Migrate `/Users/bkedwards4/Downloads/PROJECTS/bkedwards4` from Angular to a buildless HTML/CSS/JavaScript portfolio. The approved About section is the design reference. This is a single page with About, Work, Projects, and Contact anchors, matching the original site's structure. Do not add a framework or change the default Introduction panel.

The pre-migration site is preserved in `backups/about-baseline-20261125-231819/`. It includes all HTML, CSS, scripts, fonts, and models, plus a SHA-256 manifest. Open its `index.html` to inspect it. Restore by copying its `index.html`, `styles.css`, `scripts/`, and `assets/` back to the root. Do not deploy the backups directory.

## Design contract

- Inter throughout, locally hosted. Dark default: background `#121417`, text `#EAFBFF`, cyan `#00E6F0`, muted text `#9AA4AE`, surface `#1E2228`.
- Spacious editorial sections, fine borders, subtle dotted backgrounds, 8px corners, restrained inset shadows. Avoid unrelated visual styles and oversized animation libraries.
- Keep the square point-cloud model, smooth pointer tracking, 2.6-second morphs, and reduced-motion fallback. Default to the Introduction globe.
- On wide screens, align About controls with the square model's bottom edge. Stack before content becomes cramped. Keep copy concise and purpose-driven.
- Keep the pinned header: it becomes thinner without moving the horizontal centers of the logo, navigation, or contact action. The background contracts symmetrically.
- Carry the cyan sliding hover treatment into primary controls. Native focus states and keyboard support are required.
- Purpose: build impactful workflows and platforms that improve the world across commercial industries, government, space, edge, and cloud. Describe aspirations honestly; do not invent delivered outcomes.

## Page-by-page migration plan

| Original component | Plain-web replacement | Content and behavior to retain | Design / performance decision |
| --- | --- | --- | --- |
| App / Home | Semantic `index.html`, anchors, shared header, section navigation | Four sections, active navigation, mobile menu | No router, scroll trapping, or full-screen overlay required. Add scroll-aware active state. |
| About | Existing HTML tabs + `scripts/models.js` | Four topics and original globe / Old Well / code / helmet models | Preserve approved implementation. Precomputed point clouds replace raw OBJ downloads and Three.js. |
| Work | Experience selector and location graphic | All five roles, dates, descriptions, skills, and locations | Replace MapLibre tile downloads with a lightweight local SVG geographic schematic. Selection updates location and role together. Clearly label the map as schematic. |
| Projects | Responsive project grid with category controls and native detail dialog | All six projects, descriptions, images, skills, and original outbound links | Replace 3D swipe carousel / Hammer with accessible controls and a readable grid. Lazy-load optimized local WebP images. |
| Contact | Native validated form and social links | Name, email, message, EmailJS service/template/public key, success/error states, GitHub, LinkedIn | Use the existing public EmailJS integration through fetch, without its SDK. Do not send test messages. Keep explicit delivery failures and a social fallback. |
| Theme | CSS variables and a native toggle | Original dark/light palettes and stored preference | Default dark. Keep theme control outside the header so its alignment stays stable. Recolor particle shader for light mode. |
| Technology cube | CSS-only decorative cube | Original six technologies | No Font Awesome dependency; use compact text faces. Stop while offscreen and honor reduced motion. |

## Implementation sequence

1. **Done:** preserve and checksum the approved About baseline.
2. **Done:** inspect original content, routes, models, and integrations; write this guide before editing the migration.
3. **Done:** extract all five experiences and all six projects into static, accessible markup; retain public links and provenance.
4. **Done:** optimize raster assets offline; keep image dimensions explicit and defer below-fold images.
5. **Done:** implement Work selection, project filtering/details, contact delivery states, theme persistence, and section navigation with native APIs.
6. **Done:** validate source references, keyboard behavior, responsive layout, About regressions, and contact states using intercepted requests (no live mail).
7. **Done:** update the handoff below with completed work, compromises, and review points.

## Content review needed

The old repository is the source of truth for imported content, not evidence that time-sensitive claims remain current. Its Palantir entry says “Incoming - July 2026”; research says “May 2024 - Present.” Preserve these as source-era statements until Ben confirms current dates/status. UNC hockey's Work entry groups overall membership (2022 to 2025) under President of Operations; distinguish membership from the actual 2024 to 2025 presidency using the approved About copy.

Project metrics (99.2% ASL test accuracy and 85% landmark test accuracy) come from the original repository; do not present them as independently verified. Keep the original portfolio project identifiable as the Angular version rather than claiming this new page uses Angular.

## Performance and deployment constraints

- No runtime build step, framework, package manager install, icon font, map service, or CDN font.
- Static content must remain readable without JavaScript; interactions progressively enhance it.
- Local file opening supports content and model scripts. Form delivery needs a hosted HTTP(S) origin accepted by EmailJS; account/template/domain validity is not verified locally.
- Use GPU point rendering only while visible. Cache model assets, honor save-data, and cap device pixel ratio.
- Ship only `index.html`, `styles.css`, runtime files under `scripts/`, and referenced assets. Exclude `backups/`, migration notes, tooling, and tests from production uploads.
- Do not publish or modify the original repository as part of this local migration.

## Handoff / next session

### Completed in this first migration pass

- All four original sections now live in `index.html`. The Introduction panel remains the default; the previous About design, square model, hover tracking, matched corners, and compact pinned header remain in place.
- All **five work entries** are imported. An accessible selector switches the role details, skills, and highlighted location. The local location schematic replaces the tile map; there is no map API or external tile request.
- All **six projects** retain their original links, descriptions, and technology lists. Category filtering and a keyboard-dismissable detail dialog replace the carousel. The original Angular portfolio is explicitly labeled as the original version.
- Contact placeholders are removed. GitHub and LinkedIn use the original URLs. The native form retains the original EmailJS public configuration and field names, with validation, timeout handling, duplicate-submit protection, a honeypot, and accessible delivery feedback. Errors preserve the typed message.
- Dark/light theme persistence is restored, including light-mode model colors. The theme control lives in the footer so it does not disturb the header. The original six-technology cube is recreated in CSS, paused offscreen and disabled for reduced motion.
- Company logos and project previews are converted to local WebP. Eleven images total **519,236 bytes**, versus **8,627,273 bytes** in the source, a **94.0% reduction**. Project images load lazily, and model/font loading remains independent of below-fold content.
- Shared navigation now highlights the section in view. Mobile navigation closes on selection or Escape. All role/project content is in HTML and remains readable without JavaScript.
- The original repository was read only. Its Angular files, package dependencies, raw OBJ models, icon fonts, map style JSON, and unused skill images were not copied into runtime assets. `scripts/prepare-models.mjs` remains an optional offline asset tool, not a browser dependency.

### Verified

Browser checks passed in local Chrome for all five roles, all four project filter states, project dialog open/Escape close, contact success/error states with intercepted requests, invalid email rejection, theme storage, mobile navigation, active section links, and pinned header behavior. About models remain square at 1440, 1120, 800, 390, and 320px; desktop button alignment is preserved. No horizontal overflow or browser JavaScript errors were observed. Work and Projects remain readable with scripts disabled.

Static checks passed for local asset references, unique IDs, ARIA relationships, section anchors, JavaScript syntax, and the unchanged backup's SHA-256 manifest. Desktop screenshots of Work, Projects, and Contact were visually inspected; white company logos were given dark backing for contrast.

### Review tomorrow, in priority order

1. **Employment dates:** Palantir is confirmed as June 2026 to present, with Networking, Kubernetes, IaC, Security+, and Linux skills. The summary strip now highlights Palantir, Deutsche Bank, and Corvid Technologies. The research end date remains unconfirmed; its listing says “From May 2024.”
2. **Confirm EmailJS on the intended production origin.** Check the service, template, public key, allowed domains, and destination inbox. No live messages were sent. The form is implemented, but successful delivery has not been independently verified. The configuration is in `scripts/site.js`; it is the same browser-public configuration as the original app, not a server secret.
3. **Review the Work format.** The lightweight schematic deliberately gives up street-level map imagery, camera flight, and scroll-linked map panels. Decide whether geographic detail is worth reintroducing a mapping dependency.
4. **Review project ordering and links.** All six original links were preserved, not checked for availability or access permissions. Consider placing Hierarchical Splat Renderer or Study Buddy AI ahead of the original portfolio. Add newer projects only when their content is supplied.
5. **Review the light theme and small-screen layout on your devices.** Automated checks used Chrome; Safari, Firefox, and real touch hardware have not yet been exercised. A device review is particularly useful for the GPU renderer and native dialog.
6. **Choose the deployment destination.** No publication was performed. The current local entry is `index.html`; existing `/home` URLs from Angular would need a host redirect to `/` if preserving them matters.

### File map and editing guidance

| File | Responsibility |
| --- | --- |
| `index.html` | All public copy, roles, projects, links, form markup, semantic structure. Edit content here. |
| `styles.css` | Approved About styling followed by shared migrated-section rules and responsive/light-theme overrides. Existing styles were preserved; consolidating duplicate media blocks is optional future cleanup. |
| `scripts/main.js` | About tabs, mobile menu, shrinking header. |
| `scripts/models.js` | Native WebGL renderer, pointer response, particle morphs, lazy model loading, light-theme color. |
| `scripts/site.js` | Work selector, project filters/dialog, EmailJS form, theme control, active navigation, cube visibility. |
| `scripts/theme.js` | Tiny pre-CSS theme restore to avoid a theme flash. |
| `assets/projects/`, `assets/work/` | Optimized WebP images; no runtime image processing. |
| `assets/models/`, `assets/fonts/` | Precomputed point clouds, local Inter subset, font license. |
| `tests/browser-check.mjs` | Native Chrome DevTools smoke checks; no test package dependency. Mocks email delivery. |
| `backups/about-baseline-20261125-231819/` | Immutable pre-migration site and checksum manifest. |

### Running locally and checking changes

Open `index.html` directly for browsing, or run `python3 -m http.server 8000` from this folder and open `http://localhost:8000`. No install/build is needed. Prefer HTTP when evaluating form integration; a local file origin may be rejected by the mail service.

Run syntax checks with `node --check scripts/main.js`, `node --check scripts/site.js`, and `node --check scripts/models.js`.

For the browser smoke checks, use Node 22+ (native fetch/WebSocket) and start a dedicated Chrome instance with `--headless --remote-debugging-port=9227 --user-data-dir=/tmp/portfolio-qa-chrome --allow-file-access-from-files about:blank`. On this Mac, the executable is `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Then run `node tests/browser-check.mjs`. The test uses only that dedicated debug instance and closes it at the end. It writes temporary screenshots under `/tmp/portfolio-migration-*.png`. It never sends live email.

Do not upload this entire workspace directly: the backup contains another complete site. Deploy only runtime files described above. A future hosting configuration can add Brotli/gzip, asset cache headers, and the optional `/home` redirect.


Measured local runtime footprint, including all four model assets and the retained unused helmet fallback: **1,810,664 bytes** before HTTP compression. This is the total asset set, not the first-load transfer size.
