import { NextResponse } from "next/server";
import { getEventRoomData } from "@/lib/participant";

function formatIcsDate(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const room = await getEventRoomData(id);

  if (!room) {
    return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });
  }

  const { event, registration } = room;
  const location =
    event.format === "online"
      ? event.meeting_url || event.meeting_platform || "Online Session"
      : [event.venue_name, event.venue_address, event.venue_city]
          .filter(Boolean)
          .join(", ");

  const description = [
    `Tiket RuangAI: ${registration.ticket_code}`,
    event.format === "online" && event.meeting_url
      ? `Link Meeting: ${event.meeting_url}`
      : "",
    event.format === "online" && event.meeting_passcode
      ? `Passcode: ${event.meeting_passcode}`
      : "",
  ]
    .filter(Boolean)
    .join("\\n");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//RuangAI by CODEPOLITAN//Event Platform//ID",
    "BEGIN:VEVENT",
    `UID:${registration.id}@ruangai.id`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(event.start_at)}`,
    `DTEND:${formatIcsDate(event.end_at)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${escapeIcs(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="RuangAI-${event.slug}.ics"`,
    },
  });
}
