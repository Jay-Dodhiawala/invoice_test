const { ddmmyyyyToISO, parseNumberLoose } = require('../utils/format');

function buildInvoicesFromGroups(groups, errorsByRowIndex) {
  const invoices = [];

  groups.forEach((entries, invoiceNumber) => {
    // Skip artificial missing key groups
    if (invoiceNumber.startsWith('__MISSING__#')) return;

    const hasErrors = entries.some((e) => (errorsByRowIndex.get(e.idx) || []).length > 0);
    if (hasErrors) return; // do not convert invalid groups

    const first = entries[0].row;
    const dateISO = ddmmyyyyToISO(first.date);
    const customerName = first.customerName;

    const lineItems = entries.map((e) => {
      const qty = parseNumberLoose(e.row.itemQuantity);
      const price = parseNumberLoose(e.row.itemPrice);
      const total = qty * price;
      return {
        description: e.row.itemDescription,
        quantity: qty,
        price: price,
        total: Number(total.toFixed(2)),
      };
    });

    const totalAmount = Number(
      lineItems.reduce((acc, li) => acc + li.total, 0).toFixed(2)
    );

    invoices.push({
      invoiceNumber,
      date: dateISO,
      customerName,
      totalAmount,
      lineItems,
      source: { rowIndexes: entries.map((e) => e.row.__rowIndex) },
    });
  });

  return invoices;
}

module.exports = {
  buildInvoicesFromGroups,
};


