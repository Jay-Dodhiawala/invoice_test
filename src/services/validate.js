const { isValidDDMMYYYY, parseNumberLoose, nearlyEqual } = require('../utils/format');

function validateRows(rows) {
  const errorsByRowIndex = new Map();

  function addError(idx, message) {
    const list = errorsByRowIndex.get(idx) || [];
    list.push(message);
    errorsByRowIndex.set(idx, list);
  }

  // Row-level validations
  rows.forEach((r, i) => {
    const missing = [];
    if (!r.invoiceNumber) missing.push('Invoice Number is required');
    if (!r.date) missing.push('Date is required');
    if (!r.customerName) missing.push('Customer Name is required');
    if (!r.itemDescription) missing.push('Item Description is required');
    if (!r.itemQuantity) missing.push('Item Quantity is required');
    if (!r.itemPrice) missing.push('Item Price is required');
    if (missing.length) addError(i, missing.join('; '));

    if (r.date && !isValidDDMMYYYY(r.date)) {
      addError(i, 'Date must be DD/MM/YYYY and valid');
    }

    // Numeric fields
    const qty = parseNumberLoose(r.itemQuantity);
    const price = parseNumberLoose(r.itemPrice);
    if (r.itemQuantity && !(Number.isFinite(qty) && qty > 0)) {
      addError(i, 'Item Quantity must be a positive number');
    }
    if (r.itemPrice && !(Number.isFinite(price) && price >= 0)) {
      addError(i, 'Item Price must be a non-negative number');
    }

    // Optional itemTotal check
    const lineTotal = Number.isFinite(qty) && Number.isFinite(price) ? qty * price : NaN;
    if (r.itemTotal) {
      const itemTotalParsed = parseNumberLoose(r.itemTotal);
      if (!Number.isFinite(itemTotalParsed)) {
        addError(i, 'Item Total must be a valid number');
      } else if (Number.isFinite(lineTotal) && !nearlyEqual(itemTotalParsed, lineTotal)) {
        addError(i, 'Item Total mismatch (quantity x price)');
      }
    }

    if (r.totalAmount) {
      const totalAmountParsed = parseNumberLoose(r.totalAmount);
      if (!Number.isFinite(totalAmountParsed)) {
        addError(i, 'Total Amount must be a valid number');
      }
    }
  });

  // Group-level validations
  const groups = new Map();
  rows.forEach((r, i) => {
    const key = r.invoiceNumber || `__MISSING__#${i}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ row: r, idx: i });
  });

  groups.forEach((entries, inv) => {
    // Skip groups with missing invoice number already flagged
    const headerValues = entries.map((e) => ({ date: e.row.date, customerName: e.row.customerName }));
    const dateSet = new Set(headerValues.map((v) => v.date));
    const customerSet = new Set(headerValues.map((v) => v.customerName));
    if (dateSet.size > 1) {
      entries.forEach((e) => addError(e.idx, 'Inconsistent Date within invoice group'));
    }
    if (customerSet.size > 1) {
      entries.forEach((e) => addError(e.idx, 'Inconsistent Customer Name within invoice group'));
    }

    // Sum line totals
    let sum = 0;
    entries.forEach((e) => {
      const qty = parseNumberLoose(e.row.itemQuantity);
      const price = parseNumberLoose(e.row.itemPrice);
      if (Number.isFinite(qty) && Number.isFinite(price)) sum += qty * price;
    });

    // If any Total Amount provided, validate against sum
    const providedTotals = entries
      .map((e) => parseNumberLoose(e.row.totalAmount))
      .filter((v) => Number.isFinite(v));
    if (providedTotals.length > 0) {
      const uniqueTotals = Array.from(new Set(providedTotals.map((v) => v.toFixed(2)))).map((s) => Number(s));
      if (uniqueTotals.length > 1) {
        entries.forEach((e) => addError(e.idx, 'Conflicting Total Amount values across rows'));
      } else {
        const provided = uniqueTotals[0];
        if (!nearlyEqual(sum, provided)) {
          entries.forEach((e) => addError(e.idx, 'Total Amount does not match sum of line items'));
        }
      }
    }
  });

  // Prepare annotated rows with Errors column string
  const annotatedRows = rows.map((r, i) => ({
    ...r,
    Errors: (errorsByRowIndex.get(i) || []).join('; '),
  }));

  return { annotatedRows, groups, errorsByRowIndex };
}

module.exports = {
  validateRows,
};


