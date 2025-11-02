async function mockCreateInvoice(invoice) {
  // Simulate IO latency
  await new Promise((r) => setTimeout(r, 50));
  console.log(`[create] invoice ${invoice.invoiceNumber} total=${invoice.totalAmount} items=${invoice.lineItems.length}`);
  return { ok: true };
}

async function createInvoicesSequentially(invoices) {
  const results = [];
  for (const inv of invoices) {
    try {
      const res = await mockCreateInvoice(inv);
      results.push({ invoiceNumber: inv.invoiceNumber, success: true });
    } catch (err) {
      console.error(`[create:error] invoice ${inv.invoiceNumber}`, err);
      results.push({ invoiceNumber: inv.invoiceNumber, success: false, error: String(err.message || err) });
    }
  }
  const success = results.filter((r) => r.success).length;
  const failed = results.length - success;
  return { results, success, failed };
}

module.exports = {
  createInvoicesSequentially,
};


