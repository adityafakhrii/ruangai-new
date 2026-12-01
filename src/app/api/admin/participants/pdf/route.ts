import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from "pdf-lib";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  getAdminParticipantsDatabase,
  type AdminParticipantRecord,
} from "@/lib/admin";
import { formatShortOccupation } from "@/lib/format";

function sanitizeWinAnsi(text: string): string {
  return text.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function fitTextToWidth(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string {
  const clean = sanitizeWinAnsi(text.trim());
  if (!clean) return "-";
  if (font.widthOfTextAtSize(clean, size) <= maxWidth) return clean;
  const ellipsis = "...";
  const ellipsisW = font.widthOfTextAtSize(ellipsis, size);
  let out = clean;
  while (
    out.length > 1 &&
    font.widthOfTextAtSize(out, size) + ellipsisW > maxWidth
  ) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}${ellipsis}`;
}

function formatMonthHeading(ym: string): string {
  const [yearStr, monthStr] = ym.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return "Semua Periode";
  const date = new Date(Date.UTC(year, month - 1, 15));
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function buildBreakdown(
  items: AdminParticipantRecord[],
  getter: (p: AdminParticipantRecord) => string,
): Array<{ label: string; count: number; pct: number }> {
  const map = new Map<string, number>();
  for (const item of items) {
    const label = getter(item).trim() || "Belum diisi";
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  const total = items.length || 1;
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
    .map(([label, count]) => ({
      label,
      count,
      pct: Math.round((count / total) * 100),
    }));
}

function getParticipantMonths(p: AdminParticipantRecord): string[] {
  const set = new Set<string>();
  if (p.joinedAt) set.add(p.joinedAt.slice(0, 7));
  for (const r of p.registrations) {
    if (r.registration.created_at) {
      set.add(r.registration.created_at.slice(0, 7));
    }
  }
  return Array.from(set);
}

export async function GET(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || !["admin", "super_admin"].includes(profile.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month")?.trim() || "";
  const occupation = searchParams.get("occupation")?.trim() || "";
  const city = searchParams.get("city")?.trim() || "";
  const referral = searchParams.get("referral")?.trim() || "";

  const allParticipants = await getAdminParticipantsDatabase();
  const filtered = allParticipants.filter((p) => {
    if (month && !getParticipantMonths(p).includes(month)) return false;
    if (occupation && p.occupation !== occupation) return false;
    if (city && p.city !== city) return false;
    if (referral && p.referralSource !== referral) return false;
    return true;
  });

  const professionStats = buildBreakdown(filtered, (p) =>
    formatShortOccupation(p.occupation),
  );
  const cityStats = buildBreakdown(filtered, (p) => p.city);
  const referralStats = buildBreakdown(filtered, (p) => p.referralSource);
  const totalEventsCount = filtered.reduce((sum, p) => sum + p.totalEvents, 0);

  // Build refined A4 Portrait PDF using pdf-lib
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle("Laporan Rekap Database Peserta - RuangAI");
  pdfDoc.setAuthor("RuangAI by CODEPOLITAN");
  pdfDoc.setCreator("RuangAI Admin Panel");

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Load official RuangAI PNG logo
  let logoImage: PDFImage | null = null;
  try {
    const logoPath = path.join(process.cwd(), "public", "images", "logo.png");
    const logoBytes = await fs.readFile(logoPath);
    logoImage = await pdfDoc.embedPng(logoBytes);
  } catch {
    logoImage = null;
  }

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN = 42;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  // RuangAI Editorial Palette
  const ceruleanDeep = rgb(0.176, 0.431, 0.557); // #2D6E8E
  const ceruleanSky = rgb(0.482, 0.745, 0.871); // #7BBEDE
  const softMist = rgb(0.914, 0.961, 0.984); // #E9F5FB
  const tangerine = rgb(0.976, 0.431, 0.169); // #F96E2B
  const softApricot = rgb(1, 0.945, 0.918); // #FFF1EA
  const charcoal = rgb(0.204, 0.216, 0.231); // #34373B
  const slate = rgb(0.431, 0.451, 0.478); // #6E737A
  const mutedText = rgb(0.56, 0.58, 0.61);
  const alabaster = rgb(0.984, 0.976, 0.953); // #FBF9F3
  const borderGray = rgb(0.882, 0.875, 0.855); // #E1DFDA
  const hairline = rgb(0.925, 0.92, 0.905);
  const softRow = rgb(0.982, 0.98, 0.972);
  const white = rgb(1, 1, 1);

  let page: PDFPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let cursorY = PAGE_H - MARGIN;

  function drawFooter(
    targetPage: PDFPage,
    pageNum: number,
    totalPages: number,
  ) {
    targetPage.drawLine({
      start: { x: MARGIN, y: 38 },
      end: { x: PAGE_W - MARGIN, y: 38 },
      thickness: 0.75,
      color: borderGray,
    });
    targetPage.drawText("Dokumen Internal  |  RuangAI by CODEPOLITAN", {
      x: MARGIN,
      y: 23,
      size: 7.5,
      font: fontRegular,
      color: mutedText,
    });
    const pageLabel = `Halaman ${pageNum} dari ${totalPages}`;
    const labelW = fontBold.widthOfTextAtSize(pageLabel, 7.5);
    targetPage.drawText(pageLabel, {
      x: PAGE_W - MARGIN - labelW,
      y: 23,
      size: 7.5,
      font: fontBold,
      color: slate,
    });
  }

  function ensureSpace(requiredHeight: number): boolean {
    if (cursorY - requiredHeight < 58) {
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      cursorY = PAGE_H - MARGIN;
      return true;
    }
    return false;
  }

  // Top subtle accent bar across page width
  page.drawRectangle({
    x: 0,
    y: PAGE_H - 6,
    width: PAGE_W,
    height: 6,
    color: ceruleanDeep,
  });

  // Executive Masthead: Official Logo Left + Report Title & Period Right
  const headerTopY = cursorY;
  if (logoImage) {
    const dims = logoImage.scaleToFit(148, 40);
    page.drawImage(logoImage, {
      x: MARGIN,
      y: headerTopY - dims.height,
      width: dims.width,
      height: dims.height,
    });
  } else {
    page.drawText("RuangAI", {
      x: MARGIN,
      y: headerTopY - 22,
      size: 20,
      font: fontBold,
      color: ceruleanDeep,
    });
    page.drawText("by CODEPOLITAN", {
      x: MARGIN,
      y: headerTopY - 34,
      size: 8.5,
      font: fontRegular,
      color: slate,
    });
  }

  // Right-aligned Report Identity
  const reportTitle = "LAPORAN REKAP PESERTA";
  const titleW = fontBold.widthOfTextAtSize(reportTitle, 13.5);
  page.drawText(reportTitle, {
    x: PAGE_W - MARGIN - titleW,
    y: headerTopY - 14,
    size: 13.5,
    font: fontBold,
    color: charcoal,
  });

  const periodLabel = month ? formatMonthHeading(month) : "Semua Periode";
  const periodClean = sanitizeWinAnsi(periodLabel);
  const periodW = fontBold.widthOfTextAtSize(periodClean, 8.5);
  const pillW = periodW + 16;
  const pillH = 16;
  const pillX = PAGE_W - MARGIN - pillW;
  const pillY = headerTopY - 36;
  page.drawRectangle({
    x: pillX,
    y: pillY,
    width: pillW,
    height: pillH,
    color: softApricot,
    borderColor: rgb(0.985, 0.78, 0.68),
    borderWidth: 0.6,
  });
  page.drawText(periodClean, {
    x: pillX + 8,
    y: pillY + 4.8,
    size: 8.5,
    font: fontBold,
    color: tangerine,
  });

  const generatedLabel = `Dicetak ${formatShortDate(new Date().toISOString())}`;
  const genW = fontRegular.widthOfTextAtSize(sanitizeWinAnsi(generatedLabel), 8);
  page.drawText(sanitizeWinAnsi(generatedLabel), {
    x: pillX - 10 - genW,
    y: pillY + 5,
    size: 8,
    font: fontRegular,
    color: slate,
  });

  cursorY -= 50;

  // Clean divider under masthead
  page.drawLine({
    start: { x: MARGIN, y: cursorY },
    end: { x: PAGE_W - MARGIN, y: cursorY },
    thickness: 1.2,
    color: ceruleanDeep,
  });

  cursorY -= 12;

  // Active Filter Metadata Bar
  const activeFilters: string[] = [];
  if (month) activeFilters.push(`Periode: ${periodLabel}`);
  if (occupation) activeFilters.push(`Profesi: ${formatShortOccupation(occupation)}`);
  if (city) activeFilters.push(`Domisili: ${city}`);
  if (referral) activeFilters.push(`Sumber: ${referral}`);
  const filterNote =
    activeFilters.length > 0
      ? activeFilters.join("   |   ")
      : "Cakupan: Seluruh data peserta RuangAI";

  page.drawRectangle({
    x: MARGIN,
    y: cursorY - 22,
    width: CONTENT_W,
    height: 22,
    color: alabaster,
    borderColor: hairline,
    borderWidth: 0.6,
  });
  page.drawText(
    fitTextToWidth(filterNote, fontRegular, 8, CONTENT_W - 20),
    {
      x: MARGIN + 10,
      y: cursorY - 14,
      size: 8,
      font: fontRegular,
      color: slate,
    },
  );

  cursorY -= 36;

  // KPI Summary Cards (3 equal columns with refined left color accent)
  const kpiGap = 12;
  const kpiW = (CONTENT_W - kpiGap * 2) / 3;
  const kpiH = 54;
  const kpis = [
    {
      label: "TOTAL PESERTA",
      number: String(filtered.length),
      unit: "peserta",
      accent: ceruleanDeep,
      valueColor: ceruleanDeep,
    },
    {
      label: "SEBARAN DOMISILI",
      number: String(cityStats.length),
      unit: "kota",
      accent: ceruleanSky,
      valueColor: charcoal,
    },
    {
      label: "TOTAL KEIKUTSERTAAN",
      number: String(totalEventsCount),
      unit: "tiket event",
      accent: tangerine,
      valueColor: charcoal,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    page.drawRectangle({
      x,
      y: cursorY - kpiH,
      width: kpiW,
      height: kpiH,
      color: white,
      borderColor: borderGray,
      borderWidth: 0.75,
    });
    // Left vertical accent stripe
    page.drawRectangle({
      x,
      y: cursorY - kpiH,
      width: 3.5,
      height: kpiH,
      color: kpi.accent,
    });

    page.drawText(kpi.label, {
      x: x + 13,
      y: cursorY - 17,
      size: 7.2,
      font: fontBold,
      color: mutedText,
    });
    page.drawText(kpi.number, {
      x: x + 13,
      y: cursorY - 39,
      size: 18,
      font: fontBold,
      color: kpi.valueColor,
    });
    const numW = fontBold.widthOfTextAtSize(kpi.number, 18);
    page.drawText(kpi.unit, {
      x: x + 13 + numW + 5,
      y: cursorY - 37.5,
      size: 9,
      font: fontRegular,
      color: slate,
    });
  });

  cursorY -= kpiH + 18;

  // Helper: Refined Breakdown Card with exact font-width fitting
  function drawBreakdownSection(
    title: string,
    rows: Array<{ label: string; count: number; pct: number }>,
    x: number,
    yTop: number,
    width: number,
    maxRows: number,
    barColor: ReturnType<typeof rgb>,
  ): number {
    const visible = rows.slice(0, maxRows);
    const headerH = 26;
    const rowStep = 18;
    const bodyPadBottom = 10;
    const boxH = headerH + Math.max(1, visible.length) * rowStep + bodyPadBottom;

    page.drawRectangle({
      x,
      y: yTop - boxH,
      width,
      height: boxH,
      color: white,
      borderColor: borderGray,
      borderWidth: 0.75,
    });
    page.drawRectangle({
      x,
      y: yTop - headerH,
      width,
      height: headerH,
      color: alabaster,
    });
    page.drawLine({
      start: { x, y: yTop - headerH },
      end: { x: x + width, y: yTop - headerH },
      thickness: 0.6,
      color: hairline,
    });

    // Small accent square beside card heading
    page.drawRectangle({
      x: x + 11,
      y: yTop - 16.5,
      width: 4,
      height: 8,
      color: barColor,
    });
    page.drawText(sanitizeWinAnsi(title), {
      x: x + 20,
      y: yTop - 16,
      size: 8.8,
      font: fontBold,
      color: charcoal,
    });

    if (visible.length === 0) {
      page.drawText("Belum ada data untuk periode ini.", {
        x: x + 12,
        y: yTop - headerH - 16,
        size: 8.2,
        font: fontRegular,
        color: mutedText,
      });
      return boxH;
    }

    const statColW = 54;
    const barW = width > 360 ? 120 : 62;
    const barX = x + width - 12 - statColW - barW - 8;
    const labelMaxW = barX - (x + 12) - 10;

    let rowY = yTop - headerH - 14;
    for (const item of visible) {
      const labelFitted = fitTextToWidth(item.label, fontRegular, 8.3, labelMaxW);
      page.drawText(labelFitted, {
        x: x + 12,
        y: rowY,
        size: 8.3,
        font: fontRegular,
        color: charcoal,
      });

      // Track & fill bar
      page.drawRectangle({
        x: barX,
        y: rowY + 1.5,
        width: barW,
        height: 5.5,
        color: softMist,
      });
      const fillW = Math.max(3, (item.pct / 100) * barW);
      page.drawRectangle({
        x: barX,
        y: rowY + 1.5,
        width: fillW,
        height: 5.5,
        color: barColor,
      });

      const statText = `${item.count} (${item.pct}%)`;
      const statW = fontBold.widthOfTextAtSize(statText, 8);
      page.drawText(statText, {
        x: x + width - 12 - statW,
        y: rowY,
        size: 8,
        font: fontBold,
        color: charcoal,
      });

      rowY -= rowStep;
    }

    return boxH;
  }

  // Side-by-side Breakdown: Profesi & Domisili
  const halfGap = 12;
  const halfW = (CONTENT_W - halfGap) / 2;
  const h1 = drawBreakdownSection(
    "Rekap Berdasarkan Profesi",
    professionStats,
    MARGIN,
    cursorY,
    halfW,
    7,
    ceruleanDeep,
  );
  const h2 = drawBreakdownSection(
    "Rekap Berdasarkan Domisili Kota",
    cityStats,
    MARGIN + halfW + halfGap,
    cursorY,
    halfW,
    7,
    ceruleanSky,
  );
  cursorY -= Math.max(h1, h2) + 14;

  // Full-width Breakdown: Sumber Informasi
  const h3 = drawBreakdownSection(
    "Rekap Sumber Informasi (Tahu RuangAI dari mana)",
    referralStats,
    MARGIN,
    cursorY,
    CONTENT_W,
    6,
    tangerine,
  );
  cursorY -= h3 + 22;

  // Participant Directory Table Section
  ensureSpace(78);

  page.drawText("Daftar Peserta", {
    x: MARGIN,
    y: cursorY,
    size: 11.5,
    font: fontBold,
    color: charcoal,
  });
  const countBadge = `Total ${filtered.length} peserta`;
  const countBadgeW = fontRegular.widthOfTextAtSize(countBadge, 8.5);
  page.drawText(countBadge, {
    x: PAGE_W - MARGIN - countBadgeW,
    y: cursorY + 1,
    size: 8.5,
    font: fontRegular,
    color: slate,
  });

  cursorY -= 12;

  // Precise column layout summing cleanly inside CONTENT_W (511.28 pt)
  const cols = [
    { label: "No", x: MARGIN + 8, width: 20, align: "left" as const },
    { label: "Nama & Email", x: MARGIN + 30, width: 146, align: "left" as const },
    { label: "WhatsApp", x: MARGIN + 180, width: 76, align: "left" as const },
    { label: "Profesi", x: MARGIN + 260, width: 82, align: "left" as const },
    { label: "Domisili", x: MARGIN + 346, width: 64, align: "left" as const },
    { label: "Instansi", x: MARGIN + 414, width: 68, align: "left" as const },
    { label: "Event", x: MARGIN + 484, width: 24, align: "right" as const },
  ];

  function drawTableHeader() {
    const h = 24;
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - h,
      width: CONTENT_W,
      height: h,
      color: ceruleanDeep,
    });
    for (const col of cols) {
      if (col.align === "right") {
        const w = fontBold.widthOfTextAtSize(col.label, 8);
        page.drawText(col.label, {
          x: col.x + col.width - w - 4,
          y: cursorY - 15,
          size: 8,
          font: fontBold,
          color: white,
        });
      } else {
        page.drawText(col.label, {
          x: col.x,
          y: cursorY - 15,
          size: 8,
          font: fontBold,
          color: white,
        });
      }
    }
    cursorY -= h;
  }

  drawTableHeader();

  if (filtered.length === 0) {
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - 34,
      width: CONTENT_W,
      height: 34,
      color: white,
      borderColor: borderGray,
      borderWidth: 0.6,
    });
    page.drawText("Tidak ada data peserta yang sesuai dengan filter ini.", {
      x: MARGIN + 12,
      y: cursorY - 20,
      size: 8.5,
      font: fontRegular,
      color: slate,
    });
  } else {
    const ROW_H = 30;
    filtered.forEach((p, idx) => {
      if (ensureSpace(ROW_H + 8)) {
        drawTableHeader();
      }

      // Row background + clean side borders
      page.drawRectangle({
        x: MARGIN,
        y: cursorY - ROW_H,
        width: CONTENT_W,
        height: ROW_H,
        color: idx % 2 === 1 ? softRow : white,
      });
      page.drawLine({
        start: { x: MARGIN, y: cursorY },
        end: { x: MARGIN, y: cursorY - ROW_H },
        thickness: 0.5,
        color: borderGray,
      });
      page.drawLine({
        start: { x: MARGIN + CONTENT_W, y: cursorY },
        end: { x: MARGIN + CONTENT_W, y: cursorY - ROW_H },
        thickness: 0.5,
        color: borderGray,
      });

      const line1Y = cursorY - 12.5;
      const line2Y = cursorY - 23;
      const midY = cursorY - 17;

      page.drawText(String(idx + 1), {
        x: cols[0].x,
        y: midY,
        size: 8,
        font: fontRegular,
        color: slate,
      });

      page.drawText(
        fitTextToWidth(p.name, fontBold, 8.2, cols[1].width - 4),
        {
          x: cols[1].x,
          y: line1Y,
          size: 8.2,
          font: fontBold,
          color: charcoal,
        },
      );
      page.drawText(
        fitTextToWidth(p.email, fontRegular, 7.2, cols[1].width - 4),
        {
          x: cols[1].x,
          y: line2Y,
          size: 7.2,
          font: fontRegular,
          color: slate,
        },
      );

      page.drawText(
        fitTextToWidth(p.whatsapp, fontRegular, 7.8, cols[2].width - 4),
        {
          x: cols[2].x,
          y: midY,
          size: 7.8,
          font: fontRegular,
          color: charcoal,
        },
      );

      page.drawText(
        fitTextToWidth(
          formatShortOccupation(p.occupation),
          fontRegular,
          7.8,
          cols[3].width - 4,
        ),
        {
          x: cols[3].x,
          y: midY,
          size: 7.8,
          font: fontRegular,
          color: charcoal,
        },
      );

      page.drawText(
        fitTextToWidth(p.city, fontRegular, 7.8, cols[4].width - 4),
        {
          x: cols[4].x,
          y: midY,
          size: 7.8,
          font: fontRegular,
          color: charcoal,
        },
      );

      page.drawText(
        fitTextToWidth(p.organization, fontRegular, 7.6, cols[5].width - 4),
        {
          x: cols[5].x,
          y: midY,
          size: 7.6,
          font: fontRegular,
          color: slate,
        },
      );

      const evStr = String(p.totalEvents);
      const evW = fontBold.widthOfTextAtSize(evStr, 8.2);
      page.drawText(evStr, {
        x: cols[6].x + cols[6].width - evW - 4,
        y: midY,
        size: 8.2,
        font: fontBold,
        color: ceruleanDeep,
      });

      page.drawLine({
        start: { x: MARGIN, y: cursorY - ROW_H },
        end: { x: MARGIN + CONTENT_W, y: cursorY - ROW_H },
        thickness: 0.5,
        color: borderGray,
      });

      cursorY -= ROW_H;
    });
  }

  // Stamp executive footers on every page
  const pages = pdfDoc.getPages();
  pages.forEach((pg, i) => drawFooter(pg, i + 1, pages.length));

  const bytes = await pdfDoc.save();
  const suffix = month || new Date().toISOString().slice(0, 10);

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="RuangAI-Rekap-Peserta-${suffix}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
