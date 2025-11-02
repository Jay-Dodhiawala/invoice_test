const { validateRows } = require('../src/services/validate');

describe('validateRows', () => {
  test('flags required fields', () => {
    const rows = [
      { invoiceNumber: '', date: '', customerName: '', itemDescription: '', itemQuantity: '', itemPrice: '', itemTotal: '', totalAmount: '', __rowIndex: 2 },
    ];
    const { annotatedRows } = validateRows(rows);
    expect(annotatedRows[0].Errors).toMatch(/Invoice Number is required/);
    expect(annotatedRows[0].Errors).toMatch(/Date is required/);
    expect(annotatedRows[0].Errors).toMatch(/Customer Name is required/);
  });

  test('validates DD/MM/YYYY date', () => {
    const rows = [
      { invoiceNumber: 'INV-1', date: '31/02/2024', customerName: 'ACME', itemDescription: 'A', itemQuantity: '1', itemPrice: '10', itemTotal: '', totalAmount: '', __rowIndex: 2 },
    ];
    const { annotatedRows } = validateRows(rows);
    expect(annotatedRows[0].Errors).toMatch(/Date must be DD\/MM\/YYYY and valid/);
  });

  test('validates numeric fields and line total', () => {
    const rows = [
      { invoiceNumber: 'INV-2', date: '01/03/2024', customerName: 'ACME', itemDescription: 'A', itemQuantity: '-1', itemPrice: '-5', itemTotal: '100', totalAmount: '', __rowIndex: 2 },
    ];
    const { annotatedRows } = validateRows(rows);
    expect(annotatedRows[0].Errors).toMatch(/Item Quantity must be a positive number/);
    expect(annotatedRows[0].Errors).toMatch(/Item Price must be a non-negative number/);
    expect(annotatedRows[0].Errors).toMatch(/Item Total mismatch/);
  });

  test('group-level inconsistencies and total mismatch', () => {
    const rows = [
      { invoiceNumber: 'INV-3', date: '01/03/2024', customerName: 'A', itemDescription: 'x', itemQuantity: '1', itemPrice: '10', itemTotal: '', totalAmount: '30', __rowIndex: 2 },
      { invoiceNumber: 'INV-3', date: '02/03/2024', customerName: 'A', itemDescription: 'y', itemQuantity: '1', itemPrice: '10', itemTotal: '', totalAmount: '60', __rowIndex: 3 },
    ];
    const { annotatedRows } = validateRows(rows);
    // inconsistent date and conflicting totals
    expect(annotatedRows[0].Errors).toMatch(/Inconsistent Date/);
    expect(annotatedRows[1].Errors).toMatch(/Conflicting Total Amount/);
  });
});


