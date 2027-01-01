// Makes the site's icons and the menu's logo mark from Titus's logo, src/assets/brand/logo.jpg. Run it again
// after changing the logo:
//   node scripts/make-icons.mjs
// It writes public/favicon.ico (32 px) and public/icon-64.png (64 px) for the browser tab, both round,
// public/images/logo-mark.png (96 px, round) for the top-left of the menu, public/apple-touch-icon.png
// (180 px, square, since iOS rounds it itself) and public/icon-192.png and public/icon-512.png (square)
// for the web manifest.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const pub = path.join(root, "public");
const logo = path.join(root, "src", "assets", "brand", "logo.jpg");
// The TNN monogram alone for the small round icons. The circle is 420 px around it, so a round mask hides
// the logo's gold ring.
const mark = { left: 380, top: 232, width: 840, height: 840 };
// The monogram with its gold ring for the large square icons.
const ring = { left: 335, top: 190, width: 930, height: 930 };

const square = (size, crop) =>
  sharp(logo).extract(crop).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9, palette: size > 96, quality: 90 }).toBuffer();
const round = async (size) => {
  const circle = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
  return sharp(await square(size, mark)).composite([{ input: circle, blend: "dest-in" }]).png({ compressionLevel: 9 }).toBuffer();
};

// An ICO file can hold a PNG image directly: a 6-byte header, one 16-byte entry, then the PNG.
function ico(pngBuf, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head.writeUInt8(size, 6); head.writeUInt8(size, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
  head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(pngBuf.length, 14); head.writeUInt32LE(22, 18);
  return Buffer.concat([head, pngBuf]);
}

fs.writeFileSync(path.join(pub, "favicon.ico"), ico(await round(32), 32));
fs.writeFileSync(path.join(pub, "icon-64.png"), await round(64));
fs.writeFileSync(path.join(pub, "images", "logo-mark.png"), await round(96));
fs.writeFileSync(path.join(pub, "apple-touch-icon.png"), await square(180, ring));
fs.writeFileSync(path.join(pub, "icon-192.png"), await square(192, ring));
fs.writeFileSync(path.join(pub, "icon-512.png"), await square(512, ring));
console.log("wrote favicon.ico, icon-64.png, images/logo-mark.png, apple-touch-icon.png, icon-192.png and icon-512.png");
