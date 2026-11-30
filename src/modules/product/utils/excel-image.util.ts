import * as ExcelJS from 'exceljs';
import * as path from 'path';
import PizZip = require('pizzip');

export interface ExtractedExcelImage {
  buffer: Buffer;
  extension: string;
  originalName: string;
  col: number;
}

export interface ExcelImageExtractionResult {
  imagesByRow: Map<number, ExtractedExcelImage[]>;
  warnings: string[];
}

const ALLOWED_IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp']);
const MAX_EXCEL_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB per embedded image

/**
 * Extracts embedded images grouped by 1-based Excel row number.
 * Supports standard floating images (ExcelJS DrawingML) as well as
 * "Place in cell" images (Excel 365 RichData & WPS DISPIMG) via zip XML parsing.
 */
export function extractImagesByRowFromExcel(
  fileBuffer: Buffer,
  workbook: ExcelJS.Workbook,
  worksheet: ExcelJS.Worksheet,
): ExcelImageExtractionResult {
  const imagesByRow = new Map<number, ExtractedExcelImage[]>();
  const warnings: string[] = [];

  extractFloatingImages(workbook, worksheet, imagesByRow, warnings);
  extractInCellImages(fileBuffer, worksheet.name, imagesByRow, warnings);

  // Ensure deterministic left-to-right order within each row
  for (const rowImages of imagesByRow.values()) {
    rowImages.sort((a, b) => a.col - b.col);
  }

  return { imagesByRow, warnings };
}

function extractFloatingImages(
  workbook: ExcelJS.Workbook,
  worksheet: ExcelJS.Worksheet,
  imagesByRow: Map<number, ExtractedExcelImage[]>,
  warnings: string[],
): void {
  const worksheetImages = typeof worksheet.getImages === 'function' ? worksheet.getImages() : [];

  for (const img of worksheetImages) {
    const rowNumber = resolveRowNumberFromRange(img.range);
    if (!rowNumber || rowNumber < 1) continue;

    const imageAsset = workbook.getImage(Number(img.imageId));
    if (!imageAsset?.buffer) continue;

    const col =
      typeof img.range?.tl?.col === 'number'
        ? img.range.tl.col
        : typeof img.range?.tl?.nativeCol === 'number'
          ? img.range.tl.nativeCol
          : 0;

    addValidatedImage(imagesByRow, warnings, rowNumber, col, imageAsset.buffer, imageAsset.extension);
  }
}

/**
 * Resolves the 1-based worksheet row number from an ExcelJS image anchor range.
 * Handles both cell-fitted images (midpoint) and tall pasted images that overflow downward.
 */
function resolveRowNumberFromRange(range: ExcelJS.ImageRange | undefined): number | null {
  if (!range?.tl) return null;

  const tlRow = typeof range.tl.row === 'number' ? range.tl.row : range.tl.nativeRow;
  if (typeof tlRow !== 'number' || Number.isNaN(tlRow)) return null;

  const brRow =
    range.br && typeof range.br.row === 'number'
      ? range.br.row
      : range.br && typeof range.br.nativeRow === 'number'
        ? range.br.nativeRow
        : undefined;

  if (typeof brRow === 'number' && !Number.isNaN(brRow) && brRow >= tlRow) {
    const span = brRow - tlRow;
    if (span <= 1.2) {
      return Math.floor((tlRow + brRow) / 2) + 1;
    }
    // Tall image overflowing downwards: anchor to the top row (snap if barely touching previous row)
    const fractional = tlRow - Math.floor(tlRow);
    const startRowZeroBased = fractional > 0.85 ? Math.ceil(tlRow) : Math.floor(tlRow);
    return startRowZeroBased + 1;
  }

  return Math.floor(tlRow) + 1;
}

function addValidatedImage(
  imagesByRow: Map<number, ExtractedExcelImage[]>,
  warnings: string[],
  rowNumber: number,
  col: number,
  rawBuffer: unknown,
  rawExt?: string,
): void {
  const buffer = toNodeBuffer(rawBuffer);
  if (!buffer || buffer.length === 0) return;

  if (buffer.length > MAX_EXCEL_IMAGE_SIZE_BYTES) {
    warnings.push(`Qator ${rowNumber}: Rasm hajmi 15MB limitdan oshgani uchun o'tkazib yuborildi.`);
    return;
  }

  const ext = normalizeImageExtension(rawExt, buffer);
  if (!ext || !ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    warnings.push(
      `Qator ${rowNumber}: Qo'llab-quvvatlanmaydigan rasm formati (${rawExt || "noma'lum"}) o'tkazib yuborildi.`,
    );
    return;
  }

  const list = imagesByRow.get(rowNumber) || [];
  list.push({
    buffer,
    extension: ext,
    originalName: `product-row-${rowNumber}-${list.length + 1}.${ext}`,
    col,
  });
  imagesByRow.set(rowNumber, list);
}

function toNodeBuffer(raw: unknown): Buffer | null {
  if (!raw) return null;
  if (Buffer.isBuffer(raw)) return raw;
  if (raw instanceof Uint8Array || raw instanceof ArrayBuffer) {
    return Buffer.from(raw as ArrayBufferLike);
  }
  return null;
}

function normalizeImageExtension(rawExt: string | undefined, buffer: Buffer): string {
  const cleaned = (rawExt || '').toLowerCase().replace(/^\./, '').trim();
  if (cleaned) return cleaned;

  // Fallback magic-byte sniffing
  if (buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'png';
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (buffer.length >= 4 && buffer.toString('ascii', 0, 4) === 'GIF8') {
    return 'gif';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return '';
}

function extractInCellImages(
  fileBuffer: Buffer,
  worksheetName: string,
  imagesByRow: Map<number, ExtractedExcelImage[]>,
  warnings: string[],
): void {
  let zip: PizZip;
  try {
    zip = new PizZip(fileBuffer);
  } catch {
    return;
  }

  const sheetXmlPath = resolveWorksheetXmlPath(zip, worksheetName);
  const sheetXml = sheetXmlPath ? zip.file(sheetXmlPath)?.asText() : undefined;
  if (!sheetXml) return;

  const richValueMediaPaths = buildRichValueMediaLookup(zip);
  const dispImgMediaPaths = buildDispImgMediaLookup(zip);

  if (richValueMediaPaths.length === 0 && dispImgMediaPaths.size === 0) {
    return;
  }

  const cellRegex = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
  let match: RegExpExecArray | null;

  while ((match = cellRegex.exec(sheetXml)) !== null) {
    const attrs = match[1];
    const inner = match[2];

    const refMatch = /\br="([A-Z]+\d+)"/i.exec(attrs);
    if (!refMatch) continue;

    const coords = parseCellRef(refMatch[1]);
    if (!coords) continue;

    let mediaZipPath: string | undefined;

    // 1. Excel 365 RichData "Place in cell" (vm="...")
    if (richValueMediaPaths.length > 0) {
      const vmMatch = /\bvm="(\d+)"/.exec(attrs);
      if (vmMatch) {
        const vmIndex = parseInt(vmMatch[1], 10) - 1;
        mediaZipPath = richValueMediaPaths[vmIndex];
      }
    }

    // 2. WPS / Excel DISPIMG("ID_...", 1)
    if (!mediaZipPath && dispImgMediaPaths.size > 0) {
      const dispMatch = /DISPIMG\(&quot;([^&"]+)&quot;|DISPIMG\("([^"]+)"/i.exec(inner);
      const dispId = dispMatch?.[1] || dispMatch?.[2];
      if (dispId) {
        mediaZipPath = dispImgMediaPaths.get(dispId);
      }
    }

    if (!mediaZipPath) continue;

    const mediaFile = zip.file(mediaZipPath);
    if (!mediaFile) continue;

    const ext = path.extname(mediaZipPath).replace(/^\./, '').toLowerCase();
    addValidatedImage(imagesByRow, warnings, coords.row, coords.col, mediaFile.asNodeBuffer(), ext);
  }
}

function resolveWorksheetXmlPath(zip: PizZip, worksheetName: string): string | null {
  const workbookXml = zip.file('xl/workbook.xml')?.asText();
  const relsXml = zip.file('xl/_rels/workbook.xml.rels')?.asText();
  if (!workbookXml || !relsXml) {
    return zip.file('xl/worksheets/sheet1.xml') ? 'xl/worksheets/sheet1.xml' : null;
  }

  const relMap = parseRelsXml(relsXml, 'xl');
  const sheetRegex = /<sheet\b([^>]*)\/?>/g;
  let match: RegExpExecArray | null;
  let firstSheetPath: string | null = null;

  while ((match = sheetRegex.exec(workbookXml)) !== null) {
    const attrs = match[1];
    const nameMatch = /\bname="([^"]+)"/.exec(attrs);
    const rIdMatch = /\br:id="([^"]+)"/.exec(attrs);
    if (!rIdMatch) continue;

    const targetPath = relMap.get(rIdMatch[1]);
    if (!targetPath) continue;

    if (!firstSheetPath) firstSheetPath = targetPath;
    if (nameMatch?.[1] === worksheetName) {
      return targetPath;
    }
  }

  return firstSheetPath;
}

/**
 * Resolves Excel 365 RichData chain:
 * cell vm (1-based) -> xl/metadata.xml -> xl/richData/rdrichvalue.xml ->
 * xl/richData/richValueRel.xml -> xl/richData/_rels/richValueRel.xml.rels -> xl/media/...
 */
function buildRichValueMediaLookup(zip: PizZip): string[] {
  const metadataXml = zip.file('xl/metadata.xml')?.asText();
  const richValueXml = zip.file('xl/richData/rdrichvalue.xml')?.asText();
  const richRelXml = zip.file('xl/richData/richValueRel.xml')?.asText();
  const richRelRelsXml = zip.file('xl/richData/_rels/richValueRel.xml.rels')?.asText();

  if (!metadataXml || !richValueXml || !richRelXml || !richRelRelsXml) {
    return [];
  }

  const relTargetMap = parseRelsXml(richRelRelsXml, 'xl/richData');

  // Ordered rIds in xl/richData/richValueRel.xml
  const relIds: string[] = [];
  const relTagRegex = /<rel\b[^>]*\br:id="([^"]+)"/g;
  let relMatch: RegExpExecArray | null;
  while ((relMatch = relTagRegex.exec(richRelXml)) !== null) {
    relIds.push(relMatch[1]);
  }

  // Ordered <rv> blocks in xl/richData/rdrichvalue.xml
  const rvMediaPaths: Array<string | undefined> = [];
  const rvRegex = /<rv\b[^>]*>([\s\S]*?)<\/rv>/g;
  let rvMatch: RegExpExecArray | null;
  while ((rvMatch = rvRegex.exec(richValueXml)) !== null) {
    const firstValMatch = /<v>(\d+)<\/v>/.exec(rvMatch[1]);
    if (!firstValMatch) {
      rvMediaPaths.push(undefined);
      continue;
    }
    const relIdx = parseInt(firstValMatch[1], 10);
    const rId = relIds[relIdx];
    rvMediaPaths.push(rId ? relTargetMap.get(rId) : undefined);
  }

  // Ordered <bk> blocks inside <valueMetadata> in xl/metadata.xml
  const vmSectionMatch = /<valueMetadata\b[^>]*>([\s\S]*?)<\/valueMetadata>/.exec(metadataXml);
  if (!vmSectionMatch) return [];

  const result: string[] = [];
  const bkRegex = /<bk>([\s\S]*?)<\/bk>/g;
  let bkMatch: RegExpExecArray | null;
  while ((bkMatch = bkRegex.exec(vmSectionMatch[1])) !== null) {
    const rcValMatch = /\bv="(\d+)"/.exec(bkMatch[1]);
    const rvIndex = rcValMatch ? parseInt(rcValMatch[1], 10) : -1;
    result.push(rvIndex >= 0 ? rvMediaPaths[rvIndex] || '' : '');
  }

  return result;
}

/**
 * Resolves WPS / Excel DISPIMG chain:
 * xl/cellimages.xml (cNvPr name -> blip r:embed) -> xl/_rels/cellimages.xml.rels -> xl/media/...
 */
function buildDispImgMediaLookup(zip: PizZip): Map<string, string> {
  const result = new Map<string, string>();
  const cellImagesXml = zip.file('xl/cellimages.xml')?.asText();
  const cellImagesRelsXml = zip.file('xl/_rels/cellimages.xml.rels')?.asText();

  if (!cellImagesXml || !cellImagesRelsXml) return result;

  const relMap = parseRelsXml(cellImagesRelsXml, 'xl');
  const itemRegex = /<etc:cellImage\b[\s\S]*?<\/etc:cellImage>/g;
  let itemMatch: RegExpExecArray | null;

  while ((itemMatch = itemRegex.exec(cellImagesXml)) !== null) {
    const block = itemMatch[0];
    const nameMatch = /<xdr:cNvPr\b[^>]*\bname="([^"]+)"/.exec(block);
    const embedMatch = /<a:blip\b[^>]*\br:embed="([^"]+)"/.exec(block);
    if (!nameMatch || !embedMatch) continue;

    const mediaPath = relMap.get(embedMatch[1]);
    if (mediaPath) {
      result.set(nameMatch[1], mediaPath);
    }
  }

  return result;
}

function parseRelsXml(relsXml: string, baseDir: string): Map<string, string> {
  const map = new Map<string, string>();
  const relRegex = /<Relationship\b([^>]*)\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = relRegex.exec(relsXml)) !== null) {
    const attrs = match[1];
    const idMatch = /\bId="([^"]+)"/.exec(attrs);
    const targetMatch = /\bTarget="([^"]+)"/.exec(attrs);
    if (!idMatch || !targetMatch) continue;

    const rawTarget = targetMatch[1];
    const normalized = rawTarget.startsWith('/')
      ? rawTarget.replace(/^\/+/, '')
      : path.posix.normalize(path.posix.join(baseDir, rawTarget));
    map.set(idMatch[1], normalized);
  }

  return map;
}

function parseCellRef(ref: string): { col: number; row: number } | null {
  const m = /^([A-Z]+)(\d+)$/i.exec(ref);
  if (!m) return null;

  const letters = m[1].toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return {
    col: col - 1,
    row: parseInt(m[2], 10),
  };
}
