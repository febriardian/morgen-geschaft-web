import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { generateInvoicePdf } from "../src/services/email/invoicePdf.js";

const logoVariables = ["INVOICE_LOGO_PATH", "INVOICE_LOGO_URL"];
const previousLogo = new Map(logoVariables.map((name) => [name, process.env[name]]));

before(() => {
  for (const name of logoVariables) process.env[name] = "";
});

after(() => {
  for (const [name, value] of previousLogo) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

const item = {
  id: "product-test",
  name: "Produk uji",
  nameEn: "Test product",
  qty: 2,
  price: 28000,
};

function order(locale, items = [item]) {
  const subtotal = items.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
  return {
    locale,
    status: "paid",
    customerName: "Pelanggan Uji",
    customerEmail: "shopper@example.test",
    customerPhone: "081234567890",
    address: "Jalan Contoh Nomor 10",
    createdAt: "2027-01-01T08:00:00.000Z",
    items,
    subtotal,
    discount: 0,
    shippingFee: 10000,
    amount: subtotal + 10000,
  };
}

function pageCount(pdf) {
  assert.ok(Buffer.isBuffer(pdf));
  const text = pdf.toString("latin1");
  assert.match(text, /^%PDF-/);
  assert.match(text, /%%EOF\s*$/);
  return [...text.matchAll(/\/Type\s*\/Page\b/g)].length;
}

for (const locale of ["id", "en"]) {
  test(`renders a complete single-page invoice in ${locale} without extra blank pages`, async () => {
    const pdf = await generateInvoicePdf(order(locale), "MG-INVOICE-TEST");
    assert.equal(pageCount(pdf), 1);
  });
}

test("renders an invoice across multiple pages when the item list is long", async () => {
  const items = Array.from({ length: 60 }, (_, index) => ({
    ...item,
    id: `product-${index}`,
    name: `Produk uji ${index} dengan keterangan produk yang panjang`,
  }));
  const pdf = await generateInvoicePdf(order("id", items), "MG-INVOICE-LONG");
  assert.ok(pageCount(pdf) > 1);
});
