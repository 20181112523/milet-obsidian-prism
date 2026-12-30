// Obsidian Prism — Zero-Dependency Read-Only OOXML Word (.docx) Structured Preview Parser
// Outputs pure structured JSON (never raw HTML) with safe bitmap-only embedded images.

import path from 'node:path';
import { openZipReader, normalizeZipInternalPath } from './omni-zip.mjs';
import { decodeXmlEntities } from './omni-office-xlsx.mjs';

const SAFE_IMAGE_MIME_BY_EXT = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
});

const MAX_EMBED_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_EMBED_IMAGES_TOTAL_BYTES = 16 * 1024 * 1024;
const MAX_EMBED_IMAGES_COUNT = 30;
const MONO_FONT_RE = /\b(?:consolas|courier|menlo|monaco|jetbrains|fira\s*code|cascadia|source\s*code|monospace|ubuntu\s*mono)\b/i;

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

function parseDocRels(xml) {
  const map = new Map();
  if (!xml) return map;
  const re = /<Relationship\b([^>]*)\/?>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    if (!attrs.Id || !attrs.Target) continue;
    const isExternal = String(attrs.TargetMode || '').toLowerCase() === 'external';
    map.set(attrs.Id, {
      id: attrs.Id,
      type: attrs.Type || '',
      target: attrs.Target,
      external: isExternal,
    });
  }
  return map;
}

function parseHeadingLevelFromName(nameOrId) {
  const s = String(nameOrId || '').trim();
  const m = /^(?:heading|标题|標題|見出し|제목|título|titre|überschrift)\s*([1-6])$/i.exec(s);
  if (m) return parseInt(m[1], 10);
  if (/^title$/i.test(s)) return 1;
  if (/^subtitle$/i.test(s)) return 2;
  return 0;
}

function parseStylesXml(xml) {
  const headingByStyleId = new Map();
  const codeStyleIds = new Set();
  if (!xml) return { headingByStyleId, codeStyleIds };

  const styleRe = /<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g;
  let m;
  while ((m = styleRe.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    const styleId = attrs['w:styleId'];
    if (!styleId) continue;
    const body = m[2];
    const nameMatch = /<w:name\b[^>]*w:val="([^"]*)"/.exec(body);
    const styleName = nameMatch ? decodeXmlEntities(nameMatch[1]) : '';
    const outlineMatch = /<w:outlineLvl\b[^>]*w:val="(\d+)"/.exec(body);

    let level = parseHeadingLevelFromName(styleId) || parseHeadingLevelFromName(styleName);
    if (!level && outlineMatch) {
      const lvl = parseInt(outlineMatch[1], 10);
      if (Number.isFinite(lvl) && lvl >= 0 && lvl <= 5) level = lvl + 1;
    }
    if (level > 0) headingByStyleId.set(styleId, level);

    if (/code|mono|verbatim/i.test(styleId) || /code|mono|verbatim/i.test(styleName)) {
      codeStyleIds.add(styleId);
    }
  }
  return { headingByStyleId, codeStyleIds };
}

function parseNumberingXml(xml) {
  // Returns Map<numId, Map<ilvl, boolean(ordered)>>
  const abstractFormats = new Map();
  const numFormats = new Map();
  if (!xml) return numFormats;

  const absRe = /<w:abstractNum\b([^>]*)>([\s\S]*?)<\/w:abstractNum>/g;
  let m;
  while ((m = absRe.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    const absId = attrs['w:abstractNumId'];
    if (!absId) continue;
    const lvlMap = new Map();
    const lvlRe = /<w:lvl\b([^>]*)>([\s\S]*?)<\/w:lvl>/g;
    let lm;
    while ((lm = lvlRe.exec(m[2])) !== null) {
      const lAttrs = parseXmlAttrs(lm[1]);
      const ilvl = parseInt(lAttrs['w:ilvl'] || '0', 10);
      const fmtMatch = /<w:numFmt\b[^>]*w:val="([^"]*)"/.exec(lm[2]);
      const fmt = fmtMatch ? fmtMatch[1].toLowerCase() : 'bullet';
      const ordered = fmt !== 'bullet' && fmt !== 'none';
      lvlMap.set(Number.isFinite(ilvl) ? ilvl : 0, ordered);
    }
    abstractFormats.set(absId, lvlMap);
  }

  const numRe = /<w:num\b([^>]*)>([\s\S]*?)<\/w:num>/g;
  while ((m = numRe.exec(xml)) !== null) {
    const attrs = parseXmlAttrs(m[1]);
    const numId = attrs['w:numId'];
    const absMatch = /<w:abstractNumId\b[^>]*w:val="([^"]*)"/.exec(m[2]);
    if (numId && absMatch && abstractFormats.has(absMatch[1])) {
      numFormats.set(numId, abstractFormats.get(absMatch[1]));
    }
  }
  return numFormats;
}

function isFlagEnabled(rPrXml, tagName) {
  const re = new RegExp(`<w:${tagName}\\b([^>]*)\\/?>`);
  const m = re.exec(rPrXml);
  if (!m) return false;
  const valMatch = /w:val="([^"]*)"/.exec(m[1]);
  if (!valMatch) return true;
  const v = valMatch[1].toLowerCase();
  return v !== '0' && v !== 'false' && v !== 'none';
}

function isCodeRun(rPrXml, codeStyleIds) {
  if (!rPrXml) return false;
  const rsMatch = /<w:rStyle\b[^>]*w:val="([^"]*)"/.exec(rPrXml);
  if (rsMatch && (codeStyleIds.has(rsMatch[1]) || /code|mono/i.test(rsMatch[1]))) return true;
  const fontMatch = /<w:rFonts\b([^>]*)\/?>/.exec(rPrXml);
  if (fontMatch && MONO_FONT_RE.test(fontMatch[1])) return true;
  return false;
}

function extractTopLevelChildren(xmlBody) {
  // Extracts top-level <w:p> and <w:tbl> blocks in document order (skipping nested <w:p> inside <w:tbl>)
  const blocks = [];
  const tagRe = /<(\/?)w:(p|tbl)(?=[\s/>])([^>]*)>/g;
  let depthTbl = 0;
  let currentType = '';
  let currentStart = -1;
  let m;

  while ((m = tagRe.exec(xmlBody)) !== null) {
    const isClose = m[1] === '/';
    const tag = m[2];
    const rest = m[3] || '';
    const isSelfClose = !isClose && rest.trimEnd().endsWith('/');

    if (tag === 'tbl') {
      if (!isClose) {
        if (depthTbl === 0 && !currentType) {
          currentType = 'tbl';
          currentStart = m.index;
        }
        if (!isSelfClose) depthTbl += 1;
        else if (depthTbl === 0 && currentType === 'tbl') {
          currentType = '';
          currentStart = -1;
        }
      } else if (depthTbl > 0) {
        depthTbl -= 1;
        if (depthTbl === 0 && currentType === 'tbl') {
          blocks.push({ type: 'tbl', xml: xmlBody.slice(currentStart, m.index + m[0].length) });
          currentType = '';
          currentStart = -1;
        }
      }
      continue;
    }

    if (tag === 'p' && depthTbl === 0) {
      if (!isClose) {
        if (isSelfClose) {
          blocks.push({ type: 'p', xml: m[0] });
        } else if (!currentType) {
          currentType = 'p';
          currentStart = m.index;
        }
      } else if (currentType === 'p') {
        blocks.push({ type: 'p', xml: xmlBody.slice(currentStart, m.index + m[0].length) });
        currentType = '';
        currentStart = -1;
      }
    }
  }
  return blocks;
}

function mergeAdjacentTextRuns(runs) {
  const out = [];
  for (const r of runs) {
    const prev = out[out.length - 1];
    if (
      prev &&
      prev.type === 'text' &&
      r.type === 'text' &&
      Boolean(prev.bold) === Boolean(r.bold) &&
      Boolean(prev.italic) === Boolean(r.italic) &&
      Boolean(prev.underline) === Boolean(r.underline) &&
      Boolean(prev.strike) === Boolean(r.strike) &&
      Boolean(prev.code) === Boolean(r.code)
    ) {
      prev.text += r.text;
    } else {
      out.push(r);
    }
  }
  return out;
}

async function resolveEmbeddedImage(rId, alt, ctx) {
  if (!rId || ctx.imageState.count >= MAX_EMBED_IMAGES_COUNT) return null;
  if (ctx.imageState.cache.has(rId)) return ctx.imageState.cache.get(rId);

  const rel = ctx.relsMap.get(rId);
  if (!rel || rel.external) return null;

  let entryPath;
  try {
    entryPath = normalizeZipInternalPath('word', rel.target);
  } catch {
    return null;
  }
  const ext = path.posix.extname(entryPath).toLowerCase();
  const mime = SAFE_IMAGE_MIME_BY_EXT[ext];
  if (!mime) return null;

  const entry = ctx.zip.getEntry(entryPath);
  if (!entry || entry.uncompressedSize > MAX_EMBED_IMAGE_BYTES) return null;
  if (ctx.imageState.totalBytes + entry.uncompressedSize > MAX_EMBED_IMAGES_TOTAL_BYTES) return null;

  let buf;
  try {
    buf = await ctx.zip.readEntryBuffer(entryPath, MAX_EMBED_IMAGE_BYTES);
  } catch {
    return null;
  }
  if (!buf || buf.length === 0 || ctx.imageState.totalBytes + buf.length > MAX_EMBED_IMAGES_TOTAL_BYTES) {
    return null;
  }

  ctx.imageState.totalBytes += buf.length;
  ctx.imageState.count += 1;
  const imgObj = {
    type: 'image',
    src: `data:${mime};base64,${buf.toString('base64')}`,
    alt: alt || path.posix.basename(entryPath),
    mime,
  };
  ctx.imageState.cache.set(rId, imgObj);
  return imgObj;
}

async function parseParagraphRuns(pXml, ctx) {
  const runs = [];
  const runRe = /<w:r\b[^>]*>([\s\S]*?)<\/w:r>/g;
  let m;
  while ((m = runRe.exec(pXml)) !== null) {
    const inner = m[1];
    const rPrMatch = /<w:rPr\b[^>]*>([\s\S]*?)<\/w:rPr>/.exec(inner);
    const rPr = rPrMatch ? rPrMatch[1] : '';
    const bold = isFlagEnabled(rPr, 'b');
    const italic = isFlagEnabled(rPr, 'i');
    const underline = isFlagEnabled(rPr, 'u');
    const strike = isFlagEnabled(rPr, 'strike') || isFlagEnabled(rPr, 'dstrike');
    const code = isCodeRun(rPr, ctx.styles.codeStyleIds);

    const tokenRe = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(?:br|cr)\b[^>]*\/?>|<w:tab\b[^>]*\/?>|<a:blip\b([^>]*)\/?>|<v:imagedata\b([^>]*)\/?>/g;
    let tm;
    while ((tm = tokenRe.exec(inner)) !== null) {
      if (tm[1] !== undefined) {
        const text = decodeXmlEntities(tm[1]);
        if (text) {
          const runObj = { type: 'text', text };
          if (bold) runObj.bold = true;
          if (italic) runObj.italic = true;
          if (underline) runObj.underline = true;
          if (strike) runObj.strike = true;
          if (code) runObj.code = true;
          runs.push(runObj);
        }
      } else if (tm[2] !== undefined || tm[3] !== undefined) {
        const imgAttrs = parseXmlAttrs(tm[2] !== undefined ? tm[2] : tm[3]);
        const rId = imgAttrs['r:embed'] || imgAttrs['r:id'] || '';
        if (rId) {
          const docPrMatch = /<wp:docPr\b([^>]*)\/?>/.exec(inner);
          const docPrAttrs = docPrMatch ? parseXmlAttrs(docPrMatch[1]) : {};
          const alt = docPrAttrs.descr || docPrAttrs.name || '';
          const imgRun = await resolveEmbeddedImage(rId, alt, ctx);
          if (imgRun) runs.push(imgRun);
        }
      } else if (tm[0].startsWith('<w:tab')) {
        runs.push({ type: 'text', text: '\t' });
      } else {
        runs.push({ type: 'br' });
      }
    }
  }
  return mergeAdjacentTextRuns(runs);
}

function getRunsPlainText(runs) {
  let out = '';
  for (const r of runs) {
    if (r.type === 'text') out += r.text;
    else if (r.type === 'br') out += '\n';
  }
  return out;
}

function inspectParagraphMeta(pXml, ctx) {
  const pPrMatch = /<w:pPr\b[^>]*>([\s\S]*?)<\/w:pPr>/.exec(pXml);
  const pPr = pPrMatch ? pPrMatch[1] : '';
  let headingLevel = 0;

  const pStyleMatch = /<w:pStyle\b[^>]*w:val="([^"]*)"/.exec(pPr);
  if (pStyleMatch) {
    const styleId = decodeXmlEntities(pStyleMatch[1]);
    headingLevel = ctx.styles.headingByStyleId.get(styleId) || parseHeadingLevelFromName(styleId);
  }
  if (!headingLevel) {
    const olMatch = /<w:outlineLvl\b[^>]*w:val="(\d+)"/.exec(pPr);
    if (olMatch) {
      const lvl = parseInt(olMatch[1], 10);
      if (Number.isFinite(lvl) && lvl >= 0 && lvl <= 5) headingLevel = lvl + 1;
    }
  }

  let listInfo = null;
  const numPrMatch = /<w:numPr\b[^>]*>([\s\S]*?)<\/w:numPr>/.exec(pPr);
  if (numPrMatch) {
    const ilvlMatch = /<w:ilvl\b[^>]*w:val="(\d+)"/.exec(numPrMatch[1]);
    const numIdMatch = /<w:numId\b[^>]*w:val="(\d+)"/.exec(numPrMatch[1]);
    const numId = numIdMatch ? numIdMatch[1] : '';
    const ilvl = ilvlMatch ? parseInt(ilvlMatch[1], 10) : 0;
    if (numId && numId !== '0') {
      const lvlMap = ctx.numbering.get(numId);
      const ordered = lvlMap ? Boolean(lvlMap.get(ilvl) ?? lvlMap.get(0)) : false;
      listInfo = { ordered, level: Math.min(Math.max(0, ilvl), 5), numId };
    }
  }
  return { headingLevel, listInfo };
}

async function parseTableBlock(tblXml, ctx) {
  const rows = [];
  const trRe = /<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g;
  const tcRe = /<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g;
  const pRe = /<w:p\b[^>]*>[\s\S]*?<\/w:p>/g;

  let trMatch;
  while ((trMatch = trRe.exec(tblXml)) !== null) {
    const trInner = trMatch[1];
    const isHeader = /<w:tblHeader\b/.test(trInner);
    const cells = [];

    tcRe.lastIndex = 0;
    let tcMatch;
    while ((tcMatch = tcRe.exec(trInner)) !== null) {
      const tcInner = tcMatch[1];
      const spanMatch = /<w:gridSpan\b[^>]*w:val="(\d+)"/.exec(tcInner);
      const colSpan = spanMatch ? Math.max(1, parseInt(spanMatch[1], 10)) : 1;

      const cellRuns = [];
      pRe.lastIndex = 0;
      let pMatch;
      let pIdx = 0;
      while ((pMatch = pRe.exec(tcInner)) !== null) {
        const pRuns = await parseParagraphRuns(pMatch[0], ctx);
        if (pRuns.length > 0) {
          if (pIdx > 0) cellRuns.push({ type: 'br' });
          cellRuns.push(...pRuns);
          pIdx += 1;
        }
      }
      const cellObj = { runs: cellRuns };
      if (colSpan > 1) cellObj.colSpan = colSpan;
      cells.push(cellObj);
    }
    if (cells.length > 0) {
      rows.push({ isHeader, cells });
    }
  }
  return { type: 'table', rows };
}

export async function parseDocxPreview(filePath, opts = {}) {
  const zip = await openZipReader(filePath, opts.zipLimits);
  try {
    const docXml = await zip.readEntryText('word/document.xml');
    if (!docXml) {
      const err = new Error('Invalid .docx file: missing word/document.xml');
      err.code = 'DOCX_INVALID';
      err.statusCode = 422;
      throw err;
    }

    const [relsXml, stylesXml, numberingXml] = await Promise.all([
      zip.hasEntry('word/_rels/document.xml.rels') ? zip.readEntryText('word/_rels/document.xml.rels') : Promise.resolve(''),
      zip.hasEntry('word/styles.xml') ? zip.readEntryText('word/styles.xml') : Promise.resolve(''),
      zip.hasEntry('word/numbering.xml') ? zip.readEntryText('word/numbering.xml') : Promise.resolve(''),
    ]);

    const ctx = {
      zip,
      relsMap: parseDocRels(relsXml || ''),
      styles: parseStylesXml(stylesXml || ''),
      numbering: parseNumberingXml(numberingXml || ''),
      imageState: { count: 0, totalBytes: 0, cache: new Map() },
    };

    const bodyMatch = /<w:body\b[^>]*>([\s\S]*)<\/w:body>/.exec(docXml);
    const bodyXml = bodyMatch ? bodyMatch[1] : docXml;
    const rawBlocks = extractTopLevelChildren(bodyXml);

    const blocks = [];
    const outline = [];
    let pendingList = null;
    const stats = { paragraphs: 0, headings: 0, tables: 0, images: 0 };

    const flushList = () => {
      if (pendingList) {
        blocks.push(pendingList);
        pendingList = null;
      }
    };

    for (const item of rawBlocks) {
      if (item.type === 'tbl') {
        flushList();
        const tbl = await parseTableBlock(item.xml, ctx);
        if (tbl.rows.length > 0) {
          blocks.push(tbl);
          stats.tables += 1;
        }
        continue;
      }

      const runs = await parseParagraphRuns(item.xml, ctx);
      if (runs.length === 0) continue;

      const { headingLevel, listInfo } = inspectParagraphMeta(item.xml, ctx);
      if (headingLevel > 0) {
        flushList();
        const id = `wb-doc-h-${outline.length + 1}`;
        const text = getRunsPlainText(runs).trim();
        blocks.push({ type: 'heading', level: headingLevel, id, text, runs });
        if (text) outline.push({ id, level: headingLevel, text });
        stats.headings += 1;
        continue;
      }

      if (listInfo) {
        if (!pendingList || pendingList.ordered !== listInfo.ordered) {
          flushList();
          pendingList = { type: 'list', ordered: listInfo.ordered, items: [] };
        }
        pendingList.items.push({ level: listInfo.level, runs });
        stats.paragraphs += 1;
        continue;
      }

      flushList();
      blocks.push({ type: 'paragraph', runs });
      stats.paragraphs += 1;
    }
    flushList();

    stats.images = ctx.imageState.count;
    return {
      ok: true,
      kind: 'docx',
      blocks,
      outline,
      stats,
    };
  } finally {
    await zip.close();
  }
}
