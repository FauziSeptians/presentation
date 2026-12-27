import { PERSON, SITE_URL } from '@/constants/site';
import { Metadata } from 'next';

/**
 * Metadata dasar. Judul/deskripsi dipakai layout (`title.template`, `metadataBase`,
 * `alternates.canonical`), dan og:image TIDAK lagi menunjuk berkas yang tidak ada:
 * gambarnya sekarang dihasilkan dinamis oleh src/app/opengraph-image.tsx
 * (sebelumnya meta menunjuk /og-image.jpg yang memang tidak pernah ada → preview
 * tautan rusak).
 */
export const metadataValue: Metadata = {
  title: 'Fauzi Septians — Software Developer',
  description:
    'Portofolio digital Fauzi Septians, software developer yang fokus pada frontend: React, Next.js, microfrontend, performa, dan pengalaman pengguna yang rapi.',
  keywords: [
    'software developer',
    'frontend developer',
    'muhammad fauzi septiana putra',
    'Fauziseptians',
    'Fauzi Septians',
    'Web Developer',
    'React',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
    'Microfrontend',
    'Portofolio Developer',
  ],
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.shortName,
  publisher: PERSON.shortName,
  category: 'technology',
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Fauzi Septians Portfolio',
    title: 'Fauzi Septians — Software Developer',
    description:
      'Lihat karya dan pengalaman Fauzi Septians: modul perbankan digital, microfrontend, dan UI modern yang terukur.',
    locale: 'id_ID',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fauzi Septians — Software Developer',
    description:
      'Portofolio Fauzi Septians: frontend engineer untuk produk perbankan digital.',
  },
};
