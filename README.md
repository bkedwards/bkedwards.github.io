# Ben Edwards Portfolio

A responsive personal portfolio featuring professional experience, selected projects, interactive 3D models, and a contact form.

The site is a migration from a heavier Angular application to plain HTML, CSS, and JavaScript for increased performance and a smaller runtime footprint. Component-oriented source organization is retained without Angular, a client-side router, a package installation, or a framework runtime.

## Architecture

Each section owns its markup, styles, and behavior. Root-level files define the document shell, application initialization, public configuration, and shared design system.

```text
.
├── app.html                 # Editable document shell and component placement
├── app.js                   # Component registration and DOM-ready initialization
├── config.js                # Browser-public service configuration
├── theme.js                 # Restore the saved theme before rendering
├── design-tokens.css        # Fonts, palettes, borders, radii, shadows, motion
├── shared.css               # Base elements, reusable typography/layout, utilities
├── components/
│   ├── header/              # Sticky navigation, compact state, active section
│   ├── about/               # Biography tabs, hockey summary, particle models
│   │   ├── about.html
│   │   ├── about.css
│   │   ├── about.js
│   │   └── models.js        # Native WebGL rendering and model interaction
│   ├── work/                # Experience selection and location schematic
│   ├── projects/            # Project cards, filters, and expandable descriptions
│   ├── contact/             # Contact form and social icons
│   └── footer/              # Footer identity and theme control
├── assets/                  # Fonts, models, project images, logos, icons
├── tools/
│   ├── assemble.mjs         # Dependency-free static HTML/CSS composition
│   ├── package-pages.mjs    # Runtime-only GitHub Pages artifact
│   └── prepare-models.mjs   # Optional offline model preprocessing
├── docs/                    # Page behavior and deployment guides
├── .github/workflows/       # GitHub Pages build and deployment workflow
├── tests/
│   ├── structure-check.mjs  # Source assembly and local reference checks
│   └── browser-check.mjs    # Chrome interaction and responsive checks
├── index.html               # Generated, committed browser entry point
├── styles.css               # Generated, committed combined stylesheet
├── MIGRATION.md             # Migration history and content review notes
└── backups/                 # Historical snapshots; excluded from deployment
```

Except for the extra model renderer in About, each component contains a matching `<name>.html`, `<name>.css`, and `<name>.js` file.

## Local development

The committed `index.html` can be opened directly in a browser. For an HTTP preview:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. No package installation is required.

After editing component HTML, component CSS, the document shell, or shared CSS, regenerate the entry files:

```sh
node tools/assemble.mjs
```

## GitHub Pages deployment

The `Build and deploy portfolio` workflow assembles the static entry files and packages only the runtime scripts and assets. Pull requests targeting `main` build and package the site for validation; pushes to `main` and manual workflow runs deploy it through GitHub Pages. The workflow uses Node.js 22 and does not install project dependencies.

In the repository’s **Settings → Pages**, set the build and deployment source to **GitHub Actions**. The workflow publishes the `dist/pages` artifact, including a `.nojekyll` marker so GitHub Pages serves the static asset tree directly.

JavaScript and asset edits are loaded directly and do not require assembly. Node is an authoring tool only; it is not required to serve the finished site. The assembler uses only Node built-in modules and resolves paths relative to its own location.

**Edit source files rather than `index.html` or `styles.css`.** These two generated files are committed so the site remains ready to serve. Static composition avoids browser-side HTML fetching, layout shifts during section loading, and blank content when JavaScript is unavailable.

## Component responsibilities

| Component | Markup and behavior |
| --- | --- |
| Header | Navigation links, mobile menu, scroll-aware active state, compact sticky header |
| About | Four biography panels, hockey timeline, square particle viewport, pointer tracking, model transitions |
| Work | Five experience entries, selection controls, MapLibre map and location schematic fallback |
| Projects | Six project cards, category filters, expandable descriptions |
| Contact | Social SVG links, native form validation, submission feedback |
| Footer | Shared wordmark and stored light/dark preference |

Components register an initializer using `Portfolio.register(name, initialize)`. `app.js` runs registered initializers after the static DOM is available. This gives each script a private scope and isolates initialization failures. Shared configuration is available through the frozen `PortfolioConfig` object.

The About controls communicate with the renderer through `portfolio:panel`, carrying the selected panel index. Theme changes dispatch `portfolio:theme`. Model assets use `window.portfolioModelReady` as their loading callback. These are deliberate integration points; components otherwise own their DOM and events.

The `docs/` folder explains the custom rendering and interaction techniques used by each page, along with the static build and deployment flow.

To add a component, create its three source files, add its HTML marker to `app.html`, add its deferred JavaScript reference, and include its name in `tools/assemble.mjs`.

## Design system

`design-tokens.css` is the source of truth for:

- Local Inter typography and the shared font stack.
- Dark and light color palettes and semantic color aliases.
- Border widths and subtle, strong, accent, and model-border treatments.
- Control, small, dialog, pill, and circular corner radii.
- Inset and floating shadows.
- Shared motion durations and page padding.

Use these tokens rather than duplicating values in component styles. Change the light-theme variables in the same file; avoid maintaining a separate theme stylesheet. `--model-radius` aliases the shared control radius to preserve the model/control relationship.

`shared.css` contains reusable patterns such as `.eyebrow`, `.section-heading`, `.skill-tags`, `.wordmark`, `.visually-hidden`, and dialog defaults. Section-specific selectors and responsive rules belong in the owning component stylesheet. The combined stylesheet loads tokens first, shared rules second, and component rules last. Asset URLs in source CSS are relative to the generated root stylesheet.

The layout uses responsive grids, CSS subgrid for desktop About alignment, and native reduced-motion preferences. All interactions must retain keyboard support, visible focus states, and meaningful accessible labels. Icon-only links have accessible names; decorative card lighting does not intercept pointer events.

## Contact service configuration

`config.js` contains the EmailJS service ID, template ID, and **public key**. The contact component reads this object and sends the public key as `user_id` in the multipart request, together with the service/template identifiers and form fields.

There is no `.env` file or environment-variable loader. This is a static browser application: its JavaScript and configuration are visible to visitors. An `.env` substitution in a frontend build would not make a value secret once included in browser code. Do not put an EmailJS private key, mail credentials, or other server secrets in these files; private credentials require a server-side endpoint.

EmailJS documents the browser-public key and request fields in its [public-key guidance](https://www.emailjs.com/docs/faq/is-it-okay-to-expose-my-public-key/) and [send-form API reference](https://www.emailjs.com/docs/rest-api/send-form/). Live delivery depends on the account, template, service, and accepted origin. The repository tests mock delivery and never send mail.

## Performance

- Static content is present in the initial HTML, including Work and Projects without JavaScript.
- A single combined stylesheet avoids a CSS import waterfall.
- Deferred section scripts do not block HTML parsing; only the small saved-theme restore runs before CSS.
- Inter, optimized WebP imagery, SVG icons, and point-cloud assets are served locally.
- Native WebGL replaces runtime Three.js and raw OBJ parsing. Model rendering pauses offscreen and respects reduced motion.
- Images below the fold are lazy-loaded. Project lighting uses a damped animation loop that stops at rest.
- No map SDK, icon font, Angular runtime, or EmailJS SDK is downloaded.

`tools/prepare-models.mjs` is optional offline tooling for changing model assets. It requires the original source repository and its installed Three.js dependency. It is not part of normal editing, assembly, or browser execution.

## Verification

Check that the generated files match their sources and that local references resolve:

```sh
node tests/structure-check.mjs
```

Syntax-check edited JavaScript with `node --check path/to/file.js`.

The browser checks use Node 22+ native fetch/WebSocket and a dedicated Chrome DevTools instance on port 9227. Start Chrome with:

```sh
/path/to/chrome --headless --no-first-run \
  --remote-debugging-port=9227 \
  --user-data-dir=/tmp/portfolio-qa-chrome \
  --allow-file-access-from-files about:blank
```

Then run:

```sh
node tests/browser-check.mjs
```

The checks exercise navigation, section interactions, contact delivery states using mocked requests, themes, responsive layouts, and no-JavaScript content. They close the dedicated browser instance when finished.

## Deployment

Run assembly and verification before publishing. Deploy:

- `index.html`, `styles.css`, `app.js`, `config.js`, and `theme.js`.
- Component JavaScript files under `components/`, preserving their paths.
- Referenced files under `assets/`.

Component HTML/CSS sources are not required by the browser. Do not publish `backups/`, `tests/`, `tools/`, or historical documentation as part of the site. Hosting may add compression and asset caching. Existing Angular `/home` URLs require a hosting redirect to `/` if backward compatibility is needed.
