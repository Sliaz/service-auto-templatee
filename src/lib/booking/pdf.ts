import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";
import { getSiteBaseUrl } from "@/lib/seo/json-ld";
import { formatPhoneDisplay } from "@/lib/validation/phone";
import type { SiteSettings } from "@/types/content";
import type { BookingRecord } from "./types";

const PAGE_WIDTH = 595.28; // A4 portrait width (pt)
const PAGE_HEIGHT = 841.89; // A4 portrait height (pt)
const MARGIN_X = 44;

const FONTS_DIR = path.join(process.cwd(), "src/lib/booking/fonts");

let cachedFontsPromise: Promise<{
  regular: Uint8Array;
  bold: Uint8Array;
  monoBold: Uint8Array;
}> | null = null;

function loadFonts() {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all([
      fs.readFile(path.join(FONTS_DIR, "Onest-Regular.ttf")),
      fs.readFile(path.join(FONTS_DIR, "Onest-Bold.ttf")),
      fs.readFile(path.join(FONTS_DIR, "JetBrainsMono-Bold.ttf")),
    ]).then(([regular, bold, monoBold]) => ({
      regular: new Uint8Array(regular),
      bold: new Uint8Array(bold),
      monoBold: new Uint8Array(monoBold),
    }));
  }
  return cachedFontsPromise;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "").trim();
  const value = Number.parseInt(clean, 16);
  const r = ((value >> 16) & 255) / 255;
  const g = ((value >> 8) & 255) / 255;
  const b = (value & 255) / 255;
  return rgb(r, g, b);
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) {
          return lines;
        }
      }
      current = word;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

function formatDateRomanian(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}

export interface BuildBookingPdfParams {
  booking: BookingRecord;
  settings: SiteSettings;
  verifyBaseUrl?: string;
}

/**
 * Generates a single-page A4 confirmation PDF styled with the business's
 * Sanity theme tokens and an embedded QR code pointing strictly to
 * `/rezervare/[verificationToken]` (never `/studio` or `/admin`).
 */
export async function buildBookingConfirmationPdf({
  booking,
  settings,
  verifyBaseUrl,
}: BuildBookingPdfParams): Promise<Uint8Array> {
  const { theme } = settings;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  pdfDoc.setTitle(`Confirmare programare ${booking.code} — ${settings.businessName}`);
  pdfDoc.setAuthor(settings.businessName);
  pdfDoc.setSubject("Confirmare programare service auto");

  const fontBytes = await loadFonts();
  const fontRegular = await pdfDoc.embedFont(fontBytes.regular, {
    subset: true,
    features: { kern: false },
  });
  const fontBold = await pdfDoc.embedFont(fontBytes.bold, {
    subset: true,
    features: { kern: false },
  });
  const fontMono = await pdfDoc.embedFont(fontBytes.monoBold, {
    subset: true,
  });

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  const colorCanvas = hexToRgb(theme.canvas);
  const colorSurface = hexToRgb(theme.surface);
  const colorInk = hexToRgb(theme.ink);
  const colorInkMuted = hexToRgb(theme.inkMuted);
  const colorLine = hexToRgb(theme.line);
  const colorBrand = hexToRgb(theme.brand);
  const colorBrandFg = hexToRgb(theme.brandForeground);
  const colorInverse = hexToRgb(theme.inverse);
  const colorInverseInk = hexToRgb(theme.inverseInk);

  const fullAddress = [
    settings.address.street,
    settings.address.area,
    [settings.address.postalCode, settings.address.city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  const phoneDisplay = formatPhoneDisplay(settings.phone);

  const baseUrl = (verifyBaseUrl || getSiteBaseUrl()).replace(/\/+$/, "");
  const verificationUrl = booking.verificationToken
    ? `${baseUrl}/rezervare/${booking.verificationToken}`
    : baseUrl;

  const qrPngBuffer = await QRCode.toBuffer(verificationUrl, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 360,
    color: {
      dark: theme.ink,
      light: "#FFFFFF",
    },
  });
  const qrImage = await pdfDoc.embedPng(qrPngBuffer);

  // Full-page warm canvas background
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    color: colorCanvas,
  });

  // Top dark header band
  const headerHeight = 114;
  const headerY = PAGE_HEIGHT - headerHeight;
  page.drawRectangle({
    x: 0,
    y: headerY,
    width: PAGE_WIDTH,
    height: headerHeight,
    color: colorInverse,
  });

  // Brand accent stripe below header
  page.drawRectangle({
    x: 0,
    y: headerY - 4,
    width: PAGE_WIDTH,
    height: 4,
    color: colorBrand,
  });

  // Brand signal dot + business name
  page.drawCircle({
    x: MARGIN_X + 6,
    y: PAGE_HEIGHT - 51,
    size: 5.5,
    color: colorBrand,
  });

  page.drawText(settings.businessName.toUpperCase(), {
    x: MARGIN_X + 20,
    y: PAGE_HEIGHT - 59,
    size: 22,
    font: fontBold,
    color: colorInverseInk,
  });

  if (settings.tagline) {
    page.drawText(settings.tagline, {
      x: MARGIN_X + 20,
      y: PAGE_HEIGHT - 78,
      size: 10.5,
      font: fontRegular,
      color: colorInverseInk,
      opacity: 0.72,
    });
  }

  // Right side of header: confirmation tag + booking code
  const docLabel = "CONFIRMARE PROGRAMARE";
  const docLabelWidth = fontMono.widthOfTextAtSize(docLabel, 8.5);
  page.drawText(docLabel, {
    x: PAGE_WIDTH - MARGIN_X - docLabelWidth,
    y: PAGE_HEIGHT - 46,
    size: 8.5,
    font: fontMono,
    color: colorInverseInk,
    opacity: 0.65,
  });

  const codePillWidth = Math.max(118, fontMono.widthOfTextAtSize(booking.code, 14) + 28);
  const codePillX = PAGE_WIDTH - MARGIN_X - codePillWidth;
  const codePillY = PAGE_HEIGHT - 84;
  page.drawRectangle({
    x: codePillX,
    y: codePillY,
    width: codePillWidth,
    height: 28,
    color: colorBrand,
  });

  const codeWidth = fontMono.widthOfTextAtSize(booking.code, 14);
  page.drawText(booking.code, {
    x: codePillX + (codePillWidth - codeWidth) / 2,
    y: codePillY + 8.5,
    size: 14,
    font: fontMono,
    color: colorBrandFg,
  });

  // Main heading below header
  const introY = headerY - 44;
  const mainTitle =
    booking.kind === "slot"
      ? "Programarea ta este înregistrată"
      : "Cererea ta de ofertă este înregistrată";

  page.drawText(mainTitle, {
    x: MARGIN_X,
    y: introY,
    size: 20,
    font: fontBold,
    color: colorInk,
  });

  const subtitle =
    booking.kind === "slot"
      ? "Prezintă acest document (pe telefon sau tipărit) la sosirea în atelier pentru verificare rapidă."
      : "Te contactăm telefonic în timpul programului de lucru cu estimarea și un interval disponibil.";

  const subtitleLines = wrapText(subtitle, fontRegular, 10.5, PAGE_WIDTH - MARGIN_X * 2, 2);
  subtitleLines.forEach((line, idx) => {
    page.drawText(line, {
      x: MARGIN_X,
      y: introY - 20 - idx * 15,
      size: 10.5,
      font: fontRegular,
      color: colorInkMuted,
    });
  });

  // Main Ticket Card (strictly 1 card, clean 2-column internal split)
  const cardWidth = PAGE_WIDTH - MARGIN_X * 2;
  const cardHeight = 326;
  const cardTopY = introY - 62;
  const cardY = cardTopY - cardHeight;

  page.drawRectangle({
    x: MARGIN_X,
    y: cardY,
    width: cardWidth,
    height: cardHeight,
    color: colorSurface,
    borderColor: colorLine,
    borderWidth: 1,
  });

  // Right QR panel subtle surface separation
  const qrColWidth = 196;
  const qrColX = MARGIN_X + cardWidth - qrColWidth;
  page.drawRectangle({
    x: qrColX,
    y: cardY + 1,
    width: qrColWidth - 1,
    height: cardHeight - 2,
    color: colorCanvas,
    opacity: 0.45,
  });

  page.drawLine({
    start: { x: qrColX, y: cardY },
    end: { x: qrColX, y: cardTopY },
    thickness: 1,
    color: colorLine,
  });

  // Left column: structured booking details
  const leftX = MARGIN_X + 24;
  const leftMaxWidth = qrColX - leftX - 20;
  let cursorY = cardTopY - 30;

  const drawDetailRow = (
    label: string,
    value: string,
    options?: { mono?: boolean; size?: number; isLast?: boolean },
  ) => {
    const valueFont = options?.mono ? fontMono : fontBold;
    const valueSize = options?.size ?? 12.5;

    page.drawText(label.toUpperCase(), {
      x: leftX,
      y: cursorY,
      size: 8,
      font: fontMono,
      color: colorInkMuted,
    });

    const lines = wrapText(value, valueFont, valueSize, leftMaxWidth, 2);
    lines.forEach((line, idx) => {
      page.drawText(line, {
        x: leftX,
        y: cursorY - 17 - idx * (valueSize + 4),
        size: valueSize,
        font: valueFont,
        color: colorInk,
      });
    });

    const rowHeight = 30 + (lines.length - 1) * (valueSize + 4);
    cursorY -= rowHeight;

    if (!options?.isLast) {
      page.drawLine({
        start: { x: leftX, y: cursorY + 4 },
        end: { x: qrColX - 20, y: cursorY + 4 },
        thickness: 0.75,
        color: colorLine,
      });
      cursorY -= 16;
    }
  };

  drawDetailRow("Serviciu", booking.serviceTitle, { size: 13 });

  const scheduleText =
    booking.kind === "slot" && booking.date && booking.startTime
      ? `${formatDateRomanian(booking.date)} · ${booking.startTime} (~${booking.durationMinutes} min)`
      : "Stabilit telefonic după confirmare";
  drawDetailRow("Data și ora", scheduleText, {
    mono: booking.kind === "slot",
    size: 12,
  });

  drawDetailRow("Număr înmatriculare", booking.plate, { mono: true, size: 15 });
  drawDetailRow("Cod programare", booking.code, { mono: true, size: 13 });
  drawDetailRow("Client", booking.customerName, { size: 12, isLast: true });

  // Right column: QR Check-in box
  const qrSize = 144;
  const qrX = qrColX + (qrColWidth - qrSize) / 2;
  const qrY = cardTopY - 46 - qrSize;

  page.drawRectangle({
    x: qrX - 8,
    y: qrY - 8,
    width: qrSize + 16,
    height: qrSize + 16,
    color: colorSurface,
    borderColor: colorLine,
    borderWidth: 1,
  });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  const qrTitle = "SCANEAZĂ LA RECEPȚIE";
  const qrTitleW = fontMono.widthOfTextAtSize(qrTitle, 8.5);
  page.drawText(qrTitle, {
    x: qrColX + (qrColWidth - qrTitleW) / 2,
    y: qrY - 28,
    size: 8.5,
    font: fontMono,
    color: colorInk,
  });

  const qrHelpLines = wrapText(
    "Mecanicul scanează codul QR pentru verificarea instantă a programării.",
    fontRegular,
    9,
    qrColWidth - 28,
    3,
  );
  qrHelpLines.forEach((line, idx) => {
    const lineW = fontRegular.widthOfTextAtSize(line, 9);
    page.drawText(line, {
      x: qrColX + (qrColWidth - lineW) / 2,
      y: qrY - 46 - idx * 13,
      size: 9,
      font: fontRegular,
      color: colorInkMuted,
    });
  });

  // Lower 2-column practical section (Location + Useful Info)
  const lowerTopY = cardY - 34;
  const colGap = 28;
  const halfWidth = (cardWidth - colGap) / 2;
  const col2X = MARGIN_X + halfWidth + colGap;

  // Left: Atelier details
  page.drawText("DATE ATELIER", {
    x: MARGIN_X,
    y: lowerTopY,
    size: 8.5,
    font: fontMono,
    color: colorInkMuted,
  });

  let atelierY = lowerTopY - 20;
  const addressLines = wrapText(fullAddress, fontBold, 11, halfWidth, 3);
  addressLines.forEach((line) => {
    page.drawText(line, {
      x: MARGIN_X,
      y: atelierY,
      size: 11,
      font: fontBold,
      color: colorInk,
    });
    atelierY -= 16;
  });

  atelierY -= 6;
  page.drawText(`Telefon: ${phoneDisplay}`, {
    x: MARGIN_X,
    y: atelierY,
    size: 10.5,
    font: fontMono,
    color: colorInk,
  });

  if (settings.email) {
    atelierY -= 17;
    page.drawText(`Email: ${settings.email}`, {
      x: MARGIN_X,
      y: atelierY,
      size: 10,
      font: fontRegular,
      color: colorInkMuted,
    });
  }

  // Right: Useful info bullets
  page.drawText("INFORMAȚII UTILE", {
    x: col2X,
    y: lowerTopY,
    size: 8.5,
    font: fontMono,
    color: colorInkMuted,
  });

  const tips = [
    "Fără avans. Prețul final este confirmat înainte de începerea lucrării.",
    "Te rugăm să ajungi cu 5–10 minute înainte de ora aleasă.",
    "Pentru reprogramare sau anulare, sună-ne cu cel puțin 2 ore înainte.",
  ];

  let tipY = lowerTopY - 20;
  for (const tip of tips) {
    page.drawCircle({
      x: col2X + 3,
      y: tipY + 3.5,
      size: 2.2,
      color: colorBrand,
    });
    const tipLines = wrapText(tip, fontRegular, 9.5, halfWidth - 14, 2);
    tipLines.forEach((line, idx) => {
      page.drawText(line, {
        x: col2X + 12,
        y: tipY - idx * 13,
        size: 9.5,
        font: fontRegular,
        color: colorInkMuted,
      });
    });
    tipY -= tipLines.length * 13 + 9;
  }

  // Footer hairline
  const footerY = 44;
  page.drawLine({
    start: { x: MARGIN_X, y: footerY + 18 },
    end: { x: PAGE_WIDTH - MARGIN_X, y: footerY + 18 },
    thickness: 0.75,
    color: colorLine,
  });

  page.drawText(`© ${settings.businessName} · ${fullAddress}`, {
    x: MARGIN_X,
    y: footerY,
    size: 8.5,
    font: fontRegular,
    color: colorInkMuted,
  });

  const rightFooter = `Cod ${booking.code}`;
  const rightFooterW = fontMono.widthOfTextAtSize(rightFooter, 8.5);
  page.drawText(rightFooter, {
    x: PAGE_WIDTH - MARGIN_X - rightFooterW,
    y: footerY,
    size: 8.5,
    font: fontMono,
    color: colorInkMuted,
  });

  return pdfDoc.save();
}
