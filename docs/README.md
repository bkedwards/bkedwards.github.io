# Website notes

These notes explain the parts of the portfolio that are not obvious from the markup alone. Each page guide points to the files that own its content, styles, and behavior.

## Guides

- [About and the particle models](about.md)
- [Experience drawers and location map](experience.md)
- [Project cards and their interactions](projects.md)
- [Contact form and social links](contact.md)
- [Header, footer, and shared styling](shared-site.md)
- [Build and GitHub Pages deployment](deployment.md)

## Where to edit

Page content and page-specific behavior live in `components/<page>/`. Shared colors, type, borders, spacing, and base patterns live in `design-tokens.css` and `shared.css`. `app.html` holds the document shell. `index.html` and `styles.css` are generated from those sources by `node tools/assemble.mjs`, so edit the sources and assemble again.

Most of the site needs no build dependencies. Node.js is used for assembling the files and preparing the Pages artifact. The browser runs the finished site as regular HTML, CSS, and JavaScript.
