import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Mail,
  MapPin,
  MessageCircle,
  Share2,
  Sparkles,
  Ticket,
} from "lucide-react";
import { getAdminParticipantByKey } from "@/lib/admin";
import { formatCurrencyIdr, formatEventDate, formatRupiah } from "@/lib/format";

export const metadata: Metadata = {
  title: "Detail Peserta | Panel Admin",
  description:
    "Informasi profil, survei AI, dan riwayat event peserta RuangAI.",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildWhatsappLink(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 9) return null;
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;
  return `https://wa.me/${normalized}`;
}

export default async function AdminParticipantDetailPage({
  params,
}: {
  params: Promise<{ participantKey: string }>;
}) {
  const { participantKey } = await params;
  const participant = await getAdminParticipantByKey(participantKey);

  if (!participant) {
    notFound();
  }

  const waUrl = buildWhatsappLink(participant.whatsapp);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/registrations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cerulean-deep hover:text-charcoal-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Database peserta</span>
          </Link>
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6f3fa] text-base font-bold text-cerulean-deep">
              {getInitials(participant.name)}
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink">
                {participant.name}
              </h1>
              <p className="text-sm text-slate-body">{participant.email}</p>
            </div>
          </div>
        </div>

        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Hubungi WhatsApp</span>
          </a>
        ) : null}
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
          <p className="text-xs font-medium text-slate-body">
            Total event diikuti
          </p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-charcoal-ink">
            {participant.totalEvents} event
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
          <p className="text-xs font-medium text-slate-body">
            Total transaksi dibayar
          </p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-cerulean-deep">
            {formatCurrencyIdr(participant.totalSpent)}
          </p>
        </div>
        <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-5">
          <p className="text-xs font-medium text-slate-body">
            Terdaftar sejak
          </p>
          <p className="mt-1 text-lg font-bold text-charcoal-ink">
            {formatEventDate(participant.joinedAt)}
          </p>
        </div>
      </div>

      {/* Profile & AI Survey Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-charcoal-ink">
            Data diri peserta
          </h2>
          <p className="mt-1 text-xs text-slate-body">
            Informasi kontak, latar belakang profesi, dan domisili peserta.
          </p>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <Mail className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Email
              </dt>
              <dd className="mt-1 break-all text-sm font-semibold text-charcoal-ink">
                {participant.email}
              </dd>
            </div>

            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <MessageCircle className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Nomor WhatsApp
              </dt>
              <dd className="mt-1 tabular-nums text-sm font-semibold text-charcoal-ink">
                {participant.whatsapp}
              </dd>
            </div>

            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <Briefcase className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Profesi / Peran
              </dt>
              <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                {participant.occupation}
              </dd>
            </div>

            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <MapPin className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Domisili kota
              </dt>
              <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                {participant.city}
              </dd>
            </div>

            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <Building2 className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Instansi / Perusahaan
              </dt>
              <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                {participant.organization}
              </dd>
            </div>

            <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-body">
                <Share2 className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
                Tahu RuangAI dari
              </dt>
              <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                {participant.referralSource}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-[#e6e3db] bg-pure-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-tangerine-deep" aria-hidden="true" />
            <h2 className="text-base font-bold text-charcoal-ink">
              Survei penggunaan AI
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-body">
            Jawaban peserta saat melengkapi profil untuk personalisasi materi belajar.
          </p>

          {participant.aiSurvey ? (
            <dl className="mt-5 space-y-4">
              <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
                <dt className="text-xs font-medium text-slate-body">
                  Pengalaman memakai AI
                </dt>
                <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                  {participant.aiSurvey.frequency || "-"}
                </dd>
              </div>
              <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
                <dt className="text-xs font-medium text-slate-body">
                  Tujuan utama belajar AI
                </dt>
                <dd className="mt-1 text-sm font-semibold text-charcoal-ink">
                  {participant.aiSurvey.goal || "-"}
                </dd>
              </div>
              <div className="rounded-md border border-whisper-border bg-[#faf9f6] p-3.5">
                <dt className="text-xs font-medium text-slate-body">
                  Topik prioritas yang diminati
                </dt>
                <dd className="mt-1 text-sm font-semibold text-cerulean-deep">
                  {participant.aiSurvey.priority_topic || "-"}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-5 rounded-md border border-dashed border-[#dcdfe4] bg-[#faf9f6] p-5 text-center text-xs text-slate-body">
              Peserta ini belum mengisi survei penggunaan AI.
            </div>
          )}
        </section>
      </div>

      {/* Event & Ticket History */}
      <section className="overflow-hidden rounded-lg border border-[#e6e3db] bg-pure-white">
        <div className="flex items-center justify-between border-b border-whisper-border px-6 py-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-cerulean-deep" aria-hidden="true" />
            <h2 className="text-base font-bold text-charcoal-ink">
              Riwayat event & paket tiket ({participant.registrations.length})
            </h2>
          </div>
          <span className="flex items-center gap-1 text-xs text-slate-body">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Diurutkan terbaru
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
                <th scope="col" className="px-6 py-3.5">
                  Event
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Paket tiket
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Kode tiket
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Invoice
                </th>
                <th scope="col" className="px-6 py-3.5 text-right">
                  Dibayar
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Tanggal daftar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-whisper-border">
              {participant.registrations.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-sm text-slate-body"
                  >
                    Peserta ini belum mendaftar event apa pun.
                  </td>
                </tr>
              ) : (
                participant.registrations.map((row) => (
                  <tr key={row.registration.id} className="hover:bg-[#fcfbf9]">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/events/${row.registration.event_id}`}
                        className="block font-semibold text-charcoal-ink hover:text-cerulean-deep"
                      >
                        {row.eventTitle}
                      </Link>
                      <span className="text-xs text-slate-body">
                        {row.eventFormat === "online" ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-[#edf7fc] px-2.5 py-0.5 text-xs font-semibold text-cerulean-deep">
                        {row.tierName}
                      </span>
                    </td>
                    <td className="px-6 py-4 tabular-nums font-semibold text-charcoal-ink">
                      {row.registration.ticket_code}
                    </td>
                    <td className="px-6 py-4 tabular-nums text-xs text-slate-body">
                      {row.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums font-semibold text-charcoal-ink">
                      {formatRupiah(row.amountPaid)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-body whitespace-nowrap">
                      {formatEventDate(row.registration.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
