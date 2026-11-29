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
