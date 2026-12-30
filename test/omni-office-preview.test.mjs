import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

import { openZipReader } from '../vendor/omni-viewer/omni-zip.mjs';
import { parseXlsxPreview } from '../vendor/omni-viewer/omni-office-xlsx.mjs';
import { parseDocxPreview } from '../vendor/omni-viewer/omni-office-docx.mjs';
import { OmniServer, detectPreviewKind } from '../vendor/omni-viewer/omni-server.mjs';
import { createWorkbenchOfficeStage } from '../vendor/omni-viewer/workbench-office-stage.mjs';
import { detectWorkbenchKind, renderWorkbenchHtml } from '../vendor/omni-viewer/workbench-page.mjs';

// ── Minimal Valid ZIP Builder (Zero external deps, runtime-only fixtures) ───
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const item of entries) {
    const nameBuf = Buffer.from(item.name, 'utf8');
    const rawBuf = Buffer.isBuffer(item.data) ? item.data : Buffer.from(String(item.data), 'utf8');
    const method = item.store ? 0 : 8;
    const compBuf = method === 0 ? rawBuf : zlib.deflateRawSync(rawBuf);
    const declaredUncomp = item.spoofUncompressedSize !== undefined ? item.spoofUncompressedSize : rawBuf.length;
    const crc = crc32(rawBuf);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compBuf.length, 18);
    lfh.writeUInt32LE(declaredUncomp, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);
    localParts.push(lfh, nameBuf, compBuf);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(method, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(compBuf.length, 20);
    cd.writeUInt32LE(declaredUncomp, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(0, 38);
    cd.writeUInt32LE(offset, 42);
    cdParts.push(cd, nameBuf);

    offset += lfh.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

function buildSampleXlsxBuffer() {
  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Revenue" sheetId="1" r:id="rId1"/>
    <sheet name="Summary" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;
  const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
</Relationships>`;
  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="5" uniqueCount="5">
  <si><t>Quarterly Report</t></si>
  <si><t>Item</t></si>
  <si><t>Alpha</t></si>
  <si><t>Beta</t></si>
  <si><t>&lt;script&gt;alert(1)&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;</t></si>
</sst>`;
  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cellXfs count="3">
    <xf numFmtId="0"/>
    <xf numFmtId="14"/>
    <xf numFmtId="10"/>
  </cellXfs>
</styleSheet>`;
  // Serial 45658 => 2025-01-01 in Excel 1900 date system
  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1">
      <c r="A1" t="s"><v>0</v></c>
    </row>
    <row r="2">
      <c r="A2" t="s"><v>1</v></c>
      <c r="B2" t="inlineStr"><is><t>Date</t></is></c>
      <c r="C2" t="inlineStr"><is><t>Rate</t></is></c>
      <c r="D2" t="inlineStr"><is><t>Total</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="s"><v>2</v></c>
      <c r="B3" s="1"><v>45658</v></c>
      <c r="C3" s="2"><v>0.125</v></c>
      <c r="D3"><f>10+32.5</f><v>42.5</v></c>
    </row>
    <row r="4">
      <c r="A4" t="s"><v>3</v></c>
      <c r="B4" s="1"><v>45659</v></c>
      <c r="C4" s="2"><v>0.5</v></c>
      <c r="D4" t="s"><v>4</v></c>
    </row>
  </sheetData>
  <mergeCells count="1"><mergeCell ref="A1:D1"/></mergeCells>
</worksheet>`;
  const sheet2Xml = `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1">
      <c r="A1" t="inlineStr"><is><t>Second Sheet Metric</t></is></c>
      <c r="B1"><v>999</v></c>
    </row>
  </sheetData>
</worksheet>`;

  return buildZipBuffer([
    { name: 'xl/workbook.xml', data: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', data: relsXml },
    { name: 'xl/sharedStrings.xml', data: sharedStringsXml },
    { name: 'xl/styles.xml', data: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', data: sheet1Xml },
    { name: 'xl/worksheets/sheet2.xml', data: sheet2Xml },
  ]);
}

function buildSampleDocxBuffer() {
  // 1x1 transparent PNG
  const png1x1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64'
  );
  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr></w:style>
</w:styles>`;
  const numberingXml = `<?xml version="1.0" encoding="UTF-8"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl>
  </w:abstractNum>
  <w:abstractNum w:abstractNumId="1">
    <w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/></w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
  <w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>
</w:numbering>`;
  const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/pixel.png"/>
  <Relationship Id="rIdExt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="https://evil.example/tracker.png" TargetMode="External"/>
  <Relationship Id="rIdSvg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/bad.svg"/>
</Relationships>`;
  const documentXml = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Architecture Spec</w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:b/></w:rPr><w:t>Bold </w:t></w:r>
      <w:r><w:rPr><w:i/></w:rPr><w:t>Italic </w:t></w:r>
      <w:r><w:rPr><w:u w:val="single"/></w:rPr><w:t>Underline </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="Consolas"/></w:rPr><w:t>const x = 1;</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t>&lt;script&gt;alert(1)&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Items</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Bullet A</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Bullet B</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr></w:pPr><w:r><w:t>Step One</w:t></w:r></w:p>
    <w:tbl>
      <w:tr><w:trPr><w:tblHeader/></w:trPr><w:tc><w:p><w:r><w:t>Col A</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Col B</w:t></w:r></w:p></w:tc></w:tr>
      <w:tr><w:tc><w:tcPr><w:gridSpan w:val="2"/></w:tcPr><w:p><w:r><w:t>Merged Cell</w:t></w:r></w:p></w:tc></w:tr>
    </w:tbl>
    <w:p>
      <w:r><w:drawing><wp:docPr id="1" name="Pixel" descr="Safe Bitmap"/><a:blip r:embed="rIdImg1"/></w:drawing></w:r>
      <w:r><w:drawing><wp:docPr id="2" name="External"/><a:blip r:embed="rIdExt"/></w:drawing></w:r>
      <w:r><w:drawing><wp:docPr id="3" name="Svg"/><a:blip r:embed="rIdSvg"/></w:drawing></w:r>
    </w:p>
  </w:body>
</w:document>`;

  return buildZipBuffer([
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'word/numbering.xml', data: numberingXml },
    { name: 'word/_rels/document.xml.rels', data: relsXml },
    { name: 'word/media/pixel.png', data: png1x1, store: true },
    { name: 'word/media/bad.svg', data: '<svg onload="alert(1)"></svg>' },
  ]);
}

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'prism-office-test-'));
}

test('XLSX parser: multi-sheet, sharedStrings, date/percent formats, formula cache, merges, pagination & search', async () => {
  const dir = createTempDir();
  try {
    const xlsxPath = path.join(dir, 'report.xlsx');
    fs.writeFileSync(xlsxPath, buildSampleXlsxBuffer());

    const res = await parseXlsxPreview(xlsxPath, { sheet: 0, page: 1, pageSize: 2 });
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'xlsx');
    assert.deepEqual(res.sheets, [
      { index: 0, name: 'Revenue' },
      { index: 1, name: 'Summary' },
    ]);
    assert.equal(res.totalRows, 4);
    assert.equal(res.totalPages, 2);
    assert.equal(res.rows.length, 2);
    assert.equal(res.rows[0].cells[0], 'Quarterly Report');
    assert.equal(res.merges.length, 1);
    assert.equal(res.merges[0].ref, 'A1:D1');

    // Page 2 checks date (45658 => 2025-01-01), percent (0.125 => 12.50%), formula cached value (42.5)
    const page2 = await parseXlsxPreview(xlsxPath, { sheet: 0, page: 2, pageSize: 2 });
    assert.equal(page2.rows.length, 2);
    assert.equal(page2.rows[0].cells[0], 'Alpha');
    assert.equal(page2.rows[0].cells[1], '2025-01-01');
    assert.equal(page2.rows[0].cells[2], '12.50%');
    assert.equal(page2.rows[0].cells[3], '42.5');
    assert.equal(page2.rows[1].cells[3], '<script>alert(1)</script><img src=x onerror=alert(1)>');

    // Search filter
    const filtered = await parseXlsxPreview(xlsxPath, { sheet: 0, query: 'alpha' });
    assert.equal(filtered.filteredRows, 1);
    assert.equal(filtered.rows[0].rowNumber, 3);
    assert.equal(filtered.rows[0].cells[0], 'Alpha');

    // Switch to second sheet by name
    const sheet2 = await parseXlsxPreview(xlsxPath, { sheet: 'Summary' });
    assert.equal(sheet2.activeSheetIndex, 1);
    assert.equal(sheet2.activeSheetName, 'Summary');
    assert.equal(sheet2.rows[0].cells[0], 'Second Sheet Metric');
    assert.equal(sheet2.rows[0].cells[1], '999');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DOCX parser: headings outline, inline styles, lists, tables, safe bitmap images only (blocks external & SVG)', async () => {
  const dir = createTempDir();
  try {
    const docxPath = path.join(dir, 'spec.docx');
    fs.writeFileSync(docxPath, buildSampleDocxBuffer());

    const res = await parseDocxPreview(docxPath);
    assert.equal(res.ok, true);
    assert.equal(res.kind, 'docx');
    assert.deepEqual(res.outline, [
      { id: 'wb-doc-h-1', level: 1, text: 'Architecture Spec' },
      { id: 'wb-doc-h-2', level: 2, text: 'Items' },
    ]);

    const styledPara = res.blocks.find((b) => b.type === 'paragraph' && b.runs.some((r) => r.bold));
    assert.ok(styledPara);
    assert.equal(styledPara.runs.some((r) => r.bold && r.text.includes('Bold')), true);
    assert.equal(styledPara.runs.some((r) => r.italic && r.text.includes('Italic')), true);
    assert.equal(styledPara.runs.some((r) => r.underline && r.text.includes('Underline')), true);
    assert.equal(styledPara.runs.some((r) => r.code && r.text.includes('const x = 1;')), true);

    const lists = res.blocks.filter((b) => b.type === 'list');
    assert.equal(lists.length, 2);
    assert.equal(lists[0].ordered, false);
    assert.equal(lists[0].items.length, 2);
    assert.equal(lists[1].ordered, true);
    assert.equal(lists[1].items.length, 1);

    const table = res.blocks.find((b) => b.type === 'table');
    assert.ok(table);
    assert.equal(table.rows.length, 2);
    assert.equal(table.rows[0].isHeader, true);
    assert.equal(table.rows[1].cells[0].colSpan, 2);

    // Only the safe 1x1 PNG should be embedded; external URL and SVG must be dropped
    const imgRuns = res.blocks
      .filter((b) => b.type === 'paragraph')
      .flatMap((b) => b.runs)
      .filter((r) => r.type === 'image');
    assert.equal(imgRuns.length, 1);
    assert.equal(imgRuns[0].mime, 'image/png');
    assert.ok(imgRuns[0].src.startsWith('data:image/png;base64,'));
    assert.equal(res.stats.images, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Security: ZIP bomb, entry path traversal, and oversized file are blocked cleanly', async () => {
  const dir = createTempDir();
  try {
    // 1. ZIP bomb with spoofed small uncompressed size in header (actual inflated = 256 KB, limit = 64 KB)
    const bombPayload = Buffer.alloc(256 * 1024, 0x41);
    const bombPath = path.join(dir, 'bomb.xlsx');
    fs.writeFileSync(
      bombPath,
      buildZipBuffer([{ name: 'xl/workbook.xml', data: bombPayload, spoofUncompressedSize: 128 }])
    );
    await assert.rejects(
      () => parseXlsxPreview(bombPath, { zipLimits: { maxEntryBytes: 64 * 1024, maxTotalBytes: 64 * 1024 } }),
      (err) => err && err.statusCode === 413 && err.code === 'ZIP_BOMB_LIMIT_EXCEEDED'
    );

    // 2. Entry path traversal
    const travPath = path.join(dir, 'traversal.zip');
    fs.writeFileSync(travPath, buildZipBuffer([{ name: '../escape.txt', data: 'nope' }]));
    await assert.rejects(
      () => openZipReader(travPath),
      (err) => err && err.statusCode === 400 && err.code === 'ZIP_UNSAFE_ENTRY_PATH'
    );

    // 3. Oversized file limit
    const bigPath = path.join(dir, 'oversized.xlsx');
    fs.writeFileSync(bigPath, buildSampleXlsxBuffer());
    await assert.rejects(
      () => parseXlsxPreview(bigPath, { zipLimits: { maxFileBytes: 100 } }),
      (err) => err && err.statusCode === 413 && err.code === 'OFFICE_FILE_TOO_LARGE'
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Security: XSS payloads in .xlsx / .docx render via safe DOM textContent with zero innerHTML writes', async () => {
  const innerHtmlWrites = [];
  const createdTags = [];

  class FakeEl {
    constructor(tag) {
      this.tagName = String(tag).toUpperCase();
      this.className = '';
      this.children = [];
      this._attrs = new Map();
      this._text = '';
      this.style = {};
      createdTags.push(this.tagName);
    }
    set innerHTML(v) {
      innerHtmlWrites.push(String(v));
    }
    get textContent() {
      return this._text + this.children.map((c) => c.textContent || '').join('');
    }
    set textContent(v) {
      this.children = [];
      this._text = String(v ?? '');
    }
    setAttribute(k, v) { this._attrs.set(k, String(v)); }
    getAttribute(k) { return this._attrs.get(k) ?? null; }
    removeAttribute(k) { this._attrs.delete(k); }
    appendChild(n) { this.children.push(n); return n; }
    append(...nodes) { for (const n of nodes) this.appendChild(n); }
    insertBefore(n) { this.children.unshift(n); return n; }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    contains(n) { return this.children.includes(n); }
  }

  const prevDoc = globalThis.document;
  const prevFetch = globalThis.fetch;
  globalThis.document = {
    createElement: (tag) => new FakeEl(tag),
    createTextNode: (txt) => ({ nodeType: 3, textContent: String(txt) }),
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  try {
    const xss = '<script>alert(1)</script><img src=x onerror=alert(1)>';
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        ok: true,
        kind: 'docx',
        blocks: [
          { type: 'paragraph', runs: [{ type: 'text', text: xss }] },
          { type: 'paragraph', runs: [{ type: 'image', src: 'https://evil.example/a.png', alt: 'ext' }] },
          { type: 'paragraph', runs: [{ type: 'image', src: 'data:image/svg+xml;base64,PHN2Zy8+', alt: 'svg' }] },
        ],
        outline: [],
        stats: { paragraphs: 3, headings: 0, tables: 0, images: 0 },
      }),
    });

    const stage = createWorkbenchOfficeStage({
      el: (tag, cls, text) => {
        const n = new FakeEl(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
      },
      tr: (k) => k,
      copyPlainText: async () => true,
      showToast: () => {},
      formatBytes: (b) => `${b} B`,
      buildApiUrl: (r) => r,
      onOpenExternal: () => {},
    });

    const toolsEl = new FakeEl('div');
    const stageEl = new FakeEl('div');
    const cleanup = stage.mountDocxStage({
      state: { path: 'a.docx', meta: { size: 123 } },
      toolsEl,
      stageEl,
      setMetaPills: () => {},
    });

    await new Promise((r) => setTimeout(r, 20));
    cleanup();

    assert.equal(innerHtmlWrites.length, 0, 'Office stage must never write innerHTML');
    assert.equal(createdTags.includes('SCRIPT'), false, 'Must never create <script> elements');
    assert.equal(createdTags.includes('IMG'), false, 'Must drop external and SVG image sources');
    assert.ok(stageEl.textContent.includes(xss), 'XSS string must render literally as plain text');
  } finally {
    globalThis.document = prevDoc;
    globalThis.fetch = prevFetch;
  }
});

test('OmniServer HTTP routes: auth, sensitive/UNC blocking, extension allowlist, and valid .xlsx/.docx serving', async () => {
  const dir = createTempDir();
  const srv = new OmniServer({ port: 0 });
  const info = await srv.start();
  try {
    const xlsxPath = path.join(dir, 'data.xlsx');
    const docxPath = path.join(dir, 'doc.docx');
    const legacyXls = path.join(dir, 'old.xls');
    const envFile = path.join(dir, '.env');
    fs.writeFileSync(xlsxPath, buildSampleXlsxBuffer());
    fs.writeFileSync(docxPath, buildSampleDocxBuffer());
    fs.writeFileSync(legacyXls, 'legacy');
    fs.writeFileSync(envFile, 'SECRET=1');

    // Extension detection scope
    assert.equal(detectPreviewKind(xlsxPath), 'xlsx');
    assert.equal(detectPreviewKind(docxPath), 'docx');
    assert.equal(detectWorkbenchKind(xlsxPath), 'xlsx');
    assert.equal(detectWorkbenchKind(docxPath), 'docx');
    assert.notEqual(detectPreviewKind(legacyXls), 'xlsx');
    assert.notEqual(detectPreviewKind('slides.pptx'), 'docx');
    assert.notEqual(detectPreviewKind('macro.xlsm'), 'xlsx');
    assert.notEqual(detectPreviewKind('macro.docm'), 'docx');

    // 1. Missing token -> 401
    const noTok = await fetch(`${info.baseUrl}/office/xlsx?path=${encodeURIComponent(xlsxPath)}`);
    assert.equal(noTok.status, 401);

    // 2. Sensitive path -> 403
    const sensRes = await fetch(
      `${info.baseUrl}/office/xlsx?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent(envFile)}`
    );
    assert.equal(sensRes.status, 403);

    // 3. Remote UNC path -> 403
    const uncRes = await fetch(
      `${info.baseUrl}/office/docx?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent('\\\\evil.example\\share\\a.docx')}`
    );
    assert.equal(uncRes.status, 403);

    // 4. Legacy .xls rejected -> 400
    const badExt = await fetch(
      `${info.baseUrl}/office/xlsx?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent(legacyXls)}`
    );
    assert.equal(badExt.status, 400);

    // 5. Valid .xlsx -> 200
    const okXlsx = await fetch(
      `${info.baseUrl}/office/xlsx?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent(xlsxPath)}&sheet=0&page=1&pageSize=200`
    );
    assert.equal(okXlsx.status, 200);
    const xlsxJson = await okXlsx.json();
    assert.equal(xlsxJson.ok, true);
    assert.equal(xlsxJson.activeSheetName, 'Revenue');
    assert.equal(xlsxJson.totalRows, 4);

    // 6. Valid .docx -> 200
    const okDocx = await fetch(
      `${info.baseUrl}/office/docx?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent(docxPath)}`
    );
    assert.equal(okDocx.status, 200);
    const docxJson = await okDocx.json();
    assert.equal(docxJson.ok, true);
    assert.equal(docxJson.outline.length, 2);

    // 7. /viewer HTML renders with CSP header intact
    const viewerRes = await fetch(
      `${info.baseUrl}/viewer?token=${encodeURIComponent(info.token)}&path=${encodeURIComponent(xlsxPath)}`
    );
    assert.equal(viewerRes.status, 200);
    assert.ok(String(viewerRes.headers.get('content-security-policy') || '').includes("object-src 'none'"));
    const html = renderWorkbenchHtml({ path: xlsxPath, baseUrl: info.baseUrl, token: info.token });
    assert.ok(html.includes('createWorkbenchOfficeStage'));
  } finally {
    await srv.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
