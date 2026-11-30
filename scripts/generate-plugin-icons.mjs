import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const pluginDirectory = path.resolve('plugin');

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function createPng(size, pixel) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;

  const rows = [];
  for (let y = 0; y < size; y += 1) {
    const row = Buffer.alloc(1 + size * 4);
    for (let x = 0; x < size; x += 1) {
      const offset = 1 + x * 4;
      const rgba = pixel(x, y);
      row.set(rgba, offset);
    }
    rows.push(row);
  }

  return Buffer.concat([
    signature,
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const colorIcon = createPng(192, (x, y) => {
  const distance = Math.hypot(x - 96, y - 96);
  if (distance < 28) return [255, 255, 255, 255];
  if (distance < 47) return [116, 56, 163, 255];
  return [71, 32, 91, 255];
});

const outlineIcon = createPng(32, (x, y) => {
  const distance = Math.hypot(x - 16, y - 16);
  return distance >= 8 && distance <= 12 ? [255, 255, 255, 255] : [255, 255, 255, 0];
});

fs.mkdirSync(pluginDirectory, { recursive: true });
fs.writeFileSync(path.join(pluginDirectory, 'color.png'), colorIcon);
fs.writeFileSync(path.join(pluginDirectory, 'outline.png'), outlineIcon);
console.log('Generated plugin icons: color.png (192x192) and outline.png (32x32).');
