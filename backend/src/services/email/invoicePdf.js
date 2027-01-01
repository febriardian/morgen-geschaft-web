import {
  drawPageHeader,
  drawCustomerCards,
  drawTableHeader,
  drawItemRow,
  drawShippingAndSummary,
  drawFooter,
} from "./invoiceLayout.js";
import { COLORS, INVOICE_COPY, cleanText, loadLogoBuffer } from "./invoiceSupport.js";
import PDFDocument from "pdfkit";

export async function generateInvoicePdf(orderInput, orderIdInput) {
  const orderId = cleanText(orderIdInput || orderInput?.id || orderInput?.orderId);
  const order = { ...(orderInput || {}), id: orderId };
  const locale = order.locale === "en" ? "en" : "id";
  const copy = INVOICE_COPY[locale];
  const logoBuffer = await loadLogoBuffer();

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 34, right: 42, bottom: 42, left: 42 },
    bufferPages: true,
    info: {
      Title: `Invoice ${orderId}`,
      Author: "Morgen Geschäft",
      Subject: copy.subject,
      Creator: "Morgen Geschäft Backend",
    },
  });

  const chunks = [];
  const result = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  let y = drawPageHeader(doc, order, orderId, logoBuffer, false, locale);
  y = drawCustomerCards(doc, order, y, locale);
  let table = drawTableHeader(doc, y, locale);
  y = table.y;

  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) {
    doc.rect(table.x, y, table.totalWidth, 42).fillAndStroke(COLORS.white, COLORS.line);
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(copy.empty, table.x, y + 16, {
        width: table.totalWidth,
        align: "center",
      });
    y += 42;
  } else {
    items.forEach((item, index) => {
      const estimatedHeight = Math.max(
        38,
        doc.heightOfString(
          cleanText(locale === "en" ? item.nameEn || item.name : item.name, copy.product),
          { width: table.widths[1] - 18, lineGap: 1 }
        ) + (item.id ? 18 : 11)
      );
      if (y + estimatedHeight > doc.page.height - 230) {
        doc.addPage();
        y = drawPageHeader(doc, order, orderId, logoBuffer, true, locale);
        table = drawTableHeader(doc, y, locale);
        y = table.y;
      }
      y = drawItemRow(doc, item, index, y, table, locale);
    });
  }

  y += 20;
  if (y + 235 > doc.page.height - 42) {
    doc.addPage();
    y = drawPageHeader(doc, order, orderId, logoBuffer, true, locale);
  }
  y = drawShippingAndSummary(doc, order, y, locale);
  drawFooter(doc, y + 24, locale);

  // Nomor halaman sengaja tidak ditambahkan agar PDFKit tidak membuat halaman kosong ekstra.

  doc.end();
  return result;
}
