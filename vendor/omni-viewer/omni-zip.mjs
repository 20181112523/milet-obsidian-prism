// Obsidian Prism — Lightweight Zero-Dependency Read-Only ZIP Reader for OOXML (.xlsx / .docx)
// Uses Node >= 22 built-in node:zlib async inflateRaw with strict anti-ZIP-bomb & path-traversal limits.

import fs from 'node:fs';
import zlib from 'node:zlib';
import { promisify } from 'node:util';

const inflateRawAsync = promisify(zlib.inflateRaw);

export const MAX_OFFICE_FILE_BYTES = 32 * 1024 * 1024;
export const MAX_ZIP_ENTRIES = 4000;
export const MAX_ZIP_ENTRY_UNCOMPRESSED_BYTES = 32 * 1024 * 1024;
export const MAX_ZIP_TOTAL_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;

const SIG_EOCD = 0x06054b50;
const SIG_ZIP64_EOCD_LOC = 0x07064b50;
const SIG_ZIP64_EOCD = 0x06064b50;
const SIG_CD_HEADER = 0x02014b50;
const SIG_LOCAL_HEADER = 0x04034b50;
const MAX_EOCD_SEARCH_BYTES = 65557;
const MAX_CD_BUFFER_BYTES = 16 * 1024 * 1024;

function makeZipError(message, code, statusCode = 422) {
  const err = new Error(message);
  err.code = code;
  err.statusCode = statusCode;
  return err;
}

export function validateZipEntryName(rawName) {
  const name = String(rawName || '');
  if (!name || name.includes('\0') || name.includes('\\')) {
    throw makeZipError(`Unsafe ZIP entry path: ${name.slice(0, 120)}`, 'ZIP_UNSAFE_ENTRY_PATH', 400);
  }
  if (name.startsWith('/') || /^[A-Za-z]:/.test(name)) {
    throw makeZipError(`Absolute ZIP entry path blocked: ${name.slice(0, 120)}`, 'ZIP_UNSAFE_ENTRY_PATH', 400);
  }
  const segs = name.split('/');
  for (let i = 0; i < segs.length; i += 1) {
    if (segs[i] === '..') {
      throw makeZipError(`Path traversal in ZIP entry blocked: ${name.slice(0, 120)}`, 'ZIP_UNSAFE_ENTRY_PATH', 400);
    }
  }
  return name;
}

export function normalizeZipInternalPath(baseDir, relTarget) {
  const raw = String(relTarget || '').trim();
  if (!raw || raw.includes('\0') || raw.includes('\\') || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(raw)) {
    throw makeZipError(`Unsafe OOXML relationship target: ${raw.slice(0, 120)}`, 'ZIP_UNSAFE_ENTRY_PATH', 400);
  }
  const joined = raw.startsWith('/') ? raw.slice(1) : (baseDir ? `${baseDir}/${raw}` : raw);
  const out = [];
  for (const seg of joined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      if (out.length === 0) {
        throw makeZipError(`OOXML relationship target escapes archive root: ${raw.slice(0, 120)}`, 'ZIP_UNSAFE_ENTRY_PATH', 400);
      }
      out.pop();
      continue;
    }
    out.push(seg);
  }
  return validateZipEntryName(out.join('/'));
}

function parseZip64Extra(extraBuf, needUncomp, needComp, needOffset) {
  let pos = 0;
  const res = { uncompressedSize: null, compressedSize: null, localHeaderOffset: null };
  while (pos + 4 <= extraBuf.length) {
    const headerId = extraBuf.readUInt16LE(pos);
    const dataSize = extraBuf.readUInt16LE(pos + 2);
    pos += 4;
    if (pos + dataSize > extraBuf.length) break;
    if (headerId === 0x0001) {
      let cur = pos;
      const end = pos + dataSize;
      if (needUncomp && cur + 8 <= end) {
        res.uncompressedSize = Number(extraBuf.readBigUInt64LE(cur));
        cur += 8;
      }
      if (needComp && cur + 8 <= end) {
        res.compressedSize = Number(extraBuf.readBigUInt64LE(cur));
        cur += 8;
      }
      if (needOffset && cur + 8 <= end) {
        res.localHeaderOffset = Number(extraBuf.readBigUInt64LE(cur));
      }
      break;
    }
    pos += dataSize;
  }
  return res;
}

async function readExact(fh, length, position) {
  const buf = Buffer.allocUnsafe(length);
  let total = 0;
  while (total < length) {
    const { bytesRead } = await fh.read(buf, total, length - total, position + total);
    if (bytesRead <= 0) break;
    total += bytesRead;
  }
  if (total !== length) {
    throw makeZipError('Unexpected EOF while reading ZIP archive', 'ZIP_CORRUPT', 422);
  }
  return buf;
}

export class ZipReader {
  constructor(fh, fileSize, entries, limits) {
    this._fh = fh;
    this.fileSize = fileSize;
    this._entries = entries;
    this._limits = limits;
    this.totalInflatedBytes = 0;
    this._closed = false;
  }

  hasEntry(name) {
    return this._entries.has(name);
  }

  getEntry(name) {
    return this._entries.get(name) || null;
  }

  listEntries() {
    return Array.from(this._entries.keys());
  }

  async readEntryBuffer(name, maxEntryBytes = this._limits.maxEntryBytes) {
    if (this._closed) throw makeZipError('ZIP reader is closed', 'ZIP_CLOSED', 500);
    const safeName = validateZipEntryName(name);
    const entry = this._entries.get(safeName);
    if (!entry) return null;

    const entryLimit = Math.min(maxEntryBytes, this._limits.maxEntryBytes);
    const remainingBudget = this._limits.maxTotalBytes - this.totalInflatedBytes;
    if (remainingBudget < 0) {
      throw makeZipError('Archive decompression budget exceeded', 'ZIP_BOMB_LIMIT_EXCEEDED', 413);
    }
    const allowedBytes = Math.min(entryLimit, remainingBudget);

    if (entry.uncompressedSize > entryLimit) {
      throw makeZipError(
        `ZIP entry "${safeName}" exceeds max uncompressed limit (${entryLimit} bytes)`,
        'ZIP_ENTRY_TOO_LARGE',
        413
      );
    }
    if (entry.uncompressedSize > remainingBudget) {
      throw makeZipError(
        'Cumulative ZIP decompression limit exceeded',
        'ZIP_BOMB_LIMIT_EXCEEDED',
        413
      );
    }
    if (entry.compressedSize < 0 || entry.localHeaderOffset < 0 || entry.localHeaderOffset + 30 > this.fileSize) {
      throw makeZipError(`Corrupt ZIP entry offset for "${safeName}"`, 'ZIP_CORRUPT', 422);
    }

    const localHdr = await readExact(this._fh, 30, entry.localHeaderOffset);
    if (localHdr.readUInt32LE(0) !== SIG_LOCAL_HEADER) {
      throw makeZipError(`Invalid ZIP local header for "${safeName}"`, 'ZIP_CORRUPT', 422);
    }
    const nameLen = localHdr.readUInt16LE(26);
    const extraLen = localHdr.readUInt16LE(28);
    const dataOffset = entry.localHeaderOffset + 30 + nameLen + extraLen;
    if (dataOffset + entry.compressedSize > this.fileSize) {
      throw makeZipError(`ZIP entry data out of bounds for "${safeName}"`, 'ZIP_CORRUPT', 422);
    }

    const compBuf = entry.compressedSize > 0
      ? await readExact(this._fh, entry.compressedSize, dataOffset)
      : Buffer.alloc(0);

    let outBuf;
    if (entry.compressionMethod === 0) {
      if (compBuf.length > allowedBytes) {
        throw makeZipError('ZIP entry exceeds decompression limit', 'ZIP_BOMB_LIMIT_EXCEEDED', 413);
      }
      outBuf = compBuf;
    } else if (entry.compressionMethod === 8) {
      try {
        outBuf = await inflateRawAsync(compBuf, { maxOutputLength: allowedBytes });
      } catch (err) {
        if (err && (err.code === 'ERR_BUFFER_TOO_LARGE' || /maxOutputLength/i.test(String(err.message || '')))) {
          throw makeZipError(
            `ZIP entry "${safeName}" exceeded decompression safety limit`,
            'ZIP_BOMB_LIMIT_EXCEEDED',
            413
          );
        }
        throw makeZipError(`Failed to decompress ZIP entry "${safeName}"`, 'ZIP_CORRUPT', 422);
      }
    } else {
      throw makeZipError(
        `Unsupported ZIP compression method (${entry.compressionMethod}) for "${safeName}"`,
        'ZIP_UNSUPPORTED_METHOD',
        422
      );
    }

    if (outBuf.length > entryLimit || this.totalInflatedBytes + outBuf.length > this._limits.maxTotalBytes) {
      throw makeZipError('ZIP decompression safety limit exceeded', 'ZIP_BOMB_LIMIT_EXCEEDED', 413);
    }
    this.totalInflatedBytes += outBuf.length;
    return outBuf;
  }

  async readEntryText(name, maxEntryBytes = this._limits.maxEntryBytes) {
    const buf = await this.readEntryBuffer(name, maxEntryBytes);
    if (!buf) return null;
    return buf.toString('utf8');
  }

  async close() {
    if (this._closed) return;
    this._closed = true;
    try {
      await this._fh.close();
    } catch {}
  }
}

export async function openZipReader(filePath, opts = {}) {
  const limits = {
    maxFileBytes: Number(opts.maxFileBytes) > 0 ? Math.floor(Number(opts.maxFileBytes)) : MAX_OFFICE_FILE_BYTES,
    maxEntries: Number(opts.maxEntries) > 0 ? Math.floor(Number(opts.maxEntries)) : MAX_ZIP_ENTRIES,
    maxEntryBytes: Number(opts.maxEntryBytes) > 0 ? Math.floor(Number(opts.maxEntryBytes)) : MAX_ZIP_ENTRY_UNCOMPRESSED_BYTES,
    maxTotalBytes: Number(opts.maxTotalBytes) > 0 ? Math.floor(Number(opts.maxTotalBytes)) : MAX_ZIP_TOTAL_UNCOMPRESSED_BYTES,
  };

  const fh = await fs.promises.open(filePath, 'r');
  try {
    const st = await fh.stat();
    if (!st.isFile()) {
      throw makeZipError('Target is not a regular file', 'ZIP_NOT_FILE', 400);
    }
    if (st.size > limits.maxFileBytes) {
      throw makeZipError(
        `File size (${st.size} bytes) exceeds maximum preview limit (${limits.maxFileBytes} bytes)`,
        'OFFICE_FILE_TOO_LARGE',
        413
      );
    }
    if (st.size < 22) {
      throw makeZipError('File is too small to be a valid Office Open XML archive', 'ZIP_CORRUPT', 422);
    }

    const tailLen = Math.min(st.size, MAX_EOCD_SEARCH_BYTES);
    const tailOffset = st.size - tailLen;
    const tailBuf = await readExact(fh, tailLen, tailOffset);

    let eocdPos = -1;
    for (let i = tailLen - 22; i >= 0; i -= 1) {
      if (tailBuf.readUInt32LE(i) === SIG_EOCD) {
        const commentLen = tailBuf.readUInt16LE(i + 20);
        if (i + 22 + commentLen === tailLen) {
          eocdPos = i;
          break;
        }
      }
    }
    if (eocdPos < 0) {
      throw makeZipError('Invalid ZIP archive: End of Central Directory not found', 'ZIP_CORRUPT', 422);
    }

    let entryCount = tailBuf.readUInt16LE(eocdPos + 10);
    let cdSize = tailBuf.readUInt32LE(eocdPos + 12);
    let cdOffset = tailBuf.readUInt32LE(eocdPos + 16);

    if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
      const locPos = eocdPos - 20;
      if (locPos >= 0 && tailBuf.readUInt32LE(locPos) === SIG_ZIP64_EOCD_LOC) {
        const z64Offset = Number(tailBuf.readBigUInt64LE(locPos + 8));
        if (z64Offset >= 0 && z64Offset + 56 <= st.size) {
          const z64Buf = await readExact(fh, 56, z64Offset);
          if (z64Buf.readUInt32LE(0) === SIG_ZIP64_EOCD) {
            entryCount = Number(z64Buf.readBigUInt64LE(32));
            cdSize = Number(z64Buf.readBigUInt64LE(40));
            cdOffset = Number(z64Buf.readBigUInt64LE(48));
          }
        }
      }
    }

    if (entryCount > limits.maxEntries) {
      throw makeZipError(
        `ZIP archive entry count (${entryCount}) exceeds limit (${limits.maxEntries})`,
        'ZIP_TOO_MANY_ENTRIES',
        413
      );
    }
    if (cdSize > MAX_CD_BUFFER_BYTES || cdOffset < 0 || cdOffset + cdSize > st.size) {
      throw makeZipError('Invalid ZIP Central Directory bounds', 'ZIP_CORRUPT', 422);
    }

    const cdBuf = cdSize > 0 ? await readExact(fh, cdSize, cdOffset) : Buffer.alloc(0);
    const entries = new Map();
    let pos = 0;
    let parsedCount = 0;

    while (pos + 46 <= cdBuf.length && parsedCount < entryCount) {
      if (cdBuf.readUInt32LE(pos) !== SIG_CD_HEADER) {
        throw makeZipError('Corrupt ZIP Central Directory header', 'ZIP_CORRUPT', 422);
      }
      const flags = cdBuf.readUInt16LE(pos + 8);
      const compressionMethod = cdBuf.readUInt16LE(pos + 10);
      let compressedSize = cdBuf.readUInt32LE(pos + 20);
      let uncompressedSize = cdBuf.readUInt32LE(pos + 24);
      const nameLen = cdBuf.readUInt16LE(pos + 28);
      const extraLen = cdBuf.readUInt16LE(pos + 30);
      const commentLen = cdBuf.readUInt16LE(pos + 32);
      let localHeaderOffset = cdBuf.readUInt32LE(pos + 42);

      const headerEnd = pos + 46 + nameLen + extraLen + commentLen;
      if (headerEnd > cdBuf.length) {
        throw makeZipError('Truncated ZIP Central Directory entry', 'ZIP_CORRUPT', 422);
      }

      const rawName = cdBuf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
      const safeName = validateZipEntryName(rawName);

      if (uncompressedSize === 0xffffffff || compressedSize === 0xffffffff || localHeaderOffset === 0xffffffff) {
        const extraBuf = cdBuf.subarray(pos + 46 + nameLen, pos + 46 + nameLen + extraLen);
        const z64 = parseZip64Extra(
          extraBuf,
          uncompressedSize === 0xffffffff,
          compressedSize === 0xffffffff,
          localHeaderOffset === 0xffffffff
        );
        if (z64.uncompressedSize !== null) uncompressedSize = z64.uncompressedSize;
        if (z64.compressedSize !== null) compressedSize = z64.compressedSize;
        if (z64.localHeaderOffset !== null) localHeaderOffset = z64.localHeaderOffset;
      }

      if ((flags & 0x1) !== 0) {
        throw makeZipError('Encrypted Office documents are not supported', 'ZIP_ENCRYPTED', 422);
      }

      entries.set(safeName, {
        name: safeName,
        flags,
        compressionMethod,
        compressedSize,
        uncompressedSize,
        localHeaderOffset,
      });

      pos = headerEnd;
      parsedCount += 1;
      if (parsedCount > limits.maxEntries) {
        throw makeZipError(`ZIP archive exceeds max entry limit (${limits.maxEntries})`, 'ZIP_TOO_MANY_ENTRIES', 413);
      }
    }

    return new ZipReader(fh, st.size, entries, limits);
  } catch (err) {
    try {
      await fh.close();
    } catch {}
    throw err;
  }
}
