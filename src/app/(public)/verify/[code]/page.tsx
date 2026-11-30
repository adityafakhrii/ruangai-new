import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, Download, SearchX } from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { verifyCertificateByCode } from "@/lib/participant";
import { formatEventDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Verifikasi Sertifikat",
  description:
    "Periksa keaslian sertifikat partisipasi resmi RuangAI by CODEPOLITAN.",
};

interface VerifyCertificatePageProps {
  params: Promise<{ code: string }>;
}

export default async function VerifyCertificatePage({
  params,
}: VerifyCertificatePageProps) {
  const { code } = await params;
  const verified = await verifyCertificateByCode(code);

  return (
    <div className="min-h-screen bg-warm-alabaster">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[760px] px-6 py-16 lg:px-8 lg:py-20"
      >
        {verified ? (
          <div className="rounded-xl border border-[#cde1ec] bg-pure-white p-8 shadow-[var(--shadow-card)] sm:p-10">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-status-success">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Sertifikat resmi terverifikasi</span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-charcoal-ink">
              {verified.certificate.recipient_name}
            </h1>
            <p className="mt-2 text-base text-slate-body">
              Tercatat sebagai peserta terkonfirmasi pada program pembelajaran RuangAI by CODEPOLITAN berikut:
            </p>

            <dl className="mt-8 space-y-4 border-y border-whisper-border py-6 text-sm">
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Nama program</dt>
                <dd className="font-semibold text-charcoal-ink sm:text-right">
                  {verified.eventTitle}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Format pelaksanaan</dt>
                <dd className="font-medium text-charcoal-ink sm:text-right">
                  {verified.eventFormat === "online"
                    ? "Event online"
                    : "Workshop tatap muka"}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Tanggal acara</dt>
                <dd className="font-medium text-charcoal-ink sm:text-right">
                  {formatEventDate(verified.eventStartAt)}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Nomor seri sertifikat</dt>
                <dd className="tabular-nums font-semibold text-cerulean-deep sm:text-right">
                  {verified.certificate.certificate_code}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Tanggal penerbitan</dt>
                <dd className="font-medium text-charcoal-ink sm:text-right">
                  {formatEventDate(verified.certificate.issued_at)}
                </dd>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-body">Penandatangan</dt>
                <dd className="font-medium text-charcoal-ink sm:text-right">
                  {verified.signerName} · {verified.signerRole}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={`/api/certificates/${verified.certificate.certificate_code}/pdf`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Unduh salinan PDF</span>
              </a>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cerulean-deep hover:text-charcoal-ink"
              >
                <Award className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Lihat katalog event RuangAI</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-10 text-center">
            <SearchX
              className="mx-auto h-10 w-10 text-status-danger"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h1 className="mt-4 text-2xl font-bold text-charcoal-ink">
              Sertifikat tidak ditemukan
            </h1>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-slate-body">
              Kode verifikasi {code} tidak tercatat pada basis data sertifikat RuangAI by CODEPOLITAN. Periksa kembali penulisan kode atau pindai ulang QR pada dokumen PDF.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-cerulean-deep px-5 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink"
              >
                Kembali ke beranda
              </Link>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
