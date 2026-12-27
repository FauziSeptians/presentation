/*
 * SOUND MAP — tabel suara sebagai konfigurasi bertipe.
 *
 * Aturan yang mengikat (lihat juga src/lib/sound/engine.ts):
 *  - default OFF, AudioContext dibuat setelah gesture pengguna;
 *  - hanya kejadian diskrit, TIDAK pernah per-frame dari posisi scroll;
 *  - maksimal satu suara scene per 400 ms, maksimal 6 tick stagger per scene;
 *  - tick stagger dilewati ketika kecepatan scroll tinggi;
 *  - spektrum "light blue": sinus/triangle + filter lembut, tanpa square/saw keras.
 */

export type SoundCue = {
  name: string;
  /** Awalan komentar yang dipakai di kode hook: // SFX: <nama>, <trigger>, <alasan> */
  trigger: string;
  recipe: string;
};

export const SOUND_CUES: Record<string, SoundCue> = {
  sceneForward: {
    name: 'sceneForward',
    trigger: 'scene berikutnya mulai terbuka',
    recipe:
      'noise band-pass sweep 400→2500 Hz 0.35s + sinus 90→45 Hz 0.18s (thump mendarat)',
  },
  sceneBackward: {
    name: 'sceneBackward',
    trigger: 'kembali ke scene sebelumnya',
    recipe: 'noise band-pass sweep 2500→400 Hz 0.35s, tanpa thump',
  },
  staggerTick: {
    name: 'staggerTick',
    trigger: 'elemen stagger masuk pertama kali (maks 6 per scene)',
    recipe: 'sinus langkah pentatonik D5 E5 G5 A5 B5, 50 ms, decay eksponensial',
  },
  processStep: {
    name: 'processStep',
    trigger: 'langkah proses 01→04 terisi',
    recipe: 'empat nada pentatonik (D5 E5 G5 A5), sinus, 0.35 s tiap nada',
  },
  skillComplete: {
    name: 'skillComplete',
    trigger: 'bar skill selesai terisi',
    recipe: 'sinus 700 Hz, 60 ms',
  },
  galleryTick: {
    name: 'galleryTick',
    trigger: 'gambar galeri stack berganti',
    recipe: 'noise band-pass 50 ms',
  },
  hover: {
    name: 'hover',
    trigger: 'kursor masuk tombol',
    recipe: 'sinus 1800 Hz, 25 ms, volume 0.3×',
  },
  click: {
    name: 'click',
    trigger: 'tombol ditekan',
    recipe: 'sinus 1100 Hz, 45 ms',
  },
  success: {
    name: 'success',
    trigger: 'form kontak terkirim',
    recipe: 'sinus 880 Hz lalu 1320 Hz, decay 0.5 s',
  },
  error: {
    name: 'error',
    trigger: 'form kontak gagal validasi',
    recipe: 'triangle 220 Hz, 2 × 70 ms',
  },
  wordmark: {
    name: 'wordmark',
    trigger: 'wordmark footer mendarat',
    recipe: 'sinus 70→40 Hz, 0.3 s',
  },
  preload: {
    name: 'preload',
    trigger: 'preloader selesai, halaman siap',
    recipe: 'sinus 300→900 Hz, 0.4 s, lembut',
  },
};
