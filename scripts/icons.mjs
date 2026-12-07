import sharp from 'sharp';
const svg = await import('node:fs').then(fs => fs.readFileSync('public/favicon.svg'));
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['favicon-32.png', 32]]) {
  await sharp(svg, { density: 600 }).resize(size, size).png().toFile('public/' + name);
}
// maskable icon: add safe padding on white, like the logo
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#ffffff' } })
  .composite([{ input: await sharp(svg, { density: 600 }).resize(400, 400).png().toBuffer(), gravity: 'centre' }])
  .png().toFile('public/icon-maskable-512.png');
console.log('icons done');
