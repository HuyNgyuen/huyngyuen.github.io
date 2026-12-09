# huyngyuen.github.io

Personal site of Huy Nguyen (Nguyễn Đỗ Huy): projects, research and notes.
Built with [Astro](https://astro.build) and deployed to GitHub Pages by GitHub Actions.

Live: https://huyngyuen.github.io

## Run it locally

Requires Node.js 22.23.4 or newer.

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # type-check, then build to dist/
npm test           # unit tests (Vitest)
npm run e2e        # browser tests (Playwright); run `npm run build` first
```

## Update the content

| To… | Do this |
|---|---|
| Add a project | Create `src/content/projects/<slug>.md` with the front matter used by the other files. Set `featured: true` (at most three are shown on the home page) and an `order`. Put screenshots in `src/assets/projects/` and reference them with `cover:`. Without a cover, a text cover is generated. |
| Write a note | Create `src/content/notes/<slug>.md` with `title`, `description`, `pubDate`, `tags` and `lang: en` or `lang: vi`. Keep `draft: true` until it is ready; drafts are never built. |
| Add a milestone | Append an entry to `src/data/timeline.ts`. The git graph on the home and About pages redraws itself. Use `lane` for the colour and `group` + `compactLabel` to fold entries into one node on the home page. |
| Add a CV | Put the PDF in `public/` and set `cvUrl` in `src/data/site.ts` (for example `"/cv.pdf"`). The CV links in the menu and on About appear automatically. |
| Change the share image | Edit `scripts/make-og.mjs`, then run `node scripts/make-og.mjs`. |

## Guards

`scripts/check-forbidden.mjs` runs in CI on every pull request and before every deploy, on the sources and again on the built site. It fails if any text file or PDF (a CV, for example) contains a phone number, job-seeking phrases, or any term listed in the `FORBIDDEN_TERMS` repository secret (comma-separated, matched as whole words). Keep internal names that must never be published in that secret, not in this repo. Run it locally with `npm run check:forbidden`; reading PDFs needs `pdftotext` (poppler-utils).

`scripts/check-js-budget.mjs` checks that the home page ships no more than 50 KB of gzipped JavaScript.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: unit tests and the content guard, then the Astro build, then the Pages deploy. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.
