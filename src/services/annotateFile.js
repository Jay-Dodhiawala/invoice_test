const fs = require('fs');
const path = require('path');
const csv = require('fast-csv');
const XLSX = require('xlsx');
const { DOWNLOADS_DIR, timestampedBaseName } = require('../utils/filePaths');

const OUTPUT_HEADERS = [
  'Invoice Number',
  'Date',
  'Customer Name',
  'Total Amount',
  'Item Description',
  'Item Quantity',
  'Item Price',
  'Item Total',
  'Errors',
];

function canonicalToOutputRow(c) {
  return {
    'Invoice Number': c.invoiceNumber,
    'Date': c.date,
    'Customer Name': c.customerName,
    'Total Amount': c.totalAmount,
    'Item Description': c.itemDescription,
    'Item Quantity': c.itemQuantity,
    'Item Price': c.itemPrice,
    'Item Total': c.itemTotal,
    'Errors': c.Errors || '',
  };
}

async function writeAnnotatedFile(originalname, annotatedRows) {
  const base = timestampedBaseName(originalname);
  const ext = path.extname(originalname).toLowerCase();

  if (ext === '.csv') {
    const filename = `${base}_annotated.csv`;
    const outPath = path.join(DOWNLOADS_DIR, filename);
    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(outPath);
      const stream = csv.format({ headers: OUTPUT_HEADERS, quoteColumns: true });
      stream.pipe(ws).on('finish', resolve).on('error', reject);
      annotatedRows
        .map(canonicalToOutputRow)
        .forEach((row) => stream.write(row));
      stream.end();
    });
    return { filename, outPath };
  }

  if (ext === '.xlsx' || ext === '.xls') {
    const filename = `${base}_annotated.xlsx`;
    const outPath = path.join(DOWNLOADS_DIR, filename);
    const aoa = [OUTPUT_HEADERS];
    annotatedRows.forEach((c) => {
      const row = canonicalToOutputRow(c);
      aoa.push(OUTPUT_HEADERS.map((h) => row[h]));
    });
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Annotated');
    XLSX.writeFile(wb, outPath);
    return { filename, outPath };
  }

  throw new Error('Unsupported file type for annotation');
}

module.exports = {
  writeAnnotatedFile,
};


