const fs = require('fs');
const path = require('path');
const csv = require('fast-csv');
const XLSX = require('xlsx');

const EXPECTED_HEADERS = [
  'Invoice Number',
  'Date',
  'Customer Name',
  'Total Amount',
  'Item Description',
  'Item Quantity',
  'Item Price',
  'Item Total',
];

function normalizeHeader(h) {
  return String(h || '').trim();
}

function rowToCanonical(row, index) {
  return {
    invoiceNumber: String(row['Invoice Number'] ?? '').trim(),
    date: String(row['Date'] ?? '').trim(),
    customerName: String(row['Customer Name'] ?? '').trim(),
    totalAmount: row['Total Amount'] !== undefined && row['Total Amount'] !== null ? String(row['Total Amount']).trim() : '',
    itemDescription: String(row['Item Description'] ?? '').trim(),
    itemQuantity: row['Item Quantity'] !== undefined && row['Item Quantity'] !== null ? String(row['Item Quantity']).trim() : '',
    itemPrice: row['Item Price'] !== undefined && row['Item Price'] !== null ? String(row['Item Price']).trim() : '',
    itemTotal: row['Item Total'] !== undefined && row['Item Total'] !== null ? String(row['Item Total']).trim() : '',
    __rowIndex: index + 2, // +2 considering header at 1 and 1-based row numbers
  };
}

async function parseCsv(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headerValidated = false;
    fs.createReadStream(filePath)
      .pipe(csv.parse({ headers: true, ignoreEmpty: true, trim: true }))
      .on('headers', (headers) => {
        const normalized = headers.map(normalizeHeader);
        const ok = EXPECTED_HEADERS.every((h) => normalized.includes(h));
        if (!ok) {
          reject(new Error('CSV headers missing required columns'));
        }
        headerValidated = true;
      })
      .on('error', (err) => reject(err))
      .on('data', (row) => {
        rows.push(row);
      })
      .on('end', () => {
        if (!headerValidated) return reject(new Error('CSV header not found'));
        const canon = rows.map((r, i) => rowToCanonical(r, i));
        resolve(canon);
      });
  });
}

async function parseXlsx(filePath) {
  const workbook = XLSX.readFile(filePath);
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  // Validate headers by ensuring row object contains expected keys (best-effort)
  const hasHeaders = EXPECTED_HEADERS.every((h) => h in (data[0] || {}));
  if (!hasHeaders) {
    throw new Error('Excel sheet missing required columns');
  }
  return data.map((r, i) => rowToCanonical(r, i));
}

async function parseUploadedFile(filePath, originalname) {
  const ext = path.extname(originalname).toLowerCase();
  if (ext === '.csv') {
    return await parseCsv(filePath);
  }
  if (ext === '.xlsx' || ext === '.xls') {
    return await parseXlsx(filePath);
  }
  throw new Error('Unsupported file type');
}

module.exports = {
  EXPECTED_HEADERS,
  parseUploadedFile,
};


