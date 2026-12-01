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

export interface SurveyQuestionConfig {
  id: "frequency" | "goal" | "priority_topic";
  question: string;
  options: string[];
}

export const AI_SURVEY_QUESTIONS: SurveyQuestionConfig[] = [
  {
    id: "frequency",
    question:
      "Seberapa sering Anda menggunakan AI seperti ChatGPT atau Gemini saat ini?",
    options: [
      "Belum pernah mencoba sama sekali",
      "Baru sesekali mencoba untuk tanya jawab ringan",
      "Sudah rutin memakai untuk kerja atau belajar harian",
      "Sudah membuat alur kerja otomatis atau aplikasi dengan AI",
    ],
  },
  {
    id: "goal",
    question: "Apa tujuan utama Anda belajar AI di RuangAI?",
    options: [
      "Mengenal AI dari nol agar tidak tertinggal perkembangan teknologi",
      "Membantu pekerjaan kantor, administrasi, atau penulisan",
      "Mengembangkan usaha, UMKM, atau konten digital",
      "Mendukung kegiatan belajar, mengajar, atau riset akademik",
    ],
  },
  {
    id: "priority_topic",
    question: "Topik praktik AI mana yang paling ingin Anda pelajari lebih dulu?",
    options: [
      "Panduan dasar membuat perintah AI yang tepat untuk pemula",
      "Membuat tulisan, materi presentasi, dan gambar dengan AI",
      "Merangkum dokumen, rapat, dan olah data kerja harian",
      "Otomasi kerja tim dan pengembangan produk digital",
    ],
  },
];
