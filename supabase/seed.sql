-- RuangAI by CODEPOLITAN — Sample Seed Events (Online & Offline)
-- Safe to run after migrations for local development and MVP preview

insert into public.events (
  id, slug, title, subtitle, description, category, format, status, banner_url,
  start_at, end_at, registration_closes_at,
  learning_points, speaker_name, speaker_role,
  meeting_platform, venue_name, venue_city, venue_address
)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'kerja-lebih-cerdas-dengan-ai',
    'Kerja Lebih Cerdas dengan AI: Dari Ide ke Praktik',
    'Strategi dan praktik langsung memanfaatkan AI generatif untuk pekerjaan harian',
    'Webinar praktis untuk mengenal cara menggunakan AI dalam pekerjaan dan aktivitas sehari-hari. Peserta mempelajari kerangka prompt terstruktur, riset cepat, hingga verifikasi output agar akurat dan siap pakai.',
    'webinar',
    'online',
    'published',
    '/images/events/poster-webinar-ai.jpg',
    now() + interval '10 days',
    now() + interval '10 days' + interval '2 hours',
    now() + interval '10 days' - interval '1 hour',
    '["Kerangka menyusun prompt yang jernih dan terukur", "Riset dan ringkasan dokumen kerja 5x lebih cepat", "Workflow kolaborasi manusia dan AI tanpa mengorbankan akurasi", "Studi kasus langsung untuk pekerja profesional dan UMKM"]'::jsonb,
    'Tim Praktisi RuangAI',
    'AI Practitioner & Educator',
    'Live via Zoom',
    null, null, null
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'bootcamp-ai-workflow-produktivitas',
    'AI Workflow untuk Produktivitas dan Operasional',
    'Bangun alur kerja otomatis dari tugas berulang tanpa harus jago coding',
    'Bootcamp intensif berbasis praktik untuk memetakan pekerjaan berulang di tim operasional, memilih kombinasi tools AI yang tepat, dan merangkai workflow siap pakai bersama mentor.',
    'bootcamp',
    'online',
    'published',
    '/images/events/poster-ai-update.jpg',
    now() + interval '18 days',
    now() + interval '18 days' + interval '4 hours',
    now() + interval '17 days',
    '["Pemetaan proses kerja yang layak diotomatisasi", "Desain workflow lintas dokumen, email, dan laporan", "Pengujian kualitas hasil dan guardrails keamanan data", "Template workflow yang langsung bisa diterapkan di kantor"]'::jsonb,
    'Mentor RuangAI by CODEPOLITAN',
    'AI Systems Architect',
    'Live via Zoom',
    null, null, null
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'workshop-offline-ai-creator-bandung',
    'Workshop Tatap Muka: AI Content & Product Sprint',
    'Sesi praktik intensif tatap muka membangun aset konten dan prototipe produk bersama mentor',
    'Workshop offline interaktif di Bandung untuk kreator, founder, dan tim marketing yang ingin membangun sistem produksi konten serta prototipe digital berbasis AI dalam satu hari penuh.',
    'workshop',
    'offline',
    'published',
    '/images/events/poster-workshop-offline.jpg',
    now() + interval '24 days',
    now() + interval '24 days' + interval '6 hours',
    now() + interval '22 days',
    '["Hands-on membangun sistem produksi konten dengan AI", "Pendampingan langsung di tempat bersama mentor RuangAI", "Sesi review proyek dan networking antar peserta", "Termasuk coffee break, modul cetak ringkas, dan e-sertifikat"]'::jsonb,
    'Lead Instructor RuangAI',
    'Creative AI Director',
    null,
    'CODEPOLITAN Space Bandung',
    'Bandung',
    'Jl. Cisitu Indah VI No. 6, Dago, Coblong, Kota Bandung'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'ai-update-pekan-ini',
    'AI Update: Berita, Tools, dan Tren AI Pekan Ini',
    'Kurasi perkembangan AI tujuh hari terakhir beserta demo langsung',
    'Sesi mingguan ringkas agar kamu tetap mengikuti perkembangan kecerdasan buatan terbaru tanpa harus memantau puluhan sumber sendiri.',
    'ai_update',
    'online',
    'published',
    '/images/events/poster-ai-update.jpg',
    now() + interval '5 days',
    now() + interval '5 days' + interval '90 minutes',
    now() + interval '5 days' - interval '30 minutes',
    '["Ringkasan rilis model dan tools AI terpenting pekan ini", "Demo langsung skenario penggunaan nyata", "Sesi tanya jawab dan rekomendasi belajar lanjutan"]'::jsonb,
    'Kurator RuangAI',
    'AI Research Curator',
    'Live via Zoom',
    null, null, null
  )
on conflict (slug) do nothing;

insert into public.event_tiers (event_id, name, price, quota, benefits, includes_materials, includes_recording, sort_order)
values
  ('11111111-1111-4111-8111-111111111101', 'Reguler', 79000, 150, '["Akses sesi live via Zoom", "Materi PDF lengkap", "Rekaman video sesi", "Sertifikat partisipasi digital"]'::jsonb, true, true, 1),
  ('11111111-1111-4111-8111-111111111102', 'Reguler', 145000, 80, '["Akses bootcamp praktik 4 jam", "Template workflow & PDF modul", "Rekaman penuh", "Sertifikat partisipasi digital"]'::jsonb, true, true, 1),
  ('11111111-1111-4111-8111-111111111103', 'Early Bird Offline', 249000, 30, '["Kursi workshop tatap muka di Bandung", "E-Ticket QR & coffee break", "Materi PDF & akses rekaman ringkasan", "Sertifikat partisipasi digital"]'::jsonb, true, true, 1),
  ('11111111-1111-4111-8111-111111111103', 'Reguler Offline', 299000, 30, '["Kursi workshop tatap muka di Bandung", "E-Ticket QR & coffee break", "Materi PDF & akses rekaman ringkasan", "Sertifikat partisipasi digital"]'::jsonb, true, true, 2),
  ('11111111-1111-4111-8111-111111111104', 'Single Session', 19000, 200, '["Akses satu sesi live AI Update", "Ringkasan PDF topik pilihan", "Sesi tanya jawab"]'::jsonb, true, false, 1),
  ('11111111-1111-4111-8111-111111111104', 'Premium Access', 79000, 100, '["Akses live AI Update", "Materi PDF & daftar tools", "Akses rekaman video penuh", "Sertifikat partisipasi digital"]'::jsonb, true, true, 2)
on conflict do nothing;
