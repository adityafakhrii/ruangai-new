import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  getAdminParticipantsDatabase,
  type AdminParticipantRecord,
} from "@/lib/admin";

function sanitizeWinAnsi(text: string): string {
  return text.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function truncateText(text: string, maxChars: number): string {
  const clean = sanitizeWinAnsi(text.trim());
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 3))}...`;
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

  const professionStats = buildBreakdown(filtered, (p) => p.occupation);
  const cityStats = buildBreakdown(filtered, (p) => p.city);
  const referralStats = buildBreakdown(filtered, (p) => p.referralSource);
  const totalEventsCount = filtered.reduce((sum, p) => sum + p.totalEvents, 0);

  // Build A4 Portrait PDF using pdf-lib
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN = 40;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  const ceruleanDeep = rgb(0.176, 0.431, 0.557); // #2D6E8E
  const ceruleanSky = rgb(0.482, 0.745, 0.871); // #7BBEDE
  const tangerine = rgb(0.976, 0.431, 0.169); // #F96E2B
  const charcoal = rgb(0.227, 0.227, 0.227); // #3A3A3A
  const slate = rgb(0.4, 0.4, 0.4); // #666666
  const alabaster = rgb(0.984, 0.973, 0.945); // #FBF8F1
  const borderGray = rgb(0.87, 0.86, 0.83);
  const softRow = rgb(0.975, 0.972, 0.96);

  let page: PDFPage = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let cursorY = PAGE_H - MARGIN;

  function drawFooter(targetPage: PDFPage, pageNum: number, totalPages: number) {
    targetPage.drawLine({
      start: { x: MARGIN, y: 34 },
      end: { x: PAGE_W - MARGIN, y: 34 },
      thickness: 0.7,
      color: borderGray,
    });
    targetPage.drawText("RuangAI by CODEPOLITAN - Laporan Database Peserta", {
      x: MARGIN,
      y: 20,
      size: 8,
      font: fontRegular,
      color: slate,
    });
    const pageLabel = `Halaman ${pageNum} dari ${totalPages}`;
    const labelW = fontRegular.widthOfTextAtSize(pageLabel, 8);
    targetPage.drawText(pageLabel, {
      x: PAGE_W - MARGIN - labelW,
      y: 20,
      size: 8,
      font: fontRegular,
      color: slate,
    });
  }

  function ensureSpace(requiredHeight: number): boolean {
    if (cursorY - requiredHeight < 52) {
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      cursorY = PAGE_H - MARGIN;
      return true;
    }
    return false;
  }

  // Top Header Banner
  page.drawRectangle({
    x: MARGIN,
    y: cursorY - 64,
    width: CONTENT_W,
    height: 64,
    color: alabaster,
    borderColor: borderGray,
    borderWidth: 0.8,
  });
  page.drawRectangle({
    x: MARGIN,
    y: cursorY - 4,
    width: CONTENT_W,
    height: 4,
    color: ceruleanDeep,
  });

  page.drawText("LAPORAN REKAP DATABASE PESERTA", {
    x: MARGIN + 14,
    y: cursorY - 24,
    size: 13,
    font: fontBold,
    color: ceruleanDeep,
  });
  page.drawText("RuangAI by CODEPOLITAN", {
    x: MARGIN + 14,
    y: cursorY - 39,
    size: 9.5,
    font: fontRegular,
    color: charcoal,
  });

  const periodLabel = month ? formatMonthHeading(month) : "Semua Periode";
  const generatedLabel = `Dicetak: ${formatShortDate(new Date().toISOString())}`;
  const periodW = fontBold.widthOfTextAtSize(sanitizeWinAnsi(periodLabel), 10);
  const genW = fontRegular.widthOfTextAtSize(sanitizeWinAnsi(generatedLabel), 8.5);
  page.drawText(sanitizeWinAnsi(periodLabel), {
    x: PAGE_W - MARGIN - 14 - periodW,
    y: cursorY - 24,
    size: 10,
    font: fontBold,
    color: tangerine,
  });
  page.drawText(sanitizeWinAnsi(generatedLabel), {
    x: PAGE_W - MARGIN - 14 - genW,
    y: cursorY - 39,
    size: 8.5,
    font: fontRegular,
    color: slate,
  });

  const activeFilters: string[] = [];
  if (month) activeFilters.push(`Bulan: ${periodLabel}`);
  if (occupation) activeFilters.push(`Profesi: ${occupation}`);
  if (city) activeFilters.push(`Domisili: ${city}`);
  if (referral) activeFilters.push(`Sumber: ${referral}`);
  const filterNote =
    activeFilters.length > 0
      ? `Filter aktif: ${activeFilters.join(" | ")}`
      : "Filter aktif: Seluruh data peserta";
  page.drawText(truncateText(filterNote, 96), {
    x: MARGIN + 14,
    y: cursorY - 54,
    size: 8,
    font: fontRegular,
    color: slate,
  });

  cursorY -= 78;

  // KPI Summary Boxes (3 columns)
  const kpiGap = 10;
  const kpiW = (CONTENT_W - kpiGap * 2) / 3;
  const kpiH = 46;
  const kpis = [
    { label: "Total Peserta", value: `${filtered.length} orang` },
    { label: "Sebaran Domisili", value: `${cityStats.length} kota` },
    { label: "Total Keikutsertaan", value: `${totalEventsCount} tiket event` },
  ];

  kpis.forEach((kpi, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    page.drawRectangle({
      x,
      y: cursorY - kpiH,
      width: kpiW,
      height: kpiH,
      color: rgb(1, 1, 1),
      borderColor: borderGray,
      borderWidth: 0.8,
    });
    page.drawText(sanitizeWinAnsi(kpi.label), {
      x: x + 10,
      y: cursorY - 16,
      size: 8,
      font: fontRegular,
      color: slate,
    });
    page.drawText(sanitizeWinAnsi(kpi.value), {
      x: x + 10,
      y: cursorY - 34,
      size: 13,
      font: fontBold,
      color: idx === 0 ? ceruleanDeep : charcoal,
    });
  });

  cursorY -= kpiH + 18;

  // Helper to render a compact breakdown card
  function drawBreakdownSection(
    title: string,
    rows: Array<{ label: string; count: number; pct: number }>,
    x: number,
    yTop: number,
    width: number,
    maxRows: number,
  ): number {
    const visible = rows.slice(0, maxRows);
    const boxH = 26 + Math.max(1, visible.length) * 16 + 8;

    page.drawRectangle({
      x,
      y: yTop - boxH,
      width,
      height: boxH,
      color: rgb(1, 1, 1),
      borderColor: borderGray,
      borderWidth: 0.8,
    });
    page.drawRectangle({
      x,
      y: yTop - 22,
      width,
      height: 22,
      color: alabaster,
    });
    page.drawText(sanitizeWinAnsi(title), {
      x: x + 10,
      y: yTop - 14.5,
      size: 9,
      font: fontBold,
      color: ceruleanDeep,
    });

    if (visible.length === 0) {
      page.drawText("Belum ada data", {
        x: x + 10,
        y: yTop - 38,
        size: 8.5,
        font: fontRegular,
        color: slate,
      });
      return boxH;
    }

    let rowY = yTop - 35;
    const barMaxW = 54;
    for (const item of visible) {
      page.drawText(truncateText(item.label, 24), {
        x: x + 10,
        y: rowY,
        size: 8.5,
        font: fontRegular,
        color: charcoal,
      });

      const barX = x + width - 110;
      page.drawRectangle({
        x: barX,
        y: rowY + 1,
        width: barMaxW,
        height: 6,
        color: softRow,
      });
      page.drawRectangle({
        x: barX,
        y: rowY + 1,
        width: Math.max(2, (item.pct / 100) * barMaxW),
        height: 6,
        color: ceruleanSky,
      });

      const statText = `${item.count} (${item.pct}%)`;
      const statW = fontBold.widthOfTextAtSize(statText, 8);
      page.drawText(statText, {
        x: x + width - 10 - statW,
        y: rowY,
        size: 8,
        font: fontBold,
        color: charcoal,
      });

      rowY -= 16;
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
    8,
  );
  const h2 = drawBreakdownSection(
    "Rekap Berdasarkan Domisili Kota",
    cityStats,
    MARGIN + halfW + halfGap,
    cursorY,
    halfW,
    8,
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
  );
  cursorY -= h3 + 18;

  // Participant Table Section
  ensureSpace(64);
  page.drawText(
    sanitizeWinAnsi(`Daftar Peserta (${filtered.length} orang)`),
    {
      x: MARGIN,
      y: cursorY,
      size: 11,
      font: fontBold,
      color: charcoal,
    },
  );
  cursorY -= 14;

  const cols: Array<{
    label: string;
    x: number;
    maxChars: number;
    font?: PDFFont;
  }> = [
    { label: "No", x: MARGIN + 4, maxChars: 4 },
    { label: "Nama & Email", x: MARGIN + 26, maxChars: 24 },
    { label: "WhatsApp", x: MARGIN + 162, maxChars: 15 },
    { label: "Profesi", x: MARGIN + 244, maxChars: 17 },
    { label: "Domisili", x: MARGIN + 334, maxChars: 14 },
    { label: "Instansi", x: MARGIN + 408, maxChars: 16 },
    { label: "Ev", x: MARGIN + 494, maxChars: 3 },
  ];

  function drawTableHeader() {
    page.drawRectangle({
      x: MARGIN,
      y: cursorY - 20,
      width: CONTENT_W,
      height: 20,
      color: ceruleanDeep,
    });
    for (const col of cols) {
      page.drawText(col.label, {
        x: col.x,
        y: cursorY - 13,
        size: 8,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
    }
    cursorY -= 20;
  }

  drawTableHeader();

  if (filtered.length === 0) {
    page.drawText("Tidak ada data peserta yang sesuai dengan filter ini.", {
      x: MARGIN + 8,
      y: cursorY - 18,
      size: 9,
      font: fontRegular,
      color: slate,
    });
  } else {
    const ROW_H = 26;
    filtered.forEach((p, idx) => {
      if (ensureSpace(ROW_H + 6)) {
        drawTableHeader();
      }
      if (idx % 2 === 1) {
        page.drawRectangle({
          x: MARGIN,
          y: cursorY - ROW_H,
          width: CONTENT_W,
          height: ROW_H,
          color: softRow,
        });
      }

      const topTextY = cursorY - 11;
      const subTextY = cursorY - 21;

      page.drawText(String(idx + 1), {
        x: cols[0].x,
        y: topTextY,
        size: 8,
        font: fontRegular,
        color: slate,
      });
      page.drawText(truncateText(p.name, 24), {
        x: cols[1].x,
        y: topTextY,
        size: 8,
        font: fontBold,
        color: charcoal,
      });
      page.drawText(truncateText(p.email, 26), {
        x: cols[1].x,
        y: subTextY,
        size: 7,
        font: fontRegular,
        color: slate,
      });
      page.drawText(truncateText(p.whatsapp, 15), {
        x: cols[2].x,
        y: topTextY,
        size: 7.5,
        font: fontRegular,
        color: charcoal,
      });
      page.drawText(truncateText(p.occupation, 17), {
        x: cols[3].x,
        y: topTextY,
        size: 7.5,
        font: fontRegular,
        color: charcoal,
      });
      page.drawText(truncateText(p.city, 14), {
        x: cols[4].x,
        y: topTextY,
        size: 7.5,
        font: fontRegular,
        color: charcoal,
      });
      page.drawText(truncateText(p.organization, 17), {
        x: cols[5].x,
        y: topTextY,
        size: 7.5,
        font: fontRegular,
        color: slate,
      });
      page.drawText(String(p.totalEvents), {
        x: cols[6].x,
        y: topTextY,
        size: 8,
        font: fontBold,
        color: ceruleanDeep,
      });

      page.drawLine({
        start: { x: MARGIN, y: cursorY - ROW_H },
        end: { x: MARGIN + CONTENT_W, y: cursorY - ROW_H },
        thickness: 0.4,
        color: borderGray,
      });

      cursorY -= ROW_H;
    });
  }

  // Stamp page footers on every page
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
