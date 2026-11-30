import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getParticipantRegistrations } from "@/lib/checkout";
import { getParticipantProfile } from "@/lib/participant";
import { generateSampleMaterialPdf } from "@/lib/pdf/generators";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  if (!isSupabaseConfigured()) {
    // Demo material id format: mat-{eventId}-{index}
    const [{ registrations }, { profile }] = await Promise.all([
      getParticipantRegistrations(),
      getParticipantProfile(),
    ]);

    const match = registrations.find(
      (entry) =>
        entry.tier.includes_materials && id.startsWith(`mat-${entry.event.id}-`),
    );

    if (!match) {
      return NextResponse.json(
        { error: "Akses materi tidak ditemukan atau belum terdaftar." },
        { status: 403 },
      );
    }

    const materialTitle = id.endsWith("-2")
      ? "Workbook Latihan & Checklist Evaluasi AI"
      : `Slide & Panduan Praktik — ${match.event.title}`;

    const pdfBytes = await generateSampleMaterialPdf({
      materialTitle,
      eventTitle: match.event.title,
      recipientName: profile.certificate_name,
      ticketCode: match.registration.ticket_code,
      learningPoints: match.event.learning_points,
    });

    const filename = `Materi-RuangAI-${match.event.slug}.pdf`;
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: material } = await supabase
    .from("event_materials")
    .select("id, event_id, title, storage_path")
    .eq("id", id)
    .single();

  if (!material) {
    return NextResponse.json(
      { error: "Materi tidak ditemukan atau akses tidak diizinkan." },
      { status: 404 },
    );
  }

  const { data: signed, error: signError } = await supabase.storage
    .from("event-materials")
    .createSignedUrl(material.storage_path, 300, {
      download: `${material.title}.pdf`,
    });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Gagal membuat tautan unduh aman." },
      { status: 500 },
    );
  }

  return NextResponse.redirect(signed.signedUrl);
}
