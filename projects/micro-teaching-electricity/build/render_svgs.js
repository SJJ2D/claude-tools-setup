// usage: node render_svgs.js <srcDir> <outDir> <size> [names...]
const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
const [src, out, size, ...only] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
(async () => {
  const files = fs.readdirSync(src).filter(f => f.endsWith('.svg') && (!only.length || only.includes(f.replace('.svg',''))));
  for (const f of files) {
    const svg = fs.readFileSync(path.join(src, f));
    const meta = await sharp(svg).metadata();
    const S = parseInt(size); const dens = Math.max(72, Math.round(72 * S / Math.max(meta.width, meta.height)));
    await sharp(svg, {density: dens}).resize(S, S, {fit: 'inside'}).png().toFile(path.join(out, f.replace('.svg', '.png')));
  }
  console.log('rendered', files.length);
})();
