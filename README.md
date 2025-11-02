# Invoice Upload & Validation Service

Express.js service to upload CSV/XLSX invoice files, validate rows, annotate errors, group multi-line invoices, and simulate sequential invoice creation.

## Prerequisites
- Node.js 18+

## Install
```bash
npm install
```

## Run
```bash
# development (with reload)
npm run dev

# production
npm start
```
- Health check: `GET /health` → `{ "status": "ok" }`
- Downloads (annotated files): served under `/downloads/...`
- PORT: `process.env.PORT` (default 3000)

## API
### POST /upload-invoices
- Content-Type: `multipart/form-data`
- Field name: `file`
- Accepted: `.csv`, `.xls`, `.xlsx`

Example (PowerShell):
```powershell
curl -F "file=@samples/invoices_sample.csv" http://localhost:3000/upload-invoices
```

Response (example):
```json
{
  "counts": {
    "totalRows": 6,
    "invalidRows": 3,
    "validInvoices": 2,
    "createdSuccess": 2,
    "createdFailed": 0
  },
  "invoices": [
    {
      "invoiceNumber": "INV-1001",
      "date": "2025-09-15T00:00:00.000Z",
      "customerName": "Globex",
      "totalAmount": 35,
      "lineItems": [
        { "description": "Widget A", "quantity": 2, "price": 10, "total": 20 },
        { "description": "Widget B", "quantity": 3, "price": 5,  "total": 15 },
        { "description": "Widget C", "quantity": 1, "price": 0,  "total": 0 }
      ],
      "source": { "rowIndexes": [2,3,4] }
    }
  ],
  "errorsByRow": [
    { "rowIndex": 5, "errors": "Date must be DD/MM/YYYY and valid" }
  ],
  "downloadUrl": "/downloads/invoices_sample-<timestamp>_annotated.csv"
}
```

## Validation Rules
- Required: `Invoice Number`, `Date`, `Customer Name`, `Item Description`, `Item Quantity`, `Item Price`
- Date: must be `DD/MM/YYYY` and calendar-valid
- Numbers: `Item Quantity` > 0, `Item Price` ≥ 0
- Line total check: if `Item Total` provided, must equal `quantity × price` (±0.01)
- Grouping: same `Invoice Number` lines are a single invoice with multiple items
- Group consistency: same invoice must have identical `Date` and `Customer Name`
- Invoice total: computed as sum of line item totals; if any `Total Amount` provided across rows, it must match the computed sum and be consistent across the group

## Annotated Output
- The service writes an annotated file with an `Errors` column and provides `downloadUrl`.
- CSV uploads → CSV annotated; Excel uploads → XLSX annotated.

## Invoice JSON Shape
```json
{
  "invoiceNumber": "INV-1001",
  "date": "2025-09-15T00:00:00.000Z",
  "customerName": "Globex",
  "totalAmount": 35,
  "lineItems": [ { "description": "...", "quantity": 1, "price": 10, "total": 10 } ],
  "source": { "rowIndexes": [2,3,4] }
}
```

## Sample CSV
- Path: `samples/invoices_sample.csv`
- Columns: `Invoice Number,Date,Customer Name,Total Amount,Item Description,Item Quantity,Item Price,Item Total`
- Contains valid rows and intentional errors for testing.

## Tests
```bash
npm test
```
- `tests/validate.test.js`: required fields, date, numbers, group rules
- `tests/groupToJson.test.js`: grouping, totals, date conversion

## Notes & Limits
- Excel: first sheet only; headers must match sample exactly
- Max upload size: 20 MB
- Numbers accept optional commas (e.g., `1,234.56`)
- Dates converted to ISO UTC in JSON

## Assumptions & Design Decisions
- Headers must match the sample exactly (case and spacing) for simplicity.
- Excel uploads: first sheet only; processed like CSV with the same headers.
- Multiple rows sharing the same `Invoice Number` represent line items of one invoice.
- Group consistency required: `Date` and `Customer Name` must be identical within a group.
- Invoice total is computed from line items; if any `Total Amount` appears across the group, it must match the computed sum and be consistent across rows.
- If `Item Total` is present, it must equal `Item Quantity × Item Price` within a small tolerance (±0.01).
- Invalid rows are annotated with an `Errors` column; any group containing errors is excluded from invoice creation.
- Creation of invoices is simulated sequentially (ordered), using console logs to represent the external call.
- Numeric parsing supports commas (e.g., `1,234.56`); empty strings are treated as missing.
- Timezone: dates are parsed as `DD/MM/YYYY` and converted to ISO UTC in the JSON output.
- File size limit is 20 MB; only `.csv`, `.xls`, `.xlsx` are accepted.
- The service does not persist data; it processes uploads per request and saves only the annotated file.


