import {
  COLORS,
  STATUS_META,
  INVOICE_COPY,
  number,
  formatIDR,
  formatDate,
  cleanText,
} from "./invoiceSupport.js";
import { log } from "../logger.js";

export function roundedBox(doc, x, y, width, height, options = {}) {
  const radius = options.radius ?? 10;
  doc.save();
  doc.roundedRect(x, y, width, height, radius);
  if (options.fill) doc.fillAndStroke(options.fill, options.stroke || options.fill);
  else doc.stroke(options.stroke || COLORS.line);
  doc.restore();
}

export function label(doc, text, x, y, options = {}) {
  doc
    .font("Helvetica-Bold")
    .fontSize(options.size || 7)
    .fillColor(options.color || COLORS.sage)
    .text(String(text || "").toUpperCase(), x, y, {
      width: options.width,
      characterSpacing: options.characterSpacing ?? 1.25,
      align: options.align || "left",
    });
}

export function drawBrandMark(doc, logoBuffer, x, y) {
  if (logoBuffer) {
    try {
      doc.image(logoBuffer, x, y, { fit: [42, 42], align: "center", valign: "center" });
      return;
    } catch (error) {
      log("warn", "invoice", "Logo invoice tidak dapat dirender", { error: error.message });
    }
  }

  doc.save();
  doc.roundedRect(x, y, 42, 42, 10).fill(COLORS.green);
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.white)
    .text("MG", x, y + 13, { width: 42, align: "center" });
  doc.restore();
}

export function drawPageHeader(doc, order, orderId, logoBuffer, compact = false, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const pageWidth = doc.page.width;
  const margin = 42;
  const width = pageWidth - margin * 2;
  const y = compact ? 28 : 34;
  const height = compact ? 62 : 104;

  roundedBox(doc, margin, y, width, height, {
    fill: "#FFFDF8",
    stroke: COLORS.line,
    radius: compact ? 10 : 14,
  });
  doc.rect(margin, y + height - 3, width, 3).fill(COLORS.orange);

  drawBrandMark(doc, logoBuffer, margin + 16, y + (compact ? 10 : 24));

  const brandX = margin + 70;
  label(doc, copy.official, brandX, y + (compact ? 10 : 21));
  doc
    .font("Times-Bold")
    .fontSize(compact ? 18 : 25)
    .fillColor(COLORS.ink)
    .text("Morgen Geschäft", brandX, y + (compact ? 24 : 38), { width: 240 });

  if (!compact) {
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(COLORS.muted)
      .text(copy.tagline, brandX, y + 70, { width: 260 });
  }

  const metaWidth = 190;
  const metaX = margin + width - metaWidth - 16;
  label(doc, copy.invoiceNo, metaX, y + (compact ? 10 : 21), {
    width: metaWidth,
    align: "right",
  });
  doc
    .font("Helvetica-Bold")
    .fontSize(compact ? 9.5 : 10.5)
    .fillColor(COLORS.ink)
    .text(cleanText(orderId), metaX, y + (compact ? 25 : 39), {
      width: metaWidth,
      align: "right",
    });
  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(COLORS.muted)
    .text(formatDate(order.paidAt || order.createdAt, locale), metaX, y + (compact ? 39 : 58), {
      width: metaWidth,
      align: "right",
    });

  return y + height + (compact ? 14 : 20);
}

export function drawCustomerCards(doc, order, y, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const margin = 42;
  const totalWidth = doc.page.width - margin * 2;
  const gap = 12;
  const leftWidth = 326;
  const rightWidth = totalWidth - leftWidth - gap;
  const height = 118;

  roundedBox(doc, margin, y, leftWidth, height, { fill: COLORS.soft, stroke: COLORS.line });
  roundedBox(doc, margin + leftWidth + gap, y, rightWidth, height, {
    fill: COLORS.soft,
    stroke: COLORS.line,
  });

  label(doc, copy.billedTo, margin + 15, y + 15);
  doc
    .font("Helvetica-Bold")
    .fontSize(11.5)
    .fillColor(COLORS.ink)
    .text(cleanText(order.customerName, copy.customer), margin + 15, y + 32, {
      width: leftWidth - 30,
    });

  const contactLines = [
    cleanText(order.customerPhone),
    cleanText(order.customerEmail),
    cleanText(order.address),
  ];
  doc
    .font("Helvetica")
    .fontSize(8.2)
    .fillColor(COLORS.muted)
    .text(contactLines.join("\n"), margin + 15, y + 52, {
      width: leftWidth - 30,
      height: 55,
      lineGap: 2.5,
    });

  const rightX = margin + leftWidth + gap;
  label(doc, copy.orderStatus, rightX + 15, y + 15);
  const status = STATUS_META[locale][order.status] || {
    label: cleanText(order.status),
    color: COLORS.muted,
  };
  const pillTextWidth = Math.min(130, Math.max(76, doc.widthOfString(status.label) + 28));
  doc.save();
  doc.roundedRect(rightX + 15, y + 34, pillTextWidth, 24, 12).fill(status.color);
  doc.circle(rightX + 25, y + 46, 2.8).fill(COLORS.white);
  doc
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .fillColor(COLORS.white)
    .text(status.label, rightX + 33, y + 41, { width: pillTextWidth - 23 });
  doc.restore();

  const paymentLabel = cleanText(
    order.paymentMethod || order.paymentType || order.channel,
    copy.unavailable
  );
  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(COLORS.muted)
    .text(copy.payment, rightX + 15, y + 72, { width: rightWidth - 30 });
  doc
    .font("Helvetica-Bold")
    .fontSize(8.6)
    .fillColor(COLORS.ink)
    .text(paymentLabel, rightX + 15, y + 86, { width: rightWidth - 30 });

  return y + height + 18;
}

export function drawTableHeader(doc, y, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const x = 42;
  const widths = [30, 221, 44, 92, 124];
  const totalWidth = widths.reduce((sum, width) => sum + width, 0);
  const height = 30;

  doc.save();
  doc.roundedRect(x, y, totalWidth, height, 8).fill(COLORS.green);
  const headers = copy.headers;
  let cursor = x;
  headers.forEach((header, index) => {
    doc
      .font("Helvetica-Bold")
      .fontSize(7)
      .fillColor(COLORS.white)
      .text(header.toUpperCase(), cursor + 8, y + 11, {
        width: widths[index] - 16,
        align: index >= 2 ? (index === 2 ? "center" : "right") : "left",
        characterSpacing: 0.55,
      });
    cursor += widths[index];
  });
  doc.restore();
  return { y: y + height, widths, x, totalWidth };
}

export function drawItemRow(doc, item, index, y, table, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const productName = cleanText(
    locale === "en" ? item.nameEn || item.name : item.name,
    copy.product
  );
  const idText = String(item.id || "").trim();
  const nameHeight = doc.heightOfString(productName, {
    width: table.widths[1] - 18,
    lineGap: 1,
  });
  const rowHeight = Math.max(38, nameHeight + (idText ? 18 : 11));
  const fill = index % 2 === 0 ? COLORS.white : "#FCFAF5";

  doc.rect(table.x, y, table.totalWidth, rowHeight).fillAndStroke(fill, COLORS.line);

  let cursor = table.x;
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor("#A39E8E")
    .text(String(index + 1), cursor, y + 14, { width: table.widths[0], align: "center" });
  cursor += table.widths[0];

  doc
    .font("Helvetica-Bold")
    .fontSize(8.2)
    .fillColor(COLORS.ink)
    .text(productName, cursor + 9, y + 9, { width: table.widths[1] - 18, lineGap: 1 });
  if (idText) {
    const firstLineHeight = doc.heightOfString(productName, {
      width: table.widths[1] - 18,
      lineGap: 1,
    });
    doc
      .font("Helvetica")
      .fontSize(6.7)
      .fillColor("#A39E8E")
      .text(idText, cursor + 9, y + 9 + firstLineHeight + 3, { width: table.widths[1] - 18 });
  }
  cursor += table.widths[1];

  const qty = number(item.qty);
  const unitPrice = number(item.price);
  doc
    .font("Helvetica")
    .fontSize(8.2)
    .fillColor(COLORS.ink)
    .text(String(qty), cursor, y + 14, { width: table.widths[2], align: "center" });
  cursor += table.widths[2];

  doc.text(formatIDR(unitPrice), cursor + 6, y + 14, {
    width: table.widths[3] - 12,
    align: "right",
  });
  cursor += table.widths[3];

  doc
    .font("Helvetica-Bold")
    .fillColor(COLORS.green)
    .text(formatIDR(unitPrice * qty), cursor + 6, y + 14, {
      width: table.widths[4] - 12,
      align: "right",
    });

  return y + rowHeight;
}

export function drawShippingAndSummary(doc, order, y, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const margin = 42;
  const totalWidth = doc.page.width - margin * 2;
  const gap = 14;
  const leftWidth = 281;
  const rightWidth = totalWidth - leftWidth - gap;
  const height = 164;

  roundedBox(doc, margin, y, leftWidth, height, { fill: "#FCFAF5", stroke: COLORS.line });
  roundedBox(doc, margin + leftWidth + gap, y, rightWidth, height, {
    fill: "#FFFDF8",
    stroke: COLORS.line,
  });

  label(doc, copy.paymentShipping, margin + 15, y + 15);
  const payment = cleanText(
    order.paymentMethod || order.paymentType || order.channel,
    copy.unavailable
  );
  const courier =
    `${cleanText(order.shippingCourier)} ${String(order.shippingService || "").trim()}`.trim();
  const rows = [
    [copy.method, payment],
    [copy.courier, courier || "-"],
    [copy.tracking, cleanText(order.trackingNumber, copy.unavailable)],
  ];
  if (order.couponCode) rows.push([copy.coupon, cleanText(order.couponCode)]);

  let rowY = y + 38;
  rows.forEach(([key, value]) => {
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(key, margin + 15, rowY, { width: 72 });
    doc
      .font("Helvetica-Bold")
      .fontSize(7.8)
      .fillColor(COLORS.ink)
      .text(value, margin + 92, rowY, {
        width: leftWidth - 107,
        height: 26,
      });
    rowY += 27;
  });

  const items = Array.isArray(order.items) ? order.items : [];
  const subtotal = items.reduce((sum, item) => sum + number(item.price) * number(item.qty), 0);
  const discount = number(order.discount);
  const shippingFee = number(order.shippingFee);
  const total = number(order.amount) || Math.max(0, subtotal - discount + shippingFee);
  const summaryX = margin + leftWidth + gap;
  const summaryWidth = rightWidth;

  const summaryRows = [
    [copy.subtotal, formatIDR(subtotal), COLORS.ink],
    [
      copy.discount,
      discount > 0 ? `-${formatIDR(discount)}` : formatIDR(0),
      discount > 0 ? COLORS.danger : COLORS.ink,
    ],
    [copy.shipping, formatIDR(shippingFee), COLORS.ink],
  ];
  let summaryY = y + 20;
  summaryRows.forEach(([key, value, valueColor]) => {
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(COLORS.muted)
      .text(key, summaryX + 15, summaryY, { width: 90 });
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(valueColor)
      .text(value, summaryX + 105, summaryY, {
        width: summaryWidth - 120,
        align: "right",
      });
    summaryY += 26;
  });

  doc
    .moveTo(summaryX + 15, y + 100)
    .lineTo(summaryX + summaryWidth - 15, y + 100)
    .lineWidth(1.6)
    .strokeColor(COLORS.ink)
    .stroke();
  doc
    .font("Helvetica-Bold")
    .fontSize(10.5)
    .fillColor(COLORS.ink)
    .text(copy.total, summaryX + 15, y + 117, { width: 70 });
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.green)
    .text(formatIDR(total), summaryX + 88, y + 114, {
      width: summaryWidth - 103,
      align: "right",
    });

  return y + height;
}

export function drawFooter(doc, y, locale = "id") {
  const copy = INVOICE_COPY[locale];
  const margin = 42;
  const width = doc.page.width - margin * 2;
  doc
    .moveTo(margin, y)
    .lineTo(margin + width, y)
    .lineWidth(0.8)
    .strokeColor(COLORS.line)
    .stroke();
  doc
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .fillColor(COLORS.ink)
    .text(copy.thanks, margin, y + 14, { width: 260 });
  doc
    .font("Helvetica")
    .fontSize(7.2)
    .fillColor("#8B8577")
    .text(copy.keep, margin, y + 27, {
      width: 330,
      lineGap: 2,
    });
  doc
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .fillColor(COLORS.ink)
    .text("Morgen Geschäft", margin + width - 150, y + 14, { width: 150, align: "right" });
  doc
    .font("Helvetica")
    .fontSize(6.8)
    .fillColor("#8B8577")
    .text(copy.automatic, margin + width - 190, y + 28, { width: 190, align: "right" });
}
