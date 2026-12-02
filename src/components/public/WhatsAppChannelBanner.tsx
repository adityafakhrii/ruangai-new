import { ExternalLink, MessageCircle } from "lucide-react";
import { WHATSAPP_CHANNEL_URL } from "@/lib/contacts";

interface WhatsAppChannelBannerProps {
  compact?: boolean;
  description?: string;
}

export function WhatsAppChannelBanner({
  compact = false,
  description = "Gabung Saluran WhatsApp RuangAI untuk dapat pengingat jadwal, link kelas, rangkuman materi, dan info event terbaru.",
}: WhatsAppChannelBannerProps) {
  return (
    <div
      className={`@container rounded-2xl border border-[#b9e1ca] bg-[#f1fbf5] ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-col gap-3.5 @lg:flex-row @lg:items-center @lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1f7a4c] text-pure-white">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-snug text-charcoal-ink">
              Info Terupdate lewat Saluran WhatsApp
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-body sm:text-[13px]">
              {description}
            </p>
          </div>
        </div>

        <a
          href={WHATSAPP_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1f7a4c] px-5 py-2 text-xs font-bold text-pure-white transition-colors hover:bg-[#165e3a] @lg:w-auto sm:text-sm"
        >
          <span>Join Saluran WhatsApp</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
