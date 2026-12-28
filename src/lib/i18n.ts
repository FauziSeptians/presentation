import type { Locale } from './queries/portfolio';

export const locales: Locale[] = ['en', 'id'];

export function isValidLocale(value: string): value is Locale {
  return value === 'en' || value === 'id';
}

export const dictionary = {
  en: {
    nav: {
      work: 'Work',
      writing: 'Writing',
      contact: 'Contact',
      toggleTheme: 'Toggle theme',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      downloadCv: 'Download CV',
      contactMe: 'Contact Me',
      available: 'Available for selected projects',
    },
    experience: {
      eyebrow: 'Career Journey',
      title: 'Growing from intern to building enterprise banking systems.',
      fulltime: 'Full-time',
      intern: 'Internship',
    },
    work: {
      eyebrow: 'Selected Work',
      title: 'Projects built for speed and clarity.',
      viewAll: 'View all projects',
      liveDemo: 'Live',
      sourceCode: 'Code',
    },
    stack: {
      eyebrow: 'Core Stack',
      title: 'Tools I ship with.',
    },
    credentials: {
      eyebrow: 'Credentials',
      title: 'Verified fundamentals.',
      verify: 'Verify',
    },
    contact: {
      eyebrow: 'Contact',
      copyEmail: 'Copy email',
      copied: 'Copied',
    },
    pages: {
      allWorkTitle: 'All Work',
      allWorkSubtitle: 'Complete archive of shipped applications, libraries, and experiments.',
      writingTitle: 'Writing & Talks',
      writingSubtitle: 'Technical walkthroughs and recorded engineering sessions.',
      backHome: 'Back to home',
    },
  },
  id: {
    nav: {
      work: 'Karya',
      writing: 'Tulisan',
      contact: 'Kontak',
      toggleTheme: 'Ganti tema',
      openMenu: 'Buka menu',
      closeMenu: 'Tutup menu',
    },
    hero: {
      downloadCv: 'Unduh CV',
      contactMe: 'Hubungi Saya',
      available: 'Terbuka untuk kolaborasi terpilih',
    },
    experience: {
      eyebrow: 'Perjalanan Karir',
      title: 'Bertumbuh dari intern hingga membangun sistem perbankan skala enterprise.',
      fulltime: 'Full-time',
      intern: 'Magang',
    },
    work: {
      eyebrow: 'Karya Pilihan',
      title: 'Project yang dibangun untuk kecepatan dan kejelasan.',
      viewAll: 'Lihat semua karya',
      liveDemo: 'Live',
      sourceCode: 'Kode',
    },
    stack: {
      eyebrow: 'Teknologi Utama',
      title: 'Stack yang saya gunakan.',
    },
    credentials: {
      eyebrow: 'Kredensial',
      title: 'Sertifikasi terverifikasi.',
      verify: 'Lihat',
    },
    contact: {
      eyebrow: 'Kontak',
      copyEmail: 'Salin email',
      copied: 'Tersalin',
    },
    pages: {
      allWorkTitle: 'Semua Karya',
      allWorkSubtitle: 'Arsip lengkap aplikasi, library, dan eksperimen yang pernah dibuat.',
      writingTitle: 'Video & Catatan',
      writingSubtitle: 'Pembahasan teknis dan rekaman sesi rekayasa perangkat lunak.',
      backHome: 'Kembali ke beranda',
    },
  },
} as const;
