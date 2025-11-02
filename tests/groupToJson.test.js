const { buildInvoicesFromGroups } = require('../src/services/groupToJson');

describe('buildInvoicesFromGroups', () => {
  test('groups multiple rows into one invoice JSON', () => {
    const groups = new Map();
    const rows = [
      { invoiceNumber: 'INV-10', date: '05/04/2024', customerName: 'ACME', itemDescription: 'A', itemQuantity: '2', itemPrice: '10', __rowIndex: 2 },
      { invoiceNumber: 'INV-10', date: '05/04/2024', customerName: 'ACME', itemDescription: 'B', itemQuantity: '3', itemPrice: '5', __rowIndex: 3 },
    ];
    groups.set('INV-10', rows.map((r, idx) => ({ row: r, idx })));
    const errorsByRowIndex = new Map();
    const invoices = buildInvoicesFromGroups(groups, errorsByRowIndex);
    expect(invoices).toHaveLength(1);
    const inv = invoices[0];
    expect(inv.invoiceNumber).toBe('INV-10');
    expect(inv.lineItems).toHaveLength(2);
    expect(inv.totalAmount).toBeCloseTo(2 * 10 + 3 * 5, 2);
    expect(inv.date).toMatch(/T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });
});


