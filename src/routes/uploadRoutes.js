const express = require('express');
const path = require('path');
const upload = require('../middleware/upload');
const { parseUploadedFile } = require('../services/parseFile');
const { validateRows } = require('../services/validate');
const { buildInvoicesFromGroups } = require('../services/groupToJson');
const { writeAnnotatedFile } = require('../services/annotateFile');
const { createInvoicesSequentially } = require('../services/invoiceService');

const router = express.Router();

router.post('/upload-invoices', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Use field name "file".' });
    }

    const rows = await parseUploadedFile(req.file.path, req.file.originalname);
    const { annotatedRows, groups, errorsByRowIndex } = validateRows(rows);

    const invoices = buildInvoicesFromGroups(groups, errorsByRowIndex);
    const creation = await createInvoicesSequentially(invoices);

    const { filename } = await writeAnnotatedFile(req.file.originalname, annotatedRows);
    const downloadUrl = `/downloads/${encodeURIComponent(filename)}`;

    const totalRows = rows.length;
    const invalidRows = annotatedRows.filter((r) => r.Errors && r.Errors.length > 0).length;
    const validInvoices = invoices.length;

    return res.json({
      counts: {
        totalRows,
        invalidRows,
        validInvoices,
        createdSuccess: creation.success,
        createdFailed: creation.failed,
      },
      invoices,
      errorsByRow: annotatedRows.map((r) => ({ rowIndex: r.__rowIndex, errors: r.Errors })),
      downloadUrl,
    });
  } catch (err) {
    console.error('[upload-invoices:error]', err);
    if (String(err.message || '').includes('headers')) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Failed to process file.' });
  }
});

module.exports = router;


