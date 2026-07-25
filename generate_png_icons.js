const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    let c = (crc ^ buf[i]) & 0xff;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(8 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crcVal = crc32(buf.slice(4, 8 + len));
  buf.writeUInt32BE(crcVal, 8 + len);
  return buf;
}

function createTikTokPNG(width, height) {
  // Signature
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  
  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type 6 = RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const ihdrChunk = makeChunk('IHDR', ihdr);

  // Raw RGBA pixels
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowSize);

  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 512;

  // Render pixels
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter type 0 (None)

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Base black background with rounded corners
      let r = 0, g = 0, b = 0, a = 255;

      // Corner radius
      const rx = 90 * scale;
      let inCorner = false;
      let dx = 0, dy = 0;
      if (x < rx && y < rx) { dx = rx - x; dy = rx - y; inCorner = true; }
      else if (x > width - rx && y < rx) { dx = x - (width - rx); dy = rx - y; inCorner = true; }
      else if (x < rx && y > height - rx) { dx = rx - x; dy = y - (height - rx); inCorner = true; }
      else if (x > width - rx && y > height - rx) { dx = x - (width - rx); dy = y - (height - rx); inCorner = true; }

      if (inCorner && (dx * dx + dy * dy > rx * rx)) {
        a = 0; // transparent outside rounded rect
      }

      if (a > 0) {
        // Map to 512x512 relative coordinates for TikTok Note
        const mx = (x - 108 * scale) / (0.68 * scale);
        const my = (y - 90 * scale) / (0.68 * scale);

        // TikTok note geometry test function
        const inNoteShape = (px, py) => {
          // Vertical stem
          if (px >= 245 && px <= 320 && py >= 0 && py <= 340) return true;
          // Top curve / hook
          if (px >= 320 && px <= 410 && py >= 0 && py <= 250) {
            if (py <= 180 || (px <= 370 && py <= 230)) return true;
          }
          // Bottom circle / note head
          const cdx = px - 170;
          const cdy = py - 340;
          if (cdx * cdx + cdy * cdy <= 140 * 140) {
            // Cutout inner hole
            if (cdx * cdx + cdy * cdy >= 70 * 70 && py >= 200) return true;
          }
          return false;
        };

        // Check Cyan layer (-12, -10 offset)
        const isCyan = inNoteShape(mx + 12, my + 10);
        // Check Red/Pink layer (+12, +10 offset)
        const isPink = inNoteShape(mx - 12, my - 10);
        // Check White layer (0, 0 offset)
        const isWhite = inNoteShape(mx, my);

        if (isWhite) {
          r = 255; g = 255; b = 255;
        } else if (isCyan && isPink) {
          r = 255; g = 255; b = 255;
        } else if (isCyan) {
          r = 37; g = 244; b = 238; // #25F4EE
        } else if (isPink) {
          r = 254; g = 44; b = 85; // #FE2C55
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), createTikTokPNG(192, 192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), createTikTokPNG(512, 512));
fs.writeFileSync(path.join(iconsDir, 'apple-touch-icon.png'), createTikTokPNG(180, 180));

console.log('PNG icons (192, 512, apple-touch-icon) generated successfully!');
