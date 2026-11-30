const FAQ_ITEMS = [
  {
    q: "Apakah kelas RuangAI cocok untuk pemula?",
    a: "Ya. Pilih kelas pengantar atau webinar fundamental yang tidak mensyaratkan latar belakang teknis. Prasyarat setiap kelas selalu dijelaskan pada halaman detail acara.",
  },
  {
    q: "Apakah harus bisa coding untuk belajar AI di RuangAI?",
    a: "Tidak. Sebagian besar webinar, AI Update, dan workshop produktivitas dirancang untuk profesional lintas bidang, kreator, pendidik, dan pelaku usaha tanpa perlu menulis kode.",
  },
  {
    q: "Bagaimana cara mendaftar dan mengakses kelas?",
    a: "Klik tombol Daftar pada event pilihanmu, pilih paket tiket, lalu masuk dengan satu tombol Lanjutkan dengan Google. Setelah pendaftaran aktif, tautan Zoom untuk event online atau E-Ticket QR untuk event offline langsung tersedia di Dashboard Peserta.",
  },
  {
    q: "Apakah peserta mendapatkan materi PDF, rekaman, dan sertifikat?",
    a: "Ya. Materi PDF dapat diunduh dari ruang event peserta, rekaman tersedia sesuai paket tiket yang dipilih, dan sertifikat partisipasi digital otomatis terbuka begitu event selesai.",
  },
  {
    q: "Apakah biaya akun tools AI berbayar sudah termasuk tiket kelas?",
    a: "Belum tentu. Sebagian besar praktik dapat diikuti menggunakan versi gratis dari tools AI populer, dan kebutuhan akun tambahan akan selalu diinformasikan sebelum pendaftaran.",
  },
];

export function FaqAccordion() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-[#ebe8e0] bg-pure-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2
              id="faq-heading"
              className="text-[28px] font-bold leading-[1.22] tracking-[-0.02em] text-charcoal-ink sm:text-[34px]"
            >
              Pertanyaan yang sering diajukan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-body">
              Hal mendasar seputar pendaftaran, format kelas online dan tatap muka, serta akses materi setelah acara.
            </p>
          </div>

          <div className="faq-accordion border-t border-[#e7e5df] lg:col-span-8">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p className="pb-5 pl-7 text-[15px] leading-relaxed text-slate-body">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
