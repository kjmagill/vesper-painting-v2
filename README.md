# Vesper Painting Website

Static multi-page website for Vesper Painting in Cape May County, NJ.

## Files

- `index.html`
- Service pages, service-area page, contact page, and privacy page
- `premium.css`, `showcase.css`, and `coastal.css` (loaded in that order)
- `premium.js` and homepage-only `showcase.js`
- `PHOTO-BRIEF.md` for future photo requirements and launch checks
- `PHOTO-SELECTION.md` for selected client photography and permission status
- `robots.txt` and `sitemap.xml`

## Run locally

Open `index.html` directly in a browser, or serve the directory:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deployment

Deploy as a static site on any host (Netlify, Vercel static, GitHub Pages, S3/CloudFront, etc.).

Production metadata uses https://www.vesperpainting.com and extensionless page
URLs, matching the Vercel clean URL configuration. Other hosts need equivalent
clean URL handling. Local Python previews use the working .html navigation links.

The quote form is deliberately preview-only. Calls and email are the active
contact methods until a handler is configured. Project photography is now supplied
by Matt, with usage permission confirmed. The team introduction still needs an
approved portrait and bio before final launch.

## Installed app

- `pwa.js` adds standalone-only pull-to-refresh and a menu refresh control. Pull from noninteractive content at the top of the page and release after 120 CSS pixels, after the page has settled at the top for 300ms. The first 32 pixels are a dead zone before the page starts moving. Form edits require confirmation before refreshing.
- `pwa.css` handles safe areas, refresh feedback, and offline/update notices.
- `sw.js` precaches core pages and presentation assets. Same-origin GETs for pages and assets use network first with a 10-second timeout and cached fallback. Up to 60 additional visited assets are kept. Third-party widgets, submissions, and the connectivity probe are not cached.
- Updates wait for the visitor to choose refresh or “Update now”; background checks never reload a page automatically. Increment the worker cache version when changing the precached asset set.
- `offline.html` provides contact information when an uncached page is requested offline.
- Run `node --test tests/pwa.test.cjs` for gesture guards and cache behavior. Real iPhone Home Screen gesture/status-bar checks still require an installed app on a device; browser emulation does not replace that check.
