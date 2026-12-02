export const WHATSAPP_CS_NUMBER_E164 = "62895338759659";
export const WHATSAPP_CS_DISPLAY = "+62 895-3387-59659";
export const WHATSAPP_CS_NAME = "Kak Vira";

export const WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029VbEUqXwGU3BNWiKkZs1I";

export const SOCIAL_LINKS = [
  {
    id: "ig-ruangai",
    label: "Instagram RuangAI",
    href: "https://www.instagram.com/ruangai.id",
  },
  {
    id: "wa-channel",
    label: "Join Saluran WhatsApp",
    href: WHATSAPP_CHANNEL_URL,
  },
  {
    id: "ig-codepolitan",
    label: "Instagram CODEPOLITAN",
    href: "https://www.instagram.com/codepolitan",
  },
  {
    id: "telegram",
    label: "Join Komunitas Telegram CODEPOLITAN",
    href: "https://t.me/codepolitan",
  },
  {
    id: "discord",
    label: "Join Komunitas Discord",
    href: "https://cdpl.link/s/discord",
  },
  {
    id: "youtube",
    label: "YouTube CODEPOLITAN",
    href: "https://www.youtube.com/@codepolitan",
  },
  {
    id: "tiktok",
    label: "TikTok CODEPOLITAN",
    href: "https://www.tiktok.com/@codepolitan.com",
  },
] as const;

export function buildWhatsAppCsUrl(message?: string): string {
  const text =
    message?.trim() ||
    "Halo Kak Vira, saya membutuhkan bantuan terkait RuangAI.";
  return `https://wa.me/${WHATSAPP_CS_NUMBER_E164}?text=${encodeURIComponent(text)}`;
}
