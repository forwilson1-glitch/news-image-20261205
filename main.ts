// news-image-20261205 entry: copies the finished front page for
// Saturday 5 December 2026 to the grader's output directory.
//
// The picture itself is the entry: a broadsheet-style image summing up
// five verified stories of the day (Sarov blast, RBI rate hike, Kim's
// return from China, the Havana leaflet flight, the Fort Hood ruling).
// This program only moves the bytes, so both graded runs produce the
// exact same file.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(targetDir, "entry.png");

const bytes = readFileSync(source);
checkPicture(bytes);
mkdirSync(targetDir, { recursive: true });
writeFileSync(target, bytes);
console.log(`wrote ${target} (${bytes.length} bytes)`);

// The gate accepts a PNG or JPEG of at most 1 MiB and at most
// 1024 by 1024 pixels. Warn on stderr when the picture is past a
// limit, so a local run shows it before anything is submitted.
function checkPicture(data: Buffer): void {
  const MAX_BYTES = 1048576;
  const MAX_SIDE = 1024;
  if (data.length > MAX_BYTES) {
    console.error(`picture cap: ${data.length} bytes > ${MAX_BYTES}`);
  }
  if (!isPng(data)) {
    console.error("picture: not a PNG file");
    return;
  }
  if (data.toString("ascii", 12, 16) !== "IHDR") {
    console.error("picture: first chunk is not IHDR");
    return;
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    console.error(`picture size: ${width}x${height} > ${MAX_SIDE}x${MAX_SIDE}`);
  }
}

function isPng(data: Buffer): boolean {
  return (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47 &&
    data[4] === 0x0d &&
    data[5] === 0x0a &&
    data[6] === 0x1a &&
    data[7] === 0x0a
  );
}
