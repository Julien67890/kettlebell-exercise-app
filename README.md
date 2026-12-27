# Kettlebell Exercise: website and web app

- `node build.mjs` builds everything into `dist/`: English pages at the root, French pages in `/fr/`, the installable app in `/app/`.
- `content/`: page texts (`content.en.mjs`, `content.fr.mjs`), exercise data exported from the app (`data.*.json`), styles, service worker.
- `app-src/index.html`: copy of the app. Replace it to update the web app; `build.mjs` adds fonts, manifest and offline support.
- `config.json`: `siteUrl` (public address), `domain` (writes the CNAME file), `playUrl` (Play Store link offered on Android inside the app; leave empty until the listing is public).
- The built site is published from the `gh-pages` branch.
