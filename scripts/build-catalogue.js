#!/usr/bin/env node
'use strict';

/**
 * Raj Agencies — Product Catalogue Builder
 *
 * Scans catalogue/ for all company Excel (.xlsx / .xlsm) workbooks,
 * extracts product records dynamically using the four required headings
 * (BRAND NAME, COMPOSITION, BOX PACK, MRP), validates values, prints
 * statistics and warnings, and writes data/catalogue.json atomically.
 *
 * Zero external dependencies — uses only Node.js built-in modules.
 *
 * Usage (from project root):
 *   node scripts/build-catalogue.js
 *   node scripts/build-catalogue.js --dry-run
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const CATALOGUE_DIR = path.join(PROJECT_ROOT, 'catalogue');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'data', 'catalogue.json');
const TEMP_OUTPUT_FILE = path.join(PROJECT_ROOT, 'data', '.catalogue.json.tmp');

const REQUIRED_HEADERS = ['BRAND NAME', 'COMPOSITION', 'BOX PACK', 'MRP'];
const CONFIDENTIAL_HEADERS = ['PTS', 'BONUS PTS', 'PUR QTY', 'FREE QTY', 'NET RATE', 'PTR', 'SAP CODE'];
const SUPPORTED_EXTENSIONS = new Set(['.xlsx', '.xlsm']);
const DRY_RUN = process.argv.includes('--dry-run');

/* --------------------------------------------------------------------------
   String & Normalization Helpers
   -------------------------------------------------------------------------- */

function normalizeHeading(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\s+/g, ' ').trim().toUpperCase();
}

function cleanText(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

function deriveCompanyName(filename) {
  const ext = path.extname(filename);
  const base = filename.slice(0, filename.length - ext.length);
  return base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
}

function decodeXmlEntities(str) {
  if (!str || str.indexOf('&') === -1) return str;
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, function (_, ent) {
    if (ent === 'amp') return '&';
    if (ent === 'lt') return '<';
    if (ent === 'gt') return '>';
    if (ent === 'quot') return '"';
    if (ent === 'apos') return "'";
    if (ent.startsWith('#x') || ent.startsWith('#X')) {
      return String.fromCodePoint(parseInt(ent.slice(2), 16));
    }
    if (ent.startsWith('#')) {
      return String.fromCodePoint(parseInt(ent.slice(1), 10));
    }
    return '&' + ent + ';';
  });
}

function parseXmlAttributes(attrString) {
  const attrs = {};
  const re = /([A-Za-z_][\w:.-]*)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = re.exec(attrString)) !== null) {
    attrs[match[1]] = decodeXmlEntities(match[2]);
  }
  return attrs;
}

function colLettersToIndex(letters) {
  let idx = 0;
  for (let i = 0; i < letters.length; i += 1) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

/* --------------------------------------------------------------------------
   Minimal Zero-Dependency ZIP & OOXML (.xlsx) Reader
   -------------------------------------------------------------------------- */

function readZipEntries(buffer) {
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;

  for (let i = buffer.length - 22; i >= minOffset; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP/XLSX archive (End of Central Directory not found).');
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = new Map();

  let offset = cdOffset;
  for (let i = 0; i < totalEntries; i += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error('Corrupt ZIP Central Directory entry.');
    }

    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLen = buffer.readUInt16LE(offset + 28);
    const extraLen = buffer.readUInt16LE(offset + 30);
    const commentLen = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);

    const entryName = buffer.toString('utf8', offset + 46, offset + 46 + nameLen);
    offset += 46 + nameLen + extraLen + commentLen;

    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error('Corrupt ZIP Local File Header for ' + entryName);
    }

    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = buffer.subarray(dataStart, dataStart + compressedSize);

    entries.set(entryName, {
      name: entryName,
      compressionMethod: compressionMethod,
      rawData: rawSlice
    });
  }

  return entries;
}

function readZipEntryText(entries, entryPath) {
  const normalized = entryPath.replace(/^\/+/, '');
  const entry = entries.get(normalized);
  if (!entry) return null;

  let uncompressed;
  if (entry.compressionMethod === 0) {
    uncompressed = entry.rawData;
  } else if (entry.compressionMethod === 8) {
    uncompressed = zlib.inflateRawSync(entry.rawData);
  } else {
    throw new Error('Unsupported ZIP compression method (' + entry.compressionMethod + ') for ' + normalized);
  }

  return uncompressed.toString('utf8');
}

function parseSharedStrings(xml) {
  if (!xml) return [];
  const strings = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;

  let siMatch;
  while ((siMatch = siRegex.exec(xml)) !== null) {
    const siBody = siMatch[1];
    let combined = '';
    let tMatch;
    tRegex.lastIndex = 0;
    while ((tMatch = tRegex.exec(siBody)) !== null) {
      combined += decodeXmlEntities(tMatch[1]);
    }
    strings.push(combined);
  }
  return strings;
}

function parseWorkbookSheets(entries) {
  const workbookXml = readZipEntryText(entries, 'xl/workbook.xml');
  if (!workbookXml) {
    throw new Error('Missing xl/workbook.xml in workbook.');
  }

  const relsXml = readZipEntryText(entries, 'xl/_rels/workbook.xml.rels') || '';
  const relMap = new Map();
  const relRegex = /<Relationship\b([^>]*?)\/?>(?:<\/Relationship>)?/g;
  let relMatch;
  while ((relMatch = relRegex.exec(relsXml)) !== null) {
    const attrs = parseXmlAttributes(relMatch[1]);
    if (attrs.Id && attrs.Target) {
      let target = attrs.Target.replace(/\\/g, '/');
      if (target.startsWith('/')) {
        target = target.slice(1);
      } else if (!target.startsWith('xl/')) {
        target = 'xl/' + target.replace(/^\.\//, '');
      }
      relMap.set(attrs.Id, target);
    }
  }

  const sheets = [];
  const sheetRegex = /<sheet\b([^>]*?)\/?>(?:<\/sheet>)?/g;
  let sheetMatch;
  while ((sheetMatch = sheetRegex.exec(workbookXml)) !== null) {
    const attrs = parseXmlAttributes(sheetMatch[1]);
    const rId = attrs['r:id'] || attrs.id;
    const sheetPath = rId ? relMap.get(rId) : null;
    if (attrs.name && sheetPath) {
      sheets.push({
        name: attrs.name,
        path: sheetPath
      });
    }
  }

  return sheets;
}

function parseWorksheetRows(sheetXml, sharedStrings) {
  const rows = [];
  const rowRegex = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  const cellRegex = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;

  let rowMatch;
  let fallbackRowNum = 0;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    fallbackRowNum += 1;
    const rowAttrs = parseXmlAttributes(rowMatch[1]);
    const rowNumber = rowAttrs.r ? parseInt(rowAttrs.r, 10) : fallbackRowNum;
    const rowBody = rowMatch[2];
    const cells = new Map();
    let maxCol = -1;
    let nextCol = 0;

    let cellMatch;
    cellRegex.lastIndex = 0;
    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      const attrs = parseXmlAttributes(cellMatch[1]);
      const inner = cellMatch[2] || '';

      let colIdx = nextCol;
      if (attrs.r) {
        const colLetters = attrs.r.replace(/\d+$/, '');
        if (colLetters) {
          colIdx = colLettersToIndex(colLetters);
        }
      }
      nextCol = colIdx + 1;

      const cellType = attrs.t || 'n';
      let value = null;

      if (cellType === 'inlineStr') {
        let text = '';
        const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let tm;
        while ((tm = tRe.exec(inner)) !== null) {
          text += decodeXmlEntities(tm[1]);
        }
        value = text;
      } else {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(inner);
        if (vMatch) {
          const rawVal = decodeXmlEntities(vMatch[1]);
          if (cellType === 's') {
            const sIdx = parseInt(rawVal, 10);
            value = Number.isInteger(sIdx) && sIdx >= 0 && sIdx < sharedStrings.length
              ? sharedStrings[sIdx]
              : '';
          } else if (cellType === 'b') {
            value = rawVal === '1' ? 'TRUE' : 'FALSE';
          } else if (cellType === 'str' || cellType === 'e') {
            value = rawVal;
          } else {
            const num = Number(rawVal);
            value = Number.isFinite(num) ? num : rawVal;
          }
        }
      }

      if (value !== null) {
        cells.set(colIdx, value);
        if (colIdx > maxCol) maxCol = colIdx;
      }
    }

    rows.push({ rowNumber: rowNumber, cells: cells, maxCol: maxCol });
  }

  return rows;
}

/* --------------------------------------------------------------------------
   MRP Parsing & Validation
   -------------------------------------------------------------------------- */

function parseMrpValue(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return { value: null, status: 'missing', note: 'MRP is blank' };
  }

  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue) || rawValue < 0) {
      return { value: null, status: 'invalid', note: 'Invalid numeric MRP: ' + rawValue };
    }
    const rounded = Math.round(rawValue * 100) / 100;
    return { value: rounded, status: 'ok', note: '' };
  }

  const original = cleanText(rawValue);
  if (!original) {
    return { value: null, status: 'missing', note: 'MRP is blank' };
  }

  // Strip common Indian currency labels/symbols without altering digits
  let cleaned = original
    .replace(/^(?:rs\.?|inr|₹)\s*/i, '')
    .replace(/\s*(?:\/-?|only)$/i, '')
    .replace(/\s+/g, '')
    .trim();

  // Case 1: Plain decimal number (e.g., "139", "169.19")
  if (/^\d+(?:\.\d+)?$/.test(cleaned)) {
    const parsed = Math.round(Number(cleaned) * 100) / 100;
    if (Number.isFinite(parsed) && parsed >= 0) {
      return { value: parsed, status: 'ok', note: '' };
    }
  }

  // Case 2: Single comma used as decimal separator (e.g., "368,90" -> 368.9)
  if (/^\d+,\d{1,2}$/.test(cleaned)) {
    const normalized = cleaned.replace(',', '.');
    const parsed = Math.round(Number(normalized) * 100) / 100;
    if (Number.isFinite(parsed) && parsed >= 0) {
      return {
        value: parsed,
        status: 'normalized',
        note: 'MRP text "' + original + '" normalized to ' + parsed + ' (comma decimal)'
      };
    }
  }

  // Case 3: Thousands grouping commas (e.g., "1,250" or "1,250.50")
  if (/^\d{1,3}(?:,\d{2,3})+(?:\.\d+)?$/.test(cleaned)) {
    const normalized = cleaned.replace(/,/g, '');
    const parsed = Math.round(Number(normalized) * 100) / 100;
    if (Number.isFinite(parsed) && parsed >= 0) {
      return {
        value: parsed,
        status: 'normalized',
        note: 'MRP text "' + original + '" normalized to ' + parsed
      };
    }
  }

  return { value: null, status: 'invalid', note: 'Unreadable MRP value: "' + original + '"' };
}

/* --------------------------------------------------------------------------
   Header Detection & Product Extraction
   -------------------------------------------------------------------------- */

function detectHeaderRow(rows) {
  let bestPartial = null;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const colMap = {};

    for (const [colIdx, val] of row.cells.entries()) {
      const norm = normalizeHeading(val);
      if (REQUIRED_HEADERS.includes(norm) && !(norm in colMap)) {
        colMap[norm] = colIdx;
      }
    }

    const foundCount = Object.keys(colMap).length;
    if (foundCount === REQUIRED_HEADERS.length) {
      return {
        found: true,
        rowIndex: i,
        rowNumber: row.rowNumber,
        colMap: colMap
      };
    }

    if (foundCount > 0 && (!bestPartial || foundCount > bestPartial.foundCount)) {
      bestPartial = {
        foundCount: foundCount,
        rowNumber: row.rowNumber,
        colMap: colMap
      };
    }
  }

  const missing = REQUIRED_HEADERS.filter(function (h) {
    return !bestPartial || !(h in bestPartial.colMap);
  });

  return {
    found: false,
    missingHeaders: missing,
    partialRowNumber: bestPartial ? bestPartial.rowNumber : null
  };
}

function makeProductId(company, brandName, composition, boxPack, mrp, occurrence) {
  const key = [
    company.toLowerCase(),
    brandName.toLowerCase(),
    composition.toLowerCase(),
    boxPack.toLowerCase(),
    mrp === null ? '' : String(mrp)
  ].join('|');
  const hash = crypto.createHash('sha256').update(key).digest('hex').slice(0, 12);
  return occurrence > 1 ? ('prod-' + hash + '-' + occurrence) : ('prod-' + hash);
}

function buildCatalogue() {
  if (!fs.existsSync(CATALOGUE_DIR)) {
    throw new Error('Catalogue directory not found: ' + CATALOGUE_DIR);
  }

  const dirEntries = fs.readdirSync(CATALOGUE_DIR, { withFileTypes: true });
  const excelFiles = [];
  const warnings = [];
  const errors = [];

  for (const entry of dirEntries) {
    if (!entry.isFile()) continue;
    const name = entry.name;

    // Ignore Excel temporary/lock files and hidden files
    if (name.startsWith('~$') || name.startsWith('.')) continue;

    const ext = path.extname(name).toLowerCase();
    if (SUPPORTED_EXTENSIONS.has(ext)) {
      excelFiles.push(name);
    } else if (ext === '.xls') {
      warnings.push(
        'Skipped legacy .xls file "' + name + '": save it as .xlsx to include it with the zero-dependency importer.'
      );
    }
  }

  excelFiles.sort(function (a, b) {
    return a.localeCompare(b, undefined, { sensitivity: 'base' });
  });

  if (excelFiles.length === 0) {
    throw new Error('No supported Excel (.xlsx / .xlsm) files found inside catalogue/.');
  }

  const products = [];
  const companiesSet = new Set();
  const duplicateTracker = new Map();

  let worksheetsInspected = 0;
  let worksheetsProcessed = 0;
  let rowsIgnored = 0;

  for (const filename of excelFiles) {
    const filePath = path.join(CATALOGUE_DIR, filename);
    const company = deriveCompanyName(filename);
    const fileBuffer = fs.readFileSync(filePath);
    const zipEntries = readZipEntries(fileBuffer);
    const sharedStringsXml = readZipEntryText(zipEntries, 'xl/sharedStrings.xml');
    const sharedStrings = parseSharedStrings(sharedStringsXml);
    const sheets = parseWorkbookSheets(zipEntries);

    if (sheets.length === 0) {
      errors.push('File "' + filename + '": no worksheets found.');
      continue;
    }

    for (const sheet of sheets) {
      worksheetsInspected += 1;
      const sheetXml = readZipEntryText(zipEntries, sheet.path);
      if (!sheetXml) {
        errors.push('File "' + filename + '", worksheet "' + sheet.name + '": worksheet XML could not be read.');
        continue;
      }

      const rows = parseWorksheetRows(sheetXml, sharedStrings);
      const headerInfo = detectHeaderRow(rows);

      if (!headerInfo.found) {
        errors.push(
          'File "' + filename + '", worksheet "' + sheet.name + '": missing required heading(s): ' +
          headerInfo.missingHeaders.join(', ')
        );
        continue;
      }

      worksheetsProcessed += 1;
      const colMap = headerInfo.colMap;
      const headerRow = rows[headerInfo.rowIndex];
      const extraSensitive = [];
      for (const val of headerRow.cells.values()) {
        const hNorm = normalizeHeading(val);
        if (CONFIDENTIAL_HEADERS.some(function (c) { return hNorm === c || hNorm.indexOf(c + ' ') === 0; })) {
          extraSensitive.push(hNorm);
        }
      }
      if (extraSensitive.length > 0) {
        warnings.push('File "' + filename + '" contains non-public/pricing columns (' + extraSensitive.join(', ') + '). Keep only the 5 public columns (NO., BRAND NAME, COMPOSITION, BOX PACK, MRP).');
      }

      for (let i = headerInfo.rowIndex + 1; i < rows.length; i += 1) {
        const row = rows[i];

        // Check if entire row is empty
        let hasAnyContent = false;
        for (const val of row.cells.values()) {
          if (cleanText(val) !== '') {
            hasAnyContent = true;
            break;
          }
        }
        if (!hasAnyContent) {
          rowsIgnored += 1;
          continue;
        }

        const brandName = cleanText(row.cells.get(colMap['BRAND NAME']));
        if (!brandName) {
          // Category headers or non-product rows without a BRAND NAME
          rowsIgnored += 1;
          continue;
        }

        const composition = cleanText(row.cells.get(colMap['COMPOSITION']));
        const boxPack = cleanText(row.cells.get(colMap['BOX PACK']));
        const mrpResult = parseMrpValue(row.cells.get(colMap['MRP']));

        const rowLoc = filename + ' [' + sheet.name + ' row ' + row.rowNumber + '] "' + brandName + '"';

        if (!composition) {
          warnings.push(rowLoc + ': missing COMPOSITION.');
        }
        if (!boxPack) {
          warnings.push(rowLoc + ': missing BOX PACK.');
        }
        if (mrpResult.status !== 'ok') {
          warnings.push(rowLoc + ': ' + mrpResult.note + '.');
        }

        const dupKey = [
          company.toLowerCase(),
          brandName.toLowerCase(),
          composition.toLowerCase(),
          boxPack.toLowerCase(),
          mrpResult.value === null ? '' : String(mrpResult.value)
        ].join('|');

        const seenCount = (duplicateTracker.get(dupKey) || 0) + 1;
        duplicateTracker.set(dupKey, seenCount);
        if (seenCount > 1) {
          warnings.push(rowLoc + ': exact duplicate source record (occurrence #' + seenCount + ') preserved for review.');
        }

        const id = makeProductId(company, brandName, composition, boxPack, mrpResult.value, seenCount);

        products.push({
          id: id,
          company: company,
          brandName: brandName,
          composition: composition,
          boxPack: boxPack,
          mrp: mrpResult.value,
          sourceFile: filename,
          sourceSheet: sheet.name
        });

        companiesSet.add(company);
      }
    }
  }

  if (products.length === 0) {
    throw new Error('Import produced 0 valid products. Existing catalogue was not overwritten.');
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceFilesCount: excelFiles.length,
    companiesCount: companiesSet.size,
    productsCount: products.length,
    products: products
  };

  if (!DRY_RUN) {
    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    fs.writeFileSync(TEMP_OUTPUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    fs.renameSync(TEMP_OUTPUT_FILE, OUTPUT_FILE);
  }

  console.log('=== Raj Agencies Catalogue Build Summary ===');
  console.log('Mode:                  ' + (DRY_RUN ? 'DRY RUN (no file written)' : 'WRITE (' + path.relative(PROJECT_ROOT, OUTPUT_FILE) + ')'));
  console.log('Excel files found:     ' + excelFiles.length + ' (' + excelFiles.join(', ') + ')');
  console.log('Worksheets inspected:  ' + worksheetsInspected);
  console.log('Worksheets processed:  ' + worksheetsProcessed);
  console.log('Companies discovered:  ' + companiesSet.size);
  console.log('Products imported:     ' + products.length);
  console.log('Rows ignored:          ' + rowsIgnored);
  console.log('Warnings:              ' + warnings.length);
  console.log('Sheet errors:          ' + errors.length);

  if (errors.length > 0) {
    console.log('\n--- Unprocessed Worksheet / File Issues ---');
    for (const err of errors) {
      console.log('  [ERROR] ' + err);
    }
  }

  if (warnings.length > 0) {
    console.log('\n--- Warnings ---');
    for (const warn of warnings) {
      console.log('  [WARN]  ' + warn);
    }
  }
}

try {
  buildCatalogue();
} catch (error) {
  console.error('Catalogue build failed (previous catalogue preserved):', error && error.message ? error.message : error);
  if (fs.existsSync(TEMP_OUTPUT_FILE)) {
    try { fs.unlinkSync(TEMP_OUTPUT_FILE); } catch (_) { /* ignore */ }
  }
  process.exit(1);
}
