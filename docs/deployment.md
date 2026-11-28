# Build and GitHub Pages deployment

The live site is plain static HTML, CSS, JavaScript, and assets. There is no frontend package installation or framework build. GitHub Actions assembles the editable component sources, collects the runtime files into an artifact, then publishes that artifact through GitHub Pages.

## Files involved

- `.github/workflows/pages.yml` runs on pull requests to `main`, pushes to `main`, and manual workflow runs.
- `tools/assemble.mjs` inserts the component markup into `app.html` and combines the stylesheets into `styles.css`.
- `tools/package-pages.mjs` copies the generated page, its referenced scripts, and the assets into `dist/pages`.
- `actions/upload-pages-artifact` uploads that folder; `actions/deploy-pages` publishes it.
- `.gitignore` excludes the generated `dist/` directory from source control.

## What happens in Actions

The build job checks out the repository, sets up Node.js 22, assembles `index.html` and `styles.css`, and packages the site. Pull requests stop after the artifact is uploaded. A push or manual run from `main` also starts the deploy job. The deploy job uses the GitHub Pages deployment environment and its short-lived identity token; it does not push a generated `gh-pages` branch.

The package script includes the assets directory and local scripts referenced from the generated HTML. It leaves out component source markup, authoring tools, backups, and documentation. It also adds `.nojekyll` so GitHub Pages serves the package as static files.

## One-time repository setting

In the GitHub repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. After that, a successful push to `main` publishes the page. Pull requests build the artifact but do not publish it.

For local authoring, run `node tools/assemble.mjs` after editing HTML or CSS. To preview the exact deployment package, run `node tools/package-pages.mjs`; the generated files appear in the ignored `dist/pages/` folder.
