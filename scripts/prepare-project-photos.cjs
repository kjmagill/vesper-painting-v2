// Run with sharp installed. Source files remain untouched and are not deployed.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'source-photos/matt-vesper');
const destination = path.join(root, 'assets/projects');
const photos = {
  'coastal-kitchen': 'NewYorkAve-14.JPEG',
  'ceiling-detail': 'NewYorkAve-16.JPEG',
  'green-built-ins': 'NewYorkAve-18.JPEG',
  'blue-bathroom': 'NewYorkAve-23.JPEG',
  'staircase': 'NewYorkAve-26.JPEG',
  'white-paneling': 'NewYorkAve-31.JPEG',
  'porch-exterior': 'NewYorkAve-76.JPEG',
  'wood-door': '66.JPEG',
};

async function prepare() {
  fs.mkdirSync(destination, { recursive: true });
  const manifest = [];
  for (const [name, filename] of Object.entries(photos)) {
    const original = path.join(source, filename);
    const metadata = await sharp(original).metadata();
    const variants = [];
    for (const width of [640, 1200, 2000]) {
      const output = path.join(destination, `${name}-${width}.webp`);
      // Lossless encoding preserves resized pixels; metadata is omitted by default.
      const info = await sharp(original).rotate().toColourspace('srgb')
        .resize({ width, withoutEnlargement: true })
        .webp({ lossless: true, effort: 6 }).toFile(output);
      variants.push({ file: path.basename(output), width: info.width, height: info.height, bytes: info.size });
    }
    manifest.push({ name, source: filename, width: metadata.width, height: metadata.height,
      originalBytes: fs.statSync(original).size, variants });
  }
  fs.writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify(manifest, null, 2));
}

prepare().catch((error) => { console.error(error); process.exitCode = 1; });
