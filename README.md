# Jay Jivandas — Personal Site

Static site built with [Eleventy (11ty)](https://www.11ty.dev/) and deployed to GitHub Pages.

## Getting started

Needs Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev     # local server with live reload
npm run build   # outputs to _site/ (not committed)
```

## Where things live

- `src/_data/` — site content as JSON: `site.json` (name, contact, socials), `career.json`, `projects.json`, `hobbies.json`, `books.json`
- `src/index.md` — the home page text (Markdown)
- `src/_includes/hobbies/<slug>.njk` — extra sections for one hobby page (e.g. `books.njk`, `cooking.njk`); picked up automatically by slug
- `src/_includes/layouts/base.njk` — the page shell every page uses (head tags, nav, footer)
- `src/_includes/partials/` — nav and footer
- `src/<section>/index.njk` — list pages; `src/<section>/detail.njk` — one page generated per JSON entry
- `src/assets/resume/resume.pdf` — the resume (replace this file to update it)
- `src/assets/images/` — photos at full size; the build makes small WebP/JPEG copies automatically (Eleventy image plugin)
- `src/css/main.css` — all styles; colors (light + dark) are variables at the top
- `src/js/site.js` — site-wide JavaScript (dark mode toggle, tabs)
- `planning/` — dated roadmap files (not part of the built site)

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and deploys `_site/` to GitHub Pages.

Empty lists in the JSON (e.g. `"whatILearned": []`) hide their section on the page — no placeholder text needed.
