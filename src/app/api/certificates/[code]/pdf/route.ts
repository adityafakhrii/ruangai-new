import { NextResponse } from "next/server";
import { readDemoFeedback } from "@/lib/demo-store";
import { verifyCertificateByCode } from "@/lib/participant";
import { generateCertificatePdf } from "@/lib/pdf/generators";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const verified = await verifyCertificateByCode(code);

  if (!verified) {
    return NextResponse.json(
      { error: "Sertifikat tidak ditemukan." },
      { status: 404 },
    );
  }

  const feedbacks = await readDemoFeedback();
  const hasFeedback = feedbacks.some(
    (item) => item.registration_id === verified.certificate.registration_id,
  );
  if (!hasFeedback) {
    return NextResponse.json(
      {
        error:
          "Silakan isi feedback event terlebih dahulu di ruang event sebelum mengunduh sertifikat.",
      },
      { status: 403 },
    );
  }

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const verifyUrl = `${origin.replace(/\/$/, "")}/verify/${verified.certificate.certificate_code}`;

  const pdfBytes = await generateCertificatePdf({
    certificateCode: verified.certificate.certificate_code,
    recipientName: verified.certificate.recipient_name,
    eventTitle: verified.eventTitle,
    eventFormat: verified.eventFormat,
    eventDateIso: verified.eventStartAt,
    issuedAtIso: verified.certificate.issued_at,
    signerName: verified.signerName,
    signerRole: verified.signerRole,
    verifyUrl,
  });

  const filename = `Sertifikat-${verified.certificate.certificate_code}.pdf`;
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
