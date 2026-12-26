// Build script for Obsidian Prism 'pet-hakimi' DLC pack (360x240 HD-lite 18-clip sprite sheets + 7 WAV SFX)
// Zero npm dependencies: uses Node built-ins + system ffmpeg (libwebp) and scripts/build-common.mjs buildZip.
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildZip } from './build-common.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const HAKIMI_PACK_ID = 'pet-hakimi';
export const HAKIMI_HD_PACK_ID = 'pet-hakimi-hd';
export const HAKIMI_PACK_VERSION = '1.0.0';
export const HAKIMI_MIN_PRISM_VERSION = '1.1.0';
export const HAKIMI_DEFAULT_RELEASE_TAG = 'v1.1.0';
export const HAKIMI_DEFAULT_DLC_BASE_URL = 'https://20181112523.github.io/milet-obsidian-prism/dlc';

export const HAKIMI_CORE_CLIPS = Object.freeze([
  'idle',
  'click_happy',
  'click_shy',
  'click_tickle',
  'click_tsundere',
  'click_wave',
  'drag',
  'eat_token',
  'move_crab',
  'move_run',
  'move_step',
  'turn',
  'work_error',
  'work_result',
  'work_success',
  'work_think',
  'work_tool',
  'work_wait',
]);

export const HAKIMI_STATIC_FRAMES = Object.freeze(['rest.png', 'drowsy.png', 'sleep.png']);
export const HAKIMI_SOUND_FILES = Object.freeze([
  'alert.wav',
  'bonk.wav',
  'hiss.wav',
  'land.wav',
  'nom.wav',
  'nya.wav',
  'palm.wav',
]);

const THIRD_PARTY_MIT_TEXT = `Third-Party Licenses & Attribution (pet-hakimi DLC)

This DLC pack contains resized 360x240 sprite-sheet derivatives and audio assets
from the following MIT-licensed open-source projects:

1. Chenxuan-Xie/antigravity-gemini-pet (MIT License)
   https://github.com/Chenxuan-Xie/antigravity-gemini-pet
2. oliverpan0755/antigravity-pet (MIT License)
   https://github.com/oliverpan0755/antigravity-pet
3. PC2005-cloud/dsh-pet (MIT License)
   https://github.com/PC2005-cloud/dsh-pet

MIT License:
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
`;

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function buildHakimiPetDlc({
  srcDir = path.join(os.homedir(), '.agent-theme', 'gemini-loop'),
  outDir = path.join(ROOT_DIR, 'dist', 'dlc'),
  variant = 'lite',
  packId = '',
  version = HAKIMI_PACK_VERSION,
  releaseTag = HAKIMI_DEFAULT_RELEASE_TAG,
  url = '',
  frameW = 0,
  frameH = 0,
  quality = 82,
} = {}) {
  const isHd = variant === 'hd' || packId === HAKIMI_HD_PACK_ID;
  const resolvedPackId = packId || (isHd ? HAKIMI_HD_PACK_ID : HAKIMI_PACK_ID);
  const resolvedPackName = isHd ? 'Hakimi Original HD Pet Pack' : 'Hakimi HD Pet Pack';
  const resolvedSrc = path.resolve(srcDir);
  const sheetsSrc = path.join(resolvedSrc, 'sheets');
  const soundsSrc = path.join(resolvedSrc, 'sounds');
  const srcManifestPath = path.join(sheetsSrc, 'manifest.json');
  if (!fs.existsSync(srcManifestPath)) {
    throw new Error(`hakimi_source_manifest_missing:${srcManifestPath}`);
  }
  const srcManifest = JSON.parse(fs.readFileSync(srcManifestPath, 'utf8'));
  const cols = Number(srcManifest.cols) || 8;
  const rows = Number(srcManifest.rows) || 6;
  const framesPerSheet = Number(srcManifest.framesPerSheet) || cols * rows;
  const srcFrameW = Number(srcManifest.frameW) || 600;
  const srcFrameH = Number(srcManifest.frameH) || 400;
  const targetFrameW = Number(frameW) || (isHd ? srcFrameW : 360);
  const targetFrameH = Number(frameH) || (isHd ? srcFrameH : 240);
  const copyOriginal = isHd && targetFrameW === srcFrameW && targetFrameH === srcFrameH;
  const sheetW = targetFrameW * cols;
  const sheetH = targetFrameH * rows;

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-hakimi-dlc-'));
  try {
    const tmpSheets = path.join(tmpRoot, 'sheets');
    ensureDir(tmpSheets);

    const entries = [];
    const packagedClips = {};

    for (const clipName of HAKIMI_CORE_CLIPS) {
      const meta = srcManifest.clips?.[clipName];
      if (!meta || !Array.isArray(meta.files) || meta.files.length === 0) {
        throw new Error(`hakimi_clip_missing:${clipName}`);
      }
      const outFiles = [];
      for (const fileName of meta.files) {
        const inPath = path.join(sheetsSrc, fileName);
        if (!fs.existsSync(inPath)) throw new Error(`hakimi_sheet_missing:${fileName}`);
        if (copyOriginal) {
          entries.push({ name: `sheets/${fileName}`, data: fs.readFileSync(inPath) });
        } else {
          const outPath = path.join(tmpSheets, fileName);
          runFfmpeg([
            '-i', inPath,
            '-vf', `scale=${sheetW}:${sheetH}:flags=lanczos`,
            '-c:v', 'libwebp',
            '-quality', String(quality),
            '-compression_level', '5',
            outPath,
          ]);
          entries.push({ name: `sheets/${fileName}`, data: fs.readFileSync(outPath) });
        }
        outFiles.push(fileName);
      }
      packagedClips[clipName] = {
        files: outFiles,
        duration: Number(meta.duration) || 7.917,
        fps: Number(meta.fps) || 12,
      };
    }

    for (const pngName of HAKIMI_STATIC_FRAMES) {
      const inPath = path.join(sheetsSrc, pngName);
      if (!fs.existsSync(inPath)) throw new Error(`hakimi_static_missing:${pngName}`);
      if (copyOriginal) {
        entries.push({ name: `sheets/${pngName}`, data: fs.readFileSync(inPath) });
      } else {
        const outPath = path.join(tmpSheets, pngName);
        runFfmpeg([
          '-i', inPath,
          '-vf', `scale=${targetFrameW}:${targetFrameH}:flags=lanczos`,
          outPath,
        ]);
        entries.push({ name: `sheets/${pngName}`, data: fs.readFileSync(outPath) });
      }
    }

    const packagedSounds = [];
    for (const wavName of HAKIMI_SOUND_FILES) {
      const inPath = path.join(soundsSrc, wavName);
      if (!fs.existsSync(inPath)) throw new Error(`hakimi_sound_missing:${wavName}`);
      entries.push({ name: `sounds/${wavName}`, data: fs.readFileSync(inPath) });
      packagedSounds.push(wavName);
    }

    const petManifest = {
      format: 'hakimi-sprite-sheet-v1',
      name: 'Hakimi',
      accent: '#a6baff',
      cols,
      rows,
      framesPerSheet,
      frames: Number(srcManifest.frames) || framesPerSheet * 2,
      frameW: targetFrameW,
      frameH: targetFrameH,
      aspect: Number((targetFrameW / targetFrameH).toFixed(4)),
      restFile: 'rest.png',
      drowsyFile: 'drowsy.png',
      sleepFile: 'sleep.png',
      sounds: packagedSounds,
      clips: packagedClips,
    };
    entries.push({
      name: 'sheets/manifest.json',
      data: Buffer.from(`${JSON.stringify(petManifest, null, 2)}\n`, 'utf8'),
    });
    entries.push({
      name: 'THIRD_PARTY_LICENSES.txt',
      data: Buffer.from(THIRD_PARTY_MIT_TEXT, 'utf8'),
    });

    entries.sort((a, b) => a.name.localeCompare(b.name));
    const integrityFiles = {};
    for (const ent of entries) {
      integrityFiles[ent.name] = sha256Hex(ent.data);
    }

    const dlcManifest = {
      schemaVersion: 1,
      id: resolvedPackId,
      kind: 'ui-addon',
      parentModule: 'mascot',
      name: resolvedPackName,
      version,
      license: 'MIT',
      highResource: isHd,
      compat: {
        minPrismVersion: HAKIMI_MIN_PRISM_VERSION,
      },
      integrity: {
        algorithm: 'sha256',
        files: integrityFiles,
      },
    };
    const dlcManifestEntry = {
      name: 'dlc.manifest.json',
      data: Buffer.from(`${JSON.stringify(dlcManifest, null, 2)}\n`, 'utf8'),
    };
    const allEntries = [...entries, dlcManifestEntry].sort((a, b) => a.name.localeCompare(b.name));
    const zipBuf = buildZip(allEntries);
    const zipSha = sha256Hex(zipBuf);

    const resolvedOut = path.resolve(outDir);
    ensureDir(resolvedOut);
    const zipName = `${resolvedPackId}-v${version}.zip`;
    const zipPath = path.join(resolvedOut, zipName);
    fs.writeFileSync(zipPath, zipBuf);

    const resolvedUrl = url || `${HAKIMI_DEFAULT_DLC_BASE_URL}/${zipName}`;
    const catalogEntry = {
      id: resolvedPackId,
      kind: 'ui-addon',
      parentModule: 'mascot',
      name: resolvedPackName,
      version,
      license: 'MIT',
      minPrismVersion: HAKIMI_MIN_PRISM_VERSION,
      highResource: isHd,
      url: resolvedUrl,
      sha256: zipSha,
      sizeBytes: zipBuf.length,
      bytes: zipBuf.length,
      files: entries.map((e) => e.name),
      entries: allEntries.map((e) => ({
        path: e.name,
        sha256: sha256Hex(e.data),
        bytes: e.data.length,
      })),
    };
    const entryPath = path.join(resolvedOut, `${resolvedPackId}-catalog-entry.json`);
    fs.writeFileSync(entryPath, `${JSON.stringify(catalogEntry, null, 2)}\n`, 'utf8');

    return {
      ok: true,
      id: resolvedPackId,
      version,
      zipPath,
      entryPath,
      sha256: zipSha,
      sizeBytes: zipBuf.length,
      fileCount: allEntries.length,
      frameW: targetFrameW,
      frameH: targetFrameH,
      url: resolvedUrl,
    };
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--src') opts.srcDir = argv[++i];
    else if (a === '--out-dir') opts.outDir = argv[++i];
    else if (a === '--variant') opts.variant = argv[++i];
    else if (a === '--pack-id') opts.packId = argv[++i];
    else if (a === '--version') opts.version = argv[++i];
    else if (a === '--release-tag') opts.releaseTag = argv[++i];
    else if (a === '--url') opts.url = argv[++i];
    else if (a === '--frame-w') opts.frameW = Number(argv[++i]) || 0;
    else if (a === '--frame-h') opts.frameH = Number(argv[++i]) || 0;
    else if (a === '--quality') opts.quality = Number(argv[++i]) || 82;
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const res = buildHakimiPetDlc(parseArgs(process.argv.slice(2)));
    process.stdout.write(`${JSON.stringify(res, null, 2)}${os.EOL}`);
  } catch (err) {
    process.stderr.write(`${String(err?.message || err)}${os.EOL}`);
    process.exitCode = 1;
  }
}
