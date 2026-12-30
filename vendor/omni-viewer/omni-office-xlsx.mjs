// Obsidian Prism — Zero-Dependency Read-Only OOXML Excel (.xlsx) Preview Parser
// Parses workbook.xml, sharedStrings.xml, styles.xml, and lazily inflates ONLY the active sheet.

import { openZipReader, normalizeZipInternalPath } from './omni-zip.mjs';

export const DEFAULT_XLSX_PAGE_SIZE = 200;
export const MAX_XLSX_PAGE_SIZE = 1000;
export const MAX_XLSX_PREVIEW_COLS = 256;

const BUILTIN_DATE_NUMFMTS = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22,
  27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
  45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57, 58,
]);
const BUILTIN_TIME_ONLY_NUMFMTS = new Set([18, 19, 20, 21, 45, 46, 47]);
const BUILTIN_DATETIME_NUMFMTS = new Set([22]);
const BUILTIN_PERCENT_NUMFMTS = new Set([9, 10]);

export function decodeXmlEntities(str) {
  if (!str || !str.includes('&')) return String(str || '');
  return String(str).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (full, ent) => {
    if (ent === 'amp') return '&';
    if (ent === 'lt') return '<';
    if (ent === 'gt') return '>';
    if (ent === 'quot') return '"';
    if (ent === 'apos') return "'";
    if (ent.startsWith('#x') || ent.startsWith('#X')) {
      const cp = parseInt(ent.slice(2), 16);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (ent.startsWith('#')) {
      const cp = parseInt(ent.slice(1), 10);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    return full;
  });
}

function parseXmlAttrs(attrStr) {
  const attrs = Object.create(null);
  if (!attrStr) return attrs;
  const re = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1]] = decodeXmlEntities(m[2] !== undefined ? m[2] : m[3]);
  }
  return attrs;
}

export function colIndexToLetters(index) {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function lettersToColIndex(letters) {
  let idx = 0;
  for (let i = 0; i < letters.length; i += 1) {
    const c = letters.charCodeAt(i);
    const v = c >= 65 && c <= 90 ? c - 64 : c >= 97 && c <= 122 ? c - 96 : 0;
    if (v <= 0) return -1;
    idx = idx * 26 + v;
  }
  return idx - 1;
}

function parseCellRef(ref) {
  const m = /^([A-Za-z]{1,3})(\d+)$/.exec(String(ref || '').trim());
  if (!m) return null;
  const col = lettersToColIndex(m[1]);
  const row = parseInt(m[2], 10);
  if (col < 0 || !Number.isFinite(row) || row <= 0) return null;
  return { col, row };
}

function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

function formatExcelDateSerial(serial, { date1904 = false, timeOnly = false, includeTime = false } = {}) {
  if (!Number.isFinite(serial)) return String(serial);
  let days = Math.floor(serial);
  const frac = serial - days;
  const totalSec = Math.round(Math.max(0, frac) * 86400);
  if (totalSec >= 86400) days += 1;
  const secOfDay = totalSec % 86400;
  const hh = Math.floor(secOfDay / 3600);
  const mm = Math.floor((secOfDay % 3600) / 60);
  const ss = secOfDay % 60;

  if (timeOnly) {
    return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
  }

  // Excel 1900 system has the intentional Lotus 1-2-3 leap-year bug (1900-02-29 = serial 60)
  let epochMs;
  if (date1904) {
    epochMs = Date.UTC(1904, 0, 1) + days * 86400000;
  } else {
    const adjustedDays = days > 60 ? days - 1 : days;
    epochMs = Date.UTC(1899, 11, 31) + adjustedDays * 86400000;
  }
  const d = new Date(epochMs);
  if (Number.isNaN(d.getTime())) return String(serial);
  const datePart = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  if (includeTime || secOfDay > 0) {
    return `${datePart} ${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
  }
  return datePart;
}

function classifyFormatCode(fmtCode) {
  if (!fmtCode) return null;
  // Strip quoted literals, bracketed colors/locales, and escaped chars
  const cleaned = String(fmtCode)
    .split(';')[0]
    .replace(/"[^"]*"/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\\./g, '');
  if (cleaned.includes('%')) {
    const decMatch = /\.(0+|#+)/.exec(cleaned);
    return { kind: 'percent', decimals: decMatch ? Math.min(decMatch[1].length, 6) : 0 };
  }
  const low = cleaned.toLowerCase();
  const hasDate = /[yd]/.test(low) || /(?:^|[^a-z])m(?:[^a-z]|$)/.test(low);
  const hasTime = /[hs]/.test(low) || /am\/pm/.test(low);
  if (hasDate && hasTime) return { kind: 'datetime' };
  if (hasDate) return { kind: 'date' };
  if (hasTime) return { kind: 'time' };
  return null;
}

function parseStylesXml(xml) {
  if (!xml) return { xfs: [] };
  const customFmts = new Map();
  const numFmtsMatch = /<numFmts\b[^>]*>([\s\S]*?)<\/numFmts>/.exec(xml);
  if (numFmtsMatch) {
    const nfRe = /<numFmt\b([^>]*)\/?>/g;
    let m;
    while ((m = nfRe.exec(numFmtsMatch[1])) !== null) {
      const attrs = parseXmlAttrs(m[1]);
      const id = parseInt(attrs.numFmtId, 10);
      if (Number.isFinite(id) && attrs.formatCode) {
        customFmts.set(id, attrs.formatCode);
      }
    }
  }

  const xfs = [];
  const cellXfsMatch = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(xml);
  if (cellXfsMatch) {
    const xfRe = /<xf\b([^>]*?)(?:\/>|>[\s\S]*?<\/xf>)/g;
    let m;
    while ((m = xfRe.exec(cellXfsMatch[1])) !== null) {
      const attrs = parseXmlAttrs(m[1]);
      const numFmtId = parseInt(attrs.numFmtId || '0', 10);
      let fmtInfo = null;
      if (customFmts.has(numFmtId)) {
        fmtInfo = classifyFormatCode(customFmts.get(numFmtId));
      } else if (BUILTIN_PERCENT_NUMFMTS.has(numFmtId)) {
        fmtInfo = { kind: 'percent', decimals: numFmtId === 10 ? 2 : 0 };
      } else if (BUILTIN_DATETIME_NUMFMTS.has(numFmtId)) {
        fmtInfo = { kind: 'datetime' };
      } else if (BUILTIN_TIME_ONLY_NUMFMTS.has(numFmtId)) {
        fmtInfo = { kind: 'time' };
      } else if (BUILTIN_DATE_NUMFMTS.has(numFmtId)) {
        fmtInfo = { kind: 'date' };
      }
      xfs.push({ numFmtId, fmtInfo });
    }
  }
  return { xfs };
}

function formatNumericValue(rawVal, styleIdx, styles, date1904) {
  const num = Number(rawVal);
  if (!Number.isFinite(num)) return String(rawVal || '');
  const xf = styleIdx >= 0 && styleIdx < styles.xfs.length ? styles.xfs[styleIdx] : null;
  const info = xf ? xf.fmtInfo : null;
  if (info) {
    if (info.kind === 'percent') {
      return `${(num * 100).toFixed(info.decimals)}%`;
    }
    if (info.kind === 'date') {
      return formatExcelDateSerial(num, { date1904, includeTime: false });
    }
    if (info.kind === 'datetime') {
      return formatExcelDateSerial(num, { date1904, includeTime: true });
    }
    if (info.kind === 'time') {
      return formatExcelDateSerial(num, { date1904, timeOnly: true });
    }
  }
  if (Number.isInteger(num)) return String(num);
  return String(Number(num.toPrecision(12)));
}

function parseSharedStringsXml(xml) {
  if (!xml) return [];
  const strings = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  const tRe = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
  let siMatch;
  while ((siMatch = siRe.exec(xml)) !== null) {
    const inner = siMatch[1];
    // Strip phonetic runs <rPh>...</rPh> so Japanese/Chinese furigana does not duplicate text
    const cleaned = inner.includes('<rPh') ? inner.replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '') : inner;
    let text = '';
    tRe.lastIndex = 0;
    let tMatch;
    while ((tMatch = tRe.exec(cleaned)) !== null) {
      text += decodeXmlEntities(tMatch[1]);
    }
    strings.push(text);
  }
  return strings;
}

function parseWorkbookRels(xml) {
  const map = new Map();
  if (!xml) return map;
  const relRe = /<Relationship\b([^>]*)\/?>/g;
  let m;
  while ((m = relRe.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    if (attrs.Id && attrs.Target && String(attrs.TargetMode || '').toLowerCase() !== 'external') {
      map.set(attrs.Id, attrs.Target);
    }
  }
  return map;
}

function parseWorkbookXml(xml, relsMap) {
  const date1904 = /<workbookPr\b[^>]*\bdate1904="(?:1|true)"/i.test(xml);
  const sheets = [];
  const sheetRe = /<sheet\b([^>]*)\/?>/g;
  let m;
  while ((m = sheetRe.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    const name = attrs.name || `Sheet${sheets.length + 1}`;
    const rId = attrs['r:id'] || attrs.id || '';
    const relTarget = rId ? relsMap.get(rId) : '';
    const targetPath = relTarget
      ? normalizeZipInternalPath('xl', relTarget)
      : `xl/worksheets/sheet${sheets.length + 1}.xml`;
    sheets.push({
      index: sheets.length,
      name,
      sheetId: attrs.sheetId || String(sheets.length + 1),
      targetPath,
    });
  }
  return { date1904, sheets };
}

function extractInlineText(cellInner) {
  const tRe = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
  let out = '';
  let m;
  while ((m = tRe.exec(cellInner)) !== null) {
    out += decodeXmlEntities(m[1]);
  }
  return out;
}

function parseMergeCells(xml) {
  const merges = [];
  const blockMatch = /<mergeCells\b[^>]*>([\s\S]*?)<\/mergeCells>/.exec(xml);
  if (!blockMatch) return merges;
  const mcRe = /<mergeCell\b([^>]*)\/?>/g;
  let m;
  while ((m = mcRe.exec(blockMatch[1])) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    const ref = String(attrs.ref || '').trim();
    const parts = ref.split(':');
    if (parts.length !== 2) continue;
    const start = parseCellRef(parts[0]);
    const end = parseCellRef(parts[1]);
    if (!start || !end) continue;
    if (start.col >= MAX_XLSX_PREVIEW_COLS) continue;
    merges.push({
      ref,
      startRow: Math.min(start.row, end.row),
      endRow: Math.max(start.row, end.row),
      startCol: Math.min(start.col, end.col),
      endCol: Math.min(Math.max(start.col, end.col), MAX_XLSX_PREVIEW_COLS - 1),
    });
  }
  return merges;
}

function parseWorksheetXml(xml, sharedStrings, styles, date1904) {
  const rawRows = [];
  let maxColSeen = 0;
  let colsTruncated = false;

  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let rowMatch;
  let autoRowNum = 0;

  while ((rowMatch = rowRe.exec(xml)) !== null) {
    const rowAttrs = parseXmlAttrs(rowMatch[1]);
    const parsedRowNum = parseInt(rowAttrs.r || '', 10);
    autoRowNum = Number.isFinite(parsedRowNum) && parsedRowNum > 0 ? parsedRowNum : autoRowNum + 1;
    const rowBody = rowMatch[2];
    const cellMap = new Map();
    let maxRowCol = -1;
    let nextColIdx = 0;

    cellRe.lastIndex = 0;
    let cMatch;
    while ((cMatch = cellRe.exec(rowBody)) !== null) {
      const cAttrs = parseXmlAttrs(cMatch[1]);
      const cInner = cMatch[2] || '';
      let colIdx = nextColIdx;
      if (cAttrs.r) {
        const ref = parseCellRef(cAttrs.r);
        if (ref) colIdx = ref.col;
      }
      nextColIdx = colIdx + 1;

      if (colIdx >= MAX_XLSX_PREVIEW_COLS) {
        colsTruncated = true;
        continue;
      }

      const cellType = cAttrs.t || '';
      const styleIdx = cAttrs.s !== undefined ? parseInt(cAttrs.s, 10) : -1;
      let displayVal = '';

      if (cellType === 'inlineStr') {
        displayVal = extractInlineText(cInner);
      } else {
        const vMatch = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(cInner);
        const rawV = vMatch ? decodeXmlEntities(vMatch[1]) : '';
        if (cellType === 's') {
          const sIdx = parseInt(rawV, 10);
          displayVal = Number.isFinite(sIdx) && sIdx >= 0 && sIdx < sharedStrings.length ? sharedStrings[sIdx] : '';
        } else if (cellType === 'b') {
          displayVal = rawV === '1' || rawV.toLowerCase() === 'true' ? 'TRUE' : 'FALSE';
        } else if (cellType === 'str' || cellType === 'e') {
          displayVal = rawV;
        } else if (rawV !== '') {
          displayVal = formatNumericValue(rawV, styleIdx, styles, date1904);
        }
      }

      if (displayVal !== '') {
        cellMap.set(colIdx, displayVal);
        if (colIdx > maxRowCol) maxRowCol = colIdx;
      }
    }

    if (maxRowCol >= 0) {
      if (maxRowCol + 1 > maxColSeen) maxColSeen = maxRowCol + 1;
      rawRows.push({ rowNumber: autoRowNum, cellMap });
    }
  }

  const totalCols = Math.min(maxColSeen, MAX_XLSX_PREVIEW_COLS);
  const normalizedRows = rawRows.map((r) => {
    const cells = new Array(totalCols);
    for (let c = 0; c < totalCols; c += 1) {
      cells[c] = r.cellMap.get(c) || '';
    }
    return { rowNumber: r.rowNumber, cells };
  });

  const merges = parseMergeCells(xml);
  return { rows: normalizedRows, totalCols, colsTruncated, merges };
}

export async function parseXlsxPreview(filePath, opts = {}) {
  const rawPage = parseInt(opts.page, 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const rawPageSize = parseInt(opts.pageSize, 10);
  const pageSize = Number.isFinite(rawPageSize) && rawPageSize >= 1
    ? Math.min(rawPageSize, MAX_XLSX_PAGE_SIZE)
    : DEFAULT_XLSX_PAGE_SIZE;
  const query = String(opts.query || '').trim();
  const queryLower = query.toLowerCase();

  const zip = await openZipReader(filePath, opts.zipLimits);
  try {
    const wbXml = await zip.readEntryText('xl/workbook.xml');
    if (!wbXml) {
      const err = new Error('Invalid .xlsx file: missing xl/workbook.xml');
      err.code = 'XLSX_INVALID';
      err.statusCode = 422;
      throw err;
    }

    const relsXml = (await zip.readEntryText('xl/_rels/workbook.xml.rels')) || '';
    const relsMap = parseWorkbookRels(relsXml);
    const { date1904, sheets } = parseWorkbookXml(wbXml, relsMap);

    if (sheets.length === 0) {
      return {
        ok: true,
        kind: 'xlsx',
        sheets: [],
        activeSheetIndex: 0,
        activeSheetName: '',
        totalRows: 0,
        filteredRows: 0,
        totalCols: 0,
        maxPreviewCols: MAX_XLSX_PREVIEW_COLS,
        colsTruncated: false,
        page: 1,
        pageSize,
        totalPages: 1,
        query,
        colHeaders: [],
        rows: [],
        merges: [],
      };
    }

    let activeIdx = 0;
    if (opts.sheet !== undefined && opts.sheet !== null && String(opts.sheet).trim() !== '') {
      const rawSheet = String(opts.sheet).trim();
      const byName = sheets.findIndex((s) => s.name === rawSheet);
      if (byName >= 0) {
        activeIdx = byName;
      } else {
        const asNum = parseInt(rawSheet, 10);
        if (Number.isFinite(asNum) && asNum >= 0 && asNum < sheets.length) {
          activeIdx = asNum;
        }
      }
    }

    const activeSheet = sheets[activeIdx];
    const [sharedStringsXml, stylesXml, sheetXml] = await Promise.all([
      zip.hasEntry('xl/sharedStrings.xml') ? zip.readEntryText('xl/sharedStrings.xml') : Promise.resolve(''),
      zip.hasEntry('xl/styles.xml') ? zip.readEntryText('xl/styles.xml') : Promise.resolve(''),
      zip.readEntryText(activeSheet.targetPath),
    ]);

    if (!sheetXml) {
      const err = new Error(`Worksheet entry not found: ${activeSheet.targetPath}`);
      err.code = 'XLSX_SHEET_MISSING';
      err.statusCode = 422;
      throw err;
    }

    const sharedStrings = parseSharedStringsXml(sharedStringsXml || '');
    const styles = parseStylesXml(stylesXml || '');
    const parsed = parseWorksheetXml(sheetXml, sharedStrings, styles, date1904);

    const totalRows = parsed.rows.length;
    const matchedRows = queryLower
      ? parsed.rows.filter((r) => r.cells.some((c) => c && c.toLowerCase().includes(queryLower)))
      : parsed.rows;

    const filteredRows = matchedRows.length;
    const totalPages = Math.max(1, Math.ceil(filteredRows / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const pageRows = matchedRows.slice(startIdx, startIdx + pageSize);

    const colHeaders = [];
    for (let c = 0; c < parsed.totalCols; c += 1) {
      colHeaders.push(colIndexToLetters(c));
    }

    // Only include merges intersecting the current page rows (when not search-filtered)
    let pageMerges = [];
    if (!queryLower && pageRows.length > 0 && parsed.merges.length > 0) {
      const minRow = pageRows[0].rowNumber;
      const maxRow = pageRows[pageRows.length - 1].rowNumber;
      pageMerges = parsed.merges.filter((m) => m.endRow >= minRow && m.startRow <= maxRow);
    }

    return {
      ok: true,
      kind: 'xlsx',
      sheets: sheets.map((s) => ({ index: s.index, name: s.name })),
      activeSheetIndex: activeIdx,
      activeSheetName: activeSheet.name,
      totalRows,
      filteredRows,
      totalCols: parsed.totalCols,
      maxPreviewCols: MAX_XLSX_PREVIEW_COLS,
      colsTruncated: parsed.colsTruncated,
      page: safePage,
      pageSize,
      totalPages,
      query,
      colHeaders,
      rows: pageRows,
      merges: pageMerges,
    };
  } finally {
    await zip.close();
  }
}
