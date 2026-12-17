// Makes the site's icons from Titus's photo, public/images/titus.jpg. Run it again after changing the photo:
//   node scripts/make-icons.mjs
// It writes public/favicon.ico (32 px) and public/icon-64.png (64 px) for the browser tab, both round,
// public/apple-touch-icon.png (180 px, square, since iOS rounds it itself) and public/icon-192.png and
// public/icon-512.png (square) for the web manifest.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const pub = path.resolve(new URL("../public", import.meta.url).pathname);
const photo = path.join(pub, "images", "titus.jpg");
// A square around the face for the small icons, and the whole photo for the large ones.
const face = { left: 82, top: 5, width: 310, height: 310 };

const square = (size, crop) => {
  const img = sharp(photo);
  return (crop ? img.extract(crop) : img).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9, palette: size > 64, quality: 90 }).toBuffer();
};
const round = async (size) => {
  const circle = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
  return sharp(await square(size, face)).composite([{ input: circle, blend: "dest-in" }]).png({ compressionLevel: 9 }).toBuffer();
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
fs.writeFileSync(path.join(pub, "apple-touch-icon.png"), await square(180, face));
fs.writeFileSync(path.join(pub, "icon-192.png"), await square(192, face));
fs.writeFileSync(path.join(pub, "icon-512.png"), await square(512));
console.log("wrote favicon.ico, icon-64.png, apple-touch-icon.png, icon-192.png and icon-512.png");
