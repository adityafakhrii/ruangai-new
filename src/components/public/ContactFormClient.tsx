"use client";

import { useState } from "react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";

const TOPIC_OPTIONS: Array<SelectOption<string>> = [
  { value: "Pendaftaran & Tiket Event", label: "Pendaftaran & Tiket Event" },
  { value: "In-House Training / Korporat", label: "In-House Training / Korporat" },
  { value: "Kolaborasi Kampus & Komunitas", label: "Kolaborasi Kampus & Komunitas" },
  { value: "Kendala Sertifikat & Akses Materi", label: "Kendala Sertifikat & Akses Materi" },
  { value: "Pertanyaan Lainnya", label: "Pertanyaan Lainnya" },
];

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [topic, setTopic] = useState("Pendaftaran & Tiket Event");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  const waHref = `https://wa.me/62895324105731?text=${encodeURIComponent(
    `Halo tim RuangAI, saya ${name || "(Nama)"} ingin bertanya mengenai ${topic}.\n\n${message}`,
  )}`;

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#dce9f0] bg-pure-white p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-status-success-bg text-status-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-charcoal-ink">
          Pesan kamu sudah kami terima!
        </h2>
        <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-slate-body">
          Terima kasih sudah menghubungi RuangAI, {name}. Tim kami biasanya membalas dalam 1 hari kerja lewat WhatsApp atau email kamu.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Lanjut chat via WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
            }}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
          >
            Kirim pesan lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#e6e3db] bg-pure-white p-6 sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold tracking-[-0.02em] text-charcoal-ink">
          Kirim pesan langsung
        </h2>
        <p className="mt-1 text-sm text-slate-body">
          Ceritakan kebutuhanmu, entah tanya jadwal kelas, pendaftaran tim kantor, atau kolaborasi acara.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-charcoal-ink"
          >
            Nama lengkap *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama kamu"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-medium text-charcoal-ink"
          >
            Email aktif *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-wa"
            className="block text-sm font-medium text-charcoal-ink"
          >
            Nomor WhatsApp (opsional)
          </label>
          <input
            id="contact-wa"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
          />
        </div>

        <div>
          <CustomSelect
            id="contact-topic"
            label="Topik pertanyaan"
            value={topic}
            options={TOPIC_OPTIONS}
            onChange={setTopic}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-charcoal-ink"
        >
          Pesan kamu *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis pertanyaan atau kebutuhan belajar AI kamu di sini..."
          className="mt-1.5 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white p-3.5 text-sm text-charcoal-ink focus:border-cerulean-deep focus:outline-none focus:ring-3 focus:ring-cerulean-sky/30"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-slate-body">
          Tim kami aktif Senin sampai Jumat pukul 09.00 - 17.00 WIB.
        </p>
        <button
          type="submit"
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white shadow-[0_6px_18px_rgba(249,110,43,0.2)] transition-colors hover:bg-tangerine-deep"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Kirim pesan</span>
        </button>
      </div>
    </form>
  );
}
