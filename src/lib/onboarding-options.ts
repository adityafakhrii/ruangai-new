import type { SelectOption } from "@/components/ui/CustomSelect";

export const OTHER_OPTION_VALUE = "__other__";

export const CITY_PRESETS = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Yogyakarta",
  "Semarang",
  "Medan",
  "Makassar",
  "Denpasar / Bali",
  "Tangerang / Bekasi / Depok / Bogor",
] as const;

export const CITY_OPTIONS: Array<SelectOption<string>> = [
  ...CITY_PRESETS.map((label) => ({ value: label, label })),
  { value: OTHER_OPTION_VALUE, label: "Lainnya (ketik kota sendiri)" },
];

export const PROFESSION_PRESETS = [
  "Software Engineer / Developer",
  "Product Manager / Designer",
  "Content Creator & Digital Marketer",
  "Data Analyst / AI Enthusiast",
  "Pelaku Usaha / UMKM / Founder",
  "Karyawan Swasta / Operasional / HR",
  "ASN / Pegawai Pemerintahan / BUMN",
  "Guru / Dosen / Pendidik",
  "Mahasiswa / Pelajar",
  "Ibu Rumah Tangga / Pensiunan / Umum",
] as const;

export const PROFESSION_OPTIONS: Array<SelectOption<string>> = [
  ...PROFESSION_PRESETS.map((label) => ({ value: label, label })),
  { value: OTHER_OPTION_VALUE, label: "Lainnya (tulis sendiri)" },
];

export const REFERRAL_PRESETS = [
  "Instagram RuangAI / CODEPOLITAN",
  "TikTok / YouTube",
  "Rekomendasi Teman / Keluarga / Rekan Kerja",
  "Grup WhatsApp / Komunitas / Telegram",
  "Pencarian Google",
  "Acara Kampus / Kantor / Partner",
] as const;

export const REFERRAL_OPTIONS: Array<SelectOption<string>> = [
  ...REFERRAL_PRESETS.map((label) => ({ value: label, label })),
  { value: OTHER_OPTION_VALUE, label: "Lainnya (tulis sendiri)" },
];

export const NEXT_TOPIC_PRESETS = [
  "Vibe Coding (Bikin Aplikasi & Website dengan AI)",
  "Creative AI (Desain, Video & Konten Visual)",
  "Prompt Engineering & Produktivitas Harian",
  "Otomasi Workflow & AI Agent Bisnis",
  "Analisis Data & Pengolahan Dokumen Kerja",
  "AI untuk Pengajar, Riset & Penulisan Akademik",
] as const;

export const NEXT_TOPIC_OPTIONS: Array<SelectOption<string>> = [
  ...NEXT_TOPIC_PRESETS.map((label) => ({ value: label, label })),
  { value: OTHER_OPTION_VALUE, label: "Lainnya (tulis topik sendiri)" },
];

export interface SurveyQuestionConfig {
  id: "frequency" | "goal" | "priority_topic";
  progressText: string;
  question: string;
  options: string[];
}

export const AI_SURVEY_QUESTIONS: SurveyQuestionConfig[] = [
  {
    id: "frequency",
    progressText: "Ceritakan sedikit pengalamanmu pakai AI",
    question:
      "Seberapa sering kamu memakai AI seperti ChatGPT atau Gemini saat ini?",
    options: [
      "Masih baru atau baru sesekali mencoba",
      "Sudah rutin memakai untuk kerja atau belajar",
    ],
  },
  {
    id: "goal",
    progressText: "Sedikit lagi nih, pilih tujuan utamamu",
    question: "Apa tujuan utama kamu ikut belajar di RuangAI?",
    options: [
      "Kenal AI dari dasar biar makin paham teknologi",
      "Membantu kerja, usaha, atau aktivitas mengajar",
    ],
  },
  {
    id: "priority_topic",
    progressText: "Satu langkah terakhir, setelah ini langsung selesai!",
    question: "Topik AI mana yang paling ingin kamu pelajari duluan?",
    options: [
      "Tulis prompt, konten, dan rapikan dokumen harian",
      "Buat aplikasi (vibe coding) atau otomasi kerja",
    ],
  },
];
