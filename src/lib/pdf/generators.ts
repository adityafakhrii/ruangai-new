import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { formatEventDate } from "@/lib/format";

function sanitizeWinAnsi(text: string): string {
  return text.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

export interface CertificatePdfInput {
  certificateCode: string;
  recipientName: string;
  eventTitle: string;
  eventFormat: "online" | "offline";
  eventDateIso: string;
  issuedAtIso: string;
  signerName: string;
  signerRole: string;
  verifyUrl: string;
}

/**
 * Generates an editorial Landscape A4 Participation Certificate PDF
 * using official RuangAI palette (#FBF8F1 alabaster, #7BBEDE cerulean, #2D6E8E deep, #3A3A3A ink)
 * plus an embedded scannable verification QR code.
 */
export async function generateCertificatePdf(
  input: CertificatePdfInput,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  // Landscape A4: 841.89 x 595.28 pt
  const page = pdfDoc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Official RuangAI colors
  const warmAlabaster = rgb(0.984, 0.973, 0.945); // #FBF8F1
  const pureWhite = rgb(1, 1, 1);
  const ceruleanSky = rgb(0.482, 0.745, 0.871); // #7BBEDE
  const ceruleanDeep = rgb(0.176, 0.431, 0.557); // #2D6E8E
  const vibrantTangerine = rgb(0.976, 0.431, 0.169); // #F96E2B
  const charcoalInk = rgb(0.227, 0.227, 0.227); // #3A3A3A
  const slateBody = rgb(0.4, 0.4, 0.4); // #666666
  const hairline = rgb(0.89, 0.88, 0.85);

  // Alabaster canvas + crisp inner white sheet
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: warmAlabaster,
  });

  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    color: pureWhite,
    borderColor: ceruleanSky,
    borderWidth: 1.5,
  });

  // Top subtle accent bar
  page.drawRectangle({
    x: 34,
    y: height - 42,
    width: width - 68,
    height: 8,
    color: ceruleanSky,
  });

  // Header brand
  page.drawText("RuangAI", {
    x: 72,
    y: height - 92,
    size: 24,
    font: fontBold,
    color: ceruleanDeep,
  });

  page.drawText("by CODEPOLITAN", {
    x: 178,
    y: height - 90,
    size: 12,
    font: fontRegular,
    color: slateBody,
  });

  // Certificate label
  page.drawText("SERTIFIKAT PARTISIPASI", {
    x: 72,
    y: height - 148,
    size: 11,
    font: fontBold,
    color: vibrantTangerine,
  });

  page.drawText("Diberikan kepada", {
    x: 72,
    y: height - 178,
    size: 13,
    font: fontRegular,
    color: slateBody,
  });

  // Recipient Name (focal typography)
  const cleanName = sanitizeWinAnsi(input.recipientName);
  const nameSize = cleanName.length > 28 ? 28 : 34;
  page.drawText(cleanName, {
    x: 72,
    y: height - 224,
    size: nameSize,
    font: fontBold,
    color: charcoalInk,
  });

  page.drawLine({
    start: { x: 72, y: height - 242 },
    end: { x: 480, y: height - 242 },
    thickness: 1.5,
    color: ceruleanSky,
  });

  page.drawText("Atas partisipasi aktif sebagai peserta pada program pembelajaran:", {
    x: 72,
    y: height - 274,
    size: 12,
    font: fontRegular,
    color: slateBody,
  });

  // Event Title (wrap neatly up to 2 lines)
  const cleanTitle = sanitizeWinAnsi(input.eventTitle);
  const maxCharsPerLine = 52;
  const words = cleanTitle.split(" ");
  const titleLines: string[] = [];
  let currentLine = "";
  for (const word of words) {
    if ((currentLine + " " + word).trim().length <= maxCharsPerLine) {
      currentLine = (currentLine + " " + word).trim();
    } else {
      if (currentLine) titleLines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) titleLines.push(currentLine);

  titleLines.slice(0, 2).forEach((line, idx) => {
    page.drawText(line, {
      x: 72,
      y: height - 306 - idx * 28,
      size: 20,
      font: fontBold,
      color: charcoalInk,
    });
  });

  const formatLabel =
    input.eventFormat === "online" ? "Event Online" : "Workshop Tatap Muka";
  const eventDateText = sanitizeWinAnsi(formatEventDate(input.eventDateIso));
  const issuedDateText = sanitizeWinAnsi(formatEventDate(input.issuedAtIso));

  page.drawText(`${formatLabel}  |  Diselenggarakan pada ${eventDateText}`, {
    x: 72,
    y: height - 374,
    size: 11,
    font: fontRegular,
    color: slateBody,
  });

  // Bottom divider
  page.drawLine({
    start: { x: 72, y: 158 },
    end: { x: width - 72, y: 158 },
    thickness: 1,
    color: hairline,
  });

  // Signer column (left)
  page.drawText(sanitizeWinAnsi(input.signerName), {
    x: 72,
    y: 114,
    size: 13,
    font: fontBold,
    color: charcoalInk,
  });
  page.drawText(sanitizeWinAnsi(input.signerRole), {
    x: 72,
    y: 96,
    size: 10.5,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText(`Diterbitkan: ${issuedDateText}`, {
    x: 72,
    y: 74,
    size: 9.5,
    font: fontRegular,
    color: slateBody,
  });

  // Verification metadata & QR Code (right)
  const qrBuffer = await QRCode.toBuffer(input.verifyUrl, {
    type: "png",
    width: 180,
    margin: 1,
    color: { dark: "#3A3A3A", light: "#FFFFFF" },
  });
  const qrImage = await pdfDoc.embedPng(qrBuffer);

  page.drawImage(qrImage, {
    x: width - 156,
    y: 64,
    width: 82,
    height: 82,
  });

  page.drawText("Nomor Sertifikat", {
    x: width - 355,
    y: 126,
    size: 9.5,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText(sanitizeWinAnsi(input.certificateCode), {
    x: width - 355,
    y: 108,
    size: 11.5,
    font: fontBold,
    color: ceruleanDeep,
  });
  page.drawText("Pindai QR untuk verifikasi keaslian", {
    x: width - 355,
    y: 86,
    size: 9,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText(sanitizeWinAnsi(input.verifyUrl), {
    x: width - 355,
    y: 70,
    size: 8,
    font: fontRegular,
    color: slateBody,
  });

  return pdfDoc.save();
}

/**
 * Generates a clean RuangAI sample workbook PDF for local MVP preview downloads
 * when Supabase Storage is not yet connected.
 */
export async function generateSampleMaterialPdf(input: {
  materialTitle: string;
  eventTitle: string;
  recipientName: string;
  ticketCode: string;
  learningPoints: string[];
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const ceruleanDeep = rgb(0.176, 0.431, 0.557);
  const ceruleanSky = rgb(0.482, 0.745, 0.871);
  const charcoalInk = rgb(0.227, 0.227, 0.227);
  const slateBody = rgb(0.4, 0.4, 0.4);

  page.drawRectangle({
    x: 0,
    y: height - 96,
    width,
    height: 96,
    color: rgb(0.933, 0.969, 0.984),
  });

  page.drawText("RuangAI by CODEPOLITAN — Modul Peserta", {
    x: 48,
    y: height - 42,
    size: 11,
    font: fontBold,
    color: ceruleanDeep,
  });

  page.drawText(sanitizeWinAnsi(input.materialTitle), {
    x: 48,
    y: height - 70,
    size: 18,
    font: fontBold,
    color: charcoalInk,
  });

  page.drawText(`Program: ${sanitizeWinAnsi(input.eventTitle)}`, {
    x: 48,
    y: height - 134,
    size: 11,
    font: fontBold,
    color: charcoalInk,
  });

  page.drawText(
    `Diunduh oleh: ${sanitizeWinAnsi(input.recipientName)} (Tiket ${sanitizeWinAnsi(input.ticketCode)})`,
    {
      x: 48,
      y: height - 154,
      size: 10,
      font: fontRegular,
      color: slateBody,
    },
  );

  page.drawLine({
    start: { x: 48, y: height - 172 },
    end: { x: width - 48, y: height - 172 },
    thickness: 1,
    color: ceruleanSky,
  });

  page.drawText("Pokok Bahasan Utama", {
    x: 48,
    y: height - 208,
    size: 14,
    font: fontBold,
    color: charcoalInk,
  });

  const points =
    input.learningPoints.length > 0
      ? input.learningPoints
      : [
          "Kerangka penggunaan AI generatif untuk produktivitas kerja harian",
          "Contoh prompt terstruktur dan checklist verifikasi hasil",
          "Panduan penerapan etis dan aman untuk tim maupun individu",
        ];

  let cursorY = height - 238;
  points.forEach((point, index) => {
    page.drawText(`${index + 1}. ${sanitizeWinAnsi(point)}`, {
      x: 48,
      y: cursorY,
      size: 11,
      font: fontRegular,
      color: charcoalInk,
      maxWidth: width - 96,
      lineHeight: 16,
    });
    cursorY -= 38;
  });

  page.drawText(
    "Dokumen ini bersifat khusus bagi peserta terdaftar RuangAI by CODEPOLITAN.",
    {
      x: 48,
      y: 52,
      size: 9,
      font: fontRegular,
      color: slateBody,
    },
  );

  return pdfDoc.save();
}

export interface OrderInvoicePdfInput {
  invoiceNumber: string;
  status: string;
  participantName: string;
  participantEmail: string;
  eventTitle: string;
  eventFormat: "online" | "offline";
  eventDateIso: string;
  tierName: string;
  unitPrice: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string | null;
  createdAtIso: string;
  paidAtIso: string | null;
}

function formatIdrPlain(amount: number): string {
  if (amount <= 0) return "Gratis (Rp 0)";
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export async function generateOrderInvoicePdf(
  input: OrderInvoicePdfInput,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const warmAlabaster = rgb(0.984, 0.973, 0.945);
  const ceruleanSky = rgb(0.482, 0.745, 0.871);
  const ceruleanDeep = rgb(0.176, 0.431, 0.557);
  const vibrantTangerine = rgb(0.976, 0.431, 0.169);
  const charcoalInk = rgb(0.227, 0.227, 0.227);
  const slateBody = rgb(0.4, 0.4, 0.4);
  const hairline = rgb(0.89, 0.88, 0.85);
  const successGreen = rgb(0.11, 0.49, 0.29);

  // Header band
  page.drawRectangle({
    x: 0,
    y: height - 118,
    width,
    height: 118,
    color: warmAlabaster,
  });
  page.drawRectangle({
    x: 0,
    y: height - 6,
    width,
    height: 6,
    color: ceruleanDeep,
  });

  page.drawText("RuangAI", {
    x: 48,
    y: height - 52,
    size: 22,
    font: fontBold,
    color: ceruleanDeep,
  });
  page.drawText("by CODEPOLITAN", {
    x: 146,
    y: height - 50,
    size: 11,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText("BUKTI PEMBAYARAN / INVOICE", {
    x: 48,
    y: height - 80,
    size: 10,
    font: fontBold,
    color: vibrantTangerine,
  });
  page.drawText(sanitizeWinAnsi(input.invoiceNumber), {
    x: 48,
    y: height - 98,
    size: 12,
    font: fontBold,
    color: charcoalInk,
  });

  const isPaid = input.status === "paid";
  const statusLabel = isPaid
    ? "LUNAS"
    : input.status === "pending"
      ? "MENUNGGU BAYAR"
      : input.status.toUpperCase();
  page.drawText(statusLabel, {
    x: width - 150,
    y: height - 62,
    size: 14,
    font: fontBold,
    color: isPaid ? successGreen : vibrantTangerine,
  });

  // Participant & Order Meta
  let y = height - 160;
  page.drawText("Diterbitkan untuk:", {
    x: 48,
    y,
    size: 10,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText(sanitizeWinAnsi(input.participantName), {
    x: 48,
    y: y - 18,
    size: 13,
    font: fontBold,
    color: charcoalInk,
  });
  page.drawText(sanitizeWinAnsi(input.participantEmail), {
    x: 48,
    y: y - 35,
    size: 10,
    font: fontRegular,
    color: slateBody,
  });

  page.drawText("Tanggal transaksi:", {
    x: 340,
    y,
    size: 10,
    font: fontRegular,
    color: slateBody,
  });
  page.drawText(
    sanitizeWinAnsi(formatEventDate(input.paidAtIso ?? input.createdAtIso)),
    {
      x: 340,
      y: y - 18,
      size: 11,
      font: fontBold,
      color: charcoalInk,
    },
  );
  page.drawText(
    sanitizeWinAnsi(
      `Metode: ${input.paymentMethod ? input.paymentMethod.toUpperCase() : "Simulasi / Gratis"}`,
    ),
    {
      x: 340,
      y: y - 35,
      size: 10,
      font: fontRegular,
      color: slateBody,
    },
  );

  y -= 72;
  page.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 1,
    color: hairline,
  });

  // Event Details Box
  y -= 28;
  page.drawText("Rincian Event & Tiket", {
    x: 48,
    y,
    size: 12,
    font: fontBold,
    color: ceruleanDeep,
  });

  y -= 24;
  page.drawText(sanitizeWinAnsi(input.eventTitle), {
    x: 48,
    y,
    size: 13,
    font: fontBold,
    color: charcoalInk,
    maxWidth: width - 96,
    lineHeight: 18,
  });

  y -= 28;
  page.drawText(
    sanitizeWinAnsi(
      `Paket: ${input.tierName}  |  Format: ${input.eventFormat === "online" ? "Online" : "Tatap Muka"}  |  Jadwal: ${formatEventDate(input.eventDateIso)}`,
    ),
    {
      x: 48,
      y,
      size: 10,
      font: fontRegular,
      color: slateBody,
    },
  );

  y -= 28;
  page.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 1,
    color: hairline,
  });

  // Price Breakdown
  const drawRow = (label: string, val: string, bold = false) => {
    y -= 24;
    page.drawText(label, {
      x: 48,
      y,
      size: bold ? 12 : 11,
      font: bold ? fontBold : fontRegular,
      color: bold ? charcoalInk : slateBody,
    });
    page.drawText(sanitizeWinAnsi(val), {
      x: 390,
      y,
      size: bold ? 13 : 11,
      font: bold ? fontBold : fontRegular,
      color: bold ? ceruleanDeep : charcoalInk,
    });
  };

  drawRow("Harga tiket", formatIdrPlain(input.unitPrice));
  if (input.discountAmount > 0) {
    drawRow("Potongan voucher", `- ${formatIdrPlain(input.discountAmount)}`);
  }

  y -= 14;
  page.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 1.5,
    color: ceruleanSky,
  });

  drawRow("Total pembayaran", formatIdrPlain(input.totalAmount), true);

  page.drawText(
    "Dokumen ini diterbitkan secara otomatis oleh sistem RuangAI by CODEPOLITAN dan sah sebagai bukti pendaftaran.",
    {
      x: 48,
      y: 52,
      size: 9,
      font: fontRegular,
      color: slateBody,
      maxWidth: width - 96,
    },
  );

  return pdfDoc.save();
}
