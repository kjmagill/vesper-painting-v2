# Vesper Painting Launch Checklist

## Approval Gate

Do not connect the custom domain, change Google Business Profile or other online assets, or activate a new intake integration until Matt approves the design. Normal code commits and pushes may update the existing preview deployment.

## Before Approval

- [x] Create a branded, noindex 404 page with root-relative assets and recovery links.
- [x] Configure basic response security headers in Vercel.
- [x] Record the existing PaintScout intake URL without changing the public quote flow.
- [ ] Review the design with Matt, including mobile navigation and service copy.
- [ ] Receive approved team photos and introduction. Remove generated examples and shooting notes together.
- [ ] Confirm insurance, registration/license information, warranties, and any claims before publishing them.
- [ ] Test real iPhone/Safari, screen readers, 200% zoom, contrast, and loading performance.

## After Design Approval

- [ ] Confirm use of Matt's existing PaintScout intake: https://forms.paintscout.com/?c=dayqybeivrapyidq&l=default
- [ ] Verify the form belongs to Vesper and review its mobile usability and privacy notices. The automated web reader could not access this page; no submission was made.
- [ ] Prefer a clear outbound quote link to the existing CRM unless an approved embed is preferable. Do not build a duplicate intake database or handler unnecessarily.
- [ ] Replace the inactive local form preview only with explicit approval, then test one authorized inquiry with Matt and confirm receipt in the CRM.
- [ ] Update privacy disclosures to match PaintScout, the reviews widget, and any selected analytics.
- [ ] Confirm ownership/access for the Vercel project and DNS provider. Connect https://www.vesperpainting.com and redirect the alternate hostname. Preserve email DNS records.
- [ ] Verify HTTPS, security response headers, canonical URLs, and clean URL redirects on the deployed site.
- [ ] Verify an unknown nested URL returns the branded page with HTTP 404, not 200. Python's basic local server does not automatically use 404.html.
- [ ] Verify Google Search Console and submit sitemap.xml. Inspect important pages and check indexing.
- [ ] Update the Google Business Profile website and quote links, then confirmed social profiles and other listings. Do not guess profile URLs or claim ownership.
- [ ] Choose lightweight analytics and track quote-link, phone, and email clicks. Match consent controls to the actual tools and applicable requirements.
- [ ] Set up uptime monitoring, a maintenance owner, and a lead-delivery test schedule.

## Known Limits

The manifest provides app icons, not offline support. Third-party review widget accessibility is not controlled by this codebase. No live domain or business-profile settings have been changed in this preparation pass. The 404 page is intentionally excluded from the sitemap.
