/*
 * Semua angka di tentang saya DITURUNKAN dari data yang sudah ada di repo —
 * bukan penilaian diri yang dikarang:
 *   - bio            : diringkas dari src/data/experience-data.ts (BCA, blu by BCA)
 *                      dan src/data/hireme-data.ts (cara kerja)
 *   - skillGroups    : jumlah tool per kategori, dihitung dari src/data/skill-data.ts
 *                      (filter memakai daftar `skills` di bawah, diverifikasi manual
 *                      supaya setiap tool terhitung tepat satu kali)
 *   - process        : langkah kerja yang bisa dibaca dari riwayat proyek/review
 *                      Dan silakan sunting teksnya — semuanya boleh diubah.
 */

export type SkillGroup = {
  label: string;
  /** Nama tool, harus sama persis dengan `title` di src/data/skill-data.ts. */
  skills: string[];
  /** Bar diisi relatif terhadap grup terbesar, bukan angka penilaian diri. */
};

export const skillGroups: SkillGroup[] = [
  {
    label: 'Frontend & UI',
    skills: [
      'JavaScript',
      'TypeScript',
      'HTML',
      'CSS',
      'Next.js',
      'React.js',
      'Tailwind CSS',
    ],
  },
  {
    label: 'Data & State',
    skills: ['React Query', 'Zustand', 'SQL', 'PostgreSQL', 'Redis', 'Axios'],
  },
  {
    label: 'DevOps & Infra',
    skills: ['Docker', 'Nginx', 'GitHub Actions', 'GitLab', 'Sentry'],
  },
  {
    label: 'Quality & Testing',
    skills: [
      'Vitest',
      'Storybook',
      'SonarQube',
      'ESLint',
      'Prettier',
      'Husky',
      'Postman',
      'Swagger',
    ],
  },
  {
    label: 'Tooling & Workflow',
    skills: ['Git', 'GitHub', 'Markdown', 'Vite', 'VS Code', 'i18n'],
  },
];

export const bio = [
  'Software developer yang berfokus pada frontend: membangun modul perbankan digital yang dipakai ribuan transaksi harian, dari sisi nasabah maupun backoffice.',
  'Di BCA dan blu by BCA saya menangani arsitektur microfrontend (Module Federation), menyusun strategi prefetching yang memangkas waktu muat modul dari ~6-10 detik menjadi di bawah 500ms, dan menjaga kualitas rilis lewat self-testing, review, serta unit/integration/E2E test.',
] as const;

export type ProcessStep = {
  index: string;
  title: string;
  description: string;
};

/*
 * Copy proses ditulis dari kebiasaan kerja yang terbaca di experience-data.ts
 * (Figma → implementasi → self-test sebelum handoff → rilis terukur).
 * Bebas disunting sesuai gaya kerja kamu sendiri.
 */
export const processSteps: ProcessStep[] = [
  {
    index: '01',
    title: 'Understand',
    description:
      'Membaca requirement dan desain (Figma) sampai jelas, lalu memecahnya menjadi modul dan kontrak data yang bisa diuji.',
  },
  {
    index: '02',
    title: 'Plan Ahead',
    description:
      'Menentukan struktur komponen, state, dan strategi performa (code splitting, dynamic import, prefetch) sebelum menulis kode.',
  },
  {
    index: '03',
    title: 'Build & Self-test',
    description:
      'Implementasi dengan TypeScript strict, lalu self-testing + unit/integration/E2E test sebelum menyerahkan pekerjaan ke QA.',
  },
  {
    index: '04',
    title: 'Ship & Measure',
    description:
      'Rilis dengan error monitoring (Sentry), lalu ukur dampaknya lewat metrik Lighthouse dan bug rate, bukan perasaan.',
  },
];

/** Tools yang benar-benar ada di skill-data — bukan daftar karangan. */
export const toolsUsed = [
  'VS Code',
  'Git',
  'GitHub Actions',
  'Docker',
  'Storybook',
  'Vitest',
  'Postman',
  'Figma',
] as const;
