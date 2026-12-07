// Builds www/index.html = the game + the native Bluetooth adapter, with three.js and the fonts bundled
// into the app so it works offline (no CDN needed).
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
fs.mkdirSync('www', { recursive: true });
esbuild.buildSync({ entryPoints: ['ble-shim.js'], bundle: true, minify: true, format: 'iife', outfile: 'www/ble-shim.js' });

// three.js r187 and its add-ons (sky, water, bloom), the exact version the HD edition was written for
esbuild.buildSync({ entryPoints: ['three-entry.js'], bundle: true, minify: true, format: 'iife', outfile: 'www/three-bundle.js' });

// fonts: copy each @fontsource package's stylesheet and font files
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
};
for (const [font, css] of [['limelight', 'index.css'], ['special-elite', 'index.css'], ['josefin-sans', '600.css']]) {
  const dir = `node_modules/@fontsource/${font}`;
  fs.mkdirSync(`www/fonts/${font}`, { recursive: true });
  fs.copyFileSync(`${dir}/${css}`, `www/fonts/${font}/${css}`);
  copyDir(`${dir}/files`, `www/fonts/${font}/files`);
}

// 3D models (the Libélula, later the landmarks)
copyDir('models', 'www/models');
// ground textures
copyDir('textures', 'www/textures');
// recorded music tracks
copyDir('music', 'www/music');

let html = fs.readFileSync('game.html', 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('game.html no longer contains: ' + from);
  html = html.replace(from, to);
};
swap('https://cdn.jsdelivr.net/npm/@fontsource/limelight@5/index.css', 'fonts/limelight/index.css');
swap('https://cdn.jsdelivr.net/npm/@fontsource/special-elite@5/index.css', 'fonts/special-elite/index.css');
swap('https://cdn.jsdelivr.net/npm/@fontsource/josefin-sans@5/600.css', 'fonts/josefin-sans/600.css');

// the browser loads three.js from a CDN through an import map; the app loads the bundled copy instead
const a = html.indexOf('<!--THREE-LOADER-START-->'), b = html.indexOf('<!--THREE-LOADER-END-->');
if (a < 0 || b < a) throw new Error('game.html no longer contains the THREE-LOADER block');
html = html.slice(0, a) + '<script src="three-bundle.js"></script>' + html.slice(b + '<!--THREE-LOADER-END-->'.length);

// the Bluetooth adapter goes in before the game's own script
const i = html.indexOf('<script>');
if (i < 0) throw new Error('no <script> in game.html');
fs.writeFileSync('www/index.html', html.slice(0, i) + '<script src="ble-shim.js"></script>\n' + html.slice(i));
console.log('built www/index.html');
