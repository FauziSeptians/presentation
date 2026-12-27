/**
 * TESTIMONIAL — TODO_CONTENT
 *
 * Repo ini belum punya testimoni klien/rekan kerja yang nyata, dan testimoni
 * tidak boleh dikarang. Scene "Reviews" membaca berkas ini apa adanya.
 *
 * Cara mengisi (hapus status todo-nya setelah diisi):
 *   1. Minta izin publikasi ke pemberi testimoni (nama + jabatan + perusahaan).
 *   2. Isi `quote`, `author`, `role` di bawah.
 *   3. Set `todo: false`.
 * Kalau biarkan `todo: true`, scene akan menampilkan placeholder bertanda jelas
 * supaya tidak ada kutipan palsu yang tayang di portofolio publik.
 */
export type Testimonial = {
  quote: string;
  author: string;
  role: string;
  /** true = belum ada data nyata, UI akan menandainya sebagai TODO. */
  todo: boolean;
};

export const testimonial: Testimonial = {
  quote:
    'TODO_CONTENT — belum ada testimoni nyata di repo. Ganti teks ini dengan kutipan asli (setelah dapat izin publikasi).',
  author: 'TODO_CONTENT',
  role: 'TODO_CONTENT — jabatan & perusahaan',
  todo: true,
};
