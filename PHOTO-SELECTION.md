# Photo selection and export notes

## Source and preservation

Reviewed the job-photo attachments in Matt Vesper's Messages conversation.
Copied 15 available JPEG/HEIC originals without modifying the Messages files.
The copies are in `source-photos/matt-vesper/`, excluded from Git and Vercel
deployment. A preliminary clipboard export is also retained there, but is not
used by the website. Public images have no EXIF or XMP metadata.

## Selected photos

| Original | Website use | Reason |
| --- | --- | --- |
| NewYorkAve-14.JPEG | First hero slide, cabinet service | Clear, wide view of the finished kitchen |
| NewYorkAve-76.JPEG | Second hero slide, exterior service | Strong shore-home exterior with porch and trim |
| NewYorkAve-26.JPEG | Third hero slide | Staircase and interior woodwork, strong architectural composition |
| NewYorkAve-31.JPEG | Interior service | Close view of paneling and baseboards |
| NewYorkAve-23.JPEG | Gallery | Vertical bathroom view with blue trim and wainscoting |
| NewYorkAve-18.JPEG | Gallery | Distinct green built-ins with natural wood shelves |
| NewYorkAve-16.JPEG | Gallery | Painted ceiling and beam detail |
| 66.JPEG | Gallery | Glossy wood-door detail |

The eight selected originals range from about 18 to 23 megapixels. Their
combined size is 101.4 MB. The 1200-pixel web variants total 7.93 MB, a 92.2%
reduction. Other responsive variants are 640 and 2000 pixels wide.

WebP encoding is lossless after resizing and conversion to sRGB. Resizing is
not pixel-identical to the full-resolution original; untouched originals are
retained for that reason. No generative edits, retouching, or paint-color changes
were made. The website crops images for layout using CSS, not the source files.

## Not selected

- The six living/dining-room HEIC photos are dimmer and include repeated angles.
  IMG_1933 and IMG_5608 appear to be duplicate views. Keep these as alternatives,
  rather than diluting the stronger gallery.
- The van photo is dark and snowy, with less value as a lead portfolio image.
- Screenshots, third-party reference images, and unrelated attachments were not
  imported as website photography.
- No contact avatar was repurposed as a team portrait.

## Remaining confirmations

KJ confirmed that Matt has permission to use the selected images on 2026-11-29.
Confirm project towns and exact work scope before adding those
details. Do not infer addresses from original filenames. No before/after claims
or unsupported work descriptions have been added.

The owner/crew introduction still needs an approved photo and bio. The live
quote handler remains a separate launch task.

## Rebuild

With `sharp` available to Node, run `node scripts/prepare-project-photos.cjs`.
Generated image sizes and source mapping are recorded in
`assets/projects/manifest.json`, which is excluded from Vercel deployment.
