import { randomBytes } from 'node:crypto';
import sharp from 'sharp';

export function detailedTransparentPng() {
  const width = 1280;
  const height = 1280;
  const bytes = randomBytes(width * height * 4);
  for (let offset = 3; offset < width * 12 * 4; offset += 4) bytes[offset] = 0;
  for (
    let offset = (height - 12) * width * 4 + 3;
    offset < bytes.length;
    offset += 4
  )
    bytes[offset] = 255;
  return sharp(bytes, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}

export function triangleGlb() {
  const positions = Buffer.alloc(36);
  [0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((value, index) => {
    positions.writeFloatLE(value, index * 4);
  });
  const json = JSON.stringify({
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: positions.length }],
    bufferViews: [{ buffer: 0, byteLength: positions.length }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [0, 0, 0],
        max: [1, 1, 0],
      },
    ],
  });
  const document = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4));
  const header = Buffer.alloc(20);
  header.write('glTF', 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + document.length + positions.length, 8);
  header.writeUInt32LE(document.length, 12);
  header.write('JSON', 16);
  const binaryHeader = Buffer.alloc(8);
  binaryHeader.writeUInt32LE(positions.length, 0);
  binaryHeader.write('BIN', 4);
  return Buffer.concat([header, document, binaryHeader, positions]);
}
