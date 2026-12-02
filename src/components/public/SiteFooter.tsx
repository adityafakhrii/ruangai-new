import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/contacts";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e8e5dd] bg-pure-white">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt="RuangAI by CODEPOLITAN"
                width={200}
                height={52}
                className="h-12 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-slate-body">
              Program pembelajaran dan jadwal event AI praktis secara online maupun tatap muka dari ekosistem pendidikan teknologi CODEPOLITAN.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              Program
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-body">
              <li>
                <Link
                  href="/events"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Semua event
                </Link>
              </li>
              <li>
                <Link
                  href="/events?format=online"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Event online
                </Link>
              </li>
              <li>
                <Link
                  href="/events?format=offline"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Workshop tatap muka
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-update"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  AI Update mingguan
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Layanan &amp; Corporate Training
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              RuangAI
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-body">
              <li>
                <Link
                  href="/tentang-kami"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Tentang kami
                </Link>
              </li>
              <li>
                <Link
                  href="/hubungi-kami"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Hubungi kami
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Dashboard peserta
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-cerulean-deep"
                >
                  Masuk dengan Google
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-charcoal-ink">
              Komunitas &amp; Sosmed
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-body">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-cerulean-deep"
                  >
                    <span>{item.label}</span>
                    <ExternalLink
                      className="h-3 w-3 shrink-0 opacity-65"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-whisper-border pt-6 text-sm text-slate-body sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} RuangAI by CODEPOLITAN</p>
          <p>
            Jl. Sangkuriang No.8, Padasuka, Kec. Cimahi Tengah, Kota Cimahi, Jawa Barat 40526
          </p>
        </div>
      </div>
    </footer>
  );
}
